import { AlertCircle, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react'
import { Button, Card } from '../../components/ui'
import { PAYMENT_METHODS } from '../../data/products'
import { cn } from '../../utils/cn'
import { formatRupiah } from '../../utils/format'

export default function CartPanel({
  items,
  totalAmount,
  paymentMethod,
  onPaymentMethodChange,
  canSubmit,
  isSubmitting,
  submitError,
  onIncrement,
  onDecrement,
  onQtyChange,
  onRemove,
  onClear,
  onSubmit,
  inDrawer = false,
}) {
  const isEmpty = items.length === 0

  const content = (
    <div className="flex flex-col gap-5">
      {!inDrawer && (
        <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
          <h2 className="text-lg font-semibold text-ink">Keranjang</h2>
          <button
            type="button"
            disabled={isEmpty || isSubmitting}
            onClick={onClear}
            className="rounded-md px-2 py-1 text-sm font-semibold text-brand transition hover:bg-brand-soft disabled:text-ink-muted disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            Kosongkan
          </button>
        </div>
      )}

      {inDrawer && !isEmpty && (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClear}
            className="rounded-md px-2 py-1 text-sm font-semibold text-brand transition hover:bg-brand-soft disabled:text-ink-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            Kosongkan Keranjang
          </button>
        </div>
      )}

      {isEmpty ? (
        <div className="flex flex-col items-center justify-center rounded-control border border-line/70 bg-canvas px-4 py-8 text-center">
          <ShoppingCart size={28} aria-hidden="true" className="text-ink-muted" />
          <p className="mt-3 text-sm font-medium text-ink-muted">
            {inDrawer
              ? 'Keranjang masih kosong. Pilih produk dari daftar.'
              : 'Keranjang masih kosong. Pilih produk di kiri.'}
          </p>
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {items.map((item) => (
            <li key={item.productId} className="py-3.5 first:pt-0 last:pb-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink">{item.name}</p>
                  <p className="text-xs text-ink-muted">{formatRupiah(item.price)}</p>
                </div>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => onRemove(item.productId)}
                  aria-label={`Hapus ${item.name} dari keranjang`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-ink-muted transition hover:bg-danger-soft hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3">
                <div
                  className={cn(
                    'inline-flex items-center overflow-hidden rounded-control border',
                    item.hasError
                      ? 'border-danger bg-danger-soft/30'
                      : 'border-line bg-canvas',
                  )}
                >
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => onDecrement(item.productId)}
                    aria-label={`Kurangi jumlah ${item.name}`}
                    className="flex h-10 w-10 items-center justify-center text-ink transition hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand"
                  >
                    <Minus size={15} aria-hidden="true" />
                  </button>
                  <input
                    type="number"
                    min={1}
                    inputMode="numeric"
                    disabled={isSubmitting}
                    aria-label={`Jumlah ${item.name}`}
                    value={item.qty}
                    onChange={(e) => onQtyChange(item.productId, e.target.value)}
                    className={cn(
                      'h-10 w-12 bg-transparent text-center text-sm font-semibold outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
                      item.hasError ? 'text-danger' : 'text-ink',
                    )}
                  />
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => onIncrement(item.productId)}
                    aria-label={`Tambah jumlah ${item.name}`}
                    className="flex h-10 w-10 items-center justify-center text-ink transition hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand"
                  >
                    <Plus size={15} aria-hidden="true" />
                  </button>
                </div>

                <p className="text-sm font-bold text-ink">{formatRupiah(item.subtotal)}</p>
              </div>

              {item.inlineError && (
                <p
                  role="alert"
                  className="mt-2 flex items-center gap-1.5 text-xs font-medium text-danger"
                >
                  <AlertCircle size={14} aria-hidden="true" className="shrink-0" />
                  <span>{item.inlineError}</span>
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-col gap-4 border-t border-line pt-4">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-sm font-semibold text-ink">Total</span>
          <span className="text-xl font-bold text-ink">{formatRupiah(totalAmount)}</span>
        </div>

        <div
          role="radiogroup"
          aria-label="Metode pembayaran"
          className="grid grid-cols-3 gap-1 rounded-control border border-line bg-canvas p-1"
        >
          {PAYMENT_METHODS.map((method) => {
            const active = paymentMethod === method
            return (
              <button
                key={method}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={isSubmitting}
                onClick={() => onPaymentMethodChange(method)}
                className={cn(
                  'h-10 rounded-md text-sm font-semibold transition duration-150',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                  active
                    ? 'border border-brand bg-surface text-brand shadow-sm'
                    : 'border border-transparent text-ink-secondary hover:text-ink',
                )}
              >
                {method}
              </button>
            )
          })}
        </div>

        <p className="text-xs leading-relaxed text-ink-muted">
          Pembayaran tetap diproses di iPad kasir. Halaman ini mencatat penjualan dan mengurangi
          stok.
        </p>

        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-control border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm font-medium text-danger"
          >
            <AlertCircle size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <Button
          size="lg"
          fullWidth
          disabled={!canSubmit}
          loading={isSubmitting}
          loadingText="Menyimpan..."
          onClick={onSubmit}
        >
          Simpan Transaksi
        </Button>
      </div>
    </div>
  )

  if (inDrawer) {
    return content
  }

  return (
    <Card padding="p-5 sm:p-6" className="lg:sticky lg:top-24">
      {content}
    </Card>
  )
}
