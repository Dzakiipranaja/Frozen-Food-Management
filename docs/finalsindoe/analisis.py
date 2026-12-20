"""Analisis: Threshold vs K-Means (3 kelas), FEFO, restock. Jendela tanggal PER SUMBER data."""
from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import (accuracy_score, adjusted_rand_score, cohen_kappa_score,
                             f1_score, silhouette_score)

BASE = Path(__file__).resolve().parent
DATA = BASE / "dataset_bersih"
OUT = BASE / "hasil_bersih"
OUT.mkdir(exist_ok=True)

# Parameter bisnis: ASUMSI, ubah jika sudah dikonfirmasi owner
LEAD_TIME, REVIEW, SS_HARI = 2, 7, 2
STOK_MIN, WARN_EXP_HARI, JENDELA = 5, 14, 28
KELAS = ["Slow", "Medium", "Fast"]
WARNA = {"Slow": "#d62728", "Medium": "#ff9f1c", "Fast": "#2ca02c"}

produk = pd.read_csv(DATA / "produk.csv")
jual = pd.read_csv(DATA / "penjualan.csv", parse_dates=["tanggal_transaksi"])
masuk = pd.read_csv(DATA / "barang_masuk.csv",
                    parse_dates=["tanggal_masuk", "tanggal_kedaluwarsa"])
sesuai = pd.read_csv(DATA / "penyesuaian_stok.csv", parse_dates=["tanggal"])


# 1. Sumber data dari awalan ID batch, lalu jendela tanggal per sumber
def sumber_id(s):
    return np.where(s.astype(str).str.startswith("ASL"), "asli", "dummy")


jual["sumber"] = sumber_id(jual.id_barang_masuk)
masuk["sumber"] = sumber_id(masuk.id_barang_masuk)
sesuai["sumber"] = sumber_id(sesuai.id_barang_masuk)

tgl = jual.tanggal_transaksi.dt.normalize()
MULAI_S = tgl.groupby(jual.sumber).min()
AKHIR_S = tgl.groupby(jual.sumber).max()
hari = pd.date_range(MULAI_S.min(), AKHIR_S.max())
one_day = pd.Timedelta(days=1)

sumber_produk = masuk.groupby("id_produk").sumber.first()  # sebelum filter tanggal
n_masuk_terbuang = int((masuk.tanggal_masuk >= masuk.sumber.map(AKHIR_S) + one_day).sum())
masuk = masuk[masuk.tanggal_masuk < masuk.sumber.map(AKHIR_S) + one_day].copy()
sesuai = sesuai[sesuai.tanggal < sesuai.sumber.map(AKHIR_S) + one_day]

# 2. Stok per batch (FEFO), acuan sisa hari = tanggal akhir sumber masing-masing
keluar = jual.groupby("id_barang_masuk").jumlah_terjual.sum()
koreksi = sesuai.groupby("id_barang_masuk").jumlah.sum()
masuk["sisa"] = (masuk.jumlah_masuk
                 - masuk.id_barang_masuk.map(keluar).fillna(0)
                 - masuk.id_barang_masuk.map(koreksi).fillna(0))
masuk[masuk.sisa < 0].to_csv(OUT / "cek_batch_minus.csv", index=False)
masuk["sisa"] = masuk.sisa.clip(lower=0)
masuk["sisa_hari"] = (masuk.tanggal_kedaluwarsa - masuk.sumber.map(AKHIR_S)).dt.days
stok = masuk[masuk.sisa > 0].sort_values(
    ["id_produk", "tanggal_kedaluwarsa", "tanggal_masuk"]).copy()
stok["urutan_fefo"] = stok.groupby("id_produk").cumcount() + 1
stok["status"] = np.select([stok.sisa_hari <= 0, stok.sisa_hari <= WARN_EXP_HARI],
                           ["KEDALUWARSA", "Hampir kedaluwarsa"], "Aman")

