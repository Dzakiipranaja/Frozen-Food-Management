import { CheckCircle2, Info, PackagePlus } from 'lucide-react'
import { Badge, Card, EmptyState } from '../../components/ui'
import { formatJam, formatTanggalPendek } from '../../utils/format'

export default function TodayStockInPanel({ entries }) {
  return (
    <Card padding="p-5 sm:p-6" className="flex flex-col gap-4 lg:sticky lg:top-24">
      <div className="flex items-center justify-between gap-2 border-b border-line pb-4">
        <h2 className="text-lg font-semibold text-ink">Barang Masuk Hari Ini</h2>
        <Badge tone="neutral">{entries.length} catatan</Badge>
      </div>

      {entries.length === 0 ? (
        <EmptyState
          icon={PackagePlus}
          title="Belum ada catatan hari ini"
          description="Kiriman yang disimpan akan otomatis muncul di sini."
          className="px-3 py-6"
        />
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {entries.map((entry) => (
            <li key={entry.id} className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
              <CheckCircle2
                size={18}
                aria-hidden="true"
                className="mt-1 shrink-0 text-success"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-ink-muted">
                  {formatJam(entry.createdAt)} • {entry.staff?.name ?? 'Petugas'}
                  {entry.staff?.shift ? ` (${entry.staff.shift})` : ''}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-ink">
                  {entry.productName} &times; {entry.qty}, exp {formatTanggalPendek(entry.expiryDate)}
                </p>
                {(entry.invoiceNumber || entry.note) && (
                  <p className="mt-1 text-xs text-ink-muted">
                    {entry.invoiceNumber ? `Nota: ${entry.invoiceNumber}` : ''}
                    {entry.invoiceNumber && entry.note ? ' • ' : ''}
                    {entry.note ? entry.note : ''}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-start gap-2.5 rounded-control border border-info/25 bg-info-soft p-3.5 text-xs font-medium leading-relaxed text-info">
        <Info size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
        <p>Semua barang masuk hari ini terlihat oleh pegawai shift berikutnya.</p>
      </div>
    </Card>
  )
}
