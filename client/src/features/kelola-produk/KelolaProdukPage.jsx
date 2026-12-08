import { CheckCircle2, ChevronLeft, ChevronRight, Package, Plus, Search, XCircle } from 'lucide-react'
import { Badge, Button, Card, EmptyState, Modal, Select } from '../../components/ui'
import { PRODUCT_CATEGORIES } from '../../data/products'
import { useStore } from '../../hooks/useStore'
import { cn } from '../../utils/cn'
import { formatRupiah } from '../../utils/format'
import ProductFormDrawer from './ProductFormDrawer'
import { PAGE_SIZE, useKelolaProduk } from './useKelolaProduk'

const CATEGORY_FILTER_OPTIONS = PRODUCT_CATEGORIES.map((category) => ({
  value: category,
  label: category === 'Semua' ? 'Semua Kategori' : category,
}))

const STATUS_TABS = [
  { value: 'active', label: 'Aktif' },
  { value: 'inactive', label: 'Nonaktif' },
  { value: 'all', label: 'Semua' },
]

function formatUnit(unit) {
  if (!unit) return 'Bungkus'
  return unit.charAt(0).toUpperCase() + unit.slice(1)
}

export default function KelolaProdukPage() {
  const kp = useKelolaProduk()
  const { products } = useStore()

  const activeCount = products.filter((p) => p.active !== false).length
  const inactiveCount = products.length - activeCount

  const startIndex = kp.filteredProducts.length === 0 ? 0 : (kp.page - 1) * PAGE_SIZE + 1
  const endIndex = Math.min(kp.page * PAGE_SIZE, kp.filteredProducts.length)

  return (
    <div className="flex flex-col gap-5">
      {/* Mini KPI Strip */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <Card padding="p-4" className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-ink-muted">Total Produk</p>
            <p className="mt-1 text-xl font-bold text-ink sm:text-2xl">{products.length}</p>
          </div>
          <span className="hidden h-10 w-10 items-center justify-center rounded-control bg-brand-soft text-brand sm:flex">
            <Package size={18} aria-hidden="true" />
          </span>
        </Card>
        <Card padding="p-4" className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-ink-muted">Produk Aktif</p>
            <p className="mt-1 text-xl font-bold text-success sm:text-2xl">{activeCount}</p>
          </div>
          <span className="hidden h-10 w-10 items-center justify-center rounded-control bg-success-soft text-success sm:flex">
            <CheckCircle2 size={18} aria-hidden="true" />
          </span>
        </Card>
        <Card padding="p-4" className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-ink-muted">Nonaktif</p>
            <p className="mt-1 text-xl font-bold text-ink-muted sm:text-2xl">{inactiveCount}</p>
          </div>
          <span className="hidden h-10 w-10 items-center justify-center rounded-control bg-surface-subtle text-ink-muted sm:flex">
            <XCircle size={18} aria-hidden="true" />
          </span>
        </Card>
      </div>

      <Card padding="p-4 sm:p-6" className="flex flex-col gap-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
              />
              <input
                type="search"
                value={kp.searchQuery}
                onChange={(e) => kp.handleSearchChange(e.target.value)}
                placeholder="Cari produk..."
                aria-label="Cari produk"
                className="h-12 w-full rounded-control border border-line bg-surface pl-10 pr-4 text-base text-ink placeholder:text-ink-muted transition hover:border-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:border-brand"
              />
            </div>

            <Select
              aria-label="Filter kategori produk"
              options={CATEGORY_FILTER_OPTIONS}
              value={kp.selectedCategory}
              onChange={(e) => kp.handleCategoryChange(e.target.value)}
              className="sm:w-52"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div
              role="group"
              aria-label="Filter status produk"
              className="inline-flex rounded-control border border-line bg-canvas p-1"
            >
              {STATUS_TABS.map((tab) => {
                const active = kp.statusFilter === tab.value
                return (
                  <button
                    key={tab.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => kp.handleStatusFilterChange(tab.value)}
                    className={cn(
                      'flex-1 rounded-md px-3 py-1.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                      active
                        ? 'bg-brand text-white shadow-sm'
                        : 'text-ink-secondary hover:text-ink',
                    )}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>

            <Button leftIcon={Plus} onClick={kp.openCreateDrawer}>
              Tambah Produk
            </Button>
          </div>
        </div>

        {kp.paginatedProducts.length === 0 ? (
          <EmptyState
            icon={Package}
            title="Produk tidak ditemukan"
            description="Coba ubah kata kunci pencarian, kategori, atau filter status produk."
          />
        ) : (
          <>
            {/* Tabel Desktop */}
            <div className="hidden overflow-x-auto rounded-control border border-line lg:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-canvas">
                  <tr className="border-b border-line text-xs font-semibold text-ink-muted">
                    <th scope="col" className="px-4 py-3">Nama Produk</th>
                    <th scope="col" className="px-4 py-3">Kategori</th>
                    <th scope="col" className="px-4 py-3">Satuan</th>
                    <th scope="col" className="px-4 py-3 text-right">Harga Jual</th>
                    <th scope="col" className="px-4 py-3 text-right">Stok Minimum</th>
                    <th scope="col" className="px-4 py-3">Status</th>
                    <th scope="col" className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {kp.paginatedProducts.map((product) => {
                    const isActive = product.active !== false
                    return (
                      <tr key={product.id} className="transition hover:bg-canvas/60">
                        <td className="px-4 py-3.5 font-semibold text-ink">{product.name}</td>
                        <td className="px-4 py-3.5 text-ink-muted">{product.category}</td>
                        <td className="px-4 py-3.5 text-ink-muted">{formatUnit(product.unit)}</td>
                        <td className="px-4 py-3.5 text-right font-semibold text-ink">
                          {formatRupiah(product.price)}
                        </td>
                        <td className="px-4 py-3.5 text-right font-semibold text-ink">
                          {product.minStock}
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge
                            tone={isActive ? 'success' : 'neutral'}
                            icon={isActive ? CheckCircle2 : XCircle}
                          >
                            {isActive ? 'Aktif' : 'Nonaktif'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => kp.openEditDrawer(product)}
                            >
                              Edit
                            </Button>
                            {isActive ? (
                              <Button
                                variant="secondary"
                                size="sm"
                                className="border-danger/50 text-danger hover:bg-danger-soft"
                                onClick={() => kp.requestToggleActive(product)}
                              >
                                Nonaktifkan
                              </Button>
                            ) : (
                              <Button
                                variant="soft"
                                size="sm"
                                onClick={() => kp.requestToggleActive(product)}
                              >
                                Aktifkan
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Kartu Mobile */}
            <div className="flex flex-col gap-3 lg:hidden">
              {kp.paginatedProducts.map((product) => {
                const isActive = product.active !== false
                return (
                  <div
                    key={product.id}
                    className="flex flex-col gap-3 rounded-control border border-line bg-canvas p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-semibold text-ink">{product.name}</p>
                        <p className="text-xs text-ink-muted">
                          {product.category} • {formatUnit(product.unit)}
                        </p>
                      </div>
                      <Badge
                        tone={isActive ? 'success' : 'neutral'}
                        icon={isActive ? CheckCircle2 : XCircle}
                      >
                        {isActive ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="font-bold text-brand">{formatRupiah(product.price)}</span>
                      <span className="text-ink-muted">Stok min: {product.minStock}</span>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        fullWidth
                        onClick={() => kp.openEditDrawer(product)}
                      >
                        Edit
                      </Button>
                      <Button
                        variant={isActive ? 'secondary' : 'soft'}
                        size="sm"
                        fullWidth
                        className={isActive ? 'border-danger/50 text-danger hover:bg-danger-soft' : ''}
                        onClick={() => kp.requestToggleActive(product)}
                      >
                        {isActive ? 'Nonaktifkan' : 'Aktifkan'}
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Paginasi */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-sm text-ink-muted">
              <p>
                Menampilkan {startIndex}–{endIndex} dari {kp.filteredProducts.length} produk
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={kp.page <= 1}
                  onClick={() => kp.setPage(kp.page - 1)}
                  aria-label="Halaman sebelumnya"
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-surface text-ink transition hover:bg-surface-subtle disabled:opacity-40"
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                </button>
                {Array.from({ length: kp.totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => kp.setPage(p)}
                    aria-current={p === kp.page ? 'page' : undefined}
                    className={cn(
                      'flex h-9 min-w-9 items-center justify-center rounded-md px-2.5 text-sm font-semibold transition',
                      p === kp.page
                        ? 'bg-brand text-white'
                        : 'border border-line bg-surface text-ink hover:bg-surface-subtle',
                    )}
                  >
                    {p}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={kp.page >= kp.totalPages}
                  onClick={() => kp.setPage(kp.page + 1)}
                  aria-label="Halaman berikutnya"
                  className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-surface text-ink transition hover:bg-surface-subtle disabled:opacity-40"
                >
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          </>
        )}
      </Card>

      <p className="text-xs text-ink-muted">
        Stok awal diisi lewat menu Barang Masuk, bukan di sini.
      </p>

      <ProductFormDrawer
        open={kp.drawerOpen}
        onClose={kp.closeDrawer}
        isEditing={Boolean(kp.editingProduct)}
        values={kp.formValues}
        errors={kp.formErrors}
        submitError={kp.submitError}
        isSaving={kp.isSaving}
        onFieldChange={kp.setField}
        onStepMinStock={kp.stepMinStock}
        onSubmit={kp.handleSave}
      />

      <Modal
        open={Boolean(kp.confirmTarget)}
        onClose={kp.closeConfirm}
        title={
          kp.confirmTarget?.nextActive
            ? `Aktifkan ${kp.confirmTarget?.product.name}?`
            : `Nonaktifkan ${kp.confirmTarget?.product.name}?`
        }
        footer={
          <>
            <Button variant="secondary" disabled={kp.isToggling} onClick={kp.closeConfirm}>
              Batal
            </Button>
            <Button
              variant={kp.confirmTarget?.nextActive ? 'primary' : 'danger'}
              loading={kp.isToggling}
              loadingText="Memproses..."
              onClick={kp.confirmToggleActive}
            >
              {kp.confirmTarget?.nextActive ? 'Aktifkan' : 'Nonaktifkan'}
            </Button>
          </>
        }
      >
        <p className="text-sm leading-6 text-ink-secondary">
          {kp.confirmTarget?.nextActive
            ? 'Produk akan tampil kembali di Kasir dan dapat dipilih saat transaksi.'
            : 'Produk tidak muncul di Kasir, riwayat tetap tersimpan.'}
        </p>
      </Modal>
    </div>
  )
}
