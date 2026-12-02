import {
  createInitialStockIns,
  createInitialTransactions,
  PAYMENT_METHODS,
} from '../data/products'
import { getStoredProducts, resetProducts, saveStoredProducts } from './productService'

const TRANSACTIONS_STORAGE_KEY = 'sindoe_135_transactions_v1'
const STOCK_IN_STORAGE_KEY = 'sindoe_135_stock_in_v1'

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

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
  for (const item of validatedItems) {
    addedByProduct.set(item.productId, (addedByProduct.get(item.productId) ?? 0) + item.qty)
  }

  const updatedProducts = products.map((product) => {
    const added = addedByProduct.get(product.id) ?? 0
    if (added === 0) return product
    return {
      ...product,
      stock: product.stock + added,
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

// Reset seluruh data demo (produk, transaksi, dan barang masuk) ke kondisi awal.
export async function resetAllDemoData() {
  const products = await resetProducts()
  const transactions = createInitialTransactions()
  const stockIns = createInitialStockIns()

  localStorage.setItem(TRANSACTIONS_STORAGE_KEY, JSON.stringify(transactions))
  localStorage.setItem(STOCK_IN_STORAGE_KEY, JSON.stringify(stockIns))

  return { products, transactions, stockIns }
}
