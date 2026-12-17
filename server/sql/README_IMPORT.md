# Import Dataset Historis (FEFO) — Panduan

Dataset historis (`dataset_gabungan`) sekarang menjadi data kanonik di database
`toko` (container Docker `toko-db`, PostgreSQL 16). Dokumen ini menjelaskan
bagaimana impor bekerja dan mengapa.

> **Catatan mesin**: `psql` tidak tersedia di PATH dan tidak ada PostgreSQL lokal.
> Karena itu impor dijalankan melalui **script Node** (`server/import_dataset.js`)
> yang memakai library `pg`, bukan `\copy`. Penyesuaian skema tetap dibukukan di
> `migrate.js` + `schema_v2.sql` (kanonik), dan validasi disediakan sebagai file
> SQL yang bisa dijalankan lewat `docker exec`.

## 3 "file" yang setara dengan rencana awal Anda

| Rencana awal | Implementasi | Letak |
|---|---|---|
| `01_schema_final.sql` | Migrasi idempotent (bisa dijalankan ulang) | `server/migrate.js` + `server/sql/schema_v2.sql` |
| `02_import_dataset.sql` | Script impor Node (parse CSV → staging di memori → populate dalam 1 transaksi) | `server/import_dataset.js` (via `npm run db:import`) |
| `03_validation.sql` | Query validasi (dijalankan via `docker exec`) | `server/sql/03_validation.sql` |

## Penyesuaian skema (dilakukan `migrate.js`)

- `products.brand VARCHAR(100)` — merek dari `produk.csv`
- `products.movement_status VARCHAR(30)` — `Aktif`/`Tidak Bergerak` dari rekap
- `products.movement` CHECK → **Fast/Medium/Slow** (semula Fast/Slow). Constraint
  yang dibuat migrate bernama `chk_products_movement`.
- `products.external_id VARCHAR(50)` — `id_produk` asli (mis. `P001`)
- `stock_receipt_items.unit_cost NUMERIC(12,2)` — `harga_beli_satuan`
- `stock_receipt_items.external_id VARCHAR(50)` — `id_barang_masuk` asli (mis. `DUM-BM0001`)
- `sales.external_id VARCHAR(50)` — `id_transaksi` asli (mis. `DUM-TRX00001`)
- `sales.payment_method` CHECK → + `unknown` (data historis tanpa metode bayar)
- `users.last_login_at`, `users.updated_at`

## Prinsip impor (`import_dataset.js`)

1. **Bersihkan data lama** — `TRUNCATE categories, products, stock_receipt*,
   inventory_batches, sales, sale_items, stock_adjustments, stock_movements
   RESTART IDENTITY CASCADE`. Akun `users` **tidak** dihapus: 2 akun demo
   (`vivien.s`, `rina.safitri`) tetap untuk login, ditambah akun import
   `data.science` (password nonfungsional, hanya sebagai pencatat historis).
2. **Categories & products** — dibuat dari `produk.csv`; `movement`/`status`
   diambil dari `rekap_moving_3_kelas.csv`.
3. **1 barang masuk = 1 batch** — insert `stock_receipts` + `stock_receipt_items`;
   trigger `fn_receipt_item_to_batch` membuat `inventory_batches` + movement `in`
   secara otomatis. Ini memastikan `products.stock` dijaga oleh trigger (depth ≥ 2),
   jadi stok tidak bisa terhitung ganda.
4. **Penjualan** — digabung per `id_transaksi` → `sales` (payment `unknown`),
   lalu per `(id_transaksi, id_produk)` → `sale_items` (0 duplikat tsb. UNIQUE).
   Setiap baris asli mengurangi **batch yang ditunjuk `id_barang_masuk`** CSV
   (bukan FEFO otomatis) sehingga riwayat batch persis dengan dataset; dicatat
   sebagai `stock_movements('sale')`.
5. **Penyesuaian** — mengurangi batch sesuai `id_barang_masuk`, dicatat sebagai
   `stock_adjustments` + `stock_movements('adjustment')`.
6. Seluruh proses dalam **satu transaksi** (`BEGIN…COMMIT`); jika gagal → rollback.

## Cara menjalankan

```bash
# 1) Pastikan Docker + toko-db hidup (localhost:5432)
docker start toko-db   # bila belum

# 2) Migrasi skema (idempotent)
cd server && npm run db:migrate

# 3) Impor dataset (membaca ../dataset_terbaru/dataset_gabungan + rekap)
cd server && npm run db:import

# 4) Validasi (via docker exec karena tidak ada psql di PATH)
docker exec -i toko-db psql -U postgres -d toko < server/sql/03_validation.sql
```

Jika dataset diletakkan di lokasi lain, atur `IMPORT_DATA_DIR` di `.env` ke folder
yang berisi `produk.csv`, `barang_masuk.csv`, `penjualan.csv`,
`penyesuaian_stok.csv`, dan `rekap_moving_3_kelas.csv`.

## Hasil yang sudah diverifikasi (setelah impor)

- categories **13**, products **110**, stock_receipts/items **640**,
  inventory_batches **640**, sales **847**, sale_items **1586**
  (1750 − 164 duplikat), stock_adjustments **25**, stock_movements **2415**.
- Movement: Fast **36**, Medium **38**, Slow **36**.
- Rekonsiliasi stok: **17404 − 10058 − 120 = 7226** ✔
- Stok per produk **cocok 110/110** dengan kolom `sisa_stok` rekap (0 mismatch).
- Tidak ada batch negatif; seluruh sale ber-metode `unknown`.
- Backend mengembalikan `brand`, `movement` (Medium), `movementStatus`,
  `externalId`, dan label pembayaran **`Historis`** untuk sale `unknown`.
