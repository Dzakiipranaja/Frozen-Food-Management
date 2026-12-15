import apiClient from './apiClient'

// Ubah bentuk produk backend -> bentuk produk frontend.
// Backend: isActive, category (nama), id (string); Frontend: active.
function toFrontendProduct(p) {
  return {
    id: String(p.id),
    sku: p.sku,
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
      ? p.batches.map((b) => ({
          id: String(b.id),
          qty: Number(b.qty),
          expiryDate: b.expiryDate,
        }))
      : [],
  }
}

// GET /api/v1/products -> produk aktif (Kasir, Stok, Peringatan, Riwayat)
export async function getProducts() {
  const { data } = await apiClient.get('/products')
  return (data.products ?? []).map(toFrontendProduct)
}

// GET /api/v1/products/all -> termasuk nonaktif (Kelola Produk)
export async function getAllProducts() {
  const { data } = await apiClient.get('/products/all')
  return (data.products ?? []).map(toFrontendProduct)
}

// GET /api/v1/products/categories -> daftar kategori pill 'Semua' (filter).
export async function getCategories() {
  const { data } = await apiClient.get('/products/categories')
  return ['Semua', ...(data.categories ?? []).map((c) => c.name)]
}

// POST /api/v1/products (khusus pemilik)
export async function createProduct({ name, category, unit, price, minStock, active = true }) {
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

  const { data } = await apiClient.post('/products', {
    name: cleanName,
    category: cleanCategory,
    unit: cleanUnit,
    price: Math.round(numericPrice),
    minStock: numericMinStock,
    isActive: Boolean(active),
  })

  const products = await getAllProducts()
  return { product: toFrontendProduct(data.product), products }
}

// PUT /api/v1/products/:id (khusus pemilik)
export async function updateProduct(productId, { name, category, unit, price, minStock, active }) {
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

  const { data } = await apiClient.put(`/products/${productId}`, {
    name: cleanName,
    category: cleanCategory,
    unit: cleanUnit,
    price: Math.round(numericPrice),
    minStock: numericMinStock,
    isActive: typeof active === 'boolean' ? active : undefined,
  })

  const products = await getAllProducts()
  return { product: toFrontendProduct(data.product), products }
}

// PATCH /api/v1/products/:id/status (khusus pemilik)
export async function setProductActive(productId, active) {
  const { data } = await apiClient.patch(`/products/${productId}/status`, {
    isActive: Boolean(active),
  })
  const products = await getAllProducts()
  return { product: toFrontendProduct(data.product), products }
}

// Pembaca sinkron untuk kompatibilitas; data nyata lewat getProducts()/getAllProducts().
export function getStoredProducts() {
  return []
}

export function saveStoredProducts(products) {
  return products
}

// Reset katalog demo benar-benar terjadi lewat endpoint admin/reset-demo di
// transactionService.resetAllDemoData.
export async function resetProducts() {
  return []
}
