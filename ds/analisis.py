"""Analisis final: Threshold vs K-Means (3 kelas), FEFO, restock. Membaca dataset_bersih."""
from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import (
    accuracy_score, adjusted_rand_score, cohen_kappa_score,
    f1_score, silhouette_score
)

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

# 1. Satu tanggal potong untuk semua tabel
MULAI = jual.tanggal_transaksi.min().normalize()
AKHIR = jual.tanggal_transaksi.max().normalize()
batas = AKHIR + pd.Timedelta(days=1)
n_masuk_terbuang = int((masuk.tanggal_masuk >= batas).sum())
masuk = masuk[masuk.tanggal_masuk < batas].copy()
sesuai = sesuai[sesuai.tanggal < batas]
hari = pd.date_range(MULAI, AKHIR)

# 2. Stok per batch (FEFO)
keluar = jual.groupby("id_barang_masuk").jumlah_terjual.sum()
koreksi = sesuai.groupby("id_barang_masuk").jumlah.sum()
masuk["sisa"] = (
    masuk.jumlah_masuk
    - masuk.id_barang_masuk.map(keluar).fillna(0)
    - masuk.id_barang_masuk.map(koreksi).fillna(0)
)
masuk[masuk.sisa < 0].to_csv(OUT / "cek_batch_minus.csv", index=False)
masuk["sisa"] = masuk.sisa.clip(lower=0)
masuk["sisa_hari"] = (masuk.tanggal_kedaluwarsa - AKHIR).dt.days
stok = masuk[masuk.sisa > 0].sort_values(
    ["id_produk", "tanggal_kedaluwarsa", "tanggal_masuk"]
).copy()
stok["urutan_fefo"] = stok.groupby("id_produk").cumcount() + 1
stok["status"] = np.select(
    [stok.sisa_hari <= 0, stok.sisa_hari <= WARN_EXP_HARI],
    ["KEDALUWARSA", "Hampir kedaluwarsa"],
    "Aman",
)

