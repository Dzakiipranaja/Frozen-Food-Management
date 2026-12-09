import {
  createInitialStockIns,
  createInitialTransactions,
  PAYMENT_METHODS,
} from '../data/products'
import { getStoredProducts, resetProducts, saveStoredProducts } from './productService'
import { resetDemoAccounts } from './authService'
import { resetAiHistory } from './insightService'

const TRANSACTIONS_STORAGE_KEY = 'sindoe_135_transactions_v1'
const STOCK_IN_STORAGE_KEY = 'sindoe_135_stock_in_v1'
const ADJUSTMENTS_STORAGE_KEY = 'sindoe_135_adjustments_v1'

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// Kurangi batch secara FEFO (kedaluwarsa terdekat keluar lebih dulu).
function deductBatchesFEFO(batches = [], amount = 0) {
  let remaining = amount
  const sorted = batches
    .filter((b) => Number(b.qty) > 0)
    .map((b) => ({ ...b }))
    .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate))

  const next = []
  for (const batch of sorted) {
    if (remaining <= 0) {
      next.push(batch)
      continue
    }
    if (batch.qty <= remaining) {
      remaining -= batch.qty
    } else {
      next.push({ ...batch, qty: batch.qty - remaining })
      remaining = 0
    }
  }
  return next
}

