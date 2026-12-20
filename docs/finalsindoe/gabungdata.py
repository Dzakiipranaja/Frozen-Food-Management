from pathlib import Path
import pandas as pd

BASE_DIR = Path(__file__).resolve().parent if "__file__" in globals() else Path(".")

DUMMY_DIR = BASE_DIR / "dataset_dummy"
ASLI_DIR = BASE_DIR / "dataset_asli"
GABUNGAN_DIR = BASE_DIR / "dataset_gabungan"
GABUNGAN_DIR.mkdir(parents=True, exist_ok=True)


def baca_sumber(folder: Path, tag_internal: str) -> dict[str, pd.DataFrame]:
    """Membaca 4 tabel CSV dari satu sumber dengan penanda internal sementara."""
    produk = pd.read_csv(folder / "produk.csv")
    bm = pd.read_csv(folder / "barang_masuk.csv")
    jual = pd.read_csv(folder / "penjualan.csv")
    ps = pd.read_csv(folder / "penyesuaian_stok.csv")

    for df in (produk, bm, jual, ps):
        if len(df) > 0:
            df["_src"] = tag_internal

    return {"produk": produk, "barang_masuk": bm, "penjualan": jual, "penyesuaian": ps}


# ------------------------------------------------------------------------------
# 1. BACA DATA DUMMY & DATA ASLI
# ------------------------------------------------------------------------------
sumber_dummy = baca_sumber(DUMMY_DIR, "DUM")
sumber_asli = baca_sumber(ASLI_DIR, "ASL")

# ------------------------------------------------------------------------------
# 2. GABUNG & URUTKAN PRODUK A-Z BERDASARKAN NAMA PRODUK, LALU RE-MAP id_produk
# ------------------------------------------------------------------------------
produk_gab = pd.concat(
    [sumber_dummy["produk"], sumber_asli["produk"]],
    ignore_index=True,
)
produk_gab["nama_produk"] = produk_gab["nama_produk"].astype(str).str.replace(r"\s+", " ", regex=True).str.strip()
produk_gab["brand"] = produk_gab["brand"].astype(str).str.replace(r"\s+", " ", regex=True).str.strip()

produk_gab = produk_gab.sort_values(
    by=["nama_produk", "brand", "_src", "id_produk"],
    key=lambda col: col.astype(str).str.lower() if col.name == "nama_produk" else col,
    kind="mergesort",
).reset_index(drop=True)

peta_id_produk: dict[tuple[str, str], str] = {}
id_produk_baru_list: list[str] = []

for idx, row in produk_gab.iterrows():
    pid_baru = f"P{idx + 1:03d}"
    id_produk_baru_list.append(pid_baru)
    peta_id_produk[(str(row["_src"]), str(row["id_produk"]))] = pid_baru

produk_gab["id_produk"] = id_produk_baru_list


def translasi_id_produk(df: pd.DataFrame) -> pd.DataFrame:
    """Memetakan (_src, id_produk lama) ke id_produk baru hasil sort A-Z."""
    out = df.copy()
    if len(out) == 0:
        return out
    out["id_produk"] = [
        peta_id_produk[(str(src), str(pid_lama))]
        for src, pid_lama in zip(out["_src"], out["id_produk"])
    ]
    return out


# ------------------------------------------------------------------------------
# 3. RE-MAP FK id_produk & BUAT PK/FK UNIK PER SUMBER (TANPA BENTROK)
# ------------------------------------------------------------------------------
def siapkan_barang_masuk(bm_df: pd.DataFrame, tag: str) -> tuple[pd.DataFrame, dict[str, str]]:
    out = translasi_id_produk(bm_df)
    if len(out) == 0:
        return out, {}
    bm_lama = out["id_barang_masuk"].astype(str).tolist()
    bm_baru = [f"{tag}-BM{i + 1:04d}" for i in range(len(out))]
    peta_bm = dict(zip(bm_lama, bm_baru))

    out["id_barang_masuk"] = bm_baru
    out["id_pembelian"] = out["id_pembelian"].fillna("").astype(str).apply(
        lambda x: f"{tag}-{x.strip()}" if x.strip() != "" else ""
    )
    return out, peta_bm


def siapkan_penjualan(jual_df: pd.DataFrame, peta_bm: dict[str, str], tag: str) -> pd.DataFrame:
    out = translasi_id_produk(jual_df)
    if len(out) == 0:
        return out

    out["id_barang_masuk"] = out["id_barang_masuk"].astype(str).map(peta_bm)
    out["id_detail_penjualan"] = [f"{tag}-D{i + 1:06d}" for i in range(len(out))]

    trx_lama_unik = {
        trx_lama: f"{tag}-TRX{idx + 1:05d}"
        for idx, trx_lama in enumerate(pd.unique(out["id_transaksi"].astype(str)))
    }
    out["id_transaksi"] = out["id_transaksi"].astype(str).map(trx_lama_unik)
    return out


def siapkan_penyesuaian(ps_df: pd.DataFrame, peta_bm: dict[str, str], tag: str) -> pd.DataFrame:
    out = translasi_id_produk(ps_df)
    if len(out) == 0:
        return out

    out["id_barang_masuk"] = out["id_barang_masuk"].astype(str).map(peta_bm)
    out["id_pergerakan_stok"] = [f"{tag}-PS{i + 1:05d}" for i in range(len(out))]
    return out


bm_dum, peta_bm_dum = siapkan_barang_masuk(sumber_dummy["barang_masuk"], "DUM")
bm_asl, peta_bm_asl = siapkan_barang_masuk(sumber_asli["barang_masuk"], "ASL")

