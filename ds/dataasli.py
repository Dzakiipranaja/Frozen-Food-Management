# ==============================================================================
# TAHAP 2: GENERATOR DATASET DARI DATA ASLI (dataasli.xlsx) + FEFO & VALIDASI
# ==============================================================================

from datetime import datetime, timedelta
from pathlib import Path
import numpy as np
import pandas as pd

try:
    from faker import Faker
    fake = Faker("id_ID")
    Faker.seed(42)
except ImportError:
    fake = None

np.random.seed(42)

# ------------------------------------------------------------------------------
# 1. KONFIGURASI PATH & PERIODE
# ------------------------------------------------------------------------------
BASE_DIR = Path(__file__).resolve().parent if "__file__" in globals() else Path(".")
EXCEL_ASLI_PATH = BASE_DIR / "dataasli.xlsx"
SHEET_ASLI = "Daftar Produk"

OUTPUT_DIR = BASE_DIR / "dataset_asli"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

TANGGAL_MULAI = pd.Timestamp("2026-10-01")
TANGGAL_AKHIR = pd.Timestamp("2026-11-24")


def infer_kategori(nama: str, supplier: str) -> str:
    """Memetakan kategori produk dari nama produk & supplier pada dataasli.xlsx."""
    teks = f"{nama} {supplier}".lower()
    if "dumpling" in teks:
        return "Dumpling"
    if "nugget" in teks:
        return "Nugget"
    if "sosis" in teks:
        return "Sosis"
    if "bakso" in teks:
        return "Bakso"
    if "french fries" in teks or "kentang" in teks:
        return "Kentang"
    if any(k in teks for k in ["burger", "patty", "beef", "chicken", "wings", "sempol", "gentuk"]):
        return "Olahan Daging & Ayam"
    if any(k in teks for k in ["ikan", "tempura", "scallop", "soki", "ilm"]):
        return "Olahan Ikan"
    return "Frozen Food"


def parse_tanggal_aman(series: pd.Series, fmt_keluar: str) -> pd.Series:
    """Mengonversi tanggal campuran (YYYY-MM-DD dan dd/mm/YYYY) dengan aman."""
    s = series.astype(str).str.strip()
    dt = pd.Series(pd.NaT, index=s.index, dtype="datetime64[ns]")

    mask_iso = s.str.match(r"^\d{4}-\d{2}-\d{2}(?:\s+\d{2}:\d{2}:\d{2})?$")
    if mask_iso.any():
        dt.loc[mask_iso] = pd.to_datetime(s.loc[mask_iso], format="mixed", errors="coerce")

    mask_sisa = dt.isna()
    if mask_sisa.any():
        dt.loc[mask_sisa] = pd.to_datetime(
            s.loc[mask_sisa], dayfirst=True, format="mixed", errors="coerce"
        )

    return dt.dt.strftime(fmt_keluar)


# ------------------------------------------------------------------------------
# 2. MEMBACA MASTER PRODUK DARI dataasli.xlsx
# ------------------------------------------------------------------------------
raw_xl = pd.read_excel(EXCEL_ASLI_PATH, sheet_name=SHEET_ASLI, header=5, engine="openpyxl")
df_xl = raw_xl.dropna(subset=["Nama Produk"]).copy().reset_index(drop=True)

produk_rows = []
for idx, r in df_xl.iterrows():
    pid = f"P{idx + 1:03d}"
    nama = str(r["Nama Produk"]).strip()
    brand = str(r["Supplier / Kategori"]).strip()
    kategori = infer_kategori(nama, brand)
    harga_jual = int(r["Harga jual "])
    harga_beli_asli = int(r["Pack / Harga Beli "])

    produk_rows.append({
        "id_produk": pid,
        "nama_produk": nama,
        "brand": brand,
        "kategori": kategori,
        "satuan_stok": "Pack",
        "harga_jual": harga_jual,
        "_harga_beli_asli": harga_beli_asli,
    })

df_meta = pd.DataFrame(produk_rows)
produk_out = df_meta[["id_produk", "nama_produk", "brand", "kategori", "satuan_stok", "harga_jual"]].copy()

