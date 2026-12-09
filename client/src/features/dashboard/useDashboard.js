import { useMemo, useState } from 'react'
import {
  DUMMY_PAST_DAYS_SALES,
  DUMMY_PRODUCT_DS_METRICS,
} from '../../data/insightsDummy'
import { useStore } from '../../hooks/useStore'
import { getStoredAiHistory } from '../../services/insightService'
import { getExpiryStatus, getNearestBatch, getStockStatus } from '../../utils/inventory'

const PERIOD_FACTOR = {
  '7d': 1,
  '30d': 4,
  month: 3,
}

function formatShortDay(offsetDays) {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  const weekday = new Intl.DateTimeFormat('id-ID', { weekday: 'short' }).format(d)
  const day = d.getDate()
  if (offsetDays === 0) {
    const month = new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(d)
    return `${weekday} ${day} ${month}`
  }
  return `${weekday} ${day}`
}

export function useDashboard() {
  const { products, transactions, todayTransactions, alerts } = useStore()
  const [period, setPeriod] = useState('7d') // '7d' | '30d' | 'month'

  const activeProducts = useMemo(
    () => products.filter((p) => p.active !== false),
    [products],
  )

  const totalUnits = useMemo(
    () => activeProducts.reduce((sum, p) => sum + p.stock, 0),
    [activeProducts],
  )

  const todayRevenue = useMemo(
    () => todayTransactions.reduce((sum, trx) => sum + trx.total, 0),
    [todayTransactions],
  )

  // Grafik Penjualan 7 Hari Terakhir: 6 hari sebelumnya DUMMY DS, hari ini LIVE dari todayTransactions.
  const salesSeries = useMemo(() => {
    const past = DUMMY_PAST_DAYS_SALES.map((d) => ({
      label: formatShortDay(d.offsetDays),
      revenue: d.revenue,
      isToday: false,
    }))
    return [
      ...past,
      {
        label: formatShortDay(0),
        revenue: todayRevenue,
        isToday: true,
      },
    ]
  }, [todayRevenue])

  const movementStats = useMemo(() => {
    let fast = 0
    let slow = 0
    for (const product of activeProducts) {
      if (product.movement === 'Slow') slow += 1
      else fast += 1
    }
    return { fast, slow, total: activeProducts.length }
  }, [activeProducts])

  // Gabungkan transaksi live di StoreContext + baseline DUMMY Data Science
  const { topSelling, slowSelling } = useMemo(() => {
    const liveQtyByProduct = new Map()
    for (const trx of transactions) {
      for (const item of trx.items) {
        liveQtyByProduct.set(
          item.productId,
          (liveQtyByProduct.get(item.productId) ?? 0) + item.qty,
        )
      }
    }

    const factor = PERIOD_FACTOR[period] ?? 1
    const ranked = activeProducts.map((product) => {
      const ds = DUMMY_PRODUCT_DS_METRICS[product.id]
      const base = (ds?.sold7dBaseline ?? 4) * factor
      const live = liveQtyByProduct.get(product.id) ?? 0
      return {
        id: product.id,
        name: product.name,
        movement: product.movement ?? 'Fast',
        sold: base + live,
      }
    })

    const top = ranked
      .slice()
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 5)

    const slow = ranked
      .filter((p) => p.movement === 'Slow')
      .sort((a, b) => a.sold - b.sold)
      .slice(0, 3)

    return { topSelling: top, slowSelling: slow }
  }, [activeProducts, period, transactions])

  // 6 produk prioritas untuk tabel "Stok Terkini"
  const recentStockRows = useMemo(() => {
    const rows = activeProducts.map((product) => {
      const stockStatus = getStockStatus(product)
      const nearest = getNearestBatch(product)
      const exp = nearest ? getExpiryStatus(nearest.expiryDate) : { status: 'none' }

      let priority = 4
      let displayStatus = { label: 'Aman', tone: 'success' }

      if (stockStatus === 'habis') {
        priority = 0
        displayStatus = { label: 'Habis', tone: 'danger' }
      } else if (stockStatus === 'menipis') {
        priority = 1
        displayStatus = { label: 'Menipis', tone: 'warning' }
      } else if (exp.status === 'expired') {
        priority = 2
        displayStatus = { label: 'Kedaluwarsa', tone: 'danger' }
      } else if (exp.status === 'soon') {
        priority = 3
        displayStatus = { label: 'Segera Kedaluwarsa', tone: 'expiry' }
      }

      return {
        id: product.id,
        name: product.name,
        stock: product.stock,
        priority,
        displayStatus,
      }
    })

    return rows
      .sort((a, b) => (a.priority !== b.priority ? a.priority - b.priority : a.stock - b.stock))
      .slice(0, 6)
  }, [activeProducts])

  const latestAiSummary = useMemo(() => {
    const history = getStoredAiHistory()
    const ok = history.find((item) => item.status === 'Tersimpan')
    return (
      ok?.summary ??
      'Disarankan memesan Cireng Isi Ayam (24), Dimsum Ayam (20), dan Sosis Sapi (40). Tunda Bakso Ikan dan Tempura Udang.'
    )
  }, [])

  return {
    period,
    setPeriod,
    totalUnits,
    activeProductCount: activeProducts.length,
    needRestockCount: alerts.stockAlerts.length,
    expiryAlertCount: alerts.expiryAlerts.length,
    todayRevenue,
    todayTrxCount: todayTransactions.length,
    salesSeries,
    movementStats,
    topSelling,
    slowSelling,
    recentStockRows,
    latestAiSummary,
  }
}
