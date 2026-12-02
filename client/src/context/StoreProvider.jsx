import { useCallback, useMemo, useState } from 'react'
import { StoreContext } from './StoreContext'
import { getStoredProducts } from '../services/productService'
import {
  createSaleTransaction,
  createStockIn,
  getStoredStockIns,
  getStoredTransactions,
  resetAllDemoData,
} from '../services/transactionService'
import { isSameLocalDay } from '../utils/format'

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

  const value = useMemo(
    () => ({
      products,
      transactions,
      stockIns,
      todayTransactions,
      todayStockIns,
      recordSale,
      recordStockIn,
      resetDemoData,
    }),
    [
      products,
      transactions,
      stockIns,
      todayTransactions,
      todayStockIns,
      recordSale,
      recordStockIn,
      resetDemoData,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
