import { INITIAL_PRODUCTS } from '../data/products'

const PRODUCTS_STORAGE_KEY = 'sindoe_135_products_v1'

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const INITIAL_PRODUCT_MAP = new Map(INITIAL_PRODUCTS.map((item) => [item.id, item]))

function cloneProducts(list) {
  return list.map((item) => ({
    ...item,
    active: item.active !== false,
    batches: Array.isArray(item.batches) ? item.batches.map((b) => ({ ...b })) : [],
  }))
}

// Normalisasi data lama di localStorage yang belum punya field movement / batches / active.
function normalizeProducts(list) {
  let migrated = false
  const normalized = list.map((item) => {
    const seed = INITIAL_PRODUCT_MAP.get(item.id)
    const movement = item.movement ?? seed?.movement ?? 'Fast'
    const active = item.active !== false
    let batches = Array.isArray(item.batches) ? item.batches.map((b) => ({ ...b })) : null

    if (!batches) {
      migrated = true
      if (item.stock <= 0) {
        batches = []
      } else if (seed?.batches?.length) {
        const seedTotal = seed.batches.reduce((sum, b) => sum + b.qty, 0)
        if (seedTotal === item.stock) {
          batches = seed.batches.map((b) => ({ ...b }))
        } else {
          batches = [{ id: `b-mig-${item.id}`, qty: item.stock, expiryDate: seed.batches[0].expiryDate }]
        }
      } else {
        batches = []
      }
    }

    if (item.movement !== movement || item.active !== active) migrated = true
    return { ...item, active, movement, batches }
  })

  if (migrated) {
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(normalized))
    } catch {
      // Abaikan jika storage tidak tersedia
    }
  }
  return normalized
}

export function getStoredProducts() {
  try {
    const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY)
    if (!raw) {
      const seed = cloneProducts(INITIAL_PRODUCTS)
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(seed))
      return seed
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const seed = cloneProducts(INITIAL_PRODUCTS)
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(seed))
      return seed
    }
    return normalizeProducts(parsed)
  } catch {
    const seed = cloneProducts(INITIAL_PRODUCTS)
    try {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(seed))
    } catch {
      // Abaikan jika storage tidak tersedia
    }
    return seed
  }
}

export function saveStoredProducts(products) {
  localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products))
  return products
}

// Mock GET /api/v1/products
export async function getProducts() {
  await delay(180)
  return getStoredProducts()
}

// Mock POST /api/v1/products
export async function createProduct({ name, category, unit, price, minStock, active = true }) {
  await delay(320)

  const cleanName = String(name ?? '').trim()
  const cleanCategory = String(category ?? '').trim()
  const cleanUnit = String(unit ?? '').trim()
  const numericPrice = Number(price)
  const numericMinStock = Number(minStock)

  if (!cleanName) throw new Error('Nama produk wajib diisi.')
  if (!cleanCategory) throw new Error('Kategori produk wajib dipilih.')
  if (!cleanUnit) throw new Error('Satuan produk wajib dipilih.')
  if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
    throw new Error('Harga harus lebih dari 0.')
  }
  if (!Number.isInteger(numericMinStock) || numericMinStock < 0) {
    throw new Error('Stok minimum harus berupa bilangan bulat 0 atau lebih.')
  }

  const products = getStoredProducts()
  const duplicate = products.some(
    (item) => item.name.trim().toLowerCase() === cleanName.toLowerCase(),
  )
  if (duplicate) {
    throw new Error('Nama produk sudah terdaftar di katalog.')
  }

  const newProduct = {
    id: `prd-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    name: cleanName,
    category: cleanCategory,
    unit: cleanUnit,
    price: Math.round(numericPrice),
    stock: 0,
    minStock: numericMinStock,
    active: Boolean(active),
    movement: 'Fast',
    batches: [],
  }

  const updated = [newProduct, ...products]
  saveStoredProducts(updated)
  return { product: newProduct, products: updated }
}

// Mock PUT /api/v1/products/:id
export async function updateProduct(productId, { name, category, unit, price, minStock, active }) {
  await delay(320)

  const cleanName = String(name ?? '').trim()
  const cleanCategory = String(category ?? '').trim()
  const cleanUnit = String(unit ?? '').trim()
  const numericPrice = Number(price)
  const numericMinStock = Number(minStock)

  if (!cleanName) throw new Error('Nama produk wajib diisi.')
  if (!cleanCategory) throw new Error('Kategori produk wajib dipilih.')
  if (!cleanUnit) throw new Error('Satuan produk wajib dipilih.')
  if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
    throw new Error('Harga harus lebih dari 0.')
  }
  if (!Number.isInteger(numericMinStock) || numericMinStock < 0) {
    throw new Error('Stok minimum harus berupa bilangan bulat 0 atau lebih.')
  }

  const products = getStoredProducts()
  const existing = products.find((p) => p.id === productId)
  if (!existing) throw new Error('Produk tidak ditemukan.')

  const duplicate = products.some(
    (item) =>
      item.id !== productId && item.name.trim().toLowerCase() === cleanName.toLowerCase(),
  )
  if (duplicate) {
    throw new Error('Nama produk sudah dipakai oleh produk lain.')
  }

  const updatedProduct = {
    ...existing,
    name: cleanName,
    category: cleanCategory,
    unit: cleanUnit,
    price: Math.round(numericPrice),
    minStock: numericMinStock,
    active: typeof active === 'boolean' ? active : existing.active !== false,
  }

  const updated = products.map((p) => (p.id === productId ? updatedProduct : p))
  saveStoredProducts(updated)
  return { product: updatedProduct, products: updated }
}

// Mock PATCH /api/v1/products/:id/status
export async function setProductActive(productId, active) {
  await delay(280)

  const products = getStoredProducts()
  const existing = products.find((p) => p.id === productId)
  if (!existing) throw new Error('Produk tidak ditemukan.')

  const updatedProduct = { ...existing, active: Boolean(active) }
  const updated = products.map((p) => (p.id === productId ? updatedProduct : p))
  saveStoredProducts(updated)
  return { product: updatedProduct, products: updated }
}

// Mock reset katalog produk ke data demo awal
export async function resetProducts() {
  await delay(150)
  const seed = cloneProducts(INITIAL_PRODUCTS)
  saveStoredProducts(seed)
  return seed
}
