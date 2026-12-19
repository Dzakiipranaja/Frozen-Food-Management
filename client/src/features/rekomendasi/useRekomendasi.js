import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '../../hooks/useStore'
import { useToast } from '../../hooks/useToast'
import { getStoredAiHistory } from '../../services/insightService'
import { fetchAiRestock, fetchAiSummary } from '../../services/aiService'
import { formatTanggalPendek } from '../../utils/format'

function formatPeriodRange() {
  const end = new Date()
  const start = new Date()
  start.setDate(end.getDate() - 6)
  return `${formatTanggalPendek(start)} – ${formatTanggalPendek(end)}`
}

// Pemetaan status AI -> label & prioritas untuk tabel UI.
// - kritis & waspada -> "Disarankan Dipesan" (recommendedItems)
// - aman            -> "Tunda Dulu" (holdItems)
function mapRestockItem(item, productMap) {
  const product = productMap.get(String(item.id))
  const status = item.status ?? 'aman'
  const note =
    item.note ||
    (status === 'kritis'
      ? 'Habis atau stok sangat menipis, prioritas'
      : status === 'waspada'
        ? 'Stok menipis, segera pesan'
        : 'Stok masih cukup, tunda pemesanan')

  return {
    id: String(item.id),
    name: item.name,
    unit: product?.unit ?? 'pcs',
    stock: Number(item.stock ?? 0),
    minStock: product?.minStock ?? 0,
    avgDailySold: Number(item.avg_daily_sales ?? 0),
    movement: product?.movement ?? 'Fast',
    suggestedOrder: Number(item.recommended_order ?? 0),
    status,
    note,
    isPriority: status === 'kritis',
  }
}

export function useRekomendasi() {
  const { products } = useStore()
  const toast = useToast()

  const [recommendedItems, setRecommendedItems] = useState([])
  const [holdItems, setHoldItems] = useState([])
  const [aiHistory, setAiHistory] = useState(() => getStoredAiHistory())
  const [aiStatus, setAiStatus] = useState('idle') // 'idle' | 'loading' | 'ready' | 'error'
  const [aiError, setAiError] = useState('')
  const [aiSource, setAiSource] = useState(null) // dari /summary: 'ai' | 'template'
  const requestLockRef = useRef(false)

  const periodLabel = useMemo(() => formatPeriodRange(), [])

  const productMap = useMemo(() => {
    const m = new Map()
    for (const p of products) m.set(String(p.id), p)
    return m
  }, [products])

  // Muat daftar rekomendasi + ringkasan dari backend AI.
  const refreshAiSummary = useCallback(async () => {
    if (requestLockRef.current) return
    requestLockRef.current = true
    setAiStatus('loading')
    setAiError('')

    try {
      // 1) Rekomendasi & status stok dari /recommend-restock (backend menyusun payload dari DB)
      const restock = await fetchAiRestock()
      const items = restock.items ?? []

      const orderList = items
        .filter((it) => it.status === 'kritis' || it.status === 'waspada')
        .map((it) => mapRestockItem(it, productMap))
      const delayList = items
        .filter((it) => it.status === 'aman')
        .map((it) => mapRestockItem(it, productMap))

      orderList.sort((a, b) => {
        if (a.isPriority !== b.isPriority) return a.isPriority ? -1 : 1
        return a.stock - b.stock
      })
      delayList.sort((a, b) => a.stock - b.stock)

      setRecommendedItems(orderList)
      setHoldItems(delayList)

      // 2) Ringkasan teks AI dari /summary
      let summaryText = 'Belum ada ringkasan saran AI. Tekan Perbarui Saran AI untuk menyusun ringkasan.'
      let source = 'template'
      try {
        const summaryRes = await fetchAiSummary({
          items: items.map((it) => ({
            id: it.id,
            name: it.name,
            status: it.status,
            stock: it.stock,
            days_left: it.days_left ?? null,
            recommended_order: it.recommended_order,
            expiry_risk: it.expiry_risk ?? false,
            at_risk_qty: it.at_risk_qty ?? 0,
            days_to_expiry: it.days_to_expiry ?? null,
          })),
          allowFallback: true,
        })
        if (summaryRes?.summary) {
          summaryText = summaryRes.summary
          source = summaryRes.source ?? 'ai'
        }
      } catch (summaryErr) {
        // Ringkasan gagal tapi tabel tetap tersedia.
        summaryText =
          summaryErr instanceof Error
            ? summaryErr.message
            : 'Ringkasan AI belum tersedia. Angka rekomendasi di bawah tetap bisa dipakai.'
        source = 'fallback'
      }

      setAiSource(source)
      const entry = {
        id: `ai-hist-${Date.now()}`,
        createdAt: new Date().toISOString(),
        status: 'Tersimpan',
        summary: summaryText,
        source,
      }
      const updated = [entry, ...getStoredAiHistory()].slice(0, 10)
      setAiHistory(updated)
      try {
        localStorage.setItem('sindoe_135_ai_history_v1', JSON.stringify(updated))
      } catch {
        // Abaikan jika storage penuh
      }

      setAiStatus('ready')
      toast.success('Rekomendasi dan ringkasan saran AI berhasil diperbarui.')
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Gagal memuat rekomendasi AI dari server.'
      setAiError(message)
      setAiStatus('error')
      toast.error('Gagal memperbarui rekomendasi AI.')
    } finally {
      requestLockRef.current = false
    }
  }, [productMap, toast])

  // Muat otomatis saat halaman pertama dibuka & ada token autentikasi.
  const { isAuthenticated } = useAuthenticatedFlag()
  useEffect(() => {
    if (isAuthenticated && aiStatus === 'idle') {
      refreshAiSummary()
    }
  }, [isAuthenticated, aiStatus, refreshAiSummary])

  const latestSummary = useMemo(() => {
    const saved = aiHistory.find((item) => item.status === 'Tersimpan')
    return (
      saved?.summary ??
      'Belum ada ringkasan saran AI tersimpan. Tekan Perbarui Saran AI untuk menyusun ringkasan.'
    )
  }, [aiHistory])

  const copyOrderList = useCallback(async () => {
    if (recommendedItems.length === 0) {
      toast.info('Tidak ada produk yang perlu dipesan saat ini.')
      return
    }
    const lines = [
      `Daftar Pesanan Sindoe 135 (${periodLabel}):`,
      ...recommendedItems.map(
        (item, idx) =>
          `${idx + 1}. ${item.name} — pesan ${item.suggestedOrder} ${item.unit} (stok saat ini: ${item.stock})`,
      ),
    ]
    const text = lines.join('\n')
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      }
      toast.success('Daftar pesanan berhasil disalin.')
    } catch {
      toast.error('Gagal menyalin otomatis. Silakan salin dari tabel di bawah.')
    }
  }, [periodLabel, recommendedItems, toast])

  return {
    periodLabel,
    recommendedItems,
    holdItems,
    aiStatus,
    aiError,
    aiSource,
    latestSummary,
    aiHistory,
    refreshAiSummary,
    copyOrderList,
  }
}

// Baca dari localStorage apakah sesi aktif (token ada), tanpa hook autentikasi penuh.
function useAuthenticatedFlag() {
  const [flag, setFlag] = useState(false)
  useEffect(() => {
    try {
      const raw = localStorage.getItem('sindoe_135_session')
      const hasToken = !!raw && JSON.parse(raw)?.token
      setFlag(Boolean(hasToken))
    } catch {
      setFlag(false)
    }
  }, [])
  return { isAuthenticated: flag }
}
