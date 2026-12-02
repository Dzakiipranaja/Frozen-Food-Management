// Konten halaman Panduan (terpisah dari JSX), disesuaikan dengan desain Figma & perilaku aplikasi.

export const CORE_GUIDES = [
  {
    id: 'penjualan',
    title: 'Cara Mencatat Penjualan',
    iconBg: 'bg-brand-soft text-brand',
    previewType: 'kasir',
    steps: [
      {
        title: 'Pilih produk',
        description:
          'Ketuk tombol tambah (+) pada produk yang dibeli pelanggan atau cari lewat kolom pencarian dan filter kategori.',
      },
      {
        title: 'Atur jumlah dan metode',
        description:
          'Sesuaikan jumlah beli dengan tombol + / - lalu pilih Tunai, QRIS, atau Debit. Pembayaran tetap diproses di iPad kasir, halaman ini mencatat penjualan dan mengurangi stok.',
      },
      {
        title: 'Tekan Simpan Transaksi',
        description:
          'Stok barang di aplikasi berkurang otomatis begitu transaksi tersimpan dan langsung tercatat di Riwayat Hari Ini.',
      },
    ],
  },
  {
    id: 'barang-masuk',
    title: 'Cara Mencatat Barang Masuk',
    iconBg: 'bg-info-soft text-info',
    previewType: 'barang-masuk',
    steps: [
      {
        title: 'Pilih produk dan jumlah',
        description:
          'Cari dan pilih nama produk yang datang dari distributor, lalu masukkan jumlah barang yang diterima.',
      },
      {
        title: 'Isi tanggal kedaluwarsa',
        description:
          'Cek tanggal kedaluwarsa di kemasan dan wajib diisi agar peringatan stok dan batch selalu tepat.',
      },
      {
        title: 'Tekan Simpan Barang Masuk',
        description:
          'Gunakan "+ Tambah barang lain" bila lebih dari satu jenis barang, lalu tekan simpan agar stok bertambah otomatis.',
      },
    ],
  },
]

// Dua kartu tambahan khusus Pemilik (sesuai catatan pada frame Panduan di Figma).
export const OWNER_GUIDES = [
  {
    id: 'peringatan',
    title: 'Cara Membaca Peringatan & Stok',
    iconBg: 'bg-warning-soft text-warning',
    steps: [
      {
        title: 'Cek angka badge di menu Peringatan',
        description:
          'Angka merah menunjukkan jumlah produk habis/menipis ditambah batch yang kedaluwarsa atau mendekati kedaluwarsa.',
      },
      {
        title: 'Prioritaskan Habis dan Kedaluwarsa',
        description:
          'Urutan paling atas adalah yang paling mendesak. Gunakan Catat Barang Masuk untuk stok kurang atau Catat Dibuang untuk batch kedaluwarsa.',
      },
      {
        title: 'Cocokkan freezer lewat menu Stok',
        description:
          'Buka Rincian Batch untuk melihat tanggal kedaluwarsa per kiriman, dan pakai tombol Sesuaikan hanya jika isi freezer berbeda.',
      },
    ],
  },
  {
    id: 'rekomendasi',
    title: 'Cara Membaca Rekomendasi',
    iconBg: 'bg-info-soft text-info',
    steps: [
      {
        title: 'Baca ringkasan saran mingguan',
        description:
          'Menu Rekomendasi Restock merangkum produk yang disarankan segera dipesan berdasarkan pola penjualan dan sisa stok.',
      },
      {
        title: 'Periksa daftar Disarankan Dipesan & Tunda Dulu',
        description:
          'Produk bergerak cepat (Fast) dengan stok menipis diprioritaskan, sedangkan produk lambat (Slow) dengan stok cukup dapat ditunda.',
      },
      {
        title: 'Salin daftar sebelum pesan ke distributor',
        description:
          'Cek kembali kecocokan jumlah saran pesanan dengan kebutuhan toko sebelum menghubungi distributor.',
      },
    ],
  },
]

export const FAQ_ITEMS = [
  {
    id: 'ramai',
    question: 'Barang datang saat toko ramai, bagaimana?',
    answer:
      'Utamakan melayani pembeli di Kasir terlebih dahulu. Simpan sementara nota kiriman dan pisahkan dus barang yang baru datang, lalu catat sekaligus di menu Barang Masuk saat toko mulai lengang atau sebelum ganti shift.',
  },
  {
    id: 'selisih-freezer',
    question: 'Stok di aplikasi beda dengan freezer, apa yang dilakukan?',
    answer:
      'Laporkan ke Pemilik agar stok disesuaikan lewat menu Stok menggunakan tombol Sesuaikan. Pegawai tidak perlu mengubah data secara manual.',
  },
  {
    id: 'salah-input',
    question: 'Salah input, bagaimana memperbaiki?',
    answer:
      'Catat nomor transaksi atau nama produk yang keliru beserta jumlah sebenarnya, lalu informasikan ke Pemilik untuk dicocokkan melalui penyesuaian stok di menu Stok.',
  },
]
