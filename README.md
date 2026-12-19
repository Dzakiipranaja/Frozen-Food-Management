# Frozen-Food-Management
# Sindoe 135 Stok — Frozen Food Management

Aplikasi manajemen stok & kasir untuk **Sindoe 135 Frozen Food** (Ponorogo) — mencatat barang masuk, penjualan, stok per batch (FEFO), peringatan kedaluwarsa, hingga **rekomendasi restock berbasis AI**.

> Capstone Project Asah 2026 (Dicoding × GoTo) — Tim A26-CS220.

---

## fitur

| Modul | Akses | Deskripsi |
|---|---|---|
| **Landing Page** | Publik | Halaman informasi produk & fitur |
| **Login** | Publik | Satu form login untuk Pemilik & Pegawai (JWT) |
| **Dashboard** | Pemilik | KPI stok, penjualan, fast/slow moving, saran pesanan AI |
| **Kasir** | Pegawai & Pemilik | Transaksi penjualan (Tunai / QRIS / Debit), validasi stok, riwayat hari ini |
| **Barang Masuk** | Pegawai & Pemilik | Pencatatan pembelian per batch + tanggal kedaluwarsa |
| **Stok** | Pemilik | Stok per produk & batch, penyesuaian stok, status Aman/Menipis/Habis |
| **Peringatan** | Pemilik | Stok perlu dipesan & produk mendekati/melewati kedaluwarsa |
| **Rekomendasi Restock** | Pemilik | Rekomendasi restock (AI service) + ringkasan Gen AI |
| **Riwayat Transaksi** | Pemilik | Riwayat penjualan & barang masuk, filter & detail transaksi |
| **Kelola Produk** | Pemilik | Tambah/edit/nonaktifkan produk |
| **Kelola Akun Pegawai** | Pemilik | Manajemen akun pegawai & reset kata sandi |
| **Panduan** | Pegawai & Pemilik | Panduan singkat 3 langkah & FAQ |

---

## Arsitektur

```
Browser (React + Vite)  ──▶  Backend Express (Render)  ──▶  PostgreSQL (Neon)
                                     │
                                     └──▶  AI Service FastAPI (Vercel)  ──▶  Gemini (LLM)
```

| Lapisan | Teknologi | Folder | Hosting |
|---|---|---|---|
| Frontend | React 19, Vite 8, Tailwind CSS 4, Axios, React Router | `client/` | Vercel |
| Backend | Node.js, Express 5, PostgreSQL (`pg`), JWT, bcrypt | `server/` | Render |
| Database | PostgreSQL 16 | — | Neon (production) / Docker (lokal) |
| AI Service | FastAPI (Python), K-Means, Gemini | `ai-service/` | Vercel |

---

## Struktur Repo

```
.
├── client/              # Frontend React + Vite
│   ├── src/
│   │   ├── features/    # Halaman per fitur (kasir, stok, dashboard, dll.)
│   │   ├── services/    # apiClient (axios), aiService
│   │   ├── context/     # Auth, Store, Toast
│   │   ├── routes/      # Routing & guard peran
│   │   └── assets/
│   └── .env.example
├── server/              # Backend Express + PostgreSQL
│   ├── routes/          # auth, products, sales, stock-in, admin, users, ai
│   ├── middleware/      # requireAuth, requireRole (JWT)
│   ├── lib/             # serialize, catalog, aiService
│   ├── sql/             # skema & validasi
│   ├── migrate.js       # migrasi database
│   ├── seed.js          # seed akun & data awal
│   ├── import_dataset.js# impor dataset historis
│   └── DEPLOYMENT.md    # panduan deploy Render + Vercel
├── ai-service/          # FastAPI: klasifikasi, rekomendasi restock, ringkasan Gen AI
├── dataset_terbaru/     # Dataset historis (produk, penjualan, batch, dll.)
└── docs/                # Dokumentasi desain (Figma)
```

---

##  Menjalankan di Lokal

**Prasyarat:** Node.js 18+, PostgreSQL (disarankan Docker `postgres:16`), Python 3.11+ (opsional untuk `ai-service`).

### 1. Database
Jalankan PostgreSQL lokal (contoh dengan Docker):
```bash
docker run --name toko-db -e POSTGRES_PASSWORD=rahasia123 -e POSTGRES_DB=toko -p 5432:5432 -d postgres:16
```

### 2. Backend (`server/`)
```bash
cd server
cp .env.example .env      # sesuaikan PGHOST/PGPORT/PGUSER/PGPASSWORD/PGDATABASE
npm install
npm run db:migrate        # buat skema tabel & view
npm run db:import         # impor dataset historis (produk, penjualan, batch)
npm run dev               # http://localhost:5000
```
> Seed akun default tersedia lewat `npm run db:seed` (migrate + seed).

### 3. Frontend (`client/`)
```bash
cd client
cp .env.example .env      # VITE_API_BASE_URL=http://localhost:5000/api/v1
npm install
npm run dev               # http://localhost:5173
```

### 4. AI Service (`ai-service/`, opsional)
```bash
cd ai-service
pip install -r requirements.txt
cp .env.example .env      # isi LLM_API_KEY / SERVICE_API_KEY
uvicorn index:app --reload --port 8000
```
Jika `AI_SERVICE_URL` di `server/.env` kosong/diarahkan ke layanan Vercel, backend tetap bisa memanggil AI service yang sudah di-deploy.

