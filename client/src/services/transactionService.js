import apiClient from './apiClient'
import { getAllProducts, getProducts } from './productService'

// Ubah bentuk produk backend -> bentuk produk frontend.
// Backend: isActive, category (nama), id (string); Frontend: active.
function toFrontendProduct(p) {
  return {
    id: String(p.id),
    name: p.name,
    brand: p.brand ?? null,
    category: p.category ?? 'Lainnya',
    unit: p.unit ?? 'pcs',
    movement: p.movement ?? 'Fast',
    movementStatus: p.movementStatus ?? 'Aktif',
    externalId: p.externalId ?? null,
    price: Number(p.price ?? 0),
    stock: Number(p.stock ?? 0),
    minStock: Number(p.minStock ?? 0),
    active: p.isActive !== false,
    isActive: p.isActive !== false,
    batches: Array.isArray(p.batches)
      ? p.batches.map((b) => ({ id: String(b.id), qty: Number(b.qty), expiryDate: b.expiryDate }))
      : [],
  }
}

function fetchProductsForRole(isOwner) {
  return isOwner ? getAllProducts() : getProducts()
}

// GET /api/v1/transactions
export async function getTransactions() {
  const { data } = await apiClient.get('/transactions')
  return data.transactions ?? []
}

// POST /api/v1/transactions
// Mencatat penjualan dari Kasir; stok & batch dipotong FEFO di database.
// Backend sales.routes.js memetakan label 'Tunai' | 'QRIS' | 'Debit' -> 'cash' | 'qris' | 'card'.
export async function createSaleTransaction({ items, paymentMethod, isOwner = false }) {
  const { data } = await apiClient.post('/transactions', {
    items: (items ?? []).map((item) => ({
      productId: item.productId,
      qty: Number(item.qty),
    })),
    paymentMethod,
  })

  const [products, transactions] = await Promise.all([
    fetchProductsForRole(isOwner),
    getTransactions(),
  ])
  return { transaction: data.transaction, products, transactions }
}

// GET /api/v1/stock-in
export async function getStockIns() {
  const { data } = await apiClient.get('/stock-in')
  return data.stockIns ?? []
}

// POST /api/v1/stock-in
// Mencatat kiriman barang masuk (multi-item); batch FEFO dibuat otomatis di DB.
export async function createStockIn({
  entryDate,
  invoiceNumber = '',
  items,
  note = '',
  isOwner = false,
}) {
  await apiClient.post('/stock-in', {
    entryDate,
    invoiceNumber,
    note,
    items: (items ?? []).map((item) => ({
      productId: item.productId,
      qty: Number(item.qty),
      expiryDate: item.expiryDate,
    })),
  })

  const [products, stockIns] = await Promise.all([fetchProductsForRole(isOwner), getStockIns()])
  return { stockIns, products }
}

// POST /api/v1/stock-adjustments
// Dua mode:
//   A) Buang batch kedaluwarsa (dari Peringatan)  -> kirim discardBatchId
//   B) Koreksi isi freezer (dari Stok)            -> kirim actualStock
export async function adjustProductStock({
  productId,
  actualStock,
  reason = 'Selisih hitung fisik',
  note = '',
  discardBatchId = null,
}) {
  const payload = { productId, reason, note }
  if (discardBatchId) {
    payload.discardBatchId = discardBatchId
  } else {
    payload.actualStock = Number(actualStock)
  }
  const { data } = await apiClient.post('/stock-adjustments', payload)
  const products = Array.isArray(data.products)
    ? data.products.map(toFrontendProduct)
    : await getAllProducts()
  return { adjustment: data.adjustment, products }
}

// POST /api/v1/admin/reset-demo -> kembalikan katalog demo awal (khusus pemilik)
export async function resetAllDemoData() {
  const { data } = await apiClient.post('/admin/reset-demo')
  const [products, transactions, stockIns] = await Promise.all([
    getAllProducts(),
    getTransactions(),
    getStockIns(),
  ])
  return { ...data, products, transactions, stockIns }
}
