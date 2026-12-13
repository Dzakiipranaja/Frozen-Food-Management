import { useCallback, useEffect, useMemo, useState } from 'react'
import { StoreContext } from './StoreContext'
import { useAuth } from '../hooks/useAuth'
import {
  createProduct,
  getAllProducts,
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
  const { isAuthenticated } = useAuth()
  const [products, setProducts] = useState([])
  const [transactions, setTransactions] = useState([])
  const [stockIns, setStockIns] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const refreshAll = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [nextProducts, nextTransactions, nextStockIns] = await Promise.all([
        getAllProducts(),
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
  }, [])

  // Muat data setiap kali pengguna berhasil autentikasi.
  useEffect(() => {
    if (isAuthenticated) {
      refreshAll()
    } else {
      setProducts([])
      setTransactions([])
      setStockIns([])
      setError('')
      setLoading(false)
    }
  }, [isAuthenticated, refreshAll])

  const recordSale = useCallback(async ({ items, paymentMethod, staff }) => {
    const result = await createSaleTransaction({ items, paymentMethod, staff })
    setProducts(result.products)
    setTransactions(result.transactions)
    return result.transaction
  }, [])

  const recordStockIn = useCallback(async ({ entryDate, invoiceNumber, items, note, staff }) => {
    const result = await createStockIn({ entryDate, invoiceNumber, items, note, staff })
    setProducts(result.products)
    setStockIns(result.stockIns)
    return result.stockIns
  }, [])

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
