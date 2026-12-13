import apiClient from './apiClient'

// GET /api/v1/products -> { products: [...] } dalam bentuk yang siap dipakai UI.
export async function getProducts() {
  const { data } = await apiClient.get('/products')
  return data.products
}

// Ambil daftar kategori (untuk filter). Konversi bentuk API -> pill 'Semua' + nama.
export async function getCategories() {
  const { data } = await apiClient.get('/products/categories')
  return ['Semua', ...data.categories.map((c) => c.name)]
}

// Buat produk baru (khusus pemilik). Stok awal harus 0 (diisi lewat barang masuk).
export async function createProduct(payload) {
  const { data } = await apiClient.post('/products', payload)
  return data.product
}
