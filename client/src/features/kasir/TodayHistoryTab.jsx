import { ReceiptText } from 'lucide-react'
import { Badge, Card, EmptyState } from '../../components/ui'
import { formatJam, formatRupiah, formatTanggalPanjang } from '../../utils/format'

const METHOD_BADGE_TONE = {
  Tunai: 'success',
  QRIS: 'info',
  Debit: 'neutral',
}

function formatItemSummary(items) {
  return items.map((item) => `${item.name} (${item.qty})`).join(', ')
}

export default function TodayHistoryTab({ transactions, totalRevenue, user }) {
  const todayLabel = formatTanggalPanjang(new Date())

  return (
    <div className="flex flex-col gap-5">
      <Card
        padding="p-5 sm:p-6"
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h2 className="text-lg font-semibold text-ink">Riwayat Hari Ini</h2>
          <p className="mt-0.5 text-sm text-ink-muted">
            {todayLabel}
            {user?.shift ? ` • ${user.shift}` : ''}
            {user?.name ? ` (${user.name})` : ''}
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-2 rounded-control bg-brand-soft px-4 py-2.5 text-sm font-semibold text-brand">
          <ReceiptText size={16} aria-hidden="true" />
          <span>
            {transactions.length} transaksi &ndash; {formatRupiah(totalRevenue)}
          </span>
        </div>
      </Card>

      {transactions.length === 0 ? (
        <Card padding="p-6">
          <EmptyState
            icon={ReceiptText}
            title="Belum ada transaksi hari ini"
            description="Transaksi yang disimpan dari tab Transaksi Baru akan langsung muncul di sini."
          />
        </Card>
      ) : (
        <Card padding="p-0" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-canvas text-xs font-semibold text-ink-muted">
                  <th className="px-5 py-3.5">Waktu</th>
                  <th className="px-5 py-3.5">No. Transaksi</th>
                  <th className="px-5 py-3.5">Ringkasan Item</th>
                  <th className="px-5 py-3.5 text-right">Total</th>
                  <th className="px-5 py-3.5 text-right">Metode</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {transactions.map((trx) => (
                  <tr key={trx.id} className="transition hover:bg-canvas/70">
                    <td className="whitespace-nowrap px-5 py-4 text-ink-secondary">
                      {formatJam(trx.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 font-semibold text-ink">
                      {trx.code}
                    </td>
                    <td className="px-5 py-4 text-ink-secondary">
                      <p>{formatItemSummary(trx.items)}</p>
                      {trx.staff?.name && (
                        <p className="mt-0.5 text-xs text-ink-muted">
                          Petugas: {trx.staff.name}
                        </p>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right font-bold text-ink">
                      {formatRupiah(trx.total)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <Badge tone={METHOD_BADGE_TONE[trx.paymentMethod] ?? 'neutral'}>
                        {trx.paymentMethod}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
