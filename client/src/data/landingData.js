import {
  AlertTriangle,
  BarChart3,
  ClipboardList,
  Clock,
  FileSpreadsheet,
  PackageCheck,
  PackagePlus,
  ShoppingCart,
  Sparkles,
  Users,
} from 'lucide-react'

export const LANDING_NAV_LINKS = [
  { href: '#masalah', label: 'Masalah' },
  { href: '#fitur', label: 'Fitur' },
  { href: '#cara-kerja', label: 'Cara Kerja' },
  { href: '#untuk-siapa', label: 'Untuk Siapa' },
]

export const HERO_MOCKUP_PRODUCTS = [
  { name: 'Nugget Ayam 500g', stock: 24, status: 'safe', price: 'Rp 38.000' },
  { name: 'Sosis Sapi 360g', stock: 6, status: 'low', price: 'Rp 32.000' },
  { name: 'Bakso Sapi isi 50', stock: 18, status: 'safe', price: 'Rp 45.000' },
  { name: 'Es Teh Susu 250ml', stock: 36, status: 'safe', price: 'Rp 7.000' },
]

export const HERO_MOCKUP_CART = [
  { label: 'Nugget Ayam ×2', subtotal: 'Rp 76.000' },
  { label: 'Es Teh Susu ×1', subtotal: 'Rp 7.000' },
]

export const PROBLEMS = [
  {
    icon: FileSpreadsheet,
    title: 'Dicatat dua kali',
    description:
      'Tidak perlu lagi menulis di buku nota lalu menyalin ulang ke spreadsheet saat toko tutup.',
  },
  {
    icon: PackageCheck,
    title: 'Stok tidak cocok dengan isi freezer',
    description:
      'Setiap transaksi di kasir langsung mengurangi jumlah stok barang secara otomatis tanpa hitung manual.',
  },
  {
    icon: Clock,
    title: 'Barang menumpuk sampai kedaluwarsa',
    description:
      'Tanggal kedaluwarsa tiap kiriman dicatat sejak barang datang, sehingga stok lama lebih dulu terlihat.',
  },
]

export const FEATURES = [
  {
    icon: ShoppingCart,
    title: 'Kasir Sederhana',
    description:
      'Tombol produk besar, stepper tambah/kurang cepat, dan total harga Rupiah langsung tampil jelas.',
  },
  {
    icon: PackagePlus,
    title: 'Barang Masuk + Tanggal Kedaluwarsa',
    description:
      'Catat kiriman supplier lengkap dengan jumlah pak dan tanggal kedaluwarsa per batch.',
  },
  {
    icon: AlertTriangle,
    title: 'Peringatan Stok & Kedaluwarsa',
    description:
      'Tanda otomatis saat stok menipis, habis, atau mendekati 14 hari sebelum kedaluwarsa.',
  },
  {
    icon: BarChart3,
    title: 'Dashboard Stok & Produk Terlaris',
    description:
      'Ringkasan transaksi harian, stok aman, dan daftar produk paling cepat laku untuk Pemilik.',
  },
  {
    icon: Sparkles,
    title: 'Rekomendasi Pesanan Mingguan',
    description:
      'Saran jumlah belanja mingguan ke supplier agar stok cepat laku tidak sempat kosong.',
    badge: 'Dihitung dari data penjualan',
  },
  {
    icon: Users,
    title: 'Kelola Produk & Akun Pegawai',
    description:
      'Atur harga jual, batas stok minimum, serta akun akses shift pagi dan shift sore dari satu tempat.',
  },
]

export const WORKFLOW_STEPS = [
  {
    step: '1',
    icon: PackagePlus,
    title: 'Catat barang masuk + kedaluwarsa',
    description:
      'Pegawai memasukkan jumlah barang yang baru datang beserta tanggal kedaluwarsanya.',
  },
  {
    step: '2',
    icon: ShoppingCart,
    title: 'Catat penjualan di kasir',
    description:
      'Saat pembeli membayar, pilih produk di layar Kasir dan simpan transaksi dalam satu ketukan.',
  },
  {
    step: '3',
    icon: ClipboardList,
    title: 'Stok berkurang otomatis',
    description:
      'Jumlah stok di sistem langsung menyesuaikan dengan penjualan tanpa perlu hitung ulang.',
  },
  {
    step: '4',
    icon: Sparkles,
    title: 'Peringatan dan rekomendasi untuk Pemilik',
    description:
      'Pemilik menerima peringatan stok menipis, barang hampir kedaluwarsa, serta saran restock mingguan.',
  },
]

export const AUDIENCE_ROLES = [
  {
    role: 'Pegawai',
    subtitle: 'Shift Pagi & Shift Sore (Rina Safitri, Dimas Pratama)',
    highlighted: false,
    points: [
      'Kasir — catat penjualan pembeli dengan cepat',
      'Barang Masuk — input kiriman beserta tanggal kedaluwarsa',
      'Panduan — langkah singkat penggunaan harian',
    ],
  },
  {
    role: 'Pemilik',
    subtitle: 'Vivien S. — Pemilik Toko Sindoe 135',
    highlighted: true,
    points: [
      'Semua fitur Pegawai (Kasir, Barang Masuk, Panduan)',
      'Dashboard, Stok & Peringatan stok menipis maupun kedaluwarsa',
      'Rekomendasi Restock, Kelola Produk & Akun Pegawai',
    ],
  },
]
