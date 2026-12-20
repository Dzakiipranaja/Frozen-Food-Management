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
# 1. KONFIGURASI PERIODE & DIREKTORI OUTPUT
# ------------------------------------------------------------------------------
BASE_DIR = Path(__file__).resolve().parent
TANGGAL_MULAI = pd.Timestamp("2026-10-01")
TANGGAL_AKHIR = pd.Timestamp("2026-12-09")

OUTPUT_DIR = BASE_DIR / "dataset_dummy"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# ------------------------------------------------------------------------------
# 2. MASTER DATA PRODUK DUMMY
# ------------------------------------------------------------------------------
produk_dummy = [
    ("Dumpling Keju", "Cedea", "Dumpling", 25000),
    ("Dumpling Ayam", "Cedea", "Dumpling", 25000),
    ("Dumpling Cheese", "Jafpa", "Dumpling", 23000),
    ("Dumpling Chicken", "Jafpa", "Dumpling", 23000),
    ("Nugget Ayam", "Cedea", "Nugget", 30000),
    ("Nugget Ayam", "Belfoods", "Nugget", 28000),
    ("Nugget Stik", "Fiesta", "Nugget", 32000),
    ("Sosis Ayam", "Belfoods", "Sosis", 20000),
    ("Sosis Sapi", "Kanzler", "Sosis", 35000),
    ("Sosis Mini", "Champ", "Sosis", 22000),
    ("Bakso Sapi", "Cedea", "Bakso", 27000),
    ("Bakso Ikan", "Cedea", "Bakso", 26000),
    ("Bakso Ayam", "Fiesta", "Bakso", 28000),
    ("Tempura", "Cedea", "Olahan Ikan", 25000),
    ("Scallop", "Cedea", "Olahan Ikan", 27000),
    ("Crab Stick", "Cedea", "Olahan Ikan", 26000),
    ("Fish Roll", "Cedea", "Olahan Ikan", 25000),
    ("Chikuwa", "Cedea", "Olahan Ikan", 28000),
    ("Otak-Otak", "Cedea", "Olahan Ikan", 24000),
    ("Chicken Karage", "Fiesta", "Olahan Ayam", 35000),
    ("Chicken Pok Pok", "Fiesta", "Olahan Ayam", 33000),
    ("Kaki Naga", "Champ", "Olahan Ayam", 28000),
    ("Kentang Goreng", "Fiesta", "Kentang", 30000),
    ("Kentang Shoestring", "So Good", "Kentang", 32000),
    ("Kulit Lumpia", "Finna", "Kulit Olahan", 18000),
    ("Roti Burger", "Sari Roti", "Roti", 22000),
    ("Roti Maryam", "Maryam Jaya", "Roti", 25000),
    ("Daging Burger", "Kanzler", "Olahan Daging", 38000),
    ("Beef Patty", "Bernardi", "Olahan Daging", 40000),
    ("Chicken Wings", "So Good", "Olahan Ayam", 37000),
    ("Nugget Dino", "So Good", "Nugget", 31000),
    ("Nugget Crispy", "Belfoods", "Nugget", 29000),
    ("Sosis Bratwurst", "Kanzler", "Sosis", 39000),
    ("Sosis Cocktail", "Champ", "Sosis", 24000),
    ("Bakso Udang", "Cedea", "Bakso", 28000),
    ("Bakso Keju", "Fiesta", "Bakso", 32000),
    ("Bakso Salmon", "Cedea", "Bakso", 30000),
    ("Fish Nugget", "Cedea", "Olahan Ikan", 26000),
    ("Surimi Stick", "Cedea", "Olahan Ikan", 27000),
    ("Ekado", "Cedea", "Olahan Ikan", 29000),
    ("Kornet Sapi", "Bernardi", "Olahan Daging", 26000),
    ("Smoked Beef", "Bernardi", "Olahan Daging", 42000),
    ("Chicken Strip", "Fiesta", "Olahan Ayam", 34000),
    ("Chicken Nugget Stick", "So Good", "Nugget", 30000),
    ("Kentang Crinkle Cut", "Fiesta", "Kentang", 31000),
    ("Kentang Wedges", "So Good", "Kentang", 33000),
    ("Pangsit Goreng", "Finna", "Kulit Olahan", 19000),
    ("Kulit Dimsum", "Finna", "Kulit Olahan", 17000),
    ("Dimsum Ayam", "Cedea", "Dumpling", 28000),
    ("Gyoza Ayam", "Jafpa", "Dumpling", 27000),
    ("Roti Hotdog", "Sari Roti", "Roti", 23000),
    ("Cireng Frozen", "Maryam Jaya", "Olahan Tepung", 16000),
    ("Tahu Bakso Frozen", "Maju Mapan", "Bakso", 22000),
    ("Pempek Frozen", "Cedea", "Olahan Ikan", 29000),
    ("Samosa Daging", "Bernardi", "Olahan Daging", 27000)
]