# 3. Fitur per produk, dihitung hanya pada jendela tanggal sumbernya
df = produk.set_index("id_produk").copy()
df["sumber"] = sumber_produk.reindex(df.index).fillna("dummy")
print("Distribusi sumber produk:")
print(df.sumber.value_counts().to_string())

mulai_p, akhir_p = df.sumber.map(MULAI_S), df.sumber.map(AKHIR_S)
n_hari = (akhir_p - mulai_p).dt.days + 1
hv = hari.values[:, None]
valid = pd.DataFrame((hv >= mulai_p.values[None, :]) & (hv <= akhir_p.values[None, :]),
                     index=hari, columns=df.index)

harian = (jual.assign(tgl=tgl)
          .pivot_table(index="tgl", columns="id_produk", values="jumlah_terjual", aggfunc="sum")
          .reindex(index=hari, columns=df.index).fillna(0).where(valid))

# Mingguan: hanya minggu penuh yang seluruhnya berada di jendela sumber
wk = np.arange(len(hari)) // 7
awal_minggu = pd.Series(hari, index=hari).groupby(wk).min()
mingguan = harian.fillna(0).groupby(wk).sum()
minggu_penuh = pd.DataFrame(
    ((awal_minggu + pd.Timedelta(days=6)).values[:, None] <= akhir_p.values[None, :])
    & (awal_minggu.values[:, None] >= mulai_p.values[None, :]),
    index=mingguan.index, columns=df.index)
mingguan = mingguan.where(minggu_penuh)

df["total"] = harian.sum()
df["rata_mingguan"] = df.total / n_hari * 7
df["rata_bulanan"] = df.total / n_hari * 30
df["rasio_hari_jual"] = (harian > 0).sum() / n_hari
df["variasi"] = (mingguan.std() / mingguan.mean()).replace(np.inf, np.nan).fillna(0)
umur_data = (akhir_p - masuk.groupby("id_produk").tanggal_masuk.min().reindex(df.index)).dt.days + 1
df["status"] = "Aktif"
df.loc[umur_data.fillna(0) < JENDELA, "status"] = "Data belum cukup"
df.loc[df.total == 0, "status"] = "Tidak bergerak"
layak = stok[stok.sisa_hari > 0].groupby("id_produk").sisa.sum()
df["sisa_stok"] = layak.reindex(df.index).fillna(0).astype(int)

d_harian = pd.Series(0.0, index=df.index)
for s, akhir in AKHIR_S.items():
    kol = df.index[df.sumber == s]
    d_harian[kol] = harian.loc[akhir - pd.Timedelta(days=JENDELA - 1):akhir, kol].mean()


# 4. Klasifikasi
def threshold(x, geser=1.0):
    p33, p67 = x.quantile([0.33, 0.67]) * geser
    return pd.Series(np.select([x >= p67, x >= p33], ["Fast", "Medium"], "Slow"), index=x.index)


def kmeans(d):
    X = StandardScaler().fit_transform(
        np.column_stack([np.log1p(d.rata_mingguan), d.rasio_hari_jual, d.variasi]))
    lab = pd.Series(KMeans(3, n_init=50, random_state=42).fit_predict(X), index=d.index)
    urut = d.rata_mingguan.groupby(lab).mean().sort_values().index
    return lab.map(dict(zip(urut, KELAS))), X


