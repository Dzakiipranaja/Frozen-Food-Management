import { Fragment } from 'react'
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Package,
  Search,
} from 'lucide-react'
import { Badge, Button, Card, EmptyState, Select } from '../../components/ui'
import { PRODUCT_CATEGORIES } from '../../data/products'
import { cn } from '../../utils/cn'
import { fieldControl } from '../../utils/fieldStyles'
import { formatTanggalPendek } from '../../utils/format'
import {
  getActiveBatches,
  getExpiryStatus,
  getNearestBatch,
  getStockStatus,
} from '../../utils/inventory'
import AdjustStockModal from './AdjustStockModal'
import { useStok } from './useStok'

const CATEGORY_OPTIONS = PRODUCT_CATEGORIES.map((category) => ({
  value: category,
  label: category === 'Semua' ? 'Semua Kategori' : category,
}))

const STOCK_STATUS_META = {
  aman: { label: 'Aman', tone: 'success', icon: CheckCircle2 },
  menipis: { label: 'Menipis', tone: 'warning', icon: AlertTriangle },
  habis: { label: 'Habis', tone: 'danger', icon: Ban },
}

function ExpiryBadge({ expiryDate }) {
  const { status } = getExpiryStatus(expiryDate)
  if (status === 'expired') {
    return (
      <Badge tone="danger" icon={Clock} className="bg-danger-strong text-white">
        Kedaluwarsa
      </Badge>
    )
  }
  if (status === 'soon') {
    return (
      <Badge tone="expiry" icon={Clock}>
        Segera Kedaluwarsa
      </Badge>
    )
  }
  return null
}