produk_df = pd.DataFrame([
    {
        "id_produk": f"P{idx:03d}",
        "nama_produk": nama,
        "brand": brand,
        "kategori": kategori,
        "satuan_stok": "Pack",
        "harga_jual": harga_jual,
    }
    for idx, (nama, brand, kategori, harga_jual) in enumerate(produk_dummy, start=1)
])

# ------------------------------------------------------------------------------
# 3. BARANG MASUK & BATCH AWAL (barang_masuk.csv)
# ------------------------------------------------------------------------------
data_barang_masuk = []
daftar_batch = []

no_batch = 1
no_pembelian = 1

for _, row in produk_df.iterrows():
    qty_awal = int(np.random.randint(25, 55))
    tgl_exp = TANGGAL_MULAI + pd.Timedelta(days=int(np.random.randint(35, 165)))
    harga_beli = int(round((row["harga_jual"] * np.random.uniform(0.65, 0.80)) / 500) * 500)
    id_batch = f"BM{no_batch:04d}"

    data_barang_masuk.append({
        "id_barang_masuk": id_batch,
        "id_pembelian": "",
        "tanggal_masuk": TANGGAL_MULAI.strftime("%Y-%m-%d"),
        "id_produk": row["id_produk"],
        "jenis_penerimaan": "Stok Awal",
        "jumlah_masuk": qty_awal,
        "satuan_stok": row["satuan_stok"],
        "harga_beli_satuan": harga_beli,
        "tanggal_kedaluwarsa": tgl_exp.strftime("%Y-%m-%d"),
    })

    daftar_batch.append({
        "id_barang_masuk": id_batch,
        "id_produk": row["id_produk"],
        "tanggal_masuk": TANGGAL_MULAI.date(),
        "tanggal_kedaluwarsa": tgl_exp.date(),
        "sisa_stok": qty_awal,
    })
    no_batch += 1

tanggal_beli_list = pd.date_range(
    start=TANGGAL_MULAI + pd.Timedelta(days=4),
    end=TANGGAL_AKHIR,
    freq="5D",
)

for tgl_beli in tanggal_beli_list:
    id_pb = f"PB{no_pembelian:03d}"
    jumlah_item_beli = int(np.random.randint(16, 30))
    produk_terpilih = produk_df.sample(n=jumlah_item_beli, replace=False)

    for _, row in produk_terpilih.iterrows():
        qty_masuk = int(np.random.randint(18, 45))
        harga_beli = int(round((row["harga_jual"] * np.random.uniform(0.65, 0.80)) / 500) * 500)
        tgl_exp = tgl_beli + pd.Timedelta(days=int(np.random.randint(30, 160)))
        id_batch = f"BM{no_batch:04d}"

        data_barang_masuk.append({
            "id_barang_masuk": id_batch,
            "id_pembelian": id_pb,
            "tanggal_masuk": tgl_beli.strftime("%Y-%m-%d"),
            "id_produk": row["id_produk"],
            "jenis_penerimaan": "Pembelian",
            "jumlah_masuk": qty_masuk,
            "satuan_stok": row["satuan_stok"],
            "harga_beli_satuan": harga_beli,
            "tanggal_kedaluwarsa": tgl_exp.strftime("%Y-%m-%d"),
        })

        daftar_batch.append({
            "id_barang_masuk": id_batch,
            "id_produk": row["id_produk"],
            "tanggal_masuk": tgl_beli.date(),
            "tanggal_kedaluwarsa": tgl_exp.date(),
            "sisa_stok": qty_masuk,
        })
        no_batch += 1

    no_pembelian += 1

barang_masuk_df = pd.DataFrame(data_barang_masuk)

