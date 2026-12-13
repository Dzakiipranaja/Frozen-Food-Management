import apiClient from './apiClient'
import { getProducts } from './productService'

// GET /api/v1/transactions
export async function getTransactions() {
  const { data } = await apiClient.get('/transactions')
  return data.transactions
}

// POST /api/v1/transactions
// Mencatat penjualan dari Kasir; stok & batch dipotong FEFO di database.
export async function createSaleTransaction({ items, paymentMethod }) {
  const { data } = await apiClient.post('/transactions', {
    items: items.map((item) => ({
      productId: item.productId,
      qty: Number(item.qty),
    })),
    paymentMethod,
  })

  const [products, transactions] = await Promise.all([getProducts(), getTransactions()])
  return { transaction: data.transaction, products, transactions }
}

// GET /api/v1/stock-in
export async function getStockIns() {
  const { data } = await apiClient.get('/stock-in')
  return data.stockIns
}

// POST /api/v1/stock-in
// Mencatat kiriman barang masuk (multi-item); batch FEFO dibuat otomatis di DB.
export async function createStockIn({ entryDate, invoiceNumber, items, note }) {
  const { data } = await apiClient.post('/stock-in', {
    entryDate,
    invoiceNumber,
    note,
    items: items.map((item) => ({
      productId: item.productId,
      qty: Number(item.qty),
      expiryDate: item.expiryDate,
    })),
  })

  const [products, stockIns] = await Promise.all([getProducts(), getStockIns()])
  return { entries: data.stockIns, products, stockIns }
}

// POST /api/v1/stock-adjustments
// Dua mode:
//   A) Buang batch kedaluwarsa (dari Peringatan)   -> kirim discardBatchId
//   B) Koreksi stok freezer (dari Stok)            -> kirim actualStock
export async function adjustProductStock({
  productId,
  actualStock,
  reason = 'Selisih hitung fisik',
  note = '',
  discardBatchId = null,
}) {
  const payload = {
    productId,
    reason,
    note,
  }
  if (discardBatchId) {
    payload.discardBatchId = discardBatchId
  } else {
    payload.actualStock = Number(actualStock)
  }

  const { data } = await apiClient.post('/stock-adjustments', payload)
  const products = data.products ?? (await getProducts())
  return { adjustment: data.adjustment, products }
}

// POST /api/v1/admin/reset-demo -> kembalikan katalog demo awal (khusus pemilik)
export async function resetAllDemoData() {
  const { data } = await apiClient.post('/admin/reset-demo')
  const [products, transactions, stockIns] = await Promise.all([
    getProducts(),
    getTransactions(),
    getStockIns(),
  ])
  return { ...data, products, transactions, stockIns }
}