function BatchBreakdown({ product }) {
  const batches = getActiveBatches(product)

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-semibold text-ink-secondary">
        Rincian Batch {product.name}
      </p>
      {batches.length === 0 ? (
        <p className="rounded-control border border-line bg-surface px-3.5 py-2.5 text-sm text-ink-muted">
          Belum ada batch aktif tersimpan.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {batches.map((batch) => {
            const { status } = getExpiryStatus(batch.expiryDate)
            const statusText =
              status === 'expired'
                ? 'Kedaluwarsa'
                : status === 'soon'
                  ? 'Segera Kedaluwarsa'
                  : 'Aman'
            return (
              <li
                key={batch.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-line bg-surface px-3.5 py-2.5 text-sm"
              >
                <span className="text-ink">
                  <span className="font-semibold">
                    {batch.qty} {product.unit}
                  </span>{' '}
                  &ndash; exp {formatTanggalPendek(batch.expiryDate)} &ndash; {statusText}
                </span>
                <ExpiryBadge expiryDate={batch.expiryDate} />
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default function StokPage() {
  const stok = useStok()

  const statusFilters = [
    { id: 'semua', label: `Semua (${stok.statusCounts.semua})` },
    { id: 'aman', label: `Aman (${stok.statusCounts.aman})` },
    { id: 'menipis', label: `Menipis (${stok.statusCounts.menipis})` },
    { id: 'habis', label: `Habis (${stok.statusCounts.habis})` },
  ]

  const startIndex =
    stok.filteredProducts.length === 0 ? 0 : (stok.page - 1) * stok.pageSize + 1
  const endIndex = Math.min(stok.page * stok.pageSize, stok.filteredProducts.length)

  return (
    <div className="flex flex-col gap-4">
      <Card padding="p-4 sm:p-6" className="flex flex-col gap-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
          <div className="relative">
            <label htmlFor="stok-search" className="sr-only">
              Cari produk
            </label>
            <Search
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
            />
            <input
              id="stok-search"
              type="search"
              value={stok.searchQuery}
              onChange={(e) => stok.handleSearchChange(e.target.value)}
              placeholder="Cari produk..."
              className={cn(fieldControl, 'h-12 border-line pl-10')}
            />
          </div>

          <Select
            aria-label="Filter kategori produk"
            options={CATEGORY_OPTIONS}
            value={stok.selectedCategory}
            onChange={(e) => stok.handleCategoryChange(e.target.value)}
          />
        </div>

        <div
          role="group"
          aria-label="Filter status stok"
          className="flex flex-wrap gap-2"
        >
          {statusFilters.map((filter) => {
            const isActive = stok.selectedStatus === filter.id
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => stok.handleStatusChange(filter.id)}
                className={cn(
                  'h-10 rounded-full border px-4 text-sm font-semibold transition duration-150',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1',
                  isActive
                    ? 'border-brand bg-brand text-white shadow-sm'
                    : 'border-line bg-surface text-ink-secondary hover:bg-surface-subtle hover:text-ink',
                )}
              >
                {filter.label}
              </button>
            )
          })}
        </div>

        {stok.totalProducts === 0 ? (
          <EmptyState
            icon={Package}
            title="Belum ada produk di stok"
            description="Catat barang masuk terlebih dahulu agar daftar stok tampil di sini."
          />
        ) : stok.filteredProducts.length === 0 ? (
          <EmptyState
            icon={Search}
            title="Produk tidak ditemukan"
            description="Tidak ada produk yang cocok dengan pencarian atau filter yang dipilih."
            action={
              <Button variant="secondary" size="sm" onClick={stok.resetFilters}>
                Tampilkan Semua Produk
              </Button>
            }
          />
        ) : (
          <>
            {/* Tabel desktop */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-xs font-semibold text-ink-muted">
                    <th scope="col" className="pb-3 pr-4">
                      Produk
                    </th>
                    <th scope="col" className="px-3 pb-3 text-right">
                      Stok
                    </th>
                    <th scope="col" className="px-3 pb-3 text-right">
                      Stok Minimum
                    </th>
                    <th scope="col" className="px-3 pb-3">
                      Kedaluwarsa Terdekat
                    </th>
                    <th scope="col" className="px-3 pb-3">
                      Status Stok
                    </th>
                    <th scope="col" className="px-3 pb-3">
                      Gerak
                    </th>
                    <th scope="col" className="pb-3 pl-3 text-right">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {stok.paginatedProducts.map((product) => {
                    const statusKey = getStockStatus(product)
                    const statusMeta = STOCK_STATUS_META[statusKey]
                    const nearest = getNearestBatch(product)
                    const isExpanded = stok.expandedProductId === product.id

                    return (
                      <Fragment key={product.id}>
                        <tr
                          className={cn(
                            'transition',
                            isExpanded ? 'bg-canvas' : 'hover:bg-canvas/60',
                          )}
                        >
                          <td className="py-3.5 pr-4">
                            <p className="font-semibold text-ink">{product.name}</p>
                            <p className="text-xs text-ink-muted">{product.category}</p>
                          </td>
                          <td className="whitespace-nowrap px-3 py-3.5 text-right font-bold text-ink">
                            {product.stock}
                          </td>
                          <td className="whitespace-nowrap px-3 py-3.5 text-right text-ink-muted">
                            {product.minStock}
                          </td>
                          <td className="px-3 py-3.5">
                            {nearest ? (
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="whitespace-nowrap text-ink">
                                  {formatTanggalPendek(nearest.expiryDate)}
                                </span>
                                <ExpiryBadge expiryDate={nearest.expiryDate} />
                              </div>
                            ) : (
                              <span className="text-ink-muted">&mdash;</span>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-3 py-3.5">
                            <Badge tone={statusMeta.tone} icon={statusMeta.icon}>
                              {statusMeta.label}
                            </Badge>
                          </td>
                          <td className="whitespace-nowrap px-3 py-3.5">
                            <Badge tone="neutral">{product.movement ?? 'Fast'}</Badge>
                          </td>
                          <td className="whitespace-nowrap py-3.5 pl-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => stok.openAdjustModal(product.id)}
                              >
                                Sesuaikan
                              </Button>
                              <button
                                type="button"
                                aria-expanded={isExpanded}
                                aria-label={
                                  isExpanded
                                    ? `Tutup rincian batch ${product.name}`
                                    : `Lihat rincian batch ${product.name}`
                                }
                                onClick={() => stok.toggleExpand(product.id)}
                                className={cn(
                                  'flex h-10 w-10 items-center justify-center rounded-control transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                                  isExpanded
                                    ? 'bg-brand-soft text-brand'
                                    : 'text-ink-muted hover:bg-surface-subtle hover:text-ink',
                                )}
                              >
                                {isExpanded ? (
                                  <ChevronUp size={18} aria-hidden="true" />
                                ) : (
                                  <ChevronDown size={18} aria-hidden="true" />
                                )}
                              </button>
                            </div>
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr className="bg-canvas">
                            <td colSpan={7} className="px-4 py-4">
                              <BatchBreakdown product={product} />
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Daftar kartu mobile (tanpa scroll horizontal di 375px) */}
            <ul className="flex flex-col gap-3 md:hidden">
              {stok.paginatedProducts.map((product) => {
                const statusKey = getStockStatus(product)
                const statusMeta = STOCK_STATUS_META[statusKey]
                const nearest = getNearestBatch(product)
                const isExpanded = stok.expandedProductId === product.id

                return (
                  <li
                    key={product.id}
                    className="rounded-control border border-line bg-surface p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-ink">{product.name}</p>
                        <p className="text-xs text-ink-muted">
                          {product.category} &bull; {product.unit}
                        </p>
                      </div>
                      <Badge tone={statusMeta.tone} icon={statusMeta.icon}>
                        {statusMeta.label}
                      </Badge>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2 rounded-control bg-canvas p-3 text-sm">
                      <div>
                        <p className="text-xs text-ink-muted">Stok</p>
                        <p className="font-bold text-ink">
                          {product.stock} {product.unit}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-ink-muted">Stok Minimum</p>
                        <p className="font-semibold text-ink-secondary">{product.minStock}</p>
                      </div>
                      <div className="col-span-2 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2">
                        <div>
                          <p className="text-xs text-ink-muted">Kedaluwarsa Terdekat</p>
                          <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-medium text-ink">
                              {nearest ? formatTanggalPendek(nearest.expiryDate) : '—'}
                            </span>
                            {nearest && <ExpiryBadge expiryDate={nearest.expiryDate} />}
                          </div>
                        </div>
                        <Badge tone="neutral">{product.movement ?? 'Fast'}</Badge>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        className="flex-1"
                        onClick={() => stok.openAdjustModal(product.id)}
                      >
                        Sesuaikan
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-expanded={isExpanded}
                        onClick={() => stok.toggleExpand(product.id)}
                      >
                        {isExpanded ? 'Tutup Batch' : 'Rincian Batch'}
                      </Button>
                    </div>

                    {isExpanded && (
                      <div className="mt-3 border-t border-line pt-3">
                        <BatchBreakdown product={product} />
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>

            {/* Pagination */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-line pt-4 sm:flex-row">
              <p className="text-xs text-ink-muted">
                Menampilkan {startIndex}&ndash;{endIndex} dari {stok.filteredProducts.length} produk
              </p>

              <nav aria-label="Navigasi halaman stok" className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={stok.page <= 1}
                  onClick={() => stok.setPage((p) => Math.max(1, p - 1))}
                  aria-label="Halaman sebelumnya"
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-surface text-ink-secondary transition hover:bg-surface-subtle disabled:bg-surface-disabled disabled:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                </button>

                {Array.from({ length: stok.totalPages }, (_, i) => i + 1).map((pageNum) => {
                  const active = pageNum === stok.page
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      aria-current={active ? 'page' : undefined}
                      onClick={() => stok.setPage(pageNum)}
                      className={cn(
                        'flex h-9 min-w-9 items-center justify-center rounded-md px-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                        active
                          ? 'bg-brand text-white shadow-sm'
                          : 'border border-line bg-surface text-ink-secondary hover:bg-surface-subtle',
                      )}
                    >
                      {pageNum}
                    </button>
                  )
                })}

                <button
                  type="button"
                  disabled={stok.page >= stok.totalPages}
                  onClick={() => stok.setPage((p) => Math.min(stok.totalPages, p + 1))}
                  aria-label="Halaman berikutnya"
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-surface text-ink-secondary transition hover:bg-surface-subtle disabled:bg-surface-disabled disabled:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </nav>
            </div>
          </>
        )}
      </Card>

      <p className="text-xs text-ink-muted">
        Stok bertambah lewat Barang Masuk dan berkurang lewat Kasir. Gunakan Sesuaikan hanya jika
        isi freezer berbeda.
      </p>

      <AdjustStockModal
        product={stok.adjustingProduct}
        onClose={stok.closeAdjustModal}
        onSave={stok.handleSaveAdjustment}
      />
    </div>
  )
}
