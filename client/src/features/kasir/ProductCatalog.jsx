import { Ban, CheckCircle2, Plus, Search, TrendingDown } from 'lucide-react'
import { Badge, Button, Card, EmptyState } from '../../components/ui'
import { PRODUCT_CATEGORIES } from '../../data/products'
import { cn } from '../../utils/cn'
import { fieldControl } from '../../utils/fieldStyles'
import { formatRupiah } from '../../utils/format'

function getStockBadge(product) {
  if (product.stock <= 0) {
    return { tone: 'danger', icon: Ban, label: 'Habis' }
  }
  if (product.stock <= product.minStock) {
    return { tone: 'warning', icon: TrendingDown, label: `Stok ${product.stock} - Menipis` }
  }
  return { tone: 'success', icon: CheckCircle2, label: `Stok ${product.stock}` }
}

export default function ProductCatalog({
  products,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  cartQtyByProduct,
  onAddToCart,
}) {
  const handleResetFilters = () => {
    onSearchChange('')
    onCategoryChange('Semua')
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="relative">
        <label htmlFor="kasir-search" className="sr-only">
          Cari produk
        </label>
        <Search
          size={18}
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
        />
        <input
          id="kasir-search"
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Cari produk..."
          className={cn(fieldControl, 'h-12 border-line pl-10')}
        />
      </div>

      <div
        role="group"
        aria-label="Filter kategori produk"
        className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
      >
        {PRODUCT_CATEGORIES.map((category) => {
          const isActive = selectedCategory === category
          return (
            <button
              key={category}
              type="button"
              aria-pressed={isActive}
              onClick={() => onCategoryChange(category)}
              className={cn(
                'h-10 shrink-0 rounded-full border px-4 text-sm font-semibold transition duration-150',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1',
                isActive
                  ? 'border-brand bg-brand text-white shadow-sm'
                  : 'border-line bg-surface text-ink-secondary hover:bg-surface-subtle hover:text-ink',
              )}
            >
              {category}
            </button>
          )
        })}
      </div>

      {products.length === 0 ? (
        <Card padding="p-6">
          <EmptyState
            icon={Search}
            title="Produk tidak ditemukan"
            description="Coba kata kunci lain atau pilih kategori Semua untuk melihat seluruh katalog."
            action={
              <Button variant="secondary" size="sm" onClick={handleResetFilters}>
                Tampilkan Semua Produk
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => {
            const isOut = product.stock <= 0
            const badge = getStockBadge(product)
            const inCartQty = cartQtyByProduct.get(product.id) ?? 0

            return (
              <Card
                key={product.id}
                padding="p-4"
                interactive={!isOut}
                className={cn(
                  'flex flex-col justify-between gap-3',
                  isOut && 'bg-surface-subtle shadow-none',
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={badge.tone} icon={badge.icon}>
                      {badge.label}
                    </Badge>
                    {inCartQty > 0 && (
                      <span className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand">
                        {inCartQty} di keranjang
                      </span>
                    )}
                  </div>

                  <h3
                    className={cn(
                      'mt-3 text-base font-semibold leading-snug',
                      isOut ? 'text-ink-muted' : 'text-ink',
                    )}
                  >
                    {product.name}
                  </h3>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-line pt-3">
                  <p
                    className={cn(
                      'text-base font-bold',
                      isOut ? 'text-ink-muted' : 'text-ink',
                    )}
                  >
                    {formatRupiah(product.price)}
                  </p>
                  <button
                    type="button"
                    disabled={isOut}
                    onClick={() => onAddToCart(product)}
                    aria-label={
                      isOut
                        ? `${product.name} stok habis`
                        : `Tambah ${product.name} ke keranjang`
                    }
                    className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-control transition duration-150',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1',
                      isOut
                        ? 'bg-surface-disabled text-ink-muted'
                        : 'bg-brand-soft text-brand hover:bg-[#fadada] active:scale-95 motion-reduce:active:scale-100',
                    )}
                  >
                    <Plus size={18} aria-hidden="true" />
                  </button>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