# ------------------------------------------------------------------------------
# 3. MEMBUAT BARANG MASUK (STOK AWAL + PEMBELIAN BERKALA)
# ------------------------------------------------------------------------------
data_bm = []
batches = []
no_bm = 1
no_pb = 1

for _, row in df_meta.iterrows():
    pid = row["id_produk"]
    qty_awal = int(np.random.randint(20, 35))
    tgl_exp = (TANGGAL_MULAI + pd.Timedelta(days=int(np.random.randint(55, 150)))).date()
    bm_id = f"BM{no_bm:04d}"

    data_bm.append({
        "id_barang_masuk": bm_id,
        "id_pembelian": "",
        "tanggal_masuk": TANGGAL_MULAI.strftime("%Y-%m-%d"),
        "id_produk": pid,
        "jenis_penerimaan": "Stok Awal",
        "jumlah_masuk": qty_awal,
        "satuan_stok": "Pack",
        "harga_beli_satuan": int(row["_harga_beli_asli"]),
        "tanggal_kedaluwarsa": tgl_exp.strftime("%Y-%m-%d"),
    })
    batches.append({
        "id_barang_masuk": bm_id,
        "id_produk": pid,
        "tanggal_masuk": TANGGAL_MULAI.date(),
        "tanggal_kedaluwarsa": tgl_exp,
        "jumlah_masuk": qty_awal,
        "sisa_stok": qty_awal,
    })
    no_bm += 1

tgl_beli_list = pd.date_range(
    start=TANGGAL_MULAI + pd.Timedelta(days=5),
    end=TANGGAL_AKHIR,
    freq="5D",
)

for tgl_beli in tgl_beli_list:
    pb_id = f"PB{no_pb:03d}"
    n_items = int(np.random.randint(14, 24))
    terpilih = df_meta.sample(n=n_items, replace=False)

    for _, row in terpilih.iterrows():
        pid = row["id_produk"]
        qty_m = int(np.random.randint(12, 24))
        tgl_exp = (tgl_beli + pd.Timedelta(days=int(np.random.randint(55, 150)))).date()
        bm_id = f"BM{no_bm:04d}"

        data_bm.append({
            "id_barang_masuk": bm_id,
            "id_pembelian": pb_id,
            "tanggal_masuk": tgl_beli.strftime("%Y-%m-%d"),
            "id_produk": pid,
            "jenis_penerimaan": "Pembelian",
            "jumlah_masuk": qty_m,
            "satuan_stok": "Pack",
            "harga_beli_satuan": int(row["_harga_beli_asli"]),
            "tanggal_kedaluwarsa": tgl_exp.strftime("%Y-%m-%d"),
        })
        batches.append({
            "id_barang_masuk": bm_id,
            "id_produk": pid,
            "tanggal_masuk": tgl_beli.date(),
            "tanggal_kedaluwarsa": tgl_exp,
            "jumlah_masuk": qty_m,
            "sisa_stok": qty_m,
        })
        no_bm += 1
    no_pb += 1

# ------------------------------------------------------------------------------
# 4. SIMULASI HARIAN KRONOLOGIS (FEFO MURNI) & PENYESUAIAN STOK
# ------------------------------------------------------------------------------
bobot = np.random.lognormal(mean=0.0, sigma=0.85, size=len(df_meta))
prob = bobot / bobot.sum()


def alokasi_fefo(id_produk: str, jumlah_diminta: int, tgl_dt: datetime) -> list[dict]:
    """Mengambil stok dari batch aktif dengan tanggal kedaluwarsa paling awal terlebih dahulu."""
    sisa = jumlah_diminta
    hasil = []
    tgl_cek = tgl_dt.date()

    tersedia = [
        b for b in batches
        if (
            b["id_produk"] == id_produk
            and b["tanggal_masuk"] <= tgl_cek
            and b["tanggal_kedaluwarsa"] >= tgl_cek
            and b["sisa_stok"] > 0
        )
    ]
    tersedia.sort(key=lambda x: (x["tanggal_kedaluwarsa"], x["tanggal_masuk"], x["id_barang_masuk"]))

    for b in tersedia:
        if sisa <= 0:
            break
        ambil = min(b["sisa_stok"], sisa)
        b["sisa_stok"] -= ambil
        sisa -= ambil
        hasil.append({"id_barang_masuk": b["id_barang_masuk"], "jumlah_diambil": ambil})

    return hasil