# ------------------------------------------------------------------------------
# 4. SIMULASI HARIAN: KEDALUWARSA, PENJUALAN (FEFO), & PENYESUAIAN STOK
# ------------------------------------------------------------------------------
data_penjualan = []
data_penyesuaian = []

no_trx = 1
no_detail = 1
no_ps = 1

bobot_produk = np.random.lognormal(mean=0.0, sigma=0.85, size=len(produk_df))
prob_produk = bobot_produk / bobot_produk.sum()


def alokasi_fefo(id_produk: str, jumlah_diminta: int, waktu_kejadian: datetime) -> list[dict]:
    """Mengambil stok dari batch aktif dengan tanggal kedaluwarsa paling awal."""
    sisa_butuh = jumlah_diminta
    hasil = []

    batch_aktif = [
        b for b in daftar_batch
        if (
            b["id_produk"] == id_produk
            and b["tanggal_masuk"] <= waktu_kejadian.date()
            and b["tanggal_kedaluwarsa"] >= waktu_kejadian.date()
            and b["sisa_stok"] > 0
        )
    ]
    batch_aktif.sort(key=lambda x: (x["tanggal_kedaluwarsa"], x["tanggal_masuk"], x["id_barang_masuk"]))

    for b in batch_aktif:
        if sisa_butuh <= 0:
            break
        diambil = min(b["sisa_stok"], sisa_butuh)
        b["sisa_stok"] -= diambil
        sisa_butuh -= diambil
        hasil.append({
            "id_barang_masuk": b["id_barang_masuk"],
            "jumlah_diambil": diambil,
        })

    return hasil


def buat_waktu_acak(tanggal_pd: pd.Timestamp, jam_mulai: str = "08:00", jam_selesai: str = "21:00") -> datetime:
    """Menghasilkan timestamp acak di rentang jam operasional toko."""
    awal = datetime.combine(tanggal_pd.date(), datetime.strptime(jam_mulai, "%H:%M").time())
    akhir = datetime.combine(tanggal_pd.date(), datetime.strptime(jam_selesai, "%H:%M").time())
    detik_acak = int(np.random.randint(0, int((akhir - awal).total_seconds()) + 1))
    return awal + timedelta(seconds=detik_acak)


def catat_penyesuaian(id_produk: str, jumlah: int, waktu_ps: datetime, jenis: str, keterangan: str):
    """Mencatat barang keluar non-penjualan dengan alokasi FEFO."""
    global no_ps
    for alokasi in alokasi_fefo(id_produk, jumlah, waktu_ps):
        data_penyesuaian.append({
            "id_pergerakan_stok": f"PS{no_ps:05d}",
            "tanggal": waktu_ps.strftime("%Y-%m-%d %H:%M:%S"),
            "id_produk": id_produk,
            "id_barang_masuk": alokasi["id_barang_masuk"],
            "jenis_pergerakan": jenis,
            "jumlah": alokasi["jumlah_diambil"],
            "satuan_stok": "Pack",
            "keterangan": keterangan,
        })
        no_ps += 1