// Tambahkan batch baru (gabung jika tanggal kedaluwarsa sama).
function appendBatches(batches = [], incomingList = []) {
  const next = batches.filter((b) => Number(b.qty) > 0).map((b) => ({ ...b }))
  for (const inc of incomingList) {
    const existing = next.find((b) => b.expiryDate === inc.expiryDate)
    if (existing) {
      existing.qty += inc.qty
    } else {
      next.push({
        id: `b-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        qty: inc.qty,
        expiryDate: inc.expiryDate,
      })
    }
  }
  next.sort((a, b) => a.expiryDate.localeCompare(b.expiryDate))
  return next
}

function readStoredList(key, createSeed) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) {
      const seed = createSeed()
      localStorage.setItem(key, JSON.stringify(seed))
      return seed
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      const seed = createSeed()
      localStorage.setItem(key, JSON.stringify(seed))
      return seed
    }
    return parsed
  } catch {
    const seed = createSeed()
    try {
      localStorage.setItem(key, JSON.stringify(seed))
    } catch {
      // Abaikan jika storage tidak tersedia
    }
    return seed
  }
}

export function getStoredTransactions() {
  return readStoredList(TRANSACTIONS_STORAGE_KEY, createInitialTransactions)
}

export function getStoredStockIns() {
  return readStoredList(STOCK_IN_STORAGE_KEY, createInitialStockIns)
}

function generateTransactionCode(existingList, now = new Date()) {
  const dd = String(now.getDate()).padStart(2, '0')
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const nextNumber = existingList.length + 23
  const seq = String(nextNumber).padStart(3, '0')
  return `TRX-${dd}${mm}-${seq}`
}

// Mock GET /api/v1/transactions
export async function getTransactions() {
  await delay(180)
  return getStoredTransactions()
}

// Mock POST /api/v1/transactions
// Mencatat penjualan dari Kasir dan mengurangi stok produk secara atomik.
export async function createSaleTransaction({ items, paymentMethod, staff }) {
  await delay(380)

  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Keranjang masih kosong. Pilih minimal satu produk.')
  }

  const normalizedMethod = PAYMENT_METHODS.includes(paymentMethod) ? paymentMethod : 'Tunai'
  const products = getStoredProducts()
  const productMap = new Map(products.map((p) => [p.id, p]))

  // Validasi semua item terhadap stok terbaru sebelum memotong stok
  const resolvedItems = []
  for (const item of items) {
    const product = productMap.get(item.productId)
    if (!product) {
      throw new Error('Salah satu produk tidak ditemukan di katalog.')
    }
    const qty = Number(item.qty)
    if (!Number.isInteger(qty) || qty <= 0) {
      throw new Error(`Jumlah untuk ${product.name} harus bilangan bulat lebih dari 0.`)
    }
    if (product.stock <= 0) {
      throw new Error(`Stok ${product.name} sudah habis.`)
    }
    if (qty > product.stock) {
      throw new Error(`Stok ${product.name} hanya tersisa ${product.stock}.`)
    }
    resolvedItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      qty,
      subtotal: product.price * qty,
    })
  }

  const qtyByProduct = new Map()
  for (const item of resolvedItems) {
    qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) ?? 0) + item.qty)
  }

  const updatedProducts = products.map((product) => {
    const deducted = qtyByProduct.get(product.id) ?? 0
    if (deducted === 0) return product
    return {
      ...product,
      stock: Math.max(0, product.stock - deducted),
      batches: deductBatchesFEFO(product.batches, deducted),
    }
  })

  const now = new Date()
  const existingTransactions = getStoredTransactions()
  const total = resolvedItems.reduce((sum, item) => sum + item.subtotal, 0)

  const transaction = {
    id: `trx-${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`,
    code: generateTransactionCode(existingTransactions, now),
    createdAt: now.toISOString(),
    paymentMethod: normalizedMethod,
    total,
    staff: staff
      ? {
          id: staff.id,
          name: staff.name,
          roleLabel: staff.roleLabel,
          shift: staff.shift,
        }
      : {
          id: 'unknown',
          name: 'Petugas',
          roleLabel: 'Pegawai',
          shift: 'Shift Pagi',
        },
    items: resolvedItems,
  }

  const updatedTransactions = [transaction, ...existingTransactions]

  saveStoredProducts(updatedProducts)
  localStorage.setItem(TRANSACTIONS_STORAGE_KEY, JSON.stringify(updatedTransactions))

  return {
    transaction,
    products: updatedProducts,
    transactions: updatedTransactions,
  }
}

// Mock GET /api/v1/stock-in
export async function getStockIns() {
  await delay(180)
  return getStoredStockIns()
}

// Mock POST /api/v1/stock-in
// Mencatat kiriman barang masuk (multi-item), menambah stok, dan menyimpan tanggal kedaluwarsa tiap item.
export async function createStockIn({ entryDate, invoiceNumber = '', items, note = '', staff }) {
  await delay(380)

  if (!entryDate) {
    throw new Error('Tanggal masuk wajib diisi.')
  }

  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Tambahkan minimal satu barang sebelum menyimpan.')
  }

  const products = getStoredProducts()
  const productMap = new Map(products.map((p) => [p.id, p]))

  const validatedItems = []
  for (const item of items) {
    const product = productMap.get(item.productId)
    if (!product) {
      throw new Error('Produk yang dipilih tidak valid.')
    }
    const qty = Number(item.qty)
    if (!Number.isInteger(qty) || qty <= 0) {
      throw new Error(`Jumlah untuk ${product.name} harus bilangan bulat positif.`)
    }
    if (!item.expiryDate) {
      throw new Error(`Tanggal kedaluwarsa untuk ${product.name} wajib diisi.`)
    }
    validatedItems.push({
      productId: product.id,
      productName: product.name,
      qty,
      expiryDate: item.expiryDate,
    })
  }

  const addedByProduct = new Map()
  const batchesByProduct = new Map()
  for (const item of validatedItems) {
    addedByProduct.set(item.productId, (addedByProduct.get(item.productId) ?? 0) + item.qty)
    const list = batchesByProduct.get(item.productId) ?? []
    list.push({ qty: item.qty, expiryDate: item.expiryDate })
    batchesByProduct.set(item.productId, list)
  }

  const updatedProducts = products.map((product) => {
    const added = addedByProduct.get(product.id) ?? 0
    if (added === 0) return product
    return {
      ...product,
      stock: product.stock + added,
      batches: appendBatches(product.batches, batchesByProduct.get(product.id) ?? []),
    }
  })

  const now = new Date()
  const cleanInvoice = invoiceNumber.trim()
  const cleanNote = note.trim()
  const staffPayload = staff
    ? {
        id: staff.id,
        name: staff.name,
        roleLabel: staff.roleLabel,
        shift: staff.shift,
      }
    : {
        id: 'unknown',
        name: 'Petugas',
        roleLabel: 'Pegawai',
        shift: 'Shift Pagi',
      }

  const newEntries = validatedItems.map((item, idx) => ({
    id: `in-${now.getTime()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    entryDate,
    createdAt: now.toISOString(),
    invoiceNumber: cleanInvoice,
    note: cleanNote,
    productId: item.productId,
    productName: item.productName,
    qty: item.qty,
    expiryDate: item.expiryDate,
    staff: staffPayload,
  }))

  const existingStockIns = getStoredStockIns()
  const updatedStockIns = [...newEntries, ...existingStockIns]

  saveStoredProducts(updatedProducts)
  localStorage.setItem(STOCK_IN_STORAGE_KEY, JSON.stringify(updatedStockIns))

  return {
    entries: newEntries,
    products: updatedProducts,
    stockIns: updatedStockIns,
  }
}

// Mock POST /api/v1/stock-adjustments
// Menyesuaikan stok di sistem agar sesuai isi freezer (atau membuang batch kedaluwarsa).
export async function adjustProductStock({
  productId,
  actualStock,
  reason = 'Selisih hitung fisik',
  note = '',
  staff,
  discardBatchId = null,
}) {
  await delay(300)

  const products = getStoredProducts()
  const target = products.find((p) => p.id === productId)
  if (!target) {
    throw new Error('Produk tidak ditemukan.')
  }

  let nextStock = Number(actualStock)
  let nextBatches = Array.isArray(target.batches) ? target.batches.map((b) => ({ ...b })) : []

  if (discardBatchId) {
    const targetBatch = nextBatches.find((b) => b.id === discardBatchId)
    if (!targetBatch) {
      throw new Error('Batch yang dipilih sudah tidak tersedia.')
    }
    nextStock = Math.max(0, target.stock - targetBatch.qty)
    nextBatches = nextBatches.filter((b) => b.id !== discardBatchId)
  } else {
    if (!Number.isInteger(nextStock) || nextStock < 0) {
      throw new Error('Stok di freezer harus berupa bilangan bulat 0 atau lebih.')
    }
    const delta = nextStock - target.stock
    if (delta === 0) {
      throw new Error('Stok di freezer sama dengan stok di sistem.')
    }
    if (delta < 0) {
      nextBatches = deductBatchesFEFO(nextBatches, Math.abs(delta))
    } else {
      // Jika penyesuaian menambah stok, tambahkan ke batch terbaru atau buat batch estimasi +60 hari
      if (nextBatches.length > 0) {
        nextBatches.sort((a, b) => a.expiryDate.localeCompare(b.expiryDate))
        nextBatches[nextBatches.length - 1].qty += delta
      } else {
        const d = new Date()
        d.setDate(d.getDate() + 60)
        const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
        nextBatches = [{ id: `b-adj-${Date.now()}`, qty: delta, expiryDate: iso }]
      }
    }
  }

  const delta = nextStock - target.stock
  const updatedProducts = products.map((product) =>
    product.id === productId
      ? { ...product, stock: nextStock, batches: nextBatches }
      : product,
  )

  const record = {
    id: `adj-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    productId: target.id,
    productName: target.name,
    previousStock: target.stock,
    newStock: nextStock,
    delta,
    reason,
    note: note.trim(),
    staff: staff
      ? { id: staff.id, name: staff.name, roleLabel: staff.roleLabel, shift: staff.shift }
      : { id: 'unknown', name: 'Pemilik', roleLabel: 'Pemilik', shift: 'Shift Pagi' },
  }

  saveStoredProducts(updatedProducts)
  try {
    const existing = JSON.parse(localStorage.getItem(ADJUSTMENTS_STORAGE_KEY) || '[]')
    const list = Array.isArray(existing) ? [record, ...existing] : [record]
    localStorage.setItem(ADJUSTMENTS_STORAGE_KEY, JSON.stringify(list))
  } catch {
    // Abaikan jika storage penuh
  }

  return {
    adjustment: record,
    products: updatedProducts,
  }
}

// Reset seluruh data demo (produk, transaksi, barang masuk, dan akun demo) ke kondisi awal.
export async function resetAllDemoData() {
  const products = await resetProducts()
  const transactions = createInitialTransactions()
  const stockIns = createInitialStockIns()
  resetDemoAccounts()
  resetAiHistory()

  localStorage.setItem(TRANSACTIONS_STORAGE_KEY, JSON.stringify(transactions))
  localStorage.setItem(STOCK_IN_STORAGE_KEY, JSON.stringify(stockIns))
  localStorage.removeItem(ADJUSTMENTS_STORAGE_KEY)

  return { products, transactions, stockIns }
}
