import { useCallback, useMemo, useState } from 'react'
import { useStore } from '../../hooks/useStore'
import { isSameLocalDay } from '../../utils/format'

export const RIWAYAT_PAGE_SIZE = 8

function matchesDateRange(isoDate, range) {
  if (range === 'all') return true
  if (!isoDate) return false
  const target = new Date(isoDate)
  if (Number.isNaN(target.getTime())) return false

  const now = new Date()
  if (range === 'today') return isSameLocalDay(isoDate, now)

  const diffDays = (now.getTime() - target.getTime()) / (1000 * 60 * 60 * 24)
  if (range === '7d') return diffDays <= 7
  if (range === '30d') return diffDays <= 30
  return true
}

export function useRiwayat() {
  const { transactions, stockIns } = useStore()

  const [activeTab, setActiveTab] = useState('penjualan') // 'penjualan' | 'barang-masuk'
  const [dateRange, setDateRange] = useState('7d') // 'today' | '7d' | '30d' | 'all'
  const [staffFilter, setStaffFilter] = useState('Semua')
  const [methodFilter, setMethodFilter] = useState('Semua')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('newest') // 'newest' | 'oldest' | 'highest'
  const [page, setPage] = useState(1)
  const [selectedTransaction, setSelectedTransaction] = useState(null)

  const staffOptions = useMemo(() => {
    const names = new Set()
    for (const trx of transactions) {
      if (trx.staff?.name) names.add(trx.staff.name)
    }
    for (const entry of stockIns) {
      if (entry.staff?.name) names.add(entry.staff.name)
    }
    return ['Semua', ...Array.from(names).sort()]
  }, [stockIns, transactions])

  const filteredTransactions = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase()
    const list = transactions.filter((trx) => {
      if (!matchesDateRange(trx.createdAt, dateRange)) return false
      if (staffFilter !== 'Semua' && trx.staff?.name !== staffFilter) return false
      if (methodFilter !== 'Semua' && trx.paymentMethod !== methodFilter) return false
      if (keyword) {
        const matchCode = trx.code.toLowerCase().includes(keyword)
        const matchItem = trx.items.some((item) => item.name.toLowerCase().includes(keyword))
        const matchStaff = (trx.staff?.name ?? '').toLowerCase().includes(keyword)
        if (!matchCode && !matchItem && !matchStaff) return false
      }
      return true
    })

    return list.slice().sort((a, b) => {
      if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt)
      if (sortBy === 'highest') return b.total - a.total
      return new Date(b.createdAt) - new Date(a.createdAt)
    })
  }, [dateRange, methodFilter, searchQuery, sortBy, staffFilter, transactions])

  const filteredStockIns = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase()
    const list = stockIns.filter((entry) => {
      if (!matchesDateRange(entry.createdAt || entry.entryDate, dateRange)) return false
      if (staffFilter !== 'Semua' && entry.staff?.name !== staffFilter) return false
      if (keyword) {
        const matchProduct = entry.productName.toLowerCase().includes(keyword)
        const matchInvoice = (entry.invoiceNumber ?? '').toLowerCase().includes(keyword)
        const matchStaff = (entry.staff?.name ?? '').toLowerCase().includes(keyword)
        if (!matchProduct && !matchInvoice && !matchStaff) return false
      }
      return true
    })

    return list.slice().sort((a, b) => {
      if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt)
      if (sortBy === 'highest') return b.qty - a.qty
      return new Date(b.createdAt) - new Date(a.createdAt)
    })
  }, [dateRange, searchQuery, sortBy, staffFilter, stockIns])

  const activeList = activeTab === 'penjualan' ? filteredTransactions : filteredStockIns
  const totalPages = Math.max(1, Math.ceil(activeList.length / RIWAYAT_PAGE_SIZE))
  const safePage = Math.min(page, totalPages)

  const paginatedList = useMemo(() => {
    const start = (safePage - 1) * RIWAYAT_PAGE_SIZE
    return activeList.slice(start, start + RIWAYAT_PAGE_SIZE)
  }, [activeList, safePage])

  const summary = useMemo(() => {
    if (activeTab === 'penjualan') {
      const totalRevenue = filteredTransactions.reduce((sum, trx) => sum + trx.total, 0)
      return {
        primaryLabel: 'Total Transaksi',
        primaryValue: String(filteredTransactions.length),
        secondaryLabel: 'Total Penjualan',
        secondaryValue: totalRevenue,
        isCurrency: true,
      }
    }
    const totalUnits = filteredStockIns.reduce((sum, entry) => sum + entry.qty, 0)
    return {
      primaryLabel: 'Total Catatan Masuk',
      primaryValue: String(filteredStockIns.length),
      secondaryLabel: 'Total Unit Masuk',
      secondaryValue: `${totalUnits} unit`,
      isCurrency: false,
    }
  }, [activeTab, filteredStockIns, filteredTransactions])

  const handleTabChange = useCallback((tab) => {
    setActiveTab(tab)
    setPage(1)
  }, [])

  const handleFilterChange = useCallback((setter) => (value) => {
    setter(value)
    setPage(1)
  }, [])

  return {
    activeTab,
    handleTabChange,
    dateRange,
    setDateRange: handleFilterChange(setDateRange),
    staffFilter,
    setStaffFilter: handleFilterChange(setStaffFilter),
    methodFilter,
    setMethodFilter: handleFilterChange(setMethodFilter),
    searchQuery,
    setSearchQuery: handleFilterChange(setSearchQuery),
    sortBy,
    setSortBy: handleFilterChange(setSortBy),
    staffOptions,
    activeList,
    paginatedList,
    page: safePage,
    totalPages,
    setPage,
    summary,
    selectedTransaction,
    setSelectedTransaction,
  }
}