for tanggal in pd.date_range(TANGGAL_MULAI, TANGGAL_AKHIR):
    # A. Keluarkan batch yang sudah melewati tanggal kedaluwarsa
    for b in daftar_batch:
        if (
            b["tanggal_masuk"] <= tanggal.date()
            and b["tanggal_kedaluwarsa"] < tanggal.date()
            and b["sisa_stok"] > 0
        ):
            qty_exp = b["sisa_stok"]
            b["sisa_stok"] = 0
            waktu_exp = buat_waktu_acak(tanggal, "08:00", "09:30")
            data_penyesuaian.append({
                "id_pergerakan_stok": f"PS{no_ps:05d}",
                "tanggal": waktu_exp.strftime("%Y-%m-%d %H:%M:%S"),
                "id_produk": b["id_produk"],
                "id_barang_masuk": b["id_barang_masuk"],
                "jenis_pergerakan": "Kedaluwarsa",
                "jumlah": qty_exp,
                "satuan_stok": "Pack",
                "keterangan": "Produk melewati tanggal kedaluwarsa",
            })
            no_ps += 1

    # B. Simulasi transaksi penjualan harian
    faktor_hari = float(np.random.choice([0.7, 1.0, 1.35, 1.6], p=[0.2, 0.4, 0.25, 0.15]))
    jumlah_trx = max(3, int(round(np.random.randint(5, 10) * faktor_hari)))

    for _ in range(jumlah_trx):
        id_trx = f"TRX{no_trx:05d}"
        waktu_trx = buat_waktu_acak(tanggal, "08:00", "21:00")

        is_kulakan = np.random.random() < 0.30
        jumlah_jenis = int(np.random.randint(2, 6)) if is_kulakan else int(np.random.randint(1, 4))

        idx_produk = np.random.choice(
            len(produk_df),
            size=min(jumlah_jenis, len(produk_df)),
            replace=False,
            p=prob_produk,
        )

        ada_item_tercatat = False
        for idx in idx_produk:
            row_p = produk_df.iloc[idx]
            qty_diminta = int(np.random.randint(5, 21)) if is_kulakan else int(np.random.randint(1, 5))

            alokasi_list = alokasi_fefo(row_p["id_produk"], qty_diminta, waktu_trx)
            for alok in alokasi_list:
                data_penjualan.append({
                    "id_detail_penjualan": f"D{no_detail:06d}",
                    "id_transaksi": id_trx,
                    "tanggal_transaksi": waktu_trx.strftime("%Y-%m-%d %H:%M:%S"),
                    "id_produk": row_p["id_produk"],
                    "id_barang_masuk": alok["id_barang_masuk"],
                    "jumlah_terjual": alok["jumlah_diambil"],
                    "satuan_terjual": row_p["satuan_stok"],
                    "harga_jual_satuan": row_p["harga_jual"],
                })
                no_detail += 1
                ada_item_tercatat = True

        if ada_item_tercatat:
            no_trx += 1

    # C. Penyesuaian stok barang rusak / cacat (~18% peluang per hari)
    if np.random.random() < 0.18:
        idx_rusak = int(np.random.randint(0, len(produk_df)))
        row_rusak = produk_df.iloc[idx_rusak]
        jenis_ps = str(np.random.choice(["Barang Rusak", "Produk Cacat"]))
        ket_ps = (
            "Kemasan rusak atau bocor saat penyimpanan"
            if jenis_ps == "Barang Rusak"
            else "Kondisi produk tidak layak jual"
        )
        waktu_ps = buat_waktu_acak(tanggal, "13:00", "18:30")
        catat_penyesuaian(
            id_produk=row_rusak["id_produk"],
            jumlah=int(np.random.randint(1, 4)),
            waktu_ps=waktu_ps,
            jenis=jenis_ps,
            keterangan=ket_ps,
        )

penjualan_df = pd.DataFrame(data_penjualan).sort_values("tanggal_transaksi").reset_index(drop=True)
penyesuaian_df = pd.DataFrame(data_penyesuaian).sort_values("tanggal").reset_index(drop=True)

# ------------------------------------------------------------------------------
# 5. STANDARDISASI & PENYIMPANAN FILE CSV
# ------------------------------------------------------------------------------
def rapikan_teks(df: pd.DataFrame, kolom: list[str], title_case_cols: list[str] | None = None) -> pd.DataFrame:
    out = df.copy()
    title_set = set(title_case_cols or [])
    for col in kolom:
        if col in out.columns:
            out[col] = (
                out[col]
                .astype(str)
                .str.replace(r"\s+", " ", regex=True)
                .str.strip()
            )
            out.loc[out[col].isin(["", "nan", "None", "NaN"]), col] = pd.NA
            if col in title_set:
                mask = out[col].notna()
                out.loc[mask, col] = out.loc[mask, col].str.title()
    return out


produk_out = rapikan_teks(
    produk_df,
    ["id_produk", "nama_produk", "brand", "kategori", "satuan_stok"],
    title_case_cols=["nama_produk", "brand", "kategori"],
).drop_duplicates(subset=["id_produk"]).reset_index(drop=True)

barang_masuk_out = rapikan_teks(
    barang_masuk_df,
    ["id_barang_masuk", "id_pembelian", "id_produk", "jenis_penerimaan", "satuan_stok"],
).drop_duplicates(subset=["id_barang_masuk"]).reset_index(drop=True)

barang_masuk_out["tanggal_masuk"] = pd.to_datetime(
    barang_masuk_out["tanggal_masuk"], format="mixed", errors="coerce"
).dt.strftime("%Y-%m-%d")