jual_dum = siapkan_penjualan(sumber_dummy["penjualan"], peta_bm_dum, "DUM")
jual_asl = siapkan_penjualan(sumber_asli["penjualan"], peta_bm_asl, "ASL")

ps_dum = siapkan_penyesuaian(sumber_dummy["penyesuaian"], peta_bm_dum, "DUM")
ps_asl = siapkan_penyesuaian(sumber_asli["penyesuaian"], peta_bm_asl, "ASL")

bm_gab = pd.concat([bm_dum, bm_asl], ignore_index=True)
jual_gab = pd.concat([jual_dum, jual_asl], ignore_index=True)
ps_gab = pd.concat([ps_dum, ps_asl], ignore_index=True)

if len(jual_gab) > 0:
    jual_gab = jual_gab.sort_values(["tanggal_transaksi", "id_detail_penjualan"]).reset_index(drop=True)
if len(ps_gab) > 0:
    ps_gab = ps_gab.sort_values(["tanggal", "id_pergerakan_stok"]).reset_index(drop=True)

# Hapus kolom penanda internal sementara agar skema kolom tetap bersih seperti tabel asli
for df in (produk_gab, bm_gab, jual_gab, ps_gab):
    if "_src" in df.columns:
        df.drop(columns=["_src"], inplace=True)

# ------------------------------------------------------------------------------
# 4. VALIDASI KETAT PK, FK, & STOK SEBELUM SIMPAN
# ------------------------------------------------------------------------------
assert produk_gab["id_produk"].is_unique, "PK id_produk tidak unik!"
assert bm_gab["id_barang_masuk"].is_unique, "PK id_barang_masuk tidak unik!"

if len(jual_gab) > 0:
    assert jual_gab["id_detail_penjualan"].is_unique, "PK id_detail_penjualan tidak unik!"
    assert jual_gab["id_produk"].notna().all(), "Ada FK id_produk kosong pada penjualan!"
    assert jual_gab["id_barang_masuk"].notna().all(), "Ada FK id_barang_masuk kosong pada penjualan!"
    assert set(jual_gab["id_produk"]).issubset(set(produk_gab["id_produk"])), "FK id_produk penjualan tidak valid!"
    assert set(jual_gab["id_barang_masuk"]).issubset(set(bm_gab["id_barang_masuk"])), "FK id_barang_masuk penjualan tidak valid!"

if len(ps_gab) > 0:
    assert ps_gab["id_pergerakan_stok"].is_unique, "PK id_pergerakan_stok tidak unik!"
    assert ps_gab["id_produk"].notna().all(), "Ada FK id_produk kosong pada penyesuaian!"
    assert ps_gab["id_barang_masuk"].notna().all(), "Ada FK id_barang_masuk kosong pada penyesuaian!"
    assert set(ps_gab["id_produk"]).issubset(set(produk_gab["id_produk"])), "FK id_produk penyesuaian tidak valid!"
    assert set(ps_gab["id_barang_masuk"]).issubset(set(bm_gab["id_barang_masuk"])), "FK id_barang_masuk penyesuaian tidak valid!"

assert set(bm_gab["id_produk"]).issubset(set(produk_gab["id_produk"])), "FK id_produk barang_masuk tidak valid!"

terjual_bm = jual_gab.groupby("id_barang_masuk")["jumlah_terjual"].sum() if len(jual_gab) > 0 else pd.Series(dtype=int)
sesuai_bm = ps_gab.groupby("id_barang_masuk")["jumlah"].sum() if len(ps_gab) > 0 else pd.Series(dtype=int)

cek_stok = bm_gab[["id_barang_masuk", "id_produk", "jumlah_masuk"]].copy()
cek_stok["terjual"] = cek_stok["id_barang_masuk"].map(terjual_bm).fillna(0).astype(int)
cek_stok["penyesuaian"] = cek_stok["id_barang_masuk"].map(sesuai_bm).fillna(0).astype(int)
cek_stok["sisa_batch"] = cek_stok["jumlah_masuk"] - cek_stok["terjual"] - cek_stok["penyesuaian"]
assert (cek_stok["sisa_batch"] >= 0).all(), f"Ada sisa stok batch negatif:\n{cek_stok[cek_stok['sisa_batch'] < 0]}"

# ------------------------------------------------------------------------------
# 5. SIMPAN HASIL GABUNGAN KE CSV
# ------------------------------------------------------------------------------
produk_gab.to_csv(GABUNGAN_DIR / "produk.csv", index=False, encoding="utf-8-sig")
bm_gab.to_csv(GABUNGAN_DIR / "barang_masuk.csv", index=False, encoding="utf-8-sig")
jual_gab.to_csv(GABUNGAN_DIR / "penjualan.csv", index=False, encoding="utf-8-sig")
ps_gab.to_csv(GABUNGAN_DIR / "penyesuaian_stok.csv", index=False, encoding="utf-8-sig")

print("=" * 65)
print("SUKSES: DATASET GABUNGAN A-Z TERVALIDASI (SKEMA KOLOM BERSIH)")
print("=" * 65)
print(f"Total produk gabungan        : {len(produk_gab)}")
print(f"Total batch barang masuk     : {len(bm_gab)}")
print(f"Total transaksi unik         : {jual_gab['id_transaksi'].nunique() if len(jual_gab) > 0 else 0}")
print(f"Total baris detail jual      : {len(jual_gab)}")
print(f"Total baris penyesuaian      : {len(ps_gab)}")
print(f"Total sisa stok seluruh batch: {int(cek_stok['sisa_batch'].sum())} Pack")
print("=" * 65)