def buat_waktu_dari_detik(tgl_pd: pd.Timestamp, detik_dari_tengah_malam: int) -> datetime:
    return datetime(tgl_pd.year, tgl_pd.month, tgl_pd.day) + timedelta(seconds=detik_dari_tengah_malam)


data_jual = []
data_ps = []
no_trx = 1
no_det = 1
no_ps = 1

for tgl in pd.date_range(TANGGAL_MULAI, TANGGAL_AKHIR):
    tgl_curr = tgl.date()

    # A. Keluarkan batch yang sudah melewati tanggal kedaluwarsa sebelum hari ini
    for b in batches:
        if b["tanggal_masuk"] <= tgl_curr and b["tanggal_kedaluwarsa"] < tgl_curr and b["sisa_stok"] > 0:
            qty_exp = b["sisa_stok"]
            b["sisa_stok"] = 0
            w_exp = buat_waktu_dari_detik(tgl, int(np.random.randint(8 * 3600, 9 * 3600 + 1800)))
            data_ps.append({
                "id_pergerakan_stok": f"PS{no_ps:05d}",
                "tanggal": w_exp.strftime("%Y-%m-%d %H:%M:%S"),
                "id_produk": b["id_produk"],
                "id_barang_masuk": b["id_barang_masuk"],
                "jenis_pergerakan": "Kedaluwarsa",
                "jumlah": qty_exp,
                "satuan_stok": "Pack",
                "keterangan": "Produk melewati tanggal kedaluwarsa",
            })
            no_ps += 1

    # B. Transaksi penjualan harian secara kronologis (08:00 - 21:00)
    faktor_hari = float(np.random.choice([0.7, 1.0, 1.35, 1.6], p=[0.2, 0.4, 0.25, 0.15]))
    n_trx = max(3, int(round(np.random.randint(5, 10) * faktor_hari)))
    detik_trx_terurut = sorted(int(np.random.randint(8 * 3600, 21 * 3600)) for _ in range(n_trx))

    for sec in detik_trx_terurut:
        trx_id = f"TRX{no_trx:05d}"
        w_trx = buat_waktu_dari_detik(tgl, sec)
        is_kulakan = np.random.random() < 0.30
        n_item = int(np.random.randint(2, 6)) if is_kulakan else int(np.random.randint(1, 4))
        idxs = np.random.choice(len(df_meta), size=min(n_item, len(df_meta)), replace=False, p=prob)

        ada_item = False
        for idx in idxs:
            rp = df_meta.iloc[idx]
            pid = rp["id_produk"]
            minta = int(np.random.randint(5, 18)) if is_kulakan else int(np.random.randint(1, 5))

            for al in alokasi_fefo(pid, minta, w_trx):
                data_jual.append({
                    "id_detail_penjualan": f"D{no_det:06d}",
                    "id_transaksi": trx_id,
                    "tanggal_transaksi": w_trx.strftime("%Y-%m-%d %H:%M:%S"),
                    "id_produk": pid,
                    "id_barang_masuk": al["id_barang_masuk"],
                    "jumlah_terjual": al["jumlah_diambil"],
                    "satuan_terjual": rp["satuan_stok"],
                    "harga_jual_satuan": int(rp["harga_jual"]),
                })
                no_det += 1
                ada_item = True

        if ada_item:
            no_trx += 1

    # C. Penyesuaian barang rusak / cacat (~16% per hari)
    if np.random.random() < 0.16:
        idx_r = int(np.random.randint(0, len(df_meta)))
        rp = df_meta.iloc[idx_r]
        pid_r = rp["id_produk"]
        jenis_ps = str(np.random.choice(["Barang Rusak", "Produk Cacat"]))
        ket_ps = "Kemasan rusak atau bocor saat penyimpanan" if jenis_ps == "Barang Rusak" else "Kondisi produk tidak layak jual"
        w_ps = buat_waktu_dari_detik(tgl, int(np.random.randint(13 * 3600, 18 * 3600 + 1800)))
        for al in alokasi_fefo(pid_r, int(np.random.randint(1, 3)), w_ps):
            data_ps.append({
                "id_pergerakan_stok": f"PS{no_ps:05d}",
                "tanggal": w_ps.strftime("%Y-%m-%d %H:%M:%S"),
                "id_produk": pid_r,
                "id_barang_masuk": al["id_barang_masuk"],
                "jenis_pergerakan": jenis_ps,
                "jumlah": al["jumlah_diambil"],
                "satuan_stok": "Pack",
                "keterangan": ket_ps,
            })
            no_ps += 1

