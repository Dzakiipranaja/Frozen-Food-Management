import { useCallback, useEffect, useMemo, useState } from 'react'
import { StoreContext } from './StoreContext'
import { useAuth } from '../hooks/useAuth'
import { ROLES } from '../routes/menuConfig'
import {
  createProduct,
  getAllProducts,
  getProducts,
  setProductActive,
  updateProduct,
} from '../services/productService'
import {
  adjustProductStock,
  createSaleTransaction,
  createStockIn,
  getStockIns,
  getTransactions,
  resetAllDemoData,
} from '../services/transactionService'
import { isSameLocalDay } from '../utils/format'
import { computeInventoryAlerts } from '../utils/inventory'

export function StoreProvider({ children }) {
  const { isAuthenticated, user } = useAuth()
  const isOwner = user?.role === ROLES.PEMILIK

  const [products, setProducts] = useState([])
  const [transactions, setTransactions] = useState([])
  const [stockIns, setStockIns] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const refreshAll = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const fetchCatalog = isOwner ? getAllProducts : getProducts
      const [nextProducts, nextTransactions, nextStockIns] = await Promise.all([
        fetchCatalog(),
        getTransactions(),
        getStockIns(),
      ])
      setProducts(nextProducts)
      setTransactions(nextTransactions)
      setStockIns(nextStockIns)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data.')
    } finally {
      setLoading(false)
    }
  }, [isOwner])

  // Muat data setiap kali pengguna berhasil autentikasi (role-aware: Pemilik vs Pegawai).
  useEffect(() => {
    let cancelled = false

    async function syncStore() {
      if (!isAuthenticated) {
        setProducts([])
        setTransactions([])
        setStockIns([])
        setError('')
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')
      try {
        const fetchCatalog = isOwner ? getAllProducts : getProducts
        const [nextProducts, nextTransactions, nextStockIns] = await Promise.all([
          fetchCatalog(),
          getTransactions(),
          getStockIns(),
        ])
        if (cancelled) return
        setProducts(nextProducts)
        setTransactions(nextTransactions)
        setStockIns(nextStockIns)
      } catch (err) {
        if (cancelled) return
        setError(err instanceof Error ? err.message : 'Gagal memuat data.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    syncStore()
    return () => {
      cancelled = true
    }
  }, [isAuthenticated, isOwner])

  const recordSale = useCallback(
    async ({ items, paymentMethod, staff }) => {
      const result = await createSaleTransaction({ items, paymentMethod, staff, isOwner })
      setProducts(result.products)
      setTransactions(result.transactions)
      return result.transaction
    },
    [isOwner],
  )

  const recordStockIn = useCallback(
    async ({ entryDate, invoiceNumber, items, note, staff }) => {
      const result = await createStockIn({
        entryDate,
        invoiceNumber,
        items,
        note,
        staff,
        isOwner,
      })
      setProducts(result.products)
      setStockIns(result.stockIns)
      return result.stockIns
    },
    [isOwner],
  )

  const adjustStock = useCallback(async (payload) => {
    const result = await adjustProductStock(payload)
    setProducts(result.products)
    return result.adjustment
  }, [])

  const addProduct = useCallback(async (payload) => {
    const result = await createProduct(payload)
    setProducts(result.products)
    return result.product
  }, [])

  const editProduct = useCallback(async (productId, payload) => {
    const result = await updateProduct(productId, payload)
    setProducts(result.products)
    return result.product
  }, [])

  const toggleProductActive = useCallback(async (productId, active) => {
    const result = await setProductActive(productId, active)
    setProducts(result.products)
    return result.product
  }, [])

  const resetDemoData = useCallback(async () => {
    const result = await resetAllDemoData()
    setProducts(result.products)
    setTransactions(result.transactions)
    setStockIns(result.stockIns)
    return result
  }, [])

  const todayTransactions = useMemo(
    () => transactions.filter((trx) => isSameLocalDay(trx.createdAt)),
    [transactions],
  )

  const todayStockIns = useMemo(
    () => stockIns.filter((entry) => isSameLocalDay(entry.createdAt)),
    [stockIns],
  )

  const alerts = useMemo(() => computeInventoryAlerts(products), [products])

  const value = useMemo(
    () => ({
      loading,
      error,
      products,
      transactions,
      stockIns,
      todayTransactions,
      todayStockIns,
      alerts,
      recordSale,
      recordStockIn,
      adjustStock,
      addProduct,
      editProduct,
      toggleProductActive,
      resetDemoData,
      refreshAll,
    }),
    [
      loading,
      error,
      products,
      transactions,
      stockIns,
      todayTransactions,
      todayStockIns,
      alerts,
      recordSale,
      recordStockIn,
      adjustStock,
      addProduct,
      editProduct,
      toggleProductActive,
      resetDemoData,
      refreshAll,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
