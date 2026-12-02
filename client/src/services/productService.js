import { INITIAL_PRODUCTS } from '../data/products'

const PRODUCTS_STORAGE_KEY = 'sindoe_135_products_v1'

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const INITIAL_PRODUCT_MAP = new Map(INITIAL_PRODUCTS.map((item) => [item.id, item]))

function cloneProducts(list) {
  return list.map((item) => ({
    ...item,
    batches: Array.isArray(item.batches) ? item.batches.map((b) => ({ ...b })) : [],
  }))
}

// Normalisasi data lama di localStorage (Tahap 3) yang belum punya field movement / batches.
function normalizeProducts(list) {
  let migrated = false
  const normalized = list.map((item) => {
    const seed = INITIAL_PRODUCT_MAP.get(item.id)
    const movement = item.movement ?? seed?.movement ?? 'Fast'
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

    if (item.movement !== movement) migrated = true
    return { ...item, movement, batches }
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

// Mock reset katalog produk ke data demo awal
export async function resetProducts() {
  await delay(150)
  const seed = cloneProducts(INITIAL_PRODUCTS)
  saveStoredProducts(seed)
  return seed
}
