import { Badge, Button, Modal } from '../../components/ui'
import { formatJam, formatRupiah, formatTanggalPendek } from '../../utils/format'

const METHOD_TONE = {
  Tunai: 'success',
  QRIS: 'info',
  Debit: 'neutral',
}

export default function TransactionDetailDrawer({ transaction, onClose }) {
  const totalItems = transaction
    ? transaction.items.reduce((sum, item) => sum + item.qty, 0)
    : 0

  return (
    <Modal
      open={Boolean(transaction)}
      onClose={onClose}
      title={transaction ? `Detail ${transaction.code}` : 'Detail Transaksi'}
      variant="drawer"
      footer={
        <Button variant="secondary" fullWidth onClick={onClose}>
          Tutup
        </Button>
      }
    >
      {transaction && (
        <div className="flex flex-col gap-5">
          <dl className="grid grid-cols-2 gap-3 rounded-control border border-line bg-canvas p-4 text-sm">
            <div>
              <dt className="text-xs font-semibold text-ink-muted">Waktu</dt>
              <dd className="mt-0.5 font-semibold text-ink">
                {formatTanggalPendek(transaction.createdAt)} {formatJam(transaction.createdAt)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-ink-muted">Pegawai</dt>
              <dd className="mt-0.5 font-semibold text-ink">
                {transaction.staff?.name ?? 'Petugas'}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-xs font-semibold text-ink-muted">Metode Pembayaran</dt>
              <dd className="mt-1">
                <Badge tone={METHOD_TONE[transaction.paymentMethod] ?? 'neutral'}>
                  {transaction.paymentMethod}
                </Badge>
              </dd>
            </div>
          </dl>

          <div>
            <h3 className="text-sm font-bold text-ink">Daftar Barang ({totalItems} item)</h3>
            <ul className="mt-3 divide-y divide-line rounded-control border border-line bg-surface">
              {transaction.items.map((item) => (
                <li
                  key={`${item.productId}-${item.name}`}
                  className="flex items-start justify-between gap-3 px-4 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">{item.name}</p>
                    <p className="text-xs text-ink-muted">
                      × {item.qty} (@ {formatRupiah(item.price)})
                    </p>
                  </div>
                  <p className="shrink-0 font-semibold text-ink">
                    {formatRupiah(item.subtotal)}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-between border-t border-line pt-4">
            <span className="text-sm font-semibold text-ink-muted">Total</span>
            <span className="text-2xl font-bold text-brand">
              {formatRupiah(transaction.total)}
            </span>
          </div>
        </div>
      )}
    </Modal>
  )
}
