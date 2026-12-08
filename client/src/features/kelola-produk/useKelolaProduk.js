import { useCallback, useMemo, useState } from 'react'
import { PRODUCT_CATEGORIES } from '../../data/products'
import { useStore } from '../../hooks/useStore'
import { useToast } from '../../hooks/useToast'

export const PRODUCT_UNITS = ['bungkus', 'pack', 'paket', 'botol', 'dus', 'pcs']
export const PAGE_SIZE = 10

const EMPTY_FORM = {
  name: '',
  category: PRODUCT_CATEGORIES[1] ?? 'Nugget',
  unit: 'bungkus',
  price: '',
  minStock: '6',
  active: true,
}

export function useKelolaProduk() {
  const { products, addProduct, editProduct, toggleProductActive } = useStore()
  const toast = useToast()

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Semua')
  const [statusFilter, setStatusFilter] = useState('active') // 'active' | 'inactive' | 'all'
  const [page, setPage] = useState(1)

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [formValues, setFormValues] = useState(EMPTY_FORM)
  const [formErrors, setFormErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const [confirmTarget, setConfirmTarget] = useState(null) // { product, nextActive }
  const [isToggling, setIsToggling] = useState(false)

  const filteredProducts = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase()
    return products.filter((product) => {
      const isActive = product.active !== false
      if (statusFilter === 'active' && !isActive) return false
      if (statusFilter === 'inactive' && isActive) return false
      if (selectedCategory !== 'Semua' && product.category !== selectedCategory) return false
      if (
        keyword &&
        !product.name.toLowerCase().includes(keyword) &&
        !product.category.toLowerCase().includes(keyword)
      ) {
        return false
      }
      return true
    })
  }, [products, searchQuery, selectedCategory, statusFilter])

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)

  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE
    return filteredProducts.slice(start, start + PAGE_SIZE)
  }, [filteredProducts, safePage])

  const handleSearchChange = useCallback((value) => {
    setSearchQuery(value)
    setPage(1)
  }, [])

  const handleCategoryChange = useCallback((value) => {
    setSelectedCategory(value)
    setPage(1)
  }, [])

  const handleStatusFilterChange = useCallback((value) => {
    setStatusFilter(value)
    setPage(1)
  }, [])

  const openCreateDrawer = useCallback(() => {
    setEditingProduct(null)
    setFormValues(EMPTY_FORM)
    setFormErrors({})
    setSubmitError('')
    setDrawerOpen(true)
  }, [])

  const openEditDrawer = useCallback((product) => {
    setEditingProduct(product)
    setFormValues({
      name: product.name,
      category: product.category,
      unit: product.unit || 'bungkus',
      price: String(product.price ?? 0),
      minStock: String(product.minStock ?? 0),
      active: product.active !== false,
    })
    setFormErrors({})
    setSubmitError('')
    setDrawerOpen(true)
  }, [])

  const closeDrawer = useCallback(() => {
    if (isSaving) return
    setDrawerOpen(false)
  }, [isSaving])

  const setField = useCallback((field, value) => {
    setFormValues((prev) => ({ ...prev, [field]: value }))
    setFormErrors((prev) => {
      if (!prev[field]) return prev
      const next = { ...prev }
      delete next[field]
      return next
    })
    setSubmitError('')
  }, [])

  const stepMinStock = useCallback((delta) => {
    setFormValues((prev) => {
      const parsed = parseInt(prev.minStock, 10)
      const base = Number.isNaN(parsed) ? 0 : parsed
      return { ...prev, minStock: String(Math.max(0, base + delta)) }
    })
    setFormErrors((prev) => {
      if (!prev.minStock) return prev
      const next = { ...prev }
      delete next.minStock
      return next
    })
  }, [])

  const handleSave = useCallback(
    async (e) => {
      e?.preventDefault()
      if (isSaving) return

      const errors = {}
      const cleanName = formValues.name.trim()
      const numericPrice = Number(formValues.price)
      const numericMinStock = Number(formValues.minStock)

      if (!cleanName) errors.name = 'Nama produk wajib diisi'
      if (!formValues.category) errors.category = 'Kategori wajib dipilih'
      if (!formValues.unit) errors.unit = 'Satuan wajib dipilih'
      if (formValues.price === '' || !Number.isFinite(numericPrice) || numericPrice <= 0) {
        errors.price = 'Harga harus lebih dari 0'
      }
      if (
        formValues.minStock === '' ||
        !Number.isInteger(numericMinStock) ||
        numericMinStock < 0
      ) {
        errors.minStock = 'Stok minimum harus bilangan bulat 0 atau lebih'
      }

      if (Object.keys(errors).length > 0) {
        setFormErrors(errors)
        return
      }

      setIsSaving(true)
      setSubmitError('')

      try {
        const payload = {
          name: cleanName,
          category: formValues.category,
          unit: formValues.unit,
          price: Math.round(numericPrice),
          minStock: numericMinStock,
          active: formValues.active,
        }

        if (editingProduct) {
          await editProduct(editingProduct.id, payload)
          toast.success(`Produk ${cleanName} berhasil diperbarui.`)
        } else {
          await addProduct(payload)
          toast.success(`Produk ${cleanName} berhasil ditambahkan.`)
        }
        setDrawerOpen(false)
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Gagal menyimpan produk. Coba lagi.'
        setSubmitError(message)
        toast.error(message)
      } finally {
        setIsSaving(false)
      }
    },
    [addProduct, editProduct, editingProduct, formValues, isSaving, toast],
  )

  const requestToggleActive = useCallback((product) => {
    setConfirmTarget({ product, nextActive: product.active === false })
  }, [])

  const closeConfirm = useCallback(() => {
    if (isToggling) return
    setConfirmTarget(null)
  }, [isToggling])

  const confirmToggleActive = useCallback(async () => {
    if (!confirmTarget || isToggling) return
    setIsToggling(true)
    try {
      await toggleProductActive(confirmTarget.product.id, confirmTarget.nextActive)
      toast.success(
        confirmTarget.nextActive
          ? `${confirmTarget.product.name} diaktifkan kembali.`
          : `${confirmTarget.product.name} dinonaktifkan.`,
      )
      setConfirmTarget(null)
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Gagal mengubah status produk.'
      toast.error(message)
    } finally {
      setIsToggling(false)
    }
  }, [confirmTarget, isToggling, toast, toggleProductActive])

  return {
    searchQuery,
    selectedCategory,
    statusFilter,
    filteredProducts,
    paginatedProducts,
    page: safePage,
    totalPages,
    setPage,
    handleSearchChange,
    handleCategoryChange,
    handleStatusFilterChange,
    drawerOpen,
    editingProduct,
    formValues,
    formErrors,
    submitError,
    isSaving,
    openCreateDrawer,
    openEditDrawer,
    closeDrawer,
    setField,
    stepMinStock,
    handleSave,
    confirmTarget,
    isToggling,
    requestToggleActive,
    closeConfirm,
    confirmToggleActive,
  }
}