barang_masuk_out = pd.DataFrame(data_bm)
penjualan_out = pd.DataFrame(data_jual)
penyesuaian_out = pd.DataFrame(data_ps)

# ------------------------------------------------------------------------------
# 5. STANDARDISASI & PENYIMPANAN FILE CSV
# ------------------------------------------------------------------------------
produk_out["nama_produk"] = (
    produk_out["nama_produk"].astype(str).str.replace(r"\s+", " ", regex=True).str.strip()
)
produk_out["brand"] = (
    produk_out["brand"].astype(str).str.replace(r"\s+", " ", regex=True).str.strip()
)

barang_masuk_out["tanggal_masuk"] = parse_tanggal_aman(barang_masuk_out["tanggal_masuk"], "%Y-%m-%d")
barang_masuk_out["tanggal_kedaluwarsa"] = parse_tanggal_aman(barang_masuk_out["tanggal_kedaluwarsa"], "%Y-%m-%d")

if len(penjualan_out) > 0:
    penjualan_out["tanggal_transaksi"] = parse_tanggal_aman(penjualan_out["tanggal_transaksi"], "%Y-%m-%d %H:%M:%S")
if len(penyesuaian_out) > 0:
    penyesuaian_out["tanggal"] = parse_tanggal_aman(penyesuaian_out["tanggal"], "%Y-%m-%d %H:%M:%S")
    penyesuaian_out["keterangan"] = (
        penyesuaian_out["keterangan"].replace("", pd.NA).fillna("Tidak ada catatan tambahan")
    )

produk_out.to_csv(OUTPUT_DIR / "produk.csv", index=False, encoding="utf-8-sig")
barang_masuk_out.to_csv(OUTPUT_DIR / "barang_masuk.csv", index=False, encoding="utf-8-sig")
penjualan_out.to_csv(OUTPUT_DIR / "penjualan.csv", index=False, encoding="utf-8-sig")
penyesuaian_out.to_csv(OUTPUT_DIR / "penyesuaian_stok.csv", index=False, encoding="utf-8-sig")

# ------------------------------------------------------------------------------
# 6. VALIDASI INTEGRITAS DATA, STOK & FEFO
# ------------------------------------------------------------------------------
assert produk_out["id_produk"].is_unique
assert barang_masuk_out["id_barang_masuk"].is_unique
if len(penjualan_out) > 0:
    assert penjualan_out["id_detail_penjualan"].is_unique
    assert set(penjualan_out["id_produk"]).issubset(set(produk_out["id_produk"]))
    assert set(penjualan_out["id_barang_masuk"]).issubset(set(barang_masuk_out["id_barang_masuk"]))
if len(penyesuaian_out) > 0:
    assert penyesuaian_out["id_pergerakan_stok"].is_unique
    assert set(penyesuaian_out["id_produk"]).issubset(set(produk_out["id_produk"]))
    assert set(penyesuaian_out["id_barang_masuk"]).issubset(set(barang_masuk_out["id_barang_masuk"]))

terjual_bm = penjualan_out.groupby("id_barang_masuk")["jumlah_terjual"].sum() if len(penjualan_out) > 0 else pd.Series(dtype=int)
sesuai_bm = penyesuaian_out.groupby("id_barang_masuk")["jumlah"].sum() if len(penyesuaian_out) > 0 else pd.Series(dtype=int)