# 3. Fitur per produk
harian = (
    jual.assign(tgl=jual.tanggal_transaksi.dt.normalize())
    .pivot_table(index="tgl", columns="id_produk", values="jumlah_terjual", aggfunc="sum")
    .reindex(index=hari, columns=produk.id_produk)
    .fillna(0)
)
mingguan = harian.tail(len(hari) // 7 * 7)
mingguan = mingguan.groupby(np.arange(len(mingguan)) // 7).sum()

df = produk.set_index("id_produk").copy()
asli = (
    masuk.groupby("id_produk").id_barang_masuk.first()
    .astype(str).str.startswith("ASL")
)
df["sumber"] = ["asli" if asli.get(p, False) else "dummy" for p in df.index]
print("Distribusi sumber produk:")
print(df.sumber.value_counts().to_string())

df["total"] = harian.sum()
df["rata_mingguan"] = harian.mean() * 7
df["rata_bulanan"] = harian.mean() * 30
df["rasio_hari_jual"] = (harian > 0).mean()
df["variasi"] = (mingguan.std() / mingguan.mean()).replace(np.inf, np.nan).fillna(0)
umur_data = (AKHIR - masuk.groupby("id_produk").tanggal_masuk.min()).dt.days + 1
df["status"] = "Aktif"
df.loc[df.index.map(umur_data).fillna(0) < JENDELA, "status"] = "Data belum cukup"
df.loc[df.total == 0, "status"] = "Tidak bergerak"
layak = stok[stok.sisa_hari > 0].groupby("id_produk").sisa.sum()
df["sisa_stok"] = layak.reindex(df.index).fillna(0).astype(int)


# 4. Klasifikasi
def threshold(x, geser=1.0):
    p33, p67 = x.quantile([0.33, 0.67]) * geser
    return pd.Series(np.select([x >= p67, x >= p33], ["Fast", "Medium"], "Slow"), index=x.index)


def kmeans(d):
    X = StandardScaler().fit_transform(
        np.column_stack([np.log1p(d.rata_mingguan), d.rasio_hari_jual, d.variasi])
    )
    lab = pd.Series(KMeans(3, n_init=50, random_state=42).fit_predict(X), index=d.index)
    urut = d.rata_mingguan.groupby(lab).mean().sort_values().index
    return lab.map(dict(zip(urut, KELAS))), X


def simpan_grafik_slide(d, nama, kesepakatan_pct):
    beda = d.kelas_threshold != d.kelas_kmeans
    n_beda = int(beda.sum())

    # Versi A: Grafik bersih untuk slide utama
    fig, ax = plt.subplots(1, 2, figsize=(13.5, 5.4), sharex=True, sharey=True)
    for a, m, judul in zip(
        ax,
        ["kelas_threshold", "kelas_kmeans"],
        ["Threshold Persentil", "K-Means (K = 3)"],
    ):
        for k in KELAS:
            s = d[d[m] == k]
            a.scatter(
                s.rata_mingguan, s.rasio_hari_jual, s=68, c=WARNA[k],
                edgecolors="white", linewidths=0.8, label=f"{k} ({len(s)})"
            )
        a.set_title(judul, fontweight="bold", fontsize=13)
        a.set_xlabel("Rata-rata terjual per minggu (pack)", fontsize=11.5)
        a.grid(alpha=0.22)
        a.legend(title="Kelas", loc="lower right")
    ax[0].set_ylabel("Rasio hari ada penjualan", fontsize=11.5)
    fig.suptitle(
        f"Perbandingan Klasifikasi Produk ({nama}, n={len(d)}) — "
        f"{kesepakatan_pct:.1f}% sepakat | {n_beda} produk di zona transisi",
        fontsize=13.5, fontweight="bold"
    )
    fig.tight_layout()
    fig.savefig(OUT / f"grafik_{nama}_utama.png", dpi=220)
    plt.close(fig)

    # Versi B: Ring tipis/transparan untuk slide cadangan / audit FEFO
    fig, ax = plt.subplots(1, 2, figsize=(13.5, 5.4), sharex=True, sharey=True)
    for a, m, judul in zip(
        ax,
        ["kelas_threshold", "kelas_kmeans"],
        ["Threshold Persentil", "K-Means (K = 3)"],
    ):
        for k in KELAS:
            s = d[d[m] == k]
            a.scatter(
                s.rata_mingguan, s.rasio_hari_jual, s=68, c=WARNA[k],
                alpha=0.85, edgecolors="white", linewidths=0.7, label=f"{k} ({len(s)})"
            )
        a.scatter(
            d[beda].rata_mingguan, d[beda].rasio_hari_jual, s=165,
            facecolors="none", edgecolors="#222222", linewidths=1.0, alpha=0.55,
            label=f"Beda kelas ({n_beda})"
        )
        a.set_title(judul, fontweight="bold", fontsize=13)
        a.set_xlabel("Rata-rata terjual per minggu (pack)", fontsize=11.5)
        a.grid(alpha=0.22)
        a.legend(title="Keterangan", loc="lower right", fontsize=9)
    ax[0].set_ylabel("Rasio hari ada penjualan", fontsize=11.5)
    fig.suptitle(
        f"Audit Zona Transisi ({nama}): {n_beda} produk beda kelas (ring tipis = cek FEFO & restok)",
        fontsize=13, fontweight="bold"
    )
    fig.tight_layout()
    fig.savefig(OUT / f"grafik_{nama}_evaluasi.png", dpi=220)
    plt.close(fig)


label_file = BASE / "label_manual.csv"
manual = pd.read_csv(label_file).set_index("id_produk").label if label_file.exists() else None

ringkasan = []
tabel_silang_cetak = {}

for nama, pilih in [("gabungan", df.sumber.notna()), ("asli", df.sumber == "asli")]:
    d = df[pilih & (df.status == "Aktif")].copy()
    if len(d) < 10:
        print(f"Lewati {nama}: produk aktif {len(d)} (< 10)")
        continue

    d["kelas_threshold"] = threshold(d.rata_mingguan)
    d["kelas_kmeans"], X = kmeans(d)

    # Simpan kolom terpisah di df agar tidak saling menimpa
    df.loc[d.index, f"th_{nama}"] = d.kelas_threshold
    df.loc[d.index, f"km_{nama}"] = d.kelas_kmeans

    ct = pd.crosstab(
        d.kelas_threshold.reindex(d.index),
        d.kelas_kmeans.reindex(d.index),
        rownames=["Threshold"], colnames=["K-Means"]
    ).reindex(index=KELAS, columns=KELAS, fill_value=0)
    ct.to_csv(OUT / f"tabel_silang_{nama}.csv")
    tabel_silang_cetak[nama] = ct

    kesepakatan = float((d.kelas_threshold == d.kelas_kmeans).mean())
    n_beda = int((d.kelas_threshold != d.kelas_kmeans).sum())
    p33, p67 = d.rata_mingguan.quantile([0.33, 0.67])

    baris = {
        "data": nama,
        "produk": len(d),
        "batas_P33": round(float(p33), 2),
        "batas_P67": round(float(p67), 2),
        "kesepakatan": kesepakatan,
        "kappa": cohen_kappa_score(d.kelas_threshold, d.kelas_kmeans, labels=KELAS),
        "ARI": adjusted_rand_score(d.kelas_threshold, d.kelas_kmeans),
        "silhouette_threshold": silhouette_score(X, d.kelas_threshold),
        "silhouette_kmeans": silhouette_score(X, d.kelas_kmeans),
        "pindah_ambang_-10%": int((threshold(d.rata_mingguan, 0.9) != d.kelas_threshold).sum()),
        "pindah_ambang_+10%": int((threshold(d.rata_mingguan, 1.1) != d.kelas_threshold).sum()),
    }
    if manual is not None:
        ada = d.index.intersection(manual.index)
        baris["n_label_manual"] = len(ada)
        for m in ("threshold", "kmeans"):
            baris[f"akurasi_{m}"] = accuracy_score(manual[ada], d.loc[ada, "kelas_" + m])
            baris[f"f1_{m}"] = f1_score(
                manual[ada], d.loc[ada, "kelas_" + m], labels=KELAS, average="macro"
            )
    ringkasan.append(baris)

    d.to_csv(OUT / f"klasifikasi_{nama}.csv")
    simpan_grafik_slide(d, nama, kesepakatan * 100)

hasil = pd.DataFrame(ringkasan)
hasil.to_csv(OUT / "perbandingan_metode.csv", index=False)

# 5. Restock dan risiko kedaluwarsa per batch
d_harian = harian.tail(JENDELA).mean()
target = np.maximum(d_harian * (LEAD_TIME + REVIEW + SS_HARI), STOK_MIN)
umur = (masuk.tanggal_kedaluwarsa - masuk.tanggal_masuk).dt.days.groupby(masuk.id_produk).median()
batas_exp = (d_harian * umur.reindex(df.index) - df.sisa_stok).clip(lower=0)
kurang = (target.reindex(df.index) - df.sisa_stok).clip(lower=0)
pesan = np.ceil(np.minimum(kurang, batas_exp.fillna(0))).astype(int)
df["d_harian"] = d_harian.reindex(df.index).fillna(0)
df["target_stok"] = target.reindex(df.index).fillna(STOK_MIN)
df["saran_pesan"] = pesan.where(df.status == "Aktif", 0)
df["stok_menipis"] = df.sisa_stok <= STOK_MIN
stok["berisiko_tidak_habis"] = (stok.sisa_hari > 0) & (
    stok.sisa / stok.id_produk.map(d_harian).clip(lower=0.01) > stok.sisa_hari
)
stok.to_csv(OUT / "stok_batch_fefo.csv", index=False)

# 6. Ekspor (menggunakan acuan gabungan yang tidak tertimpa)
for m, p in [("threshold", "th"), ("kmeans", "km")]:
    g = df.get(f"{p}_gabungan", pd.Series(index=df.index, dtype=object))
    a = df.get(f"{p}_asli", pd.Series(index=df.index, dtype=object))
    kelas = g.copy()
    pakai_asli = (df.sumber == "asli") & a.notna()
    kelas[pakai_asli] = a[pakai_asli]
    df[f"kelas_{m}"] = kelas.fillna(df.status)
    
rekap = df.reset_index().sort_values("total", ascending=False)
rekap.to_csv(OUT / "rekap_moving_3_kelas.csv", index=False)
rekap.sort_values("saran_pesan", ascending=False).to_csv(OUT / "rekomendasi_restock.csv", index=False)
if "th_gabungan" in df.columns:
    for nm, f in [("fast_moving", "Fast"), ("medium_moving", "Medium"), ("slow_moving", "Slow")]:
        rekap[rekap.kelas_threshold == f].to_csv(OUT / f"{nm}.csv", index=False)
rekap[rekap.status == "Tidak bergerak"].to_csv(OUT / "tidak_bergerak.csv", index=False)

# 7. Ringkasan terminal
print("=" * 65)
print(f"Sumber dataset : {DATA.resolve()}")
print(f"Periode        : {MULAI.date()} s.d. {AKHIR.date()} ({len(hari)} hari / {len(hari)/7:.2f} minggu)")
if n_masuk_terbuang:
    print(f"PERINGATAN     : {n_masuk_terbuang} baris barang masuk setelah {AKHIR.date()} tidak dihitung")
print(f"Total produk   : {len(df)} | terjual: {int(df.total.sum())} pack | stok layak: {int(layak.sum())} pack")
print(f"Saran pesan    : {int(df.saran_pesan.sum())} pack | batch berisiko tidak habis: "
      f"{int(stok.berisiko_tidak_habis.sum())}")
print("\nStatus produk per sumber:")
print(pd.crosstab(df.sumber, df.status).to_string())
print("\nPERBANDINGAN METODE:")
print(hasil.set_index("data").T.round(3).to_string())
for nama, ct in tabel_silang_cetak.items():
    print(f"\nTABEL SILANG ({nama}):")
    print(ct.to_string())
for nama in ("asli", "gabungan"):
    f = OUT / f"klasifikasi_{nama}.csv"
    if f.exists():
        k = pd.read_csv(f)
        print(
            f"- {nama:8s} | Threshold: {k.kelas_threshold.value_counts().reindex(KELAS, fill_value=0).to_dict()}"
            f" | K-Means: {k.kelas_kmeans.value_counts().reindex(KELAS, fill_value=0).to_dict()}"
        )
print(f"\nHasil tersimpan di {OUT.resolve()}")
print("=" * 65)