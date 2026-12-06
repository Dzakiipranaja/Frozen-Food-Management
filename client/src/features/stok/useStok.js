import { useCallback, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useStore } from '../../hooks/useStore'
import { useToast } from '../../hooks/useToast'
import { getStockStatus } from '../../utils/inventory'

const PAGE_SIZE = 10

export function useStok() {
  const location = useLocation()
  const { user } = useAuth()
  const { products, adjustStock } = useStore()
  const toast = useToast()

  const initialHighlightId = location.state?.highlightProductId ?? null

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Semua')
  const [selectedStatus, setSelectedStatus] = useState('semua')
  const [page, setPage] = useState(1)
  const [expandedProductId, setExpandedProductId] = useState(initialHighlightId)
  const [adjustingProductId, setAdjustingProductId] = useState(null)

  const statusCounts = useMemo(() => {
    const counts = { semua: products.length, aman: 0, menipis: 0, habis: 0 }
    for (const product of products) {
      counts[getStockStatus(product)] += 1
    }
    return counts
  }, [products])

  const filteredProducts = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase()
    return products.filter((product) => {
      const matchCategory =
        selectedCategory === 'Semua' || product.category === selectedCategory
      const matchStatus =
        selectedStatus === 'semua' || getStockStatus(product) === selectedStatus
      const matchKeyword =
        !keyword ||
        product.name.toLowerCase().includes(keyword) ||
        product.category.toLowerCase().includes(keyword)
      return matchCategory && matchStatus && matchKeyword
    })
  }, [products, searchQuery, selectedCategory, selectedStatus])

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)

  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE
    return filteredProducts.slice(start, start + PAGE_SIZE)
  }, [filteredProducts, safePage])

  const adjustingProduct = useMemo(
    () => products.find((p) => p.id === adjustingProductId) ?? null,
    [products, adjustingProductId],
  )

  const handleSearchChange = useCallback((value) => {
    setSearchQuery(value)
    setPage(1)
  }, [])

  const handleCategoryChange = useCallback((value) => {
    setSelectedCategory(value)
    setPage(1)
  }, [])

  const handleStatusChange = useCallback((value) => {
    setSelectedStatus(value)
    setPage(1)
  }, [])

  const resetFilters = useCallback(() => {
    setSearchQuery('')
    setSelectedCategory('Semua')
    setSelectedStatus('semua')
    setPage(1)
  }, [])

  const toggleExpand = useCallback((productId) => {
    setExpandedProductId((prev) => (prev === productId ? null : productId))
  }, [])

  const handleSaveAdjustment = useCallback(
    async ({ productId, actualStock, reason, note }) => {
      const record = await adjustStock({
        productId,
        actualStock,
        reason,
        note,
        staff: user,
      })
      setAdjustingProductId(null)
      toast.success(`Stok ${record.productName} diperbarui menjadi ${record.newStock}.`)
      return record
    },
    [adjustStock, toast, user],
  )

  return {
    totalProducts: products.length,
    statusCounts,
    searchQuery,
    selectedCategory,
    selectedStatus,
    filteredProducts,
    paginatedProducts,
    page: safePage,
    totalPages,
    pageSize: PAGE_SIZE,
    expandedProductId,
    adjustingProduct,
    setPage,
    handleSearchChange,
    handleCategoryChange,
    handleStatusChange,
    resetFilters,
    toggleExpand,
    openAdjustModal: setAdjustingProductId,
    closeAdjustModal: () => setAdjustingProductId(null),
    handleSaveAdjustment,
  }
}