cek = barang_masuk_out[["id_barang_masuk", "id_produk", "jumlah_masuk"]].copy()
cek["terjual"] = cek["id_barang_masuk"].map(terjual_bm).fillna(0).astype(int)
cek["penyesuaian"] = cek["id_barang_masuk"].map(sesuai_bm).fillna(0).astype(int)
cek["sisa_batch"] = cek["jumlah_masuk"] - cek["terjual"] - cek["penyesuaian"]
assert (cek["sisa_batch"] >= 0).all(), f"Ada batch minus:\n{cek[cek['sisa_batch'] < 0]}"

bm_in_map = dict(zip(barang_masuk_out["id_barang_masuk"], pd.to_datetime(barang_masuk_out["tanggal_masuk"])))
if len(penjualan_out) > 0:
    assert (pd.to_datetime(penjualan_out["tanggal_transaksi"]) >= penjualan_out["id_barang_masuk"].map(bm_in_map)).all()

bm_exp_map = dict(zip(barang_masuk_out["id_barang_masuk"], pd.to_datetime(barang_masuk_out["tanggal_kedaluwarsa"])))
bm_pid_map = dict(zip(barang_masuk_out["id_barang_masuk"], barang_masuk_out["id_produk"]))
rem = dict(zip(barang_masuk_out["id_barang_masuk"], barang_masuk_out["jumlah_masuk"]))

ev_frames = []
if len(penjualan_out) > 0:
    ev_frames.append(pd.DataFrame({
        "dt": pd.to_datetime(penjualan_out["tanggal_transaksi"]),
        "pid": penjualan_out["id_produk"],
        "bid": penjualan_out["id_barang_masuk"],
        "qty": penjualan_out["jumlah_terjual"],
        "kind": "JUAL",
        "seq": penjualan_out.index,
    }))
if len(penyesuaian_out) > 0:
    ev_frames.append(pd.DataFrame({
        "dt": pd.to_datetime(penyesuaian_out["tanggal"]),
        "pid": penyesuaian_out["id_produk"],
        "bid": penyesuaian_out["id_barang_masuk"],
        "qty": penyesuaian_out["jumlah"],
        "kind": penyesuaian_out["jenis_pergerakan"],
        "seq": penyesuaian_out.index + len(penjualan_out),
    }))

if ev_frames:
    ev_all = pd.concat(ev_frames, ignore_index=True).sort_values(["dt", "seq"]).reset_index(drop=True)
    pelanggaran_fefo = 0
    for _, r in ev_all.iterrows():
        bid, pid, d_ev = r["bid"], r["pid"], r["dt"].date()
        if r["kind"] == "Kedaluwarsa":
            rem[bid] -= int(r["qty"])
            continue
        u_exp = bm_exp_map[bid].date()
        for obid, orem in rem.items():
            if obid != bid and orem > 0 and bm_pid_map[obid] == pid:
                if bm_in_map[obid].date() <= d_ev and bm_exp_map[obid].date() >= d_ev and bm_exp_map[obid].date() < u_exp:
                    pelanggaran_fefo += 1
        rem[bid] -= int(r["qty"])

    assert pelanggaran_fefo == 0, f"Ditemukan {pelanggaran_fefo} pelanggaran FEFO!"

stok_produk = cek.groupby("id_produk")["sisa_batch"].sum()

print("=" * 60)
print("SUKSES: DATASET ASLI TERVALIDASI (0 MINUS, 0 PELANGGARAN FEFO)")
print("=" * 60)
print(f"Total produk unik           : {len(produk_out)}")
print(f"Total batch barang masuk    : {len(barang_masuk_out)}")
print(f"Total transaksi unik        : {penjualan_out['id_transaksi'].nunique() if len(penjualan_out) > 0 else 0}")
print(f"Total baris detail jual     : {len(penjualan_out)}")
print(f"Total baris penyesuaian     : {len(penyesuaian_out)}")
print(f"Total sisa stok seluruh sku : {int(stok_produk.sum())} Pack")
print("=" * 60)