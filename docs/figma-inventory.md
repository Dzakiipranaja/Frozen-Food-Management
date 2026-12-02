# Inventaris Desain Figma — Sindoe 135 Stok

Dokumen ini merupakan sumber referensi implementasi frontend **Sindoe 135 Stok** (Frozen Food, Snack & Beverage) yang diekstrak langsung dari file Figma **MICEL**, halaman **Prototype Asah Lead by Dicoding** (`node-id=6-2846`).

---

## 1. Ringkasan Desain

- **Nama Aplikasi:** Sindoe 135 Stok (`Frozen Food, Snack & Beverage`)
- **Sumber Figma:** File `MICEL` → Halaman `Prototype Asah Lead by Dicoding` (`6:2846`)
- **Total Frame di Figma:** 36 frame (viewport desktop `1440px`)
- **Total Halaman Fungsional Unik:** 13 halaman (ditambah variasi state: loading, error, validasi, sukses, tab, modal konfirmasi, dan drawer sisi kanan; serta varian sidebar Pegawai vs Pemilik)
- **Aset Brand Lokal:** `client/src/assets/logo.png` (logo bundar merah-kuning Sindoe 135)
- **Catatan Responsif (Main Quest #6):** Figma dibuat pada kanvas desktop `1440px`. Implementasi frontend menggunakan pendekatan **mobile-first** agar seluruh fitur (terutama Kasir & Barang Masuk) nyaman dipakai lewat browser ponsel maupun tablet/desktop (sidebar desktop `256px` menjadi drawer / navigasi responsif di layar kecil, tabel mendukung scroll horizontal / tampilan ringkas, tombol aksi minimal tinggi `44–48px` ramah sentuh).
- **Catatan Elemen Prototype:** Kotak/tombol *"SIMULASI • ..."* di Figma (`#FFF0F0`, font Inter) adalah alat bantu navigasi prototype Figma dan **tidak** dimasukkan ke UI aplikasi produksi.

---

## 2. Daftar Halaman & Pemetaan 36 Frame Figma

| No | Halaman | Route Usulan | Akses Peran | Frame Figma Terkait | State / Overlay / Konten Utama |
|---|---|---|---|---|---|
| 1 | **Landing Page** | `/` | Publik | `Landing Page — Sindoe 135 Stok` (`2116:2`) | Sticky navbar (`Masalah`, `Fitur`, `Cara Kerja`, `Untuk Siapa`, tombol `Masuk`), Hero + mockup iPad Kasir, 3 kartu Masalah, 6 kartu Fitur, 4 langkah Cara Kerja, 2 kartu Untuk Siapa (Pegawai & Pemilik), CTA akhir, Footer (`@sindoe135`, `Prototype Capstone Asah 2026`). |
| 2 | **Login** | `/login` | Publik | `Login` (`2116:347`), `Login (Error)` (`2116:388`), `Login (Loading)` (`2116:434`) | **Satu form login bersama tanpa pemilih role.** Split layout (kiri: branding + tagline *"Catat sekali, stok selalu cocok."*; kanan: kartu login `448px`). Field: `Username`, `Kata sandi` (dengan toggle lihat sandi), tombol `Masuk` (`56px`), info *"Lupa kata sandi? Hubungi Pemilik."*, tautan `← Kembali ke beranda`. State error (*"Username atau kata sandi salah. Coba lagi."*) dan state loading (*"Memeriksa..."*, input disabled). |
| 3 | **Kasir** | `/kasir` | Pegawai & Pemilik | Pegawai: `Kasir` (`2116:3100`), `Validasi Stok` (`2116:3426`), `Sukses` (`2116:3734`), `Riwayat Hari Ini` (`2116:4026`).<br>Pemilik: `Kasir • Pemilik` (`2118:63`), `Validasi` (`2118:492`), `Sukses` (`2118:903`), `Riwayat Hari Ini` (`2118:1298`). | 2 Tab: **Transaksi Baru** (grid 2 kolom ~65%/35%: pencarian produk, filter kategori pill `Semua`, `Nugget`, `Sosis`, `Bakso`, `Dimsum`, `Kentang`, `Seafood`, `Snack`, `Minuman`, `Paket`, grid kartu produk dengan status stok `Aman`/`Menipis`/`Habis` + tombol tambah `+`; panel kanan Keranjang dengan tombol `Kosongkan`, stepper `+/-`, hapus item, validasi melebihi stok, total Rupiah, metode bayar `Tunai` / `QRIS` / `Debit`, catatan info iPad kasir, tombol `Simpan Transaksi` `56px`, empty state keranjang, toast sukses) dan **Riwayat Hari Ini** (ringkasan jumlah transaksi & omzet + tabel `Waktu`, `No. Transaksi`, `Ringkasan Item`, `Total`, `Metode`). |
| 4 | **Barang Masuk** | `/barang-masuk` | Pegawai & Pemilik | Pegawai: `Barang Masuk` (`2116:4189`), `Validasi` (`2116:4380`), `Sukses` (`2116:4574`).<br>Pemilik: `Barang Masuk • Pemilik` (`2118:1564`), `Validasi` (`2118:1858`), `Sukses` (`2118:2154`). | Form **Catat Barang Masuk**: `Tanggal masuk`, `Nomor nota distributor (opsional)`, `Produk` (select), `Jumlah` (validasi > 0), `Tanggal kedaluwarsa *` (wajib), tombol `+ Tambah barang lain`, `Daftar Barang Ditambahkan (n)` (plus empty state saat 0 item), `Catatan (opsional)`, tombol `Batal` & `Simpan Barang Masuk`, toast sukses. Panel kanan/bawah: **Barang Masuk Hari Ini** + ice-blue info note bahwa catatan terlihat oleh shift berikutnya. |
| 5 | **Dashboard** | `/dashboard` | Pemilik | `Dashboard — Sindoe 135 Stok` (`2117:4764`) | Filter periode (`7 Hari`, `30 Hari`, `Bulan Ini`). 4 KPI card: `Total Stok`, `Perlu Restock` (link ke Peringatan), `Peringatan Kedaluwarsa` (link ke Peringatan), `Penjualan Hari Ini`. **Slot Data Science:** Grafik `Penjualan 7 Hari Terakhir` (Rp ribu), kartu `Fast vs Slow Moving`, daftar `Produk Terlaris`, daftar `Produk Kurang Laku`. **Slot Gen AI:** Banner/kartu `Saran Pesanan Minggu Ini` (ice-blue) dengan link `Lihat rekomendasi lengkap →`. Tabel ringkas `Stok Terkini` dengan link `Lihat semua stok →`. |
| 6 | **Stok** | `/stok` | Pemilik | `Stok` (`2117:5192`), `Stok (Sesuaikan Stok)` (`2117:5667`) | Filter dropdown kategori, kolom cari produk, filter pill status (`Semua`, `Aman`, `Menipis`, `Habis`). Tabel: `Produk`, `Stok`, `Stok Minimum`, `Kedaluwarsa Terdekat`, `Status Stok`, `Gerak` (`Fast`/`Slow`), `Aksi` (`Sesuaikan`). Mendukung **expandable row** untuk **Rincian Batch** per tanggal kedaluwarsa. Pagination + catatan kaki. **Modal `Sesuaikan Stok`** (`512px`): `Stok di sistem` (read-only), `Stok di freezer` (input), chip otomatis `Perubahan stok tercatat / Selisih`, dropdown `Alasan` (mis. `Rusak/Kedaluwarsa`), `Catatan (opsional)`, tombol `Batal` & `Simpan Penyesuaian`. |
| 7 | **Peringatan** | `/peringatan` | Pemilik | `Peringatan — Sindoe 135 Stok` (`2117:6203`) | Ringkasan count (`Stok Perlu Dipesan: 3`, `Kedaluwarsa: 4`) + filter pill (`Semua`, `Stok`, `Kedaluwarsa`). Seksi 1 **Stok Perlu Dipesan** (badge `Habis`/`Menipis`, aksi `Catat Barang Masuk` & `Lihat di Rekomendasi`). Seksi 2 **Kedaluwarsa** (badge `Kedaluwarsa - lewat x hari` & `Segera - x hari lagi`, aksi `Catat Dibuang` / `Lihat di Stok`). |
| 8 | **Rekomendasi Restock** | `/rekomendasi` | Pemilik | `Rekomendasi Restock` (`2117:6461`), `Loading` (`2117:6711`), `Error AI` (`2117:6966`) | Header periode (*"Berdasarkan penjualan 20-26 Nov 2026"*). **Slot Gen AI:** Kartu `Ringkasan Saran` (normal dengan tombol `Perbarui Saran AI` & `Salin Daftar Pesanan`; state loading *"Menyusun ringkasan..."* + skeleton; state error AI banner kuning *"Ringkasan AI belum tersedia saat ini. Angka rekomendasi di bawah tetap bisa dipakai."* + tombol `Coba Lagi`). **Slot Data Science:** Tabel `Disarankan Dipesan (n)` dan `Tunda Dulu (n)` (kolom: `Produk`, `Stok Saat Ini`, `Rata-rata Terjual/Hari`, `Gerak`, `Saran Pesan`, `Catatan`). **Slot Riwayat Gen AI:** Collapsible `Riwayat Ringkasan`. |
| 9 | **Riwayat Transaksi** | `/riwayat` | Pemilik | `Riwayat Transaksi` (`2117:7209`), `Detail TRX-0148` (`2117:7519`) | 2 Tab: **Penjualan** dan **Barang Masuk** (kolom tab Barang Masuk: `Waktu`, `Pegawai`, `Produk`, `Jumlah`, `Tanggal Kedaluwarsa`, `No. Nota`). Filter bar: `Rentang Tanggal`, `Pegawai`, `Metode`, `Pencarian` (`Cari No. Transaksi`). 2 kartu ringkasan (`Total Transaksi`, `Total Penjualan`). Tabel + pagination. **Right-side Drawer (`448px`) Detail Transaksi:** No. transaksi, waktu, pegawai, metode bayar, daftar barang & subtotal, total, tombol `Tutup`. |
| 10 | **Kelola Produk** | `/kelola-produk` | Pemilik | `Kelola Produk` (`2117:7884`), `Tambah Produk` (`2117:8270`), `Konfirmasi Nonaktifkan` (`2117:8726`) | Filter kategori, filter pill status (`Aktif`, `Nonaktif`, `Semua`), pencarian, tombol `Tambah Produk`. Tabel: `Nama Produk`, `Kategori`, `Satuan`, `Harga Jual`, `Stok Minimum`, `Status`, `Aksi` (`Edit`, `Nonaktifkan`). Catatan kaki: *"Stok awal diisi lewat menu Barang Masuk, bukan di sini."* **Right-side Drawer (`448px`) Tambah/Edit Produk:** `Nama Produk`, `Kategori`, `Satuan`, `Harga Jual (Rp)` (validasi > 0), `Stok Minimum`, toggle `Aktif`, tombol `Batal` & `Simpan Produk`. **Modal Konfirmasi Nonaktifkan:** *"Nonaktifkan [Produk]? Produk tidak muncul di Kasir, riwayat tetap tersimpan."* |
| 11 | **Kelola Akun Pegawai** | `/kelola-akun` | Pemilik | `Kelola Akun Pegawai` (`2117:9132`), `Tambah Akun` (`2117:9344`), `Reset Kata Sandi` (`2117:9615`) | Header `Daftar Akun Pengguna` + tombol `Tambah Akun Pegawai`. Tabel: `Nama`, `Username`, `Peran`, `Shift`, `Status`, `Terakhir Masuk`, `Aksi` (`Edit`, `Reset Kata Sandi`, `Nonaktifkan` — Pemilik tidak memiliki tombol Nonaktifkan). Catatan info: *"Pegawai hanya bisa membuka Kasir dan Barang Masuk."* **Right-side Drawer (`448px`) Tambah/Edit Akun:** `Nama Lengkap`, `Username`, `Kata Sandi Sementara`, `Peran`, `Shift`, toggle `Aktif`, tombol `Batal` & `Simpan Akun`. **Modal Konfirmasi Reset Kata Sandi:** konfirmasi pembuatan kata sandi sementara baru. |
| 12 | **Panduan** | `/panduan` | Pegawai & Pemilik* | `Panduan` (`2117:9848`), `Panduan • Pemilik` (`2118:2446`) | *"Panduan singkat. Cukup 3 langkah."* Kartu visual 3 langkah: `Cara Mencatat Penjualan` dan `Cara Mencatat Barang Masuk`. Accordion `Pertanyaan Umum` (3 FAQ). Khusus tampilan **Pemilik** (sesuai catatan di Figma): menampilkan 2 kartu tambahan (`Cara Membaca Peringatan` dan `Cara Membaca Rekomendasi`). |
| 13 | **Akses Ditolak** | `/akses-ditolak` | Pegawai (fallback guard) | `Akses Ditolak — Sindoe 135 Stok` (`2117:10059`) | Ikon gembok, judul *"Halaman ini khusus Pemilik"*, penjelasan *"Anda masuk sebagai Pegawai, jadi halaman ini tidak bisa dibuka. Jika perlu akses, hubungi Pemilik."*, tombol CTA `Kembali ke Kasir`. |

> \*Lihat Bagian 7 untuk konfirmasi akses halaman **Panduan** bagi peran Pegawai.

---

## 3. Alur Navigasi & Matriks Akses Peran

### 3.1 Alur Autentikasi & Redirect
```
Landing Page (/)
   └─ Klik "Masuk" / "Masuk ke Aplikasi" ──▶ Login (/login)
         ├─ Submit gagal ──▶ Pesan error inline + highlight border merah
         ├─ Submit proses ──▶ Tombol "Memeriksa..." + Spinner + input disabled
         └─ Submit berhasil (role dari respons auth):
               ├─ Role = Pegawai ──▶ Kasir (/kasir)
               └─ Role = Pemilik ──▶ Dashboard (/dashboard)
```

### 3.2 Struktur Navigasi Sidebar

**A. Sidebar Pegawai (`MENU TOKO`):**
1. Kasir (`/kasir`)
2. Barang Masuk (`/barang-masuk`)
3. Panduan (`/panduan`) *(menunggu konfirmasi pada Bagian 7)*
- Footer sidebar: kartu info shift aktif (*"Shift Pagi Aktif"* + tip singkat halaman aktif).

**B. Sidebar Pemilik:**
- **UTAMA:** Dashboard (`/dashboard`), Kasir (`/kasir`), Barang Masuk (`/barang-masuk`)
- **PANTAU:** Stok (`/stok`), Peringatan (`/peringatan` + badge angka peringatan aktif), Rekomendasi Restock (`/rekomendasi`), Riwayat Transaksi (`/riwayat`)
- **KELOLA:** Kelola Produk (`/kelola-produk`), Kelola Akun Pegawai (`/kelola-akun`)
- **BANTUAN:** Panduan (`/panduan`)

### 3.3 Top Bar Aplikasi
- Kiri: Judul halaman aktif (`h1`, `24px Bold`) + tombol toggle menu di mobile/tablet.
- Kanan: Tanggal hari ini, badge Shift (`Shift Pagi` / `Shift Sore` — ice-blue `#E0F2FE`/`#0369A1`), ikon lonceng + badge jumlah peringatan (khusus Pemilik, klik → `/peringatan`), avatar inisial + nama & peran pengguna (`Rina Safitri • Pegawai` atau `Vivien S. • Pemilik`), tombol `Keluar` (kembali ke `/login`).

### 3.4 Guard Akses
- Route privat tanpa sesi aktif → redirect ke `/login`.
- Pengguna **Pegawai** mengakses route khusus Pemilik (`/dashboard`, `/stok`, `/peringatan`, `/rekomendasi`, `/riwayat`, `/kelola-produk`, `/kelola-akun`) → tampilkan halaman **Akses Ditolak** (`/akses-ditolak`) dengan tombol `Kembali ke Kasir`.

---

## 4. Pemetaan Slot Data Science & Gen AI (Side Quest)

1. **Data Science (dummy data dulu, siap disambungkan ke `/api/v1/...`):**
   - `/dashboard`: Grafik batang `Penjualan 7 Hari Terakhir`, ringkasan `Fast vs Slow Moving`, daftar `Produk Terlaris`, daftar `Produk Kurang Laku` (lengkap dengan label *"Dihitung dari data penjualan dan stok."*).
   - `/stok`: Kolom `Gerak` (`Fast` / `Slow`).
   - `/rekomendasi`: Tabel `Disarankan Dipesan` dan `Tunda Dulu` (kolom `Rata-rata Terjual/Hari`, `Gerak`, `Saran Pesan`, `Catatan`).
2. **Gen AI lewat Backend + Riwayat Gen AI (dummy data dulu):**
   - `/dashboard`: Kartu `Saran Pesanan Minggu Ini` (ice-blue) + tautan ke `/rekomendasi`.
   - `/rekomendasi`:
     - Kartu `Ringkasan Saran` dengan aksi `Perbarui Saran AI` (memicu loading state + skeleton/spinner), `Salin Daftar Pesanan` (toast sukses), dan fallback `Error AI` (*"Ringkasan AI belum tersedia saat ini. Angka rekomendasi di bawah tetap bisa dipakai."* + tombol `Coba Lagi`).
     - Bagian collapsible `Riwayat Ringkasan` untuk menampilkan histori hasil generasi AI tersimpan dari backend.

---

## 5. Inventaris Komponen yang Dipakai Ulang

### 5.1 UI Kit Inti (Tahap 1 — `client/src/components/ui/`)
| Komponen | Varian / Ukuran di Figma | State & Micro-Interaction |
|---|---|---|
| **Button** | Varian: `primary` (`#C8161D`), `secondary` (putih + border `#E8E1DD`), `soft` (`#FDECEC` teks `#C8161D`), `ghost`, `danger` (`#B91C1C`). Ukuran: `sm` (`40px`), `md` (`48px`), `lg` (`56px` / `h-14`). | Hover halus (darken/tint), `active:scale-[0.98]`, `focus-visible` ring jelas, `loading` (dengan `Spinner` + teks), `disabled` (`#EDE6E2`). |
| **Input** | Text, Password (dengan toggle ikon mata `40x40`), Search (ikon kiri), Number, Date, Textarea. Tinggi standar `48px`, radius `10px`. | Label, helper text, error message + border `#B91C1C`, disabled bg `#F5F0ED`, `focus-visible` ring merah lembut. |
| **Select** | Dropdown kategori, produk, alasan penyesuaian stok, filter pegawai/metode, peran, shift. Tinggi `48px`, radius `10px`. | Label, error state, disabled state, ikon chevron, `focus-visible` ring jelas. |
| **Card** | Surface `#FFFFFF`, border `1px solid #E8E1DD`, radius `16px`, padding `16px`/`24px`/`32px`. Varian: `default`, `interactive` (hover terangkat `translateY(-2px)` + shadow lembut), `subtle` (`#FAF7F5`), `info` (`#E0F2FE` border `#0369A1`/subtle), `warning` (`#FEF3C7`). | Hover lift `-2px` + transisi halus (`150–200ms`), hormati `prefers-reduced-motion`. |
| **Badge** | Pill (`rounded-full`, `12px` SemiBold): `success` (Aman / Aktif / Fast), `warning` (Menipis), `alert` (Segera Kedaluwarsa), `danger` (Habis / Kedaluwarsa / Nonaktif), `info` (Shift Pagi / QRIS / AI), `neutral` (Slow / Tunai / Debit / Kategori), `brand` (badge counter merah). | Mendukung dot atau ikon kecil (Lucide) di kiri teks. |
| **Modal** | Dialog terpusat (`max-w-[512px]`, radius `16px`, backdrop `#1F1A1A/50`), header judul + tombol tutup `40x40`, body, footer aksi. Mendukung opsi `variant="drawer"` (panel kanan `448px` sesuai Figma untuk Detail Transaksi, Tambah Produk, Tambah Akun) agar reuse konsisten. | Tutup via `Escape`, klik backdrop, fokus terjaga, animasi masuk/keluar halus (hormati `prefers-reduced-motion`). |
| **Toast** | Notifikasi mengambang (`height >= 52px`, radius `10px`, shadow): `success` (`#15803D`), `error` (`#B91C1C`), `warning` (`#B45309`), `info` (`#0369A1`). Dilengkapi `ToastContext` / `useToast` untuk trigger global. | Auto-dismiss, tombol tutup manual, `role="status"` / `aria-live="polite"`. |
| **Spinner** | Indikator putar ringan (`sm` 16px, `md` 20px, `lg` 32px), warna `currentColor` atau brand `#C8161D`. | `aria-label` aksesibel, hormati `prefers-reduced-motion`. |
| **Skeleton** | Blok shimmer/pulse (`#EDE6E2` / `#F5F0ED`) varian `text`, `rect`, `circle`, dan preset kartu/tabel untuk loading AI & data. | Animasi lembut, dimatikan saat `prefers-reduced-motion: reduce`. |
| **EmptyState** | Ikon dalam lingkaran lembut, judul, deskripsi singkat, tombol CTA opsional (dipakai di Keranjang kosong, Daftar Barang Ditambahkan kosong, pencarian tanpa hasil, Akses Ditolak). | Tata letak rapi terpusat, responsif. |
| **ScrollReveal** | Wrapper animasi `fade-in + slide-up` berbasis `IntersectionObserver` via custom hook `useScrollReveal`. | Trigger sekali saat elemen masuk viewport; langsung tampil tanpa animasi bila `prefers-reduced-motion: reduce`. |

### 5.2 Komponen Layout & Komposit (Tahap Fitur Selanjutnya)
- `AppLayout` (`Sidebar`, `Topbar`, `MobileDrawer`)
- `Tabs` (underline aktif `#C8161D` — dipakai di Kasir & Riwayat Transaksi)
- `FilterPillGroup` (pill `h-10 rounded-full` — kategori produk, filter status stok, filter peringatan)
- `QuantityStepper` (`-` / nilai / `+` dengan radius `10/0/0/10` dan `0/10/10/0`)
- `DataTable` + `Pagination` + baris expandable (Rincian Batch di Stok)
- `Collapsible` / `Accordion` (FAQ di Panduan & `Riwayat Ringkasan` di Rekomendasi Restock)

---

## 6. Design Tokens (Ekstraksi Langsung dari Figma)

### 6.1 Palet Warna
| Kategori | Token CSS (`@theme`) | Hex | Pemakaian di Figma |
|---|---|---|---|
| **Brand** | `--color-brand-primary` | `#C8161D` | Tombol utama, harga produk, link/tab aktif, pill aktif |
| | `--color-brand-hover` | `#9B0F15` | Hover/loading tombol primary, sub-label brand |
| | `--color-brand-soft` | `#FDECEC` | Background tombol tambah `+` produk, highlight menu aktif |
| | `--color-brand-accent` | `#FFC72C` | Aksen emas logo & ikon sorotan (mis. ikon AI) |
| **Surface & Neutral** | `--color-canvas` | `#FAF7F5` | Background halaman aplikasi & landing section selang-seling |
| | `--color-surface` | `#FFFFFF` | Kartu, sidebar, topbar, input, modal, drawer |
| | `--color-surface-subtle` | `#F5F0ED` | Input disabled, baris tabel/expandable, kartu produk habis |
| | `--color-surface-disabled` | `#EDE6E2` | Tombol disabled, skeleton base |
| **Border** | `--color-border` | `#E8E1DD` | Garis tepi kartu, tabel, input, navbar, sidebar |
| **Teks** | `--color-ink` | `#1F1A1A` | Teks utama, judul, nilai nominal, ikon gelap |
| | `--color-ink-secondary` | `#474040` | Teks sub-heading sekunder |
| | `--color-ink-muted` | `#6B6361` | Deskripsi, label sekunder, placeholder, ikon non-aktif |
| **Semantic: Success** | `--color-success` | `#15803D` | Toast sukses, status `Aman`, `Aktif`, `Fast` |
| | `--color-success-bg` | `#DCFCE7` | Background badge sukses |
| **Semantic: Info / Ice-Blue** | `--color-info` | `#0369A1` | Badge `Shift Pagi`, `QRIS`, border/ikon info AI |
| | `--color-info-bg` | `#E0F2FE` | Kotak catatan info & banner Saran AI |
| **Semantic: Warning** | `--color-warning` | `#B45309` | Status `Menipis`, banner peringatan error AI |
| | `--color-warning-bg` | `#FEF3C7` | Background badge menipis & alert error AI |
| **Semantic: Alert / Expiry** | `--color-expiry` | `#C2410C` | Status `Segera Kedaluwarsa` |
| | `--color-expiry-bg` | `#FFEDD5` | Background badge segera kedaluwarsa |
| **Semantic: Danger** | `--color-danger` | `#B91C1C` | Error validasi form, status `Habis` / `Kedaluwarsa`, tombol hapus/nonaktifkan |
| | `--color-danger-dark` | `#991B1B` | Hover danger / background badge kritis |
| | `--color-danger-bg` | `#FEE2E2` | Background badge habis/kedaluwarsa & alert error |

### 6.2 Tipografi
- **Font Family Utama:** `'Plus Jakarta Sans', system-ui, -apple-system, sans-serif` (dimuat lewat paket `@fontsource/plus-jakarta-sans` self-hosted, weight `400, 500, 600, 700`).
- **Skala Tipografi Figma:**
  - `Display / Hero`: `44px / 52px` (`-0.5px`), Bold `700` (responsif mengecil di mobile, mis. `32px`)
  - `H1 Section`: `32px / 40px` (`-0.25px`), Bold `700`
  - `H1 Page Title`: `24px / 32px`, Bold `700`
  - `H2 Card / Panel Title`: `20px / 28px`, SemiBold `600`
  - `H3 Sub-title / Brand`: `18px / 24px`, SemiBold `600`
  - `Body Large`: `18px / 28px`, Regular `400`
  - `Body Base`: `16px / 24px`, Regular `400` (`600` untuk tombol/nav)
  - `Body Small / Table / Label`: `14px / 20px`, Regular `400` / SemiBold `600`
  - `Caption / Badge / Eyebrow`: `12px / 16px` (`+0.2px`), SemiBold `600`

### 6.3 Border Radius
- `--radius-sm`: `6px` (chip kecil)
- `--radius-md`: `8px` (tombol ikon, segment control, aksi tabel)
- `--radius-control`: `10px` (standar utama: Button, Input, Select, Toast, item kartu kecil)
- `--radius-card`: `16px` (Card, Modal, iPad mockup frame, panel Keranjang)
- `--radius-pill`: `9999px` (Badge status, Filter pill, Avatar)

### 6.4 Shadow & Elevation
- `--shadow-sm`: `0 1px 2px 0 rgba(0, 0, 0, 0.05)` (Navbar, Card default, Button primary)
- `--shadow-card-hover`: `0 8px 20px -4px rgba(31, 26, 26, 0.08), 0 2px 6px -2px rgba(31, 26, 26, 0.04)` (micro-interaction hover kartu terangkat `-2px`)
- `--shadow-md`: `0 4px 6px -1px rgba(0, 0, 0, 0.10), 0 2px 4px -2px rgba(0, 0, 0, 0.10)` (Toast, dropdown, drawer ringan)
- `--shadow-lg`: `0 10px 15px -3px rgba(0, 0, 0, 0.10), 0 4px 6px -4px rgba(0, 0, 0, 0.10)` (Modal, Right-side Drawer)

### 6.5 Spacing & Dimensi Layout
- Skala gap utama Figma: `4px`, `8px`, `16px`, `24px`, `32px`
- Padding kartu: `16px` (padat/mobile), `24px` (standar), `32px` (auth card / area konten desktop)
- Lebar Sidebar Desktop: `256px`
- Tinggi Topbar: `72px` (`73px–81px` di Figma)
- Lebar Maksimum Konten Utama: `1200px`
- Tinggi Kontrol Standar: `40px` (pill/compact), `48px` (input/select/button standar), `56px` (CTA utama Login & Simpan Transaksi Kasir)
- Lebar Modal: `512px` | Lebar Right-side Drawer: `448px`

---

## 7. Catatan Klarifikasi Sebelum Implementasi

1. **Akses halaman `Panduan` untuk Pegawai:** Di Figma, sidebar Pegawai memiliki 3 menu: `Kasir`, `Barang Masuk`, dan `Panduan` (sejalan dengan Main Quest #5 tentang panduan yang jelas bagi pelaku UMKM), sedangkan semua halaman manajemen/monitoring lain diarahkan ke `Akses Ditolak`. Apakah Pegawai tetap boleh membuka `Panduan` seperti di Figma?
2. **Tombol "Simulasi prototype" di Figma:** Kotak pink `SIMULASI • ...` di beberapa frame Figma dianggap khusus demo prototype Figma dan tidak dimasukkan ke aplikasi nyata (karena interaksi di aplikasi akan bekerja secara real). Mohon konfirmasi.
3. **Konsistensi Metode Pembayaran:** Di layar `Kasir` dan `Riwayat Transaksi` pilihannya `Tunai`, `QRIS`, `Debit`, sedangkan di teks `Panduan` langkah 2 tertulis *"Tunai, QRIS, atau Transfer"*. Direkomendasikan menyeragamkan teks Panduan ke `Tunai, QRIS, atau Debit` agar konsisten dengan layar Kasir.