barang_masuk_out["tanggal_kedaluwarsa"] = pd.to_datetime(
    barang_masuk_out["tanggal_kedaluwarsa"], format="mixed", errors="coerce"
).dt.strftime("%Y-%m-%d")

penjualan_out = rapikan_teks(
    penjualan_df,
    ["id_detail_penjualan", "id_transaksi", "id_produk", "id_barang_masuk", "satuan_terjual"],
).drop_duplicates(subset=["id_detail_penjualan"]).reset_index(drop=True)

penjualan_out["tanggal_transaksi"] = pd.to_datetime(
    penjualan_out["tanggal_transaksi"], format="mixed", errors="coerce"
).dt.strftime("%Y-%m-%d %H:%M:%S")

penyesuaian_out = rapikan_teks(
    penyesuaian_df,
    ["id_pergerakan_stok", "id_produk", "id_barang_masuk", "jenis_pergerakan", "satuan_stok", "keterangan"],
).drop_duplicates(subset=["id_pergerakan_stok"]).reset_index(drop=True)

penyesuaian_out["tanggal"] = pd.to_datetime(
    penyesuaian_out["tanggal"], format="mixed", errors="coerce"
).dt.strftime("%Y-%m-%d %H:%M:%S")

penyesuaian_out["keterangan"] = penyesuaian_out["keterangan"].fillna("Tidak ada catatan tambahan")

produk_out.to_csv(OUTPUT_DIR / "produk.csv", index=False, encoding="utf-8-sig")
barang_masuk_out.to_csv(OUTPUT_DIR / "barang_masuk.csv", index=False, encoding="utf-8-sig")
penjualan_out.to_csv(OUTPUT_DIR / "penjualan.csv", index=False, encoding="utf-8-sig")
penyesuaian_out.to_csv(OUTPUT_DIR / "penyesuaian_stok.csv", index=False, encoding="utf-8-sig")

# ------------------------------------------------------------------------------
# 6. VALIDASI INTEGRITAS DATA & STOK
# ------------------------------------------------------------------------------
assert produk_out["id_produk"].is_unique
assert barang_masuk_out["id_barang_masuk"].is_unique
assert penjualan_out["id_detail_penjualan"].is_unique
assert penyesuaian_out["id_pergerakan_stok"].is_unique

assert set(penjualan_out["id_produk"]).issubset(set(produk_out["id_produk"]))
assert set(barang_masuk_out["id_produk"]).issubset(set(produk_out["id_produk"]))
assert set(penjualan_out["id_barang_masuk"]).issubset(set(produk_out["id_produk"]) if False else set(barang_masuk_out["id_barang_masuk"]))
assert set(penyesuaian_out["id_barang_masuk"]).issubset(set(barang_masuk_out["id_barang_masuk"]))

terjual_bm = penjualan_out.groupby("id_barang_masuk")["jumlah_terjual"].sum()
sesuai_bm = penyesuaian_out.groupby("id_barang_masuk")["jumlah"].sum()

cek_stok = barang_masuk_out[["id_barang_masuk", "jumlah_masuk"]].copy()
cek_stok["terjual"] = cek_stok["id_barang_masuk"].map(terjual_bm).fillna(0).astype(int)
cek_stok["penyesuaian"] = cek_stok["id_barang_masuk"].map(sesuai_bm).fillna(0).astype(int)
cek_stok["sisa"] = cek_stok["jumlah_masuk"] - cek_stok["terjual"] - cek_stok["penyesuaian"]

assert (cek_stok["sisa"] >= 0).all(), "Terdapat sisa stok negatif!"

print("=" * 60)
print("SUKSES: DATASET DUMMY 55 PRODUK TERVALIDASI")
print("=" * 60)
print(f"Rincian produk               : {produk_out['kategori'].value_counts().to_dict()}")
print(f"Total produk unik            : {len(produk_out)}")
print(f"Total batch barang masuk     : {len(barang_masuk_out)}")
print(f"Total transaksi unik         : {penjualan_out['id_transaksi'].nunique()}")
print(f"Total baris detail penjualan : {len(penjualan_out)}")
print(f"Total baris penyesuaian stok : {len(penyesuaian_out)}")
print(f"Total sisa stok seluruh batch: {cek_stok['sisa'].sum()} Pack")
print("=" * 60)