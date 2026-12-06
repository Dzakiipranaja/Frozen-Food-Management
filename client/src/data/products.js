// DUMMY, ganti dengan data asli toko
// Katalog awal 16 produk realistis Sindoe 135 (frozen food, snack, minuman, paket).
// Sebagian stok aman, sebagian menipis (<= minStock), dan 1 produk stok 0 untuk uji kondisi habis.
// Field `movement` (Fast/Slow) = DUMMY slot Data Science.
// Field `batches` = DUMMY batch awal kedaluwarsa agar halaman Stok & Peringatan langsung bisa diuji.

function offsetISODate(daysFromToday) {
  const d = new Date()
  d.setDate(d.getDate() + daysFromToday)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const PRODUCT_CATEGORIES = [
  'Semua',
  'Nugget',
  'Sosis',
  'Bakso',
  'Dimsum',
  'Kentang',
  'Seafood',
  'Snack',
  'Minuman',
  'Paket',
]

export const PAYMENT_METHODS = ['Tunai', 'QRIS', 'Debit']

export const INITIAL_PRODUCTS = [
  {
    id: 'prd-01',
    name: 'Nugget Ayam 500g',
    category: 'Nugget',
    unit: 'bungkus',
    price: 38000,
    stock: 24,
    minStock: 10,
    movement: 'Fast',
    batches: [{ id: 'b-01-1', qty: 24, expiryDate: offsetISODate(45) }],
  },
  {
    id: 'prd-02',
    name: 'Sosis Sapi 360g',
    category: 'Sosis',
    unit: 'bungkus',
    price: 32000,
    stock: 6,
    minStock: 10,
    movement: 'Fast',
    batches: [{ id: 'b-02-1', qty: 6, expiryDate: offsetISODate(55) }],
  },
  {
    id: 'prd-03',
    name: 'Bakso Sapi isi 50',
    category: 'Bakso',
    unit: 'bungkus',
    price: 45000,
    stock: 18,
    minStock: 8,
    movement: 'Fast',
    batches: [{ id: 'b-03-1', qty: 18, expiryDate: offsetISODate(12) }],
  },
  {
    id: 'prd-04',
    name: 'Bakso Ikan 500g',
    category: 'Bakso',
    unit: 'bungkus',
    price: 28000,
    stock: 30,
    minStock: 10,
    movement: 'Slow',
    batches: [
      { id: 'b-04-1', qty: 2, expiryDate: offsetISODate(-2) },
      { id: 'b-04-2', qty: 28, expiryDate: offsetISODate(7) },
    ],
  },
  {
    id: 'prd-05',
    name: 'Dimsum Ayam isi 20',
    category: 'Dimsum',
    unit: 'pack',
    price: 36000,
    stock: 3,
    minStock: 8,
    movement: 'Fast',
    batches: [{ id: 'b-05-1', qty: 3, expiryDate: offsetISODate(80) }],
  },
  {
    id: 'prd-06',
    name: 'Kentang Goreng 1 kg',
    category: 'Kentang',
    unit: 'bungkus',
    price: 42000,
    stock: 14,
    minStock: 8,
    movement: 'Fast',
    batches: [{ id: 'b-06-1', qty: 14, expiryDate: offsetISODate(100) }],
  },
  {
    id: 'prd-07',
    name: 'Tempura Udang 250g',
    category: 'Seafood',
    unit: 'pack',
    price: 30000,
    stock: 22,
    minStock: 8,
    movement: 'Slow',
    batches: [{ id: 'b-07-1', qty: 22, expiryDate: offsetISODate(5) }],
  },
  {
    id: 'prd-08',
    name: 'Cireng Isi Ayam 500g',
    category: 'Snack',
    unit: 'bungkus',
    price: 25000,
    stock: 0,
    minStock: 10,
    movement: 'Fast',
    batches: [],
  },
  {
    id: 'prd-09',
    name: 'Paket BBQ Hemat',
    category: 'Paket',
    unit: 'paket',
    price: 85000,
    stock: 9,
    minStock: 5,
    movement: 'Slow',
    batches: [{ id: 'b-09-1', qty: 9, expiryDate: offsetISODate(65) }],
  },
  {
    id: 'prd-10',
    name: 'Es Teh Susu Botol 250ml',
    category: 'Minuman',
    unit: 'botol',
    price: 7000,
    stock: 36,
    minStock: 12,
    movement: 'Fast',
    batches: [{ id: 'b-10-1', qty: 36, expiryDate: offsetISODate(58) }],
  },
  {
    id: 'prd-11',
    name: 'Nugget Crispy Bubble 500g',
    category: 'Nugget',
    unit: 'bungkus',
    price: 41000,
    stock: 16,
    minStock: 8,
    movement: 'Fast',
    batches: [{ id: 'b-11-1', qty: 16, expiryDate: offsetISODate(90) }],
  },
  {
    id: 'prd-12',
    name: 'Sosis Ayam Bakar 500g',
    category: 'Sosis',
    unit: 'bungkus',
    price: 29000,
    stock: 19,
    minStock: 8,
    movement: 'Fast',
    batches: [{ id: 'b-12-1', qty: 19, expiryDate: offsetISODate(75) }],
  },
  {
    id: 'prd-13',
    name: 'Gyoza Ayam isi 15',
    category: 'Dimsum',
    unit: 'pack',
    price: 34000,
    stock: 5,
    minStock: 8,
    movement: 'Fast',
    batches: [{ id: 'b-13-1', qty: 5, expiryDate: offsetISODate(62) }],
  },
  {
    id: 'prd-14',
    name: 'Otak-Otak Ikan 500g',
    category: 'Seafood',
    unit: 'bungkus',
    price: 24000,
    stock: 15,
    minStock: 8,
    movement: 'Slow',
    batches: [{ id: 'b-14-1', qty: 15, expiryDate: offsetISODate(50) }],
  },
  {
    id: 'prd-15',
    name: 'Risol Mayo isi 10',
    category: 'Snack',
    unit: 'pack',
    price: 27000,
    stock: 4,
    minStock: 8,
    movement: 'Fast',
    batches: [{ id: 'b-15-1', qty: 4, expiryDate: offsetISODate(40) }],
  },
  {
    id: 'prd-16',
    name: 'Susu Kurma Botol 250ml',
    category: 'Minuman',
    unit: 'botol',
    price: 12000,
    stock: 20,
    minStock: 10,
    movement: 'Slow',
    batches: [{ id: 'b-16-1', qty: 20, expiryDate: offsetISODate(35) }],
  },
]

// Helper membuat ISO timestamp pada hari ini agar data demo awal selalu tampil di "Hari Ini".
function todayAt(hours, minutes) {
  const d = new Date()
  d.setHours(hours, minutes, 0, 0)
  return d.toISOString()
}

// DUMMY, ganti dengan data transaksi asli dari backend /api/v1/transactions
export function createInitialTransactions() {
  return [
    {
      id: 'trx-seed-026',
      code: 'TRX-026',
      createdAt: todayAt(10, 28),
      paymentMethod: 'QRIS',
      total: 117000,
      staff: {
        id: 'usr-pegawai-1',
        name: 'Rina Safitri',
        roleLabel: 'Pegawai',
        shift: 'Shift Pagi',
      },
      items: [
        { productId: 'prd-09', name: 'Paket BBQ Hemat', price: 85000, qty: 1, subtotal: 85000 },
        { productId: 'prd-02', name: 'Sosis Sapi 360g', price: 32000, qty: 1, subtotal: 32000 },
      ],
    },
    {
      id: 'trx-seed-025',
      code: 'TRX-025',
      createdAt: todayAt(10, 15),
      paymentMethod: 'Debit',
      total: 132000,
      staff: {
        id: 'usr-pegawai-1',
        name: 'Rina Safitri',
        roleLabel: 'Pegawai',
        shift: 'Shift Pagi',
      },
      items: [
        { productId: 'prd-03', name: 'Bakso Sapi isi 50', price: 45000, qty: 2, subtotal: 90000 },
        { productId: 'prd-06', name: 'Kentang Goreng 1 kg', price: 42000, qty: 1, subtotal: 42000 },
      ],
    },
    {
      id: 'trx-seed-024',
      code: 'TRX-024',
      createdAt: todayAt(9, 54),
      paymentMethod: 'Tunai',
      total: 50000,
      staff: {
        id: 'usr-pegawai-1',
        name: 'Rina Safitri',
        roleLabel: 'Pegawai',
        shift: 'Shift Pagi',
      },
      items: [
        { productId: 'prd-05', name: 'Dimsum Ayam isi 20', price: 36000, qty: 1, subtotal: 36000 },
        { productId: 'prd-10', name: 'Es Teh Susu Botol 250ml', price: 7000, qty: 2, subtotal: 14000 },
      ],
    },
    {
      id: 'trx-seed-023',
      code: 'TRX-023',
      createdAt: todayAt(9, 30),
      paymentMethod: 'QRIS',
      total: 98000,
      staff: {
        id: 'usr-pegawai-1',
        name: 'Rina Safitri',
        roleLabel: 'Pegawai',
        shift: 'Shift Pagi',
      },
      items: [
        { productId: 'prd-07', name: 'Tempura Udang 250g', price: 30000, qty: 2, subtotal: 60000 },
        { productId: 'prd-01', name: 'Nugget Ayam 500g', price: 38000, qty: 1, subtotal: 38000 },
      ],
    },
  ]
}

// DUMMY, ganti dengan data barang masuk asli dari backend /api/v1/stock-in
export function createInitialStockIns() {
  const today = new Date()
  const yyyy = today.getFullYear()
  const mm = String(today.getMonth() + 1).padStart(2, '0')
  const dd = String(today.getDate()).padStart(2, '0')
  const entryDate = `${yyyy}-${mm}-${dd}`

  return [
    {
      id: 'in-seed-002',
      entryDate,
      createdAt: todayAt(9, 40),
      invoiceNumber: 'INV-2611-08',
      note: 'Simpan di freezer 1 rak tengah.',
      productId: 'prd-02',
      productName: 'Sosis Sapi 360g',
      qty: 6,
      expiryDate: '2027-01-20',
      staff: {
        id: 'usr-pegawai-1',
        name: 'Rina Safitri',
        roleLabel: 'Pegawai',
        shift: 'Shift Pagi',
      },
    },
    {
      id: 'in-seed-001',
      entryDate,
      createdAt: todayAt(8, 15),
      invoiceNumber: 'INV-2611-07',
      note: '',
      productId: 'prd-01',
      productName: 'Nugget Ayam 500g',
      qty: 12,
      expiryDate: '2026-12-12',
      staff: {
        id: 'usr-pegawai-1',
        name: 'Rina Safitri',
        roleLabel: 'Pegawai',
        shift: 'Shift Pagi',
      },
    },
  ]
}
