import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, Search } from 'lucide-react'
import { cn } from '../../utils/cn'
import { fieldControl } from '../../utils/fieldStyles'

// Combobox produk yang bisa dicari (searchable) namun tampil ringkas seperti select di Figma.
export default function ProductSearchSelect({
  label = 'Produk',
  products,
  value,
  onChange,
  error,
  disabled = false,
}) {
  const inputId = useId()
  const listboxId = `${inputId}-listbox`
  const containerRef = useRef(null)
  const searchInputRef = useRef(null)

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')

  const selectedProduct = useMemo(
    () => products.find((p) => p.id === value) ?? null,
    [products, value],
  )

  const filteredProducts = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    if (!keyword) return products
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(keyword) ||
        p.category.toLowerCase().includes(keyword),
    )
  }, [products, query])

  useEffect(() => {
    if (!open) return undefined
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  useEffect(() => {
    if (open) {
      searchInputRef.current?.focus()
    }
  }, [open])

  const handleSelect = (productId) => {
    onChange(productId)
    setOpen(false)
    setQuery('')
  }

  return (
    <div ref={containerRef} className="relative flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-semibold text-ink">
        {label}
      </label>

      <button
        id={inputId}
        type="button"
        disabled={disabled}
        role="combobox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-invalid={error ? true : undefined}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          fieldControl,
          'flex h-12 items-center justify-between gap-2 text-left',
          error
            ? 'border-danger focus-visible:border-danger focus-visible:ring-danger/30'
            : 'border-line',
        )}
      >
        <span className={cn('truncate', !selectedProduct && 'text-ink-muted')}>
          {selectedProduct ? selectedProduct.name : 'Pilih produk...'}
        </span>
        <ChevronDown
          size={18}
          aria-hidden="true"
          className={cn(
            'shrink-0 text-ink-muted transition-transform duration-150',
            open && 'rotate-180',
          )}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-30 overflow-hidden rounded-control border border-line bg-surface shadow-lg">
          <div className="border-b border-line p-2">
            <div className="relative">
              <Search
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nama atau kategori..."
                aria-label="Cari produk"
                className="h-10 w-full rounded-md border border-line bg-canvas pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
              />
            </div>
          </div>

          <ul
            id={listboxId}
            role="listbox"
            aria-label="Daftar produk"
            className="max-h-56 overflow-y-auto py-1"
          >
            {filteredProducts.length === 0 ? (
              <li className="px-3.5 py-3 text-center text-sm text-ink-muted">
                Produk tidak ditemukan.
              </li>
            ) : (
              filteredProducts.map((product) => {
                const isSelected = product.id === value
                return (
                  <li key={product.id} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onClick={() => handleSelect(product.id)}
                      className={cn(
                        'flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-sm transition hover:bg-canvas focus-visible:bg-canvas focus-visible:outline-none',
                        isSelected && 'bg-brand-soft/60 font-semibold text-brand',
                      )}
                    >
                      <span className="min-w-0 flex-1 truncate">{product.name}</span>
                      <span className="flex shrink-0 items-center gap-2 text-xs text-ink-muted">
                        <span>Stok {product.stock}</span>
                        {isSelected && <Check size={15} aria-hidden="true" className="text-brand" />}
                      </span>
                    </button>
                  </li>
                )
              })
            )}
          </ul>
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
