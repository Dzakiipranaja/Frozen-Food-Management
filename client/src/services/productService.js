import { INITIAL_PRODUCTS } from '../data/products'

const PRODUCTS_STORAGE_KEY = 'sindoe_135_products_v1'

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function cloneProducts(list) {
  return list.map((item) => ({ ...item }))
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
    return parsed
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
