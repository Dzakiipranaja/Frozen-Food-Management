# Panduan Deploy Full-Stack ke Production

Aplikasi Sindoe 135 (FEFO inventory) dengan arsitektur:

- **Frontend** : React + Vite  → **Vercel**
- **Backend**  : Node.js + Express → **Render**
- **Database** : PostgreSQL → **Neon** (sudah berisi data; TIDAK boleh di-reset/restore ulang tanpa alasan jelas)

Bagian migrasi DB lokal → Neon sudah berhasil (10 tabel + 2 view, 110 produk, 847 sales). Dokumen ini melanjutkan dari sana: mengonfigurasi backend ke Neon, deploy ke Render, lalu frontend ke Vercel.

---

## 0. Prasyarat

- Repo GitHub sudah berisi `client/` dan `server/` (monorepo di satu repo).
- Akun **Render** dan **Vercel** sudah tersedia.
- **Neon** sudah live. Siapkan **connection string** Neon, format:
  `postgresql://neondb_owner:****@ep-morning-haze-....ap-southeast-1.aws.neon.tech/neondb?sslmode=require`
  (password jangan dibagikan / jangan masuk source code).

> ⚠️ **JANGAN**: commit `.env`, kata sandi, JWT secret, atau `DATABASE_URL` apa pun ke GitHub.
> Semua nilai rahasia hanya lewat **environment variables** di platform (Render/Vercel).

---

## 1. Konfigurasi Koneksi Database (sudah disiapkan di `server/db.js`)

`server/db.js` kini mendukung **dua mode**:

| Mode | Sumber konfigurasi | SSL |
|---|---|---|
| Development (lokal Docker) | `PGHOST/PGPORT/PGUSER/PGPASSWORD/PGDATABASE` | off |
| Production (Render + Neon) | `DATABASE_URL` | on (`{ rejectUnauthorized:false }`) |

Jika `DATABASE_URL` tersedia → dipakai (dengan SSL). Jika tidak → fallback ke var `PG*` lokal.
Jadi **tidak perlu mengubah kode** antara dev dan prod; cukup set env yang benar di masing-masing platform.

---

## 2. Deploy Backend → Render

### 2.1 Buat Web Service di Render
1. Render Dashboard → **New** → **Web Service**.
2. **Connect repository** → pilih repo GitHub ini.
3. Konfigurasi service:

| Field | Nilai |
|---|---|
| Name | `sindoe135-api` (bebas) |
| Runtime | **Node** |
| **Root Directory** | `server` |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| Instance Type | Free (cukup untuk uji) |

> Render otomatis mendeteksi `server/package.json` ("main": `index.js`) setelah Root Directory diset ke `server`.

### 2.2 Set Environment Variables (Render → Environment → Environment Variables)
Tambahkan (nilai **rahasia** jangan di luar platform):

| Key | Nilai |
|---|---|
| `DATABASE_URL` | Connection string **Neon** (dengan `?sslmode=require`) |
| `JWT_SECRET` | String acak panjang (baru, khusus production) |
| `CORS_ORIGIN` | URL frontend **Vercel**, mis. `https://sindoe135.vercel.app` |
| `NODE_ENV` | `production` |
| `AI_SERVICE_URL` | `https://sindoe135-ai-service.vercel.app` |
| `AI_SERVICE_API_KEY` | `<AI_SERVICE_API_KEY dari layanan AI>` (atur lewat env Render) |

> Jangan set `PGHOST/PGUSER` dll. di Render — biarkan hanya `DATABASE_URL` menentukan koneksi Neon.

### 2.3 Uji backend di Render
Setelah deploy pertama (deploy ulang otomatis tiap push ke branch yang dipilih):
- Health: buka `https://<nama-backend>.render.com/api`  → cek JSON `{ message, status: "ok" }`.
- Login: `POST /api/v1/auth/login` dengan akun demo → cek balasan token.

---

## 3. Deploy Frontend → Vercel

### 3.1 Import project di Vercel
1. **Vercel Dashboard → Add New → Project**.
2. **Import** repo GitHub ini.
3. Konfigurasi:

| Field | Nilai |
|---|---|
| **Root Directory** | `client` |
| Framework Preset | **Vite** (atau `Create React App` jika tak terdeteksi) |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |

### 3.2 Set Environment Variables (Project → Settings → Environment Variables)
Tambahkan **satu** var build:

| Key | Nilai |
|---|---|
| `VITE_API_URL` | `https://<nama-backend>.render.com/api/v1` |

> Pastikan prefix `VITE_` — hanya itu yang ter-embed ke bundle Vite saat build.
> **JANGAN** taruh `DATABASE_URL`, `JWT_SECRET`, atau `AI_SERVICE_API_KEY` di frontend.

### 3.3 Sambungkan apiClient
`client/src/services/apiClient.js` memakai:
```js
import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api/v1'
```
Ubah agar membaca `VITE_API_URL` (variant nama yang Anda pilih) **atau** terapkan nilai `VITE_API_BASE_URL` dengan URL Render di Vercel. Pilih satu nama dan konsisten. Jika memakai `VITE_API_URL`, sesuaikan `apiClient.js` jadi:
```js
const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api/v1'
```

### 3.4 Redeploy
Vercel otomatis build ulang saat push ke branch/wiring yang dipilih. Pastikan env `VITE_API_URL` ada **sebelum** build final.

---

## 4. Pengujian Production (end-to-end)

1. Buka URL frontend Vercel → muncul halaman login.
2. Login dengan akun demo (`vivien.s` / `rina.safitri`).
3. Cek menu **Stok / Kasir / Kelola Produk** memuat 110 produk dari Neon (via Render).
4. Cek **Riwayat** memuat 847 transaksi.
5. Cek **Rekomendasi** — tabel & ringkasan AI (backend memanggil Verceel).
6. Pastikan CORS: backend `Access-Control-Allow-Origin` = URL Vercel (sudah dikendalikan `CORS_ORIGIN`).

---

## 5. Checklist penting (jangan dilewati)

- [ ] `server/.env` TIDAK ter-commit (`.gitignore` sudah memuat `server/.env` — terverifikasi).
- [ ] `DATABASE_URL` (Neon + SSL) diset di Render, TIDAK dipakai `PG*` di production.
- [ ] `JWT_SECRET` acak khusus production diset di Render.
- [ ] `CORS_ORIGIN` di Render = URL frontend Vercel.
- [ ] `VITE_API_URL` diset di Vercel = URL backend Render (`.../api/v1`).
- [ ] `AI_SERVICE_API_KEY` diset di Render (untuk fitur AI rekomendasi).
- [ ] DB Neon **tidak** di-reset / restore ulang oleh migrasi runtime.
- [ ] Tidak ada kredensial di source code / `.env.example` (hanya placeholder).

---

## 6. Catatan arsitektur & jebakan

- **Time zone**: backend memakai `AT TIME ZONE 'Asia/Jakarta'` di ai.routes.js. Pastikan region Render serupa atau set env TZ bila perlu; data tanggal Neon adalah `with time zone` (`timestamptz`), jadi aman.
- **Free tier Render**: tidur saat idle (cold start beberapa detik pada permintaan pertama). Walar.
- **Health endpoint**: `/api` mengembalikan 200 tanpa auth — berguna untuk cek koneksi server di Render.
- **Kredensial `pg`**: node-postgres mengelola pool; tidak perlu library tambahan.
