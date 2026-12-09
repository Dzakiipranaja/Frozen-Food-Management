import { ChevronLeft, ChevronRight, History, Search } from 'lucide-react'
import { Badge, Card, EmptyState, Select } from '../../components/ui'
import { PAYMENT_METHODS } from '../../data/products'
import { cn } from '../../utils/cn'
import { formatJam, formatRupiah, formatTanggalPendek } from '../../utils/format'
import TransactionDetailDrawer from './TransactionDetailDrawer'
import { RIWAYAT_PAGE_SIZE, useRiwayat } from './useRiwayat'

const DATE_RANGE_OPTIONS = [
  { value: 'today', label: 'Hari Ini' },
  { value: '7d', label: '7 Hari Terakhir' },
  { value: '30d', label: '30 Hari Terakhir' },
  { value: 'all', label: 'Semua Waktu' },
]

const METHOD_OPTIONS = [
  { value: 'Semua', label: 'Semua' },
  ...PAYMENT_METHODS.map((m) => ({ value: m, label: m })),
]

const SORT_OPTIONS = [
  { value: 'newest', label: 'Terbaru' },
  { value: 'oldest', label: 'Terlama' },
  { value: 'highest', label: 'Nilai Tertinggi' },
]

const METHOD_TONE = {
  Tunai: 'success',
  QRIS: 'info',
  Debit: 'neutral',
}

