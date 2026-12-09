// Utilitas perhitungan status stok, kedaluwarsa, dan peringatan dari state bersama.

export const EXPIRY_SOON_DAYS = 14

export const ADJUSTMENT_REASONS = [
  'Rusak/Kedaluwarsa',
  'Selisih hitung fisik',
  'Koreksi salah input',
  'Lainnya',
]

// Hitung selisih hari antara tanggal kedaluwarsa (YYYY-MM-DD) dan hari ini (lokal).
export function getDaysUntilExpiry(expiryDate, referenceDate = new Date()) {
  if (!expiryDate) return null
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  )
  const target = /^\d{4}-\d{2}-\d{2}$/.test(expiryDate)
    ? new Date(`${expiryDate}T00:00:00`)
    : new Date(expiryDate)
  if (Number.isNaN(target.getTime())) return null
  const targetDay = new Date(target.getFullYear(), target.getMonth(), target.getDate())
  return Math.round((targetDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

export function getExpiryStatus(expiryDate, referenceDate = new Date()) {
  const daysLeft = getDaysUntilExpiry(expiryDate, referenceDate)
  if (daysLeft === null) return { status: 'none', daysLeft: null }
  if (daysLeft < 0) return { status: 'expired', daysLeft }
  if (daysLeft <= EXPIRY_SOON_DAYS) return { status: 'soon', daysLeft }
  return { status: 'safe', daysLeft }
}

// Status stok: 'habis' (0), 'menipis' (<= minStock), 'aman' (> minStock)
export function getStockStatus(product) {
  if (product.stock <= 0) return 'habis'
  if (product.stock <= product.minStock) return 'menipis'
  return 'aman'
}

export function getActiveBatches(product) {
  if (!Array.isArray(product?.batches)) return []
  return product.batches
    .filter((b) => Number(b.qty) > 0 && b.expiryDate)
    .slice()
    .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate))
}

export function getNearestBatch(product) {
  const batches = getActiveBatches(product)
  return batches[0] ?? null
}

// Kumpulan peringatan stok & kedaluwarsa yang diturunkan langsung dari state produk.
export function computeInventoryAlerts(products, referenceDate = new Date()) {
  const stockAlerts = []
  const expiryAlerts = []

  for (const product of products) {
    if (product.active === false) continue
    const status = getStockStatus(product)
    if (status === 'habis' || status === 'menipis') {
      stockAlerts.push({
        id: `stock-${product.id}`,
        productId: product.id,
        productName: product.name,
        category: product.category,
        unit: product.unit,
        stock: product.stock,
        minStock: product.minStock,
        severity: status === 'habis' ? 'habis' : 'menipis',
      })
    }

    const batches = getActiveBatches(product)
    for (const batch of batches) {
      const { status: expStatus, daysLeft } = getExpiryStatus(batch.expiryDate, referenceDate)
      if (expStatus === 'expired' || expStatus === 'soon') {
        expiryAlerts.push({
          id: `exp-${product.id}-${batch.id}`,
          batchId: batch.id,
          productId: product.id,
          productName: product.name,
          unit: product.unit,
          qty: batch.qty,
          expiryDate: batch.expiryDate,
          severity: expStatus,
          daysLeft,
        })
      }
    }
  }

  // Urutkan: Habis dulu, lalu Menipis (stok paling sedikit dulu)
  stockAlerts.sort((a, b) => {
    if (a.severity !== b.severity) return a.severity === 'habis' ? -1 : 1
    return a.stock - b.stock
  })

  // Urutkan: Kedaluwarsa paling lama lewat dulu, lalu Segera paling dekat
  expiryAlerts.sort((a, b) => a.daysLeft - b.daysLeft)

  return {
    stockAlerts,
    expiryAlerts,
    totalCount: stockAlerts.length + expiryAlerts.length,
  }
}
