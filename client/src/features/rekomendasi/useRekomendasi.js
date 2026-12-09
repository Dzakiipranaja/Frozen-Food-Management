import { useCallback, useMemo, useRef, useState } from 'react'
import { DUMMY_PRODUCT_DS_METRICS } from '../../data/insightsDummy'
import { useStore } from '../../hooks/useStore'
import { useToast } from '../../hooks/useToast'
import { getStoredAiHistory, requestAiRestockSummary } from '../../services/insightService'
import { formatTanggalPendek } from '../../utils/format'
import { getExpiryStatus, getNearestBatch, getStockStatus } from '../../utils/inventory'

function formatPeriodRange() {
  const end = new Date()
  const start = new Date()
  start.setDate(end.getDate() - 6)
  return `${formatTanggalPendek(start)} – ${formatTanggalPendek(end)}`
}

export function useRekomendasi() {
  const { products, transactions } = useStore()
  const toast = useToast()

  const [aiHistory, setAiHistory] = useState(() => getStoredAiHistory())
  const [aiStatus, setAiStatus] = useState('ready') // 'ready' | 'loading' | 'error'
  const [aiError, setAiError] = useState('')
  const requestLockRef = useRef(false)

  const periodLabel = useMemo(() => formatPeriodRange(), [])

  // Hitung kontribusi penjualan live per produk untuk memperkaya rata-rata harian DUMMY DS
  const liveSoldByProduct = useMemo(() => {
    const map = new Map()
    for (const trx of transactions) {
      for (const item of trx.items) {
        map.set(item.productId, (map.get(item.productId) ?? 0) + item.qty)
      }
    }
    return map
  }, [transactions])

  const { recommendedItems, holdItems } = useMemo(() => {
    const activeProducts = products.filter((p) => p.active !== false)
    const orderList = []
    const delayList = []

    for (const product of activeProducts) {
      const ds = DUMMY_PRODUCT_DS_METRICS[product.id]
      const liveSold = liveSoldByProduct.get(product.id) ?? 0
      const baseAvg = ds?.avgDailySold ?? (product.movement === 'Slow' ? 0.8 : 2.5)
      const avgDailySold = Number((baseAvg + liveSold / 7).toFixed(1))

      const stockStatus = getStockStatus(product)
      const nearestBatch = getNearestBatch(product)
      const exp = nearestBatch ? getExpiryStatus(nearestBatch.expiryDate) : { status: 'none' }

      if (stockStatus === 'habis' || stockStatus === 'menipis') {
        const computedNeed = Math.max(
          product.minStock * 2 - product.stock,
          Math.ceil(avgDailySold * 7) - product.stock,
          ds?.suggestedOrder ?? 12,
        )
        orderList.push({
          id: product.id,
          name: product.name,
          unit: product.unit,
          stock: product.stock,
          minStock: product.minStock,
          avgDailySold,
          movement: product.movement ?? 'Fast',
          suggestedOrder: Math.max(1, computedNeed),
          note: stockStatus === 'habis' ? 'Habis, prioritas' : 'Menipis',
          isPriority: stockStatus === 'habis',
        })
      } else if (product.movement === 'Slow' || exp.status === 'expired' || exp.status === 'soon') {
        let note = 'Stok masih banyak'
        if (exp.status === 'expired') {
          note = 'Stok masih banyak, ada yang kedaluwarsa'
        } else if (exp.status === 'soon' && nearestBatch) {
          note = `Stok masih banyak, exp ${formatTanggalPendek(nearestBatch.expiryDate)}`
        }
        delayList.push({
          id: product.id,
          name: product.name,
          unit: product.unit,
          stock: product.stock,
          minStock: product.minStock,
          avgDailySold,
          movement: product.movement ?? 'Slow',
          suggestedOrder: 0,
          note,
        })
      }
    }

    orderList.sort((a, b) => {
      if (a.isPriority !== b.isPriority) return a.isPriority ? -1 : 1
      return a.stock - b.stock
    })

    return { recommendedItems: orderList, holdItems: delayList }
  }, [liveSoldByProduct, products])

  const latestSummary = useMemo(() => {
    const saved = aiHistory.find((item) => item.status === 'Tersimpan')
    return (
      saved?.summary ??
      'Belum ada ringkasan saran AI tersimpan. Tekan Perbarui Saran AI untuk menyusun ringkasan.'
    )
  }, [aiHistory])

  const refreshAiSummary = useCallback(async () => {
    if (requestLockRef.current || aiStatus === 'loading') return
    requestLockRef.current = true
    setAiStatus('loading')
    setAiError('')

    try {
      const result = await requestAiRestockSummary({
        recommendedItems,
        holdItems,
        simulateError: false,
      })
      setAiHistory(result.history)
      setAiStatus('ready')
      toast.success('Ringkasan saran AI berhasil diperbarui.')
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Ringkasan AI belum tersedia saat ini. Angka rekomendasi di bawah tetap bisa dipakai.'
      if (Array.isArray(err?.history)) {
        setAiHistory(err.history)
      }
      setAiError(message)
      setAiStatus('error')
      toast.error('Gagal memperbarui ringkasan AI.')
    } finally {
      requestLockRef.current = false
    }
  }, [aiStatus, holdItems, recommendedItems, toast])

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
    latestSummary,
    aiHistory,
    refreshAiSummary,
    copyOrderList,
  }
}
