// DUMMY — slot hasil Data Science dan riwayat Gen AI.
// Ganti dengan respons backend /api/v1/insights dan /api/v1/ai/recommendations saat integrasi.

// DUMMY tren penjualan 6 hari sebelumnya (dalam Rupiah); hari ke-7 (hari ini) dihitung LIVE dari StoreContext.
export const DUMMY_PAST_DAYS_SALES = [
  { offsetDays: -6, revenue: 1320000 },
  { offsetDays: -5, revenue: 1760000 },
  { offsetDays: -4, revenue: 2040000 },
  { offsetDays: -3, revenue: 1150000 },
  { offsetDays: -2, revenue: 1210000 },
  { offsetDays: -1, revenue: 1390000 },
]

// DUMMY baseline rata-rata penjualan harian & total 7 hari (hasil analitik Data Science)
export const DUMMY_PRODUCT_DS_METRICS = {
  'prd-01': { avgDailySold: 8.3, sold7dBaseline: 57, suggestedOrder: 24 },
  'prd-02': { avgDailySold: 6.3, sold7dBaseline: 43, suggestedOrder: 40 },
  'prd-03': { avgDailySold: 3.9, sold7dBaseline: 25, suggestedOrder: 18 },
  'prd-04': { avgDailySold: 0.9, sold7dBaseline: 6, suggestedOrder: 0 },
  'prd-05': { avgDailySold: 2.7, sold7dBaseline: 18, suggestedOrder: 20 },
  'prd-06': { avgDailySold: 4.4, sold7dBaseline: 30, suggestedOrder: 16 },
  'prd-07': { avgDailySold: 0.6, sold7dBaseline: 4, suggestedOrder: 0 },
  'prd-08': { avgDailySold: 3.1, sold7dBaseline: 22, suggestedOrder: 24 },
  'prd-09': { avgDailySold: 0.3, sold7dBaseline: 2, suggestedOrder: 0 },
  'prd-10': { avgDailySold: 13.7, sold7dBaseline: 94, suggestedOrder: 36 },
  'prd-11': { avgDailySold: 3.2, sold7dBaseline: 22, suggestedOrder: 16 },
  'prd-12': { avgDailySold: 2.8, sold7dBaseline: 19, suggestedOrder: 15 },
  'prd-13': { avgDailySold: 2.4, sold7dBaseline: 16, suggestedOrder: 18 },
  'prd-14': { avgDailySold: 0.8, sold7dBaseline: 5, suggestedOrder: 0 },
  'prd-15': { avgDailySold: 2.6, sold7dBaseline: 18, suggestedOrder: 18 },
  'prd-16': { avgDailySold: 1.1, sold7dBaseline: 7, suggestedOrder: 0 },
}

// DUMMY riwayat hasil generasi ringkasan Gen AI (tersimpan di database backend nanti)
export function createInitialAiHistory() {
  const now = Date.now()
  return [
    {
      id: 'ai-hist-003',
      createdAt: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
      status: 'Tersimpan',
      summary:
        'Minggu ini disarankan memesan Cireng Isi Ayam 500g (24), Dimsum Ayam isi 20 (20), dan Sosis Sapi 360g (40) karena stok menipis dan penjualannya cepat. Tunda pemesanan Bakso Ikan 500g dan Tempura Udang 250g: stok masih banyak dan mendekati kedaluwarsa.',
    },
    {
      id: 'ai-hist-002',
      createdAt: new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'Tersimpan',
      summary:
        'Prioritaskan restock Es Teh Susu Botol 250ml (36) dan Nugget Ayam 500g (24) menjelang akhir pekan. Stok Bakso Ikan 500g masih mencukupi untuk 2 minggu ke depan.',
    },
    {
      id: 'ai-hist-001',
      createdAt: new Date(now - 14 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'Gagal',
      summary:
        'Ringkasan AI tidak sempat disusun karena layanan sibuk. Angka rekomendasi tabel tetap tersedia.',
    },
  ]
}
