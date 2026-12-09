import { useCallback, useMemo, useRef, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { useStore } from '../../hooks/useStore'
import { useToast } from '../../hooks/useToast'

export function useKasir() {
  const { user } = useAuth()
  const { products, todayTransactions, recordSale } = useStore()
  const toast = useToast()

  const [activeTab, setActiveTab] = useState('transaksi')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Semua')
  const [cart, setCart] = useState([]) // [{ productId, qty }]
  const [paymentMethod, setPaymentMethod] = useState('Tunai')
  const [stockNoticeByProduct, setStockNoticeByProduct] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submitLockRef = useRef(false)

  const productMap = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  )

  const filteredProducts = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase()
    return products.filter((product) => {
      if (product.active === false) return false
      const matchCategory =
        selectedCategory === 'Semua' || product.category === selectedCategory
      const matchKeyword =
        !keyword ||
        product.name.toLowerCase().includes(keyword) ||
        product.category.toLowerCase().includes(keyword)
      return matchCategory && matchKeyword
    })
  }, [products, searchQuery, selectedCategory])

  // Gabungkan item keranjang dengan data produk terbaru agar stok & harga selalu sinkron
  const cartItems = useMemo(() => {
    return cart
      .map((entry) => {
        const product = productMap.get(entry.productId)
        if (!product) return null
        const exceedsStock = entry.qty > product.stock
        const isOutOfStock = product.stock <= 0
        const inlineError = isOutOfStock
          ? `Stok ${product.name} sudah habis`
          : exceedsStock
            ? `Stok ${product.name} hanya tersisa ${product.stock}`
            : stockNoticeByProduct[product.id] ?? ''

        return {
          productId: product.id,
          name: product.name,
          price: product.price,
          qty: entry.qty,
          availableStock: product.stock,
          subtotal: product.price * entry.qty,
          hasError: isOutOfStock || exceedsStock,
          inlineError,
        }
      })
      .filter(Boolean)
  }, [cart, productMap, stockNoticeByProduct])

  const cartQtyByProduct = useMemo(() => {
    const map = new Map()
    for (const item of cart) {
      map.set(item.productId, item.qty)
    }
    return map
  }, [cart])

  const totalAmount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.subtotal, 0),
    [cartItems],
  )

  const totalItemCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.qty, 0),
    [cartItems],
  )

  const hasStockError = useMemo(
    () => cartItems.some((item) => item.hasError),
    [cartItems],
  )

  const canSubmit = cartItems.length > 0 && !hasStockError && !isSubmitting

  const clearNotice = useCallback((productId) => {
    setStockNoticeByProduct((prev) => {
      if (!prev[productId]) return prev
      const next = { ...prev }
      delete next[productId]
      return next
    })
  }, [])

  const addToCart = useCallback(
    (product) => {
      if (!product || product.stock <= 0) return
      setSubmitError('')

      const currentQty = cartQtyByProduct.get(product.id) ?? 0
      if (currentQty >= product.stock) {
        const message = `Stok ${product.name} hanya tersisa ${product.stock}`
        setStockNoticeByProduct((prev) => ({ ...prev, [product.id]: message }))
        toast.warning(message)
        return
      }

      clearNotice(product.id)
      setCart((prev) => {
        const exists = prev.find((item) => item.productId === product.id)
        if (exists) {
          return prev.map((item) =>
            item.productId === product.id ? { ...item, qty: item.qty + 1 } : item,
          )
        }
        return [...prev, { productId: product.id, qty: 1 }]
      })
    },
    [cartQtyByProduct, clearNotice, toast],
  )

  const incrementItem = useCallback(
    (productId) => {
      const product = productMap.get(productId)
      if (!product) return
      setSubmitError('')

      const currentQty = cartQtyByProduct.get(productId) ?? 0
      if (currentQty >= product.stock) {
        const message = `Stok ${product.name} hanya tersisa ${product.stock}`
        setStockNoticeByProduct((prev) => ({ ...prev, [productId]: message }))
        return
      }

      clearNotice(productId)
      setCart((prev) =>
        prev.map((item) =>
          item.productId === productId ? { ...item, qty: item.qty + 1 } : item,
        ),
      )
    },
    [cartQtyByProduct, clearNotice, productMap],
  )

  const decrementItem = useCallback(
    (productId) => {
      setSubmitError('')
      clearNotice(productId)
      setCart((prev) =>
        prev
          .map((item) =>
            item.productId === productId ? { ...item, qty: item.qty - 1 } : item,
          )
          .filter((item) => item.qty > 0),
      )
    },
    [clearNotice],
  )

  const setItemQty = useCallback(
    (productId, rawValue) => {
      setSubmitError('')
      clearNotice(productId)
      const parsed = parseInt(rawValue, 10)
      if (Number.isNaN(parsed)) return
      if (parsed <= 0) {
        setCart((prev) => prev.filter((item) => item.productId !== productId))
        return
      }
      setCart((prev) =>
        prev.map((item) =>
          item.productId === productId ? { ...item, qty: parsed } : item,
        ),
      )
    },
    [clearNotice],
  )

  const removeItem = useCallback(
    (productId) => {
      setSubmitError('')
      clearNotice(productId)
      setCart((prev) => prev.filter((item) => item.productId !== productId))
    },
    [clearNotice],
  )

  const clearCart = useCallback(() => {
    setCart([])
    setStockNoticeByProduct({})
    setSubmitError('')
  }, [])

  const submitTransaction = useCallback(async () => {
    if (submitLockRef.current || !canSubmit) return false
    submitLockRef.current = true
    setIsSubmitting(true)
    setSubmitError('')

    try {
      await recordSale({
        items: cartItems.map((item) => ({
          productId: item.productId,
          qty: item.qty,
        })),
        paymentMethod,
        staff: user,
      })

      setCart([])
      setStockNoticeByProduct({})
      toast.success('Transaksi tersimpan. Stok sudah diperbarui.')
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menyimpan transaksi. Coba lagi.'
      setSubmitError(message)
      toast.error(message)
      return false
    } finally {
      submitLockRef.current = false
      setIsSubmitting(false)
    }
  }, [canSubmit, cartItems, paymentMethod, recordSale, toast, user])

  const todayRevenue = useMemo(
    () => todayTransactions.reduce((sum, trx) => sum + trx.total, 0),
    [todayTransactions],
  )

  return {
    user,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    filteredProducts,
    cartItems,
    cartQtyByProduct,
    paymentMethod,
    setPaymentMethod,
    totalAmount,
    totalItemCount,
    hasStockError,
    canSubmit,
    isSubmitting,
    submitError,
    todayTransactions,
    todayRevenue,
    addToCart,
    incrementItem,
    decrementItem,
    setItemQty,
    removeItem,
    clearCart,
    submitTransaction,
  }
}