---

## Akun Demo

| Peran | Username | Kata sandi |
|---|---|---|
| Pemilik | `vivien.s` | `demo-pemilik` |
| Pegawai | `rina.safitri` | `demo-pegawai` |

---

## Environment Variables

### Backend → Render (Environment Variables)
| Key | Contoh Nilai | Keterangan |
|---|---|---|
| `DATABASE_URL` | `postgresql://user:pass@host/db?sslmode=require` | Connection string Neon (SSL) |
| `JWT_SECRET` | string acak panjang | Secret penandatangan token JWT |
| `CORS_ORIGIN` | `https://<frontend>.vercel.app` | Origin frontend yang diizinkan |
| `NODE_ENV` | `production` | Mode production |
| `AI_SERVICE_URL` | `https://<ai-service>.vercel.app` | URL layanan AI |
| `AI_SERVICE_API_KEY` | string acak | Key layanan AI (`X-API-Key`) |

> Variabel `PGHOST/PGPORT/PGUSER/PGPASSWORD/PGDATABASE` dipakai untuk **development lokal** saja; di production cukup `DATABASE_URL`.
> **Jangan pernah commit `.env`, password, atau secret apa pun.**

### Frontend → Vercel (Environment Variables)
| Key | Nilai |
|---|---|
| `VITE_API_URL` | `https://<backend>.onrender.com/api/v1` |

> Hanya variabel ber-prefix `VITE_` yang masuk ke bundle frontend. Jangan taruh secret di sisi frontend.

### Panduan deploy lengkap
Lihat [`server/DEPLOYMENT.md`](server/DEPLOYMENT.md) (langkah Render, Vercel, Neon, dan checklist).

---

## 📡 API Endpoints

Base URL: `/api/v1` — health check: `GET /api`

| Method | Endpoint | Akses | Fungsi |
|---|---|---|---|
| `GET` | `/api` | Publik | Health check |
| `POST` | `/api/v1/auth/login` | Publik | Login (`{ username, password }`) → token JWT |
| `GET` | `/api/v1/auth/me` | Auth | Profil pengguna login |
| `GET` | `/api/v1/products` | Auth | Daftar produk aktif + stok |
| `GET` | `/api/v1/products/all` | Pemilik | Semua produk (termasuk nonaktif) |
| `GET` | `/api/v1/products/categories` | Auth | Daftar kategori |
| `POST` | `/api/v1/products` | Pemilik | Tambah produk |
| `PUT` | `/api/v1/products/:id` | Pemilik | Ubah produk |
| `PATCH` | `/api/v1/products/:id/status` | Pemilik | Aktif/nonaktifkan produk |
| `GET` | `/api/v1/transactions` | Auth | Riwayat transaksi penjualan |
| `POST` | `/api/v1/transactions` | Auth | Simpan transaksi penjualan (FEFO) |
| `GET` | `/api/v1/stock-in` | Auth | Riwayat barang masuk |
| `POST` | `/api/v1/stock-in` | Auth | Catat barang masuk (batch) |
| `POST` | `/api/v1/stock-adjustments` | Pemilik | Penyesuaian stok fisik vs sistem |
| `GET` | `/api/v1/users` | Pemilik | Daftar akun |
| `POST` | `/api/v1/users` | Pemilik | Tambah akun |
| `PUT` | `/api/v1/users/:id` | Pemilik | Ubah akun |
| `PATCH` | `/api/v1/users/:id/status` | Pemilik | Aktif/nonaktifkan akun |
| `POST` | `/api/v1/users/:id/reset-password` | Pemilik | Reset kata sandi |
| `POST` | `/api/v1/admin/reset-demo` | Pemilik | Reset data demo |
| `POST` | `/api/v1/ai/recommend-restock` | Auth | Rekomendasi restock (proxy AI service) |
| `POST` | `/api/v1/ai/summary` | Auth | Ringkasan saran belanja (Gen AI) |

---

## Production URLs

| Layanan | URL |
|---|---|
| Frontend (Vercel) | `https://<frontend>.vercel.app` |
| Backend (Render) | `https://<backend>.onrender.com` |
| Health check | `https://<backend>.onrender.com/api` |
| AI Service (Vercel) | `https://<ai-service>.vercel.app` |

> Ganti placeholder di atas dengan URL final masing-masing setara setelah deploy.

---

## Pengujian Cepat (Production)

```bash
# Health check
curl https://<backend>.onrender.com/api

# Login
curl -X POST https://<backend>.onrender.com/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"vivien.s","password":"demo-pemilik"}'
```

1. Buka URL frontend → login akun demo → data produk (110 produk) & riwayat (847 transaksi) tampil.
2. Cek fitur **Rekomendasi** → tabel & ringkasan AI tersedia.
3. Pastikan tidak ada pesan *CORS blocked* di Console browser.

---

## 
Lisensi

Proyek ini dibuat untuk kepentingan **Capstone Project Asah 2026 (Dicoding × GoTo)** — Tim A26-CS220, Sindoe135 Frozen Food Ponorogo.