def simpan_grafik(d, nama, kesepakatan_pct):
    beda = d.kelas_threshold != d.kelas_kmeans
    n_beda = int(beda.sum())
    for versi in ("utama", "evaluasi"):
        fig, ax = plt.subplots(1, 2, figsize=(13.5, 5.4), sharex=True, sharey=True)
        for a, m, judul in zip(ax, ["kelas_threshold", "kelas_kmeans"],
                               ["Threshold Persentil", "K-Means (K = 3)"]):
            for k in KELAS:
                s = d[d[m] == k]
                a.scatter(s.rata_mingguan, s.rasio_hari_jual, s=68, c=WARNA[k], alpha=0.9,
                          edgecolors="white", linewidths=0.8, label=f"{k} ({len(s)})")
            if versi == "evaluasi":
                a.scatter(d[beda].rata_mingguan, d[beda].rasio_hari_jual, s=165,
                          facecolors="none", edgecolors="#222222", linewidths=1.2,
                          label=f"Beda kelas ({n_beda})")
            a.set_title(judul, fontweight="bold", fontsize=13)
            a.set_xlabel("Rata-rata terjual per minggu (pack)", fontsize=11.5)
            a.grid(alpha=0.22)
            a.legend(title="Keterangan", loc="best", fontsize=9)
        ax[0].set_ylabel("Rasio hari ada penjualan", fontsize=11.5)
        judul = (f"Perbandingan Klasifikasi Produk ({nama}, n={len(d)}): "
                 f"{kesepakatan_pct:.1f}% sepakat, {n_beda} produk berbeda kelas"
                 if versi == "utama" else
                 f"Produk Berbeda Kelas antar Metode ({nama}): {n_beda} produk (lingkaran hitam)")
        fig.suptitle(judul, fontsize=13.5, fontweight="bold")
        fig.tight_layout()
        fig.savefig(OUT / f"grafik_{nama}_{versi}.png", dpi=220)
        plt.close(fig)


label_file = BASE / "label_manual.csv"
manual = pd.read_csv(label_file).set_index("id_produk").label if label_file.exists() else None

ringkasan, tabel_silang_cetak = [], {}
for nama, pilih in [("gabungan", df.sumber.notna()), ("asli", df.sumber == "asli")]:
    d = df[pilih & (df.status == "Aktif")].copy()
    if len(d) < 10:
        print(f"Lewati {nama}: produk aktif {len(d)} (< 10)")
        continue
    d["kelas_threshold"] = threshold(d.rata_mingguan)
    d["kelas_kmeans"], X = kmeans(d)
    df.loc[d.index, f"th_{nama}"] = d.kelas_threshold
    df.loc[d.index, f"km_{nama}"] = d.kelas_kmeans

    ct = pd.crosstab(d.kelas_threshold, d.kelas_kmeans, rownames=["Threshold"],
                     colnames=["K-Means"]).reindex(index=KELAS, columns=KELAS, fill_value=0)
    ct.to_csv(OUT / f"tabel_silang_{nama}.csv")
    tabel_silang_cetak[nama] = ct

    kesepakatan = float((d.kelas_threshold == d.kelas_kmeans).mean())
    p33, p67 = d.rata_mingguan.quantile([0.33, 0.67])
    baris = {"data": nama, "produk": len(d),
             "batas_P33": round(float(p33), 2), "batas_P67": round(float(p67), 2),
             "kesepakatan": kesepakatan,
             "kappa": cohen_kappa_score(d.kelas_threshold, d.kelas_kmeans, labels=KELAS),
             "ARI": adjusted_rand_score(d.kelas_threshold, d.kelas_kmeans),
             "silhouette_threshold": silhouette_score(X, d.kelas_threshold),
             "silhouette_kmeans": silhouette_score(X, d.kelas_kmeans),
             "pindah_ambang_-10%": int((threshold(d.rata_mingguan, 0.9) != d.kelas_threshold).sum()),
             "pindah_ambang_+10%": int((threshold(d.rata_mingguan, 1.1) != d.kelas_threshold).sum())}
    if manual is not None:
        ada = d.index.intersection(manual.index)
        baris["n_label_manual"] = len(ada)
        for m in ("threshold", "kmeans"):
            baris[f"akurasi_{m}"] = accuracy_score(manual[ada], d.loc[ada, "kelas_" + m])
            baris[f"f1_{m}"] = f1_score(manual[ada], d.loc[ada, "kelas_" + m],
                                        labels=KELAS, average="macro")
    ringkasan.append(baris)
    d.to_csv(OUT / f"klasifikasi_{nama}.csv")
    simpan_grafik(d, nama, kesepakatan * 100)

hasil = pd.DataFrame(ringkasan)
hasil.to_csv(OUT / "perbandingan_metode.csv", index=False)

