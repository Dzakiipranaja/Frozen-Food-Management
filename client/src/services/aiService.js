import apiClient from './apiClient'

// Service panggilan ke endpoint AI backend kita (/api/v1/ai/...).
// Backend Express yang memanggil AI Service Verceel (key tidak bocor ke browser).

// POST /api/v1/ai/recommend-restock
// Backend menyusun payload dari DB lalu memanggil Verceel /recommend-restock.
export async function fetchAiRestock() {
  const { data } = await apiClient.post('/ai/recommend-restock', {})
  return data
}

// POST /api/v1/ai/summary
// Kirim daftar item (hasil rekomendasi) agar dibuatkan ringkasan teks.
export async function fetchAiSummary({ items, allowFallback = true }) {
  const { data } = await apiClient.post('/ai/summary', {
    items: items ?? [],
    allow_fallback: allowFallback,
  })
  return data
}

export default {
  fetchAiRestock,
  fetchAiSummary,
}
