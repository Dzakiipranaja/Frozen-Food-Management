# Backend Sindoe 135 Stok — Express + PostgreSQL (FEFO)

Backend REST API yang menghubungkan database inventori (FEFO) ke frontend.
Menjalankan konvensi `/api/v1/...` yang sudah dipakai oleh `client/src/services`.

## Prasyarat

- Node.js v18+
- PostgreSQL berjalan (contoh: Docker `postgres:16` di port `5432`).
  Database `toko` sudah berisi skema.

## Setup cepat

```bash
cd server
cp .env.example .env     # lalu sesuaikan kredensial PG
npm install
npm run db:seed          # jalankan migrate + seed data demo
npm run dev              # API di http://localhost:5000
```

### 1. Siapkan skema (sekali saja, jika belum ada)

```bash
# Buat database dulu, lalu jalankan skema
psql -U postgres -d toko -f sql/schema_v2.sql
# Kolom tambahan unit & movement ditambahkan otomatis oleh migrate
npm run db:migrate
```

### 2. Isi data demo

```bash
npm run db:seed
```

Aman diulang: hanya mem-proses tabel yang masih kosong.

## Script npm

| Script              | Fungsi                                            |
| ------------------- | ------------------------------------------------- |
| `npm start`         | Jalankan server (produksi)                        |
| `npm run dev`       | Jalankan dengan `nodemon` (auto-restart)          |
| `npm run db:migrate`| Tambahkan kolom `products.unit` & `products.movement` |
| `npm run db:seed`   | Migrate + isi data demo katalog                    |

## Akun demo (dari `seed.js`)

| Nama        | Username (`demo`) | Password         | Peran  |
| ----------- | ----------------- | ---------------- | ------ |
| Vivien S.   | `vivien.s`        | `demo-pemilik`   | Pemilik |
| Rina Safitri| `rina.safitri`    | `demo-pegawai`   | Pegawai |

Login memakai field `username`; di database kolom `email` dipakai sebagai username
(column username terpisah tidak tersedia pada skema).

## Endpoint API (`/api/v1`)

| Metode | Endpoint                 | Akses   | Keterangan                                        |
| ------ | ------------------------ | ------- | ------------------------------------------------- |
| POST   | `/auth/login`            | Publik  | Login, kredensial dari `users`                    |
| GET    | `/auth/me`               | Login   | Profil pengguna aktif                             |
| GET    | `/products`              | Login   | Daftar produk + batch aktif (untuk UI)            |
| GET    | `/products/all`          | Pemilik | Semua produk termasuk nonaktif                     |
| GET    | `/products/categories`   | Login   | Daftar kategori                                   |
| POST   | `/products`              | Pemilik | Buat produk (stok awal 0)                         |
| GET    | `/transactions`          | Login   | Riwayat penjualan + item                          |
| POST   | `/transactions`          | Login   | Catat penjualan (FEFO, via `fn_create_sale`)      |
| GET    | `/stock-in`              | Login   | Riwayat barang masuk                              |
| POST   | `/stock-in`              | Login   | Catat barang masuk (buat batch, via trigger)      |
| POST   | `/stock-adjustments`     | Login   | Sesuaikan stok **atau** buang batch kedaluwarsa   |
| POST   | `/admin/reset-demo`      | Pemilik | Kembalikan katalog demo awal (transaksi dibersihkan) |

### Penyesuaian stok — dua mode

```json
// A) Buang satu batch di Peringatan
{ "productId": 4, "discardBatchId": 4, "reason": "Rusak/Kedaluwarsa", "note": "..." }

// B) Koreksi isi freezer di Stok (nilai total baru)
{ "productId": 1, "actualStock": 20, "reason": "Selisih hitung fisik", "note": "..." }
```

## Struktur

```
server/
  index.js                    # entry point Express
  db.js                       # pool pg (kredensial dari .env)
  migrate.js                  # tambah kolom unit & movement (idempotent)
  seed.js                     # isi data demo awal
  sql/schema_v2.sql           # skema PostgreSQL (penjualan & inventori FEFO)
  middleware/auth.js          # JWT + guard peran (owner/employee)
  lib/catalog.js              # kueri produk + batch
  lib/serialize.js            # bentuk JSON untuk frontend
  routes/
    auth.routes.js
    products.routes.js
    sales.routes.js
    stockin.routes.js
    stock.adjustments.routes.js
    admin.routes.js
```

> Catatan: `products.stock` hanya boleh berubah melalui trigger batch (barang masuk,
> penjualan, `fn_adjust_stock`, `fn_dispose_batch`). Jangan meng-edit kolom `stock`
> langsung.
