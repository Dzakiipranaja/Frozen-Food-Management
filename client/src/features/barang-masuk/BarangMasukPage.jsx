import { AlertCircle, Minus, Package, Plus, RefreshCw, Trash2 } from 'lucide-react'
import { Button, Card, Input, Spinner } from '../../components/ui'
import { useStore } from '../../hooks/useStore'
import { cn } from '../../utils/cn'
import { fieldControl } from '../../utils/fieldStyles'
import { formatTanggalPendek } from '../../utils/format'
import ProductSearchSelect from './ProductSearchSelect'
import TodayStockInPanel from './TodayStockInPanel'
import { useBarangMasuk } from './useBarangMasuk'

export default function BarangMasukPage() {
  const { loading: storeLoading, error: storeError, refreshAll } = useStore()
  const form = useBarangMasuk()

  return (
    <div className="flex flex-col gap-5">
      {storeError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-danger/30 bg-danger-soft px-4 py-3 text-sm font-medium text-danger"
        >
          <div className="flex items-center gap-2">
            <AlertCircle size={18} aria-hidden="true" className="shrink-0" />
            <span>{storeError}</span>
          </div>
          <Button variant="secondary" size="sm" leftIcon={RefreshCw} onClick={refreshAll}>
            Coba Lagi
          </Button>
        </div>
      )}

      {storeLoading && form.products.length === 0 && (
        <Card padding="p-4" className="flex items-center gap-3">
          <Spinner size={20} className="text-brand" label="Memuat data produk" />
          <span className="text-sm font-medium text-ink-muted">Memuat daftar produk...</span>
        </Card>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px]">
      <Card padding="p-5 sm:p-6">
        <div className="border-b border-line pb-4">
          <h2 className="text-xl font-semibold text-ink">Catat Barang Masuk</h2>
          <p className="mt-1 text-sm text-ink-muted">
            Masukkan barang yang baru tiba dari distributor. Stok bertambah otomatis setelah
            disimpan.
          </p>
        </div>

        <form onSubmit={form.handleSubmit} noValidate className="mt-5 flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Tanggal masuk"
              type="date"
              value={form.entryDate}
              onChange={(e) => form.handleEntryDateChange(e.target.value)}
              error={form.errors.entryDate}
              disabled={form.isSubmitting}
              required
            />
            <Input
              label="Nomor nota distributor (opsional)"
              type="text"
              placeholder="Contoh: INV-2611-09"
              value={form.invoiceNumber}
              onChange={(e) => form.setInvoiceNumber(e.target.value)}
              disabled={form.isSubmitting}
            />
          </div>

          <div className="rounded-control border border-line bg-canvas p-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.4fr)_148px_minmax(0,1fr)]">
              <ProductSearchSelect
                label="Produk"
                products={form.products}
                value={form.selectedProductId}
                onChange={form.handleProductChange}
                error={form.errors.productId}
                disabled={form.isSubmitting}
              />

              <div className="flex flex-col gap-1.5">
                <label htmlFor="barang-masuk-qty" className="text-sm font-semibold text-ink">
                  Jumlah
                </label>
                <div
                  className={cn(
                    'inline-flex h-12 items-center overflow-hidden rounded-control border bg-surface',
                    form.errors.qty ? 'border-danger' : 'border-line',
                  )}
                >
                  <button
                    type="button"
                    disabled={form.isSubmitting}
                    onClick={() => form.stepQty(-1)}
                    aria-label="Kurangi jumlah barang"
                    className="flex h-full w-11 shrink-0 items-center justify-center text-ink transition hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand"
                  >
                    <Minus size={16} aria-hidden="true" />
                  </button>
                  <input
                    id="barang-masuk-qty"
                    type="number"
                    inputMode="numeric"
                    disabled={form.isSubmitting}
                    aria-invalid={form.errors.qty ? true : undefined}
                    aria-describedby={form.errors.qty ? 'barang-masuk-qty-error' : undefined}
                    value={form.qtyInput}
                    onChange={(e) => form.handleQtyChange(e.target.value)}
                    className={cn(
                      'h-full w-full min-w-0 bg-transparent text-center text-base font-semibold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
                      form.errors.qty ? 'text-danger' : 'text-ink',
                    )}
                  />
                  <button
                    type="button"
                    disabled={form.isSubmitting}
                    onClick={() => form.stepQty(1)}
                    aria-label="Tambah jumlah barang"
                    className="flex h-full w-11 shrink-0 items-center justify-center text-ink transition hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand"
                  >
                    <Plus size={16} aria-hidden="true" />
                  </button>
                </div>
                {form.errors.qty && (
                  <p
                    id="barang-masuk-qty-error"
                    role="alert"
                    className="text-sm font-medium text-danger"
                  >
                    {form.errors.qty}
                  </p>
                )}
              </div>

              <Input
                label="Tanggal kedaluwarsa"
                type="date"
                required
                value={form.expiryDate}
                onChange={(e) => form.handleExpiryChange(e.target.value)}
                error={form.errors.expiryDate}
                hint="Wajib diisi"
                disabled={form.isSubmitting}
              />
            </div>

            <div className="mt-4">
              <button
                type="button"
                disabled={form.isSubmitting}
                onClick={form.addDraftItem}
                className="inline-flex items-center gap-1.5 rounded-md px-1 py-1 text-sm font-semibold text-brand transition hover:underline disabled:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <Plus size={16} aria-hidden="true" />
                <span>Tambah barang lain</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <h3 className="text-sm font-semibold text-ink">
              Daftar Barang Ditambahkan ({form.draftItems.length})
            </h3>

            {form.draftItems.length === 0 ? (
              <div className="rounded-control border border-line/70 bg-canvas px-4 py-6 text-center text-sm text-ink-muted">
                Belum ada barang di daftar. Pilih produk di atas untuk mencatat kiriman baru.
              </div>
            ) : (
              <ul className="flex flex-col gap-2">
                {form.draftItems.map((item) => (
                  <li
                    key={item.draftId}
                    className="flex items-center justify-between gap-3 rounded-control border border-line bg-surface px-4 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Package
                        size={18}
                        aria-hidden="true"
                        className="shrink-0 text-brand"
                      />
                      <p className="truncate text-sm text-ink">
                        <span className="font-semibold">{item.productName}</span>{' '}
                        <span className="text-ink-secondary">
                          &times; {item.qty}, exp {formatTanggalPendek(item.expiryDate)}
                        </span>
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={form.isSubmitting}
                      onClick={() => form.removeDraftItem(item.draftId)}
                      aria-label={`Hapus ${item.productName} dari daftar`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-ink-muted transition hover:bg-danger-soft hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="barang-masuk-note" className="text-sm font-semibold text-ink">
              Catatan (opsional)
            </label>
            <textarea
              id="barang-masuk-note"
              rows={3}
              disabled={form.isSubmitting}
              placeholder="Contoh: Titip di freezer 2 bagian atas."
              value={form.note}
              onChange={(e) => form.setNote(e.target.value)}
              className={cn(fieldControl, 'border-line py-3')}
            />
          </div>

          {form.submitError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-control border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm font-medium text-danger"
            >
              <AlertCircle size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
              <span>{form.submitError}</span>
            </div>
          )}

          <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:justify-end">
            <Button
              variant="secondary"
              disabled={form.isSubmitting}
              onClick={form.resetForm}
              className="w-full sm:w-auto"
            >
              Batal
            </Button>
            <Button
              type="submit"
              loading={form.isSubmitting}
              loadingText="Menyimpan..."
              disabled={form.hasCurrentInputErrors}
              className="w-full sm:w-auto"
            >
              Simpan Barang Masuk
            </Button>
          </div>
        </form>
      </Card>

      <TodayStockInPanel entries={form.todayStockIns} />
      </div>
    </div>
  )
}