export default function RiwayatPage() {
  const rw = useRiwayat()

  const staffSelectOptions = rw.staffOptions.map((name) => ({ value: name, label: name }))
  const startIdx = rw.activeList.length === 0 ? 0 : (rw.page - 1) * RIWAYAT_PAGE_SIZE + 1
  const endIdx = Math.min(rw.page * RIWAYAT_PAGE_SIZE, rw.activeList.length)

  return (
    <div className="flex flex-col gap-5">
      {/* Tabs */}
      <div role="tablist" aria-label="Jenis riwayat" className="flex gap-6 border-b border-line">
        {[
          { id: 'penjualan', label: 'Penjualan' },
          { id: 'barang-masuk', label: 'Barang Masuk' },
        ].map((tab) => {
          const active = rw.activeTab === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => rw.handleTabChange(tab.id)}
              className={cn(
                'relative pb-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                active ? 'text-brand' : 'text-ink-muted hover:text-ink',
              )}
            >
              {tab.label}
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-brand"
                />
              )}
            </button>
          )
        })}
      </div>

      {/* Filter Bar */}
      <Card padding="p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Select
            label="Rentang Tanggal"
            options={DATE_RANGE_OPTIONS}
            value={rw.dateRange}
            onChange={(e) => rw.setDateRange(e.target.value)}
          />
          <Select
            label="Pegawai"
            options={staffSelectOptions}
            value={rw.staffFilter}
            onChange={(e) => rw.setStaffFilter(e.target.value)}
          />
          {rw.activeTab === 'penjualan' ? (
            <Select
              label="Metode"
              options={METHOD_OPTIONS}
              value={rw.methodFilter}
              onChange={(e) => rw.setMethodFilter(e.target.value)}
            />
          ) : (
            <Select
              label="Urutkan"
              options={SORT_OPTIONS}
              value={rw.sortBy}
              onChange={(e) => rw.setSortBy(e.target.value)}
            />
          )}
          {rw.activeTab === 'penjualan' && (
            <Select
              label="Urutkan"
              options={SORT_OPTIONS}
              value={rw.sortBy}
              onChange={(e) => rw.setSortBy(e.target.value)}
            />
          )}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="riwayat-search" className="text-sm font-semibold text-ink">
              Pencarian
            </label>
            <div className="relative">
              <Search
                size={17}
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-muted"
              />
              <input
                id="riwayat-search"
                type="search"
                value={rw.searchQuery}
                onChange={(e) => rw.setSearchQuery(e.target.value)}
                placeholder={
                  rw.activeTab === 'penjualan' ? 'Cari No. Transaksi' : 'Cari produk atau nota'
                }
                className="h-12 w-full rounded-control border border-line bg-surface pl-10 pr-3 text-base text-ink placeholder:text-ink-muted transition hover:border-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:border-brand"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card padding="p-5" className="flex items-center justify-between gap-4">
          <span className="text-sm font-medium text-ink-muted">{rw.summary.primaryLabel}</span>
          <span className="text-2xl font-bold text-ink">{rw.summary.primaryValue}</span>
        </Card>
        <Card padding="p-5" className="flex items-center justify-between gap-4">
          <span className="text-sm font-medium text-ink-muted">{rw.summary.secondaryLabel}</span>
          <span className="text-2xl font-bold text-brand">
            {rw.summary.isCurrency
              ? formatRupiah(rw.summary.secondaryValue)
              : rw.summary.secondaryValue}
          </span>
        </Card>
      </div>

      {/* Daftar Riwayat */}
      <Card padding="p-4 sm:p-6">
        {rw.paginatedList.length === 0 ? (
          <EmptyState
            icon={History}
            title="Riwayat tidak ditemukan"
            description="Belum ada catatan yang cocok dengan filter atau kata kunci pencarian saat ini."
          />
        ) : rw.activeTab === 'penjualan' ? (
          <>
            {/* Tabel Penjualan Desktop */}
            <div className="hidden overflow-x-auto rounded-control border border-line md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-canvas">
                  <tr className="border-b border-line text-xs font-semibold text-ink-muted">
                    <th scope="col" className="px-4 py-3">No. Transaksi</th>
                    <th scope="col" className="px-4 py-3">Waktu</th>
                    <th scope="col" className="px-4 py-3">Pegawai</th>
                    <th scope="col" className="px-4 py-3 text-right">Jumlah Item</th>
                    <th scope="col" className="px-4 py-3 text-right">Total</th>
                    <th scope="col" className="px-4 py-3 text-right">Metode</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rw.paginatedList.map((trx) => {
                    const itemCount = trx.items.reduce((sum, item) => sum + item.qty, 0)
                    return (
                      <tr
                        key={trx.id}
                        onClick={() => rw.setSelectedTransaction(trx)}
                        className="cursor-pointer transition hover:bg-canvas/80"
                      >
                        <td className="px-4 py-3.5 font-bold text-ink">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              rw.setSelectedTransaction(trx)
                            }}
                            className="text-left hover:text-brand focus-visible:outline-none focus-visible:underline"
                          >
                            {trx.code}
                          </button>
                        </td>
                        <td className="px-4 py-3.5 text-ink-muted">
                          {formatTanggalPendek(trx.createdAt)} {formatJam(trx.createdAt)}
                        </td>
                        <td className="px-4 py-3.5 text-ink-secondary">
                          {trx.staff?.name ?? 'Petugas'}
                        </td>
                        <td className="px-4 py-3.5 text-right text-ink-secondary">
                          {itemCount} item
                        </td>
                        <td className="px-4 py-3.5 text-right font-bold text-ink">
                          {formatRupiah(trx.total)}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <Badge tone={METHOD_TONE[trx.paymentMethod] ?? 'neutral'}>
                            {trx.paymentMethod}
                          </Badge>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Kartu Penjualan Mobile */}
            <div className="flex flex-col gap-3 md:hidden">
              {rw.paginatedList.map((trx) => {
                const itemCount = trx.items.reduce((sum, item) => sum + item.qty, 0)
                return (
                  <button
                    key={trx.id}
                    type="button"
                    onClick={() => rw.setSelectedTransaction(trx)}
                    className="flex flex-col gap-2 rounded-control border border-line bg-canvas p-4 text-left transition hover:border-brand/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-ink">{trx.code}</span>
                      <Badge tone={METHOD_TONE[trx.paymentMethod] ?? 'neutral'}>
                        {trx.paymentMethod}
                      </Badge>
                    </div>
                    <p className="text-xs text-ink-muted">
                      {formatTanggalPendek(trx.createdAt)} {formatJam(trx.createdAt)} •{' '}
                      {trx.staff?.name ?? 'Petugas'}
                    </p>
                    <div className="flex items-center justify-between pt-1 text-sm">
                      <span className="text-ink-secondary">{itemCount} item</span>
                      <span className="font-bold text-brand">{formatRupiah(trx.total)}</span>
                    </div>
                  </button>
                )
              })}
            </div>
          </>
        ) : (
          <>
            {/* Tabel Barang Masuk Desktop */}
            <div className="hidden overflow-x-auto rounded-control border border-line md:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-canvas">
                  <tr className="border-b border-line text-xs font-semibold text-ink-muted">
                    <th scope="col" className="px-4 py-3">Waktu</th>
                    <th scope="col" className="px-4 py-3">Pegawai</th>
                    <th scope="col" className="px-4 py-3">Produk</th>
                    <th scope="col" className="px-4 py-3 text-right">Jumlah</th>
                    <th scope="col" className="px-4 py-3">Tanggal Kedaluwarsa</th>
                    <th scope="col" className="px-4 py-3 text-right">No. Nota</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rw.paginatedList.map((entry) => (
                    <tr key={entry.id} className="transition hover:bg-canvas/60">
                      <td className="px-4 py-3.5 text-ink-muted">
                        {formatTanggalPendek(entry.createdAt || entry.entryDate)}{' '}
                        {formatJam(entry.createdAt)}
                      </td>
                      <td className="px-4 py-3.5 text-ink-secondary">
                        {entry.staff?.name ?? 'Petugas'}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-ink">{entry.productName}</td>
                      <td className="px-4 py-3.5 text-right font-bold text-success">
                        +{entry.qty}
                      </td>
                      <td className="px-4 py-3.5 text-ink-secondary">
                        {formatTanggalPendek(entry.expiryDate)}
                      </td>
                      <td className="px-4 py-3.5 text-right text-ink-muted">
                        {entry.invoiceNumber || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Kartu Barang Masuk Mobile */}
            <div className="flex flex-col gap-3 md:hidden">
              {rw.paginatedList.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-col gap-1.5 rounded-control border border-line bg-canvas p-4 text-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-ink">{entry.productName}</span>
                    <Badge tone="success">+{entry.qty}</Badge>
                  </div>
                  <p className="text-xs text-ink-muted">
                    {formatTanggalPendek(entry.createdAt || entry.entryDate)}{' '}
                    {formatJam(entry.createdAt)} • {entry.staff?.name ?? 'Petugas'}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-ink-secondary">
                    <span>Exp: {formatTanggalPendek(entry.expiryDate)}</span>
                    <span>Nota: {entry.invoiceNumber || '—'}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Paginasi */}
        {rw.activeList.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-sm text-ink-muted">
            <p>
              Menampilkan {startIdx}–{endIdx} dari {rw.activeList.length}{' '}
              {rw.activeTab === 'penjualan' ? 'transaksi' : 'catatan'}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={rw.page <= 1}
                onClick={() => rw.setPage(rw.page - 1)}
                aria-label="Halaman sebelumnya"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-surface text-ink transition hover:bg-surface-subtle disabled:opacity-40"
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>
              {Array.from({ length: rw.totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => rw.setPage(p)}
                  aria-current={p === rw.page ? 'page' : undefined}
                  className={cn(
                    'flex h-9 min-w-9 items-center justify-center rounded-md px-2.5 text-sm font-semibold transition',
                    p === rw.page
                      ? 'bg-brand text-white'
                      : 'border border-line bg-surface text-ink hover:bg-surface-subtle',
                  )}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                disabled={rw.page >= rw.totalPages}
                onClick={() => rw.setPage(rw.page + 1)}
                aria-label="Halaman berikutnya"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-line bg-surface text-ink transition hover:bg-surface-subtle disabled:opacity-40"
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </Card>

      <p className="text-xs text-ink-muted">
        Catatan: Tab Barang Masuk menampilkan kolom Waktu, Pegawai, Produk, Jumlah, Tanggal
        Kedaluwarsa, dan No. Nota.
      </p>

      <TransactionDetailDrawer
        transaction={rw.selectedTransaction}
        onClose={() => rw.setSelectedTransaction(null)}
      />
    </div>
  )
}
