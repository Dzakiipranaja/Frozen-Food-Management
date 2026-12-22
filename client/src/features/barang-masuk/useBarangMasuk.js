import { useCallback, useMemo, useRef, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { useStore } from '../../hooks/useStore'
import { useToast } from '../../hooks/useToast'
import { getTodayISODate } from '../../utils/format'

function validateDraftEntry({ productId, qtyInput, expiryDate }) {
  const errors = {}

  if (!productId) {
    errors.productId = 'Produk wajib dipilih'
  }

  const parsedQty = Number(qtyInput)
  if (qtyInput === '' || !Number.isInteger(parsedQty) || parsedQty <= 0) {
    errors.qty = 'Jumlah harus lebih dari 0'
  }

  if (!expiryDate) {
    errors.expiryDate = 'Tanggal kedaluwarsa wajib diisi'
  }

  return errors
}

export function useBarangMasuk() {
  const { user } = useAuth()
  const { products, todayStockIns, recordStockIn } = useStore()
  const toast = useToast()

  const [entryDate, setEntryDate] = useState(() => getTodayISODate())
  const [invoiceNumber, setInvoiceNumber] = useState('')
  const [note, setNote] = useState('')

  const [selectedProductId, setSelectedProductId] = useState(() => products[0]?.id ?? '')
  const effectiveProductId = selectedProductId || products[0]?.id || ''
  const [qtyInput, setQtyInput] = useState('1')
  const [expiryDate, setExpiryDate] = useState('')

  const [draftItems, setDraftItems] = useState([])
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submitLockRef = useRef(false)

  const productMap = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  )

  const clearFieldError = useCallback((field) => {
    setErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
  }, [])

  const handleEntryDateChange = useCallback(
    (value) => {
      setEntryDate(value)
      clearFieldError('entryDate')
      setSubmitError('')
    },
    [clearFieldError],
  )

  const handleProductChange = useCallback(
    (productId) => {
      setSelectedProductId(productId)
      clearFieldError('productId')
      setSubmitError('')
    },
    [clearFieldError],
  )

  const handleQtyChange = useCallback(
    (value) => {
      setQtyInput(value)
      setSubmitError('')
      const parsed = Number(value)
      if (value === '' || !Number.isInteger(parsed) || parsed <= 0) {
        setErrors((prev) => ({ ...prev, qty: 'Jumlah harus lebih dari 0' }))
      } else {
        clearFieldError('qty')
      }
    },
    [clearFieldError],
  )

  const stepQty = useCallback(
    (delta) => {
      const current = parseInt(qtyInput, 10)
      const base = Number.isNaN(current) ? 0 : current
      const next = Math.max(1, base + delta)
      setQtyInput(String(next))
      clearFieldError('qty')
      setSubmitError('')
    },
    [clearFieldError, qtyInput],
  )

  const handleExpiryChange = useCallback(
    (value) => {
      setExpiryDate(value)
      if (value) {
        clearFieldError('expiryDate')
      }
      setSubmitError('')
    },
    [clearFieldError],
  )

  const addDraftItem = useCallback(() => {
    setSubmitError('')
    const entryErrors = validateDraftEntry({
      productId: effectiveProductId,
      qtyInput,
      expiryDate,
    })

    if (Object.keys(entryErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...entryErrors }))
      return false
    }

    const product = productMap.get(effectiveProductId)
    if (!product) {
      setErrors((prev) => ({ ...prev, productId: 'Produk tidak valid' }))
      return false
    }

    const newItem = {
      draftId: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId: product.id,
      productName: product.name,
      qty: Number(qtyInput),
      expiryDate,
    }

    setDraftItems((prev) => [...prev, newItem])
    setQtyInput('1')
    setExpiryDate('')
    setErrors((prev) => {
      const next = { ...prev }
      delete next.productId
      delete next.qty
      delete next.expiryDate
      return next
    })
    return true
  }, [effectiveProductId, expiryDate, productMap, qtyInput])

  const removeDraftItem = useCallback((draftId) => {
    setDraftItems((prev) => prev.filter((item) => item.draftId !== draftId))
    setSubmitError('')
  }, [])

  const resetForm = useCallback(() => {
    setEntryDate(getTodayISODate())
    setInvoiceNumber('')
    setNote('')
    setSelectedProductId(products[0]?.id ?? '')
    setQtyInput('1')
    setExpiryDate('')
    setDraftItems([])
    setErrors({})
    setSubmitError('')
  }, [products])

  const hasCurrentInputErrors = Boolean(errors.qty || errors.expiryDate || errors.productId)

  const handleSubmit = useCallback(
    async (e) => {
      e?.preventDefault()
      if (submitLockRef.current || isSubmitting) return

      setSubmitError('')
      const nextErrors = {}

      if (!entryDate) {
        nextErrors.entryDate = 'Tanggal masuk wajib diisi'
      }

      // Tentukan daftar item yang akan disimpan:
      // Jika user sudah mengisi item di kotak input tapi belum klik "+ Tambah barang lain", ikutkan otomatis.
      const itemsToSave = [...draftItems]
      const userFilledCurrentRow = Boolean(expiryDate) || draftItems.length === 0

      if (userFilledCurrentRow) {
        const currentErrors = validateDraftEntry({
          productId: effectiveProductId,
          qtyInput,
          expiryDate,
        })
        if (Object.keys(currentErrors).length > 0) {
          Object.assign(nextErrors, currentErrors)
        } else {
          const product = productMap.get(effectiveProductId)
          if (product) {
            itemsToSave.push({
              productId: product.id,
              productName: product.name,
              qty: Number(qtyInput),
              expiryDate,
            })
          }
        }
      } else if (qtyInput !== '' && (!Number.isInteger(Number(qtyInput)) || Number(qtyInput) <= 0)) {
        nextErrors.qty = 'Jumlah harus lebih dari 0'
      }

      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors)
        return
      }

      if (itemsToSave.length === 0) {
        setErrors({
          expiryDate: 'Tambahkan minimal satu barang beserta tanggal kedaluwarsanya',
        })
        return
      }

      submitLockRef.current = true
      setIsSubmitting(true)

      try {
        await recordStockIn({
          entryDate,
          invoiceNumber,
          note,
          items: itemsToSave.map((item) => ({
            productId: item.productId,
            qty: item.qty,
            expiryDate: item.expiryDate,
          })),
          staff: user,
        })

        // Reset form setelah sukses
        setInvoiceNumber('')
        setNote('')
        setQtyInput('1')
        setExpiryDate('')
        setDraftItems([])
        setErrors({})
        toast.success('Barang masuk tersimpan. Stok bertambah.')
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Gagal menyimpan barang masuk. Coba lagi.'
        setSubmitError(message)
        toast.error(message)
      } finally {
        submitLockRef.current = false
        setIsSubmitting(false)
      }
    },
    [
      draftItems,
      entryDate,
      expiryDate,
      invoiceNumber,
      isSubmitting,
      note,
      productMap,
      qtyInput,
      recordStockIn,
      effectiveProductId,
      toast,
      user,
    ],
  )

  return {
    products,
    todayStockIns,
    entryDate,
    invoiceNumber,
    setInvoiceNumber,
    note,
    setNote,
    selectedProductId: effectiveProductId,
    qtyInput,
    expiryDate,
    draftItems,
    errors,
    submitError,
    isSubmitting,
    hasCurrentInputErrors,
    handleEntryDateChange,
    handleProductChange,
    handleQtyChange,
    stepQty,
    handleExpiryChange,
    addDraftItem,
    removeDraftItem,
    resetForm,
    handleSubmit,
  }
}
