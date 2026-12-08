import { createInitialAiHistory } from '../data/insightsDummy'

const AI_HISTORY_STORAGE_KEY = 'sindoe_135_ai_history_v1'
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export function getStoredAiHistory() {
  try {
    const raw = localStorage.getItem(AI_HISTORY_STORAGE_KEY)
    if (!raw) {
      const seed = createInitialAiHistory()
      localStorage.setItem(AI_HISTORY_STORAGE_KEY, JSON.stringify(seed))
      return seed
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const seed = createInitialAiHistory()
      localStorage.setItem(AI_HISTORY_STORAGE_KEY, JSON.stringify(seed))
      return seed
    }
    return parsed
  } catch {
    return createInitialAiHistory()
  }
}

export function resetAiHistory() {
  const seed = createInitialAiHistory()
  try {
    localStorage.setItem(AI_HISTORY_STORAGE_KEY, JSON.stringify(seed))
  } catch {
    // Abaikan jika storage tidak tersedia
  }
  return seed
}

// Mock POST /api/v1/ai/recommendations (Gen AI lewat backend, bukan langsung dari frontend).
export async function requestAiRestockSummary({
  recommendedItems = [],
  holdItems = [],
  simulateError = false,
}) {
  await delay(850)

  const existing = getStoredAiHistory()

  if (simulateError) {
    const failedEntry = {
      id: `ai-hist-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'Gagal',
      summary:
        'Ringkasan AI belum tersedia saat ini. Angka rekomendasi di bawah tetap bisa dipakai.',
    }
    const updated = [failedEntry, ...existing].slice(0, 10)
    try {
      localStorage.setItem(AI_HISTORY_STORAGE_KEY, JSON.stringify(updated))
    } catch {
      // Abaikan jika storage penuh
    }
    const err = new Error(
      'Ringkasan AI belum tersedia saat ini. Angka rekomendasi di bawah tetap bisa dipakai.',
    )
    err.history = updated
    throw err
  }

  const topOrderText =
    recommendedItems.length > 0
      ? recommendedItems
          .slice(0, 3)
          .map((item) => `${item.name} (${item.suggestedOrder})`)
          .join(', ')
      : 'tidak ada produk mendesak untuk dipesan'

  const topHoldText =
    holdItems.length > 0
      ? ` Tunda pemesanan ${holdItems
          .slice(0, 2)
          .map((item) => item.name)
          .join(' dan ')}: stok masih banyak dan sebagian mendekati kedaluwarsa.`
      : ''

  const summary =
    recommendedItems.length > 0
      ? `Minggu ini disarankan memesan ${topOrderText} karena stok menipis atau habis dengan pergerakan penjualan tinggi.${topHoldText}`
      : `Semua stok produk aktif dalam kondisi aman untuk minggu ini.${topHoldText}`

  const entry = {
    id: `ai-hist-${Date.now()}`,
    createdAt: new Date().toISOString(),
    status: 'Tersimpan',
    summary,
  }

  const updated = [entry, ...existing].slice(0, 10)
  try {
    localStorage.setItem(AI_HISTORY_STORAGE_KEY, JSON.stringify(updated))
  } catch {
    // Abaikan jika storage penuh
  }

  return { entry, history: updated }
}