# Satu kolom kelas final: produk asli memakai hasil data asli, lainnya hasil gabungan
for m, p in [("threshold", "th"), ("kmeans", "km")]:
    g = df.get(f"{p}_gabungan", pd.Series(index=df.index, dtype=object))
    a = df.get(f"{p}_asli", pd.Series(index=df.index, dtype=object))
    kelas = g.copy()
    pakai_asli = (df.sumber == "asli") & a.notna()
    kelas[pakai_asli] = a[pakai_asli]
    df[f"kelas_{m}"] = kelas.fillna(df.status)

# 5. Restock dan risiko kedaluwarsa per batch
target = np.maximum(d_harian * (LEAD_TIME + REVIEW + SS_HARI), STOK_MIN)
umur = (masuk.tanggal_kedaluwarsa - masuk.tanggal_masuk).dt.days.groupby(masuk.id_produk).median()
batas_exp = (d_harian * umur.reindex(df.index) - df.sisa_stok).clip(lower=0)
kurang = (target - df.sisa_stok).clip(lower=0)
pesan = np.ceil(np.minimum(kurang, batas_exp.fillna(0))).astype(int)
df["d_harian"] = d_harian
df["target_stok"] = target
df["saran_pesan"] = pesan.where(df.status == "Aktif", 0)
df["stok_menipis"] = df.sisa_stok <= STOK_MIN
stok["berisiko_tidak_habis"] = (stok.sisa_hari > 0) & (
    stok.sisa / stok.id_produk.map(d_harian).clip(lower=0.01) > stok.sisa_hari)
stok.to_csv(OUT / "stok_batch_fefo.csv", index=False)

# 6. Ekspor
rekap = df.reset_index().sort_values("total", ascending=False)
rekap.to_csv(OUT / "rekap_moving_3_kelas_3.csv", index=False)
rekap.sort_values("saran_pesan", ascending=False).to_csv(OUT / "rekomendasi_restock.csv", index=False)
for nm, f in [("fast_moving_3", "Fast"), ("medium_moving_3", "Medium"), ("slow_moving_3", "Slow")]:
    rekap[rekap.kelas_threshold == f].to_csv(OUT / f"{nm}.csv", index=False)
rekap[rekap.status == "Tidak bergerak"].to_csv(OUT / "tidak_bergerak_3.csv", index=False)

# 7. Ringkasan terminal
print("=" * 65)
print(f"Sumber dataset : {DATA.resolve()}")
for s in AKHIR_S.index:
    print(f"Periode {s:7s}: {MULAI_S[s].date()} s.d. {AKHIR_S[s].date()} "
          f"({(AKHIR_S[s] - MULAI_S[s]).days + 1} hari)")
if n_masuk_terbuang:
    print(f"PERINGATAN     : {n_masuk_terbuang} baris barang masuk setelah akhir periode sumbernya tidak dihitung")
print(f"Total produk   : {len(df)} | terjual: {int(df.total.sum())} pack | stok layak: {int(layak.sum())} pack")
print(f"Saran pesan    : {int(df.saran_pesan.sum())} pack | batch berisiko tidak habis: "
      f"{int(stok.berisiko_tidak_habis.sum())}")
print("\nStatus produk per sumber:")
print(pd.crosstab(df.sumber, df.status).to_string())
if len(hasil):
    print("\nPERBANDINGAN METODE:")
    print(hasil.set_index("data").T.round(3).to_string())
for nama, ct in tabel_silang_cetak.items():
    print(f"\nTABEL SILANG ({nama}):")
    print(ct.to_string())
for nama in ("asli", "gabungan"):
    f = OUT / f"klasifikasi_{nama}.csv"
    if f.exists():
        k = pd.read_csv(f)
        print(f"- {nama:8s} | Threshold: {k.kelas_threshold.value_counts().reindex(KELAS, fill_value=0).to_dict()}"
              f" | K-Means: {k.kelas_kmeans.value_counts().reindex(KELAS, fill_value=0).to_dict()}")
print(f"\nHasil tersimpan di {OUT.resolve()}")
print("=" * 65)
