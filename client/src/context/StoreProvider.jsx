import { useCallback, useMemo, useState } from 'react'
import { StoreContext } from './StoreContext'
import {
  createProduct,
  getStoredProducts,
  setProductActive,
  updateProduct,
} from '../services/productService'
import {
  adjustProductStock,
  createSaleTransaction,
  createStockIn,
  getStoredStockIns,
  getStoredTransactions,
  resetAllDemoData,
} from '../services/transactionService'
import { isSameLocalDay } from '../utils/format'
import { computeInventoryAlerts } from '../utils/inventory'

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() => getStoredProducts())
  const [transactions, setTransactions] = useState(() => getStoredTransactions())
  const [stockIns, setStockIns] = useState(() => getStoredStockIns())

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
    return result.entries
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
    }),
    [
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
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
