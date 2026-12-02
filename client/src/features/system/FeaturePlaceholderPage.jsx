import { Badge, Card } from '../../components/ui'
import ResetDemoDataControl from './ResetDemoDataControl'

export default function FeaturePlaceholderPage({ item }) {
  const Icon = item.icon
  const showDemoReset = item.path === '/panduan'

  return (
    <div className="flex flex-col gap-5">
      <Card padding="p-6 sm:p-8" className="flex flex-col items-start gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-control bg-brand-soft text-brand">
            <Icon size={24} aria-hidden="true" />
          </span>
          <div>
            <Badge tone="info">Tahap Fitur Berikutnya</Badge>
            <h2 className="mt-1 text-xl font-semibold text-ink">{item.label}</h2>
          </div>
        </div>
        <p className="max-w-xl text-sm leading-6 text-ink-muted">{item.description}</p>
      </Card>

      {showDemoReset && (
        <Card tone="subtle" padding="p-5" className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-ink">Pengaturan Data Demo</p>
            <p className="text-xs text-ink-muted">
              Kembalikan katalog produk, transaksi Kasir, dan catatan Barang Masuk ke data awal untuk
              mengulang pengujian.
            </p>
          </div>
          <ResetDemoDataControl />
        </Card>
      )}
    </div>
  )
}
