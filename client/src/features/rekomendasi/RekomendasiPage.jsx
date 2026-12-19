import {
  AlertTriangle,
  ChevronDown,
  Copy,
  History,
  RefreshCw,
  Sparkles,
} from 'lucide-react'
import { Badge, Button, Card, EmptyState, Skeleton, Spinner } from '../../components/ui'
import { formatJam, formatTanggalPendek } from '../../utils/format'
import { useRekomendasi } from './useRekomendasi'

function formatDecimalId(value) {
  return String(value).replace('.', ',')
}

function RecommendationTable({ items, emptyTitle, emptyDescription, highlightOrder = false }) {
  if (items.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto rounded-control border border-line md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-canvas">
            <tr className="border-b border-line text-xs font-semibold text-ink-muted">
              <th scope="col" className="px-4 py-3">Produk</th>
              <th scope="col" className="px-4 py-3 text-right">Stok Saat Ini</th>
              <th scope="col" className="px-4 py-3 text-right">Rata-rata Terjual/Hari</th>
              <th scope="col" className="px-4 py-3">Gerak</th>
              <th scope="col" className="px-4 py-3 text-right">Saran Pesan</th>
              <th scope="col" className="px-4 py-3">Catatan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.map((item) => (
              <tr key={item.id} className="transition hover:bg-canvas/60">
                <td className="px-4 py-3.5 font-semibold text-ink">{item.name}</td>
                <td className="px-4 py-3.5 text-right font-semibold text-ink">{item.stock}</td>
                <td className="px-4 py-3.5 text-right text-ink-secondary">
                  {formatDecimalId(item.avgDailySold)}
                </td>
                <td className="px-4 py-3.5">
                  <Badge tone={item.movement === 'Fast' ? 'success' : 'neutral'}>
                    {item.movement}
                  </Badge>
                </td>
                <td
                  className={
                    highlightOrder
                      ? 'px-4 py-3.5 text-right text-base font-bold text-brand'
                      : 'px-4 py-3.5 text-right font-semibold text-ink-muted'
                  }
                >
                  {item.suggestedOrder}
                </td>
                <td className="px-4 py-3.5 text-ink-muted">{item.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="flex flex-col gap-3 md:hidden">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col gap-2 rounded-control border border-line bg-canvas p-4 text-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="font-semibold text-ink">{item.name}</p>
              <Badge tone={item.movement === 'Fast' ? 'success' : 'neutral'}>
                {item.movement}
              </Badge>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <p className="text-ink-muted">Stok</p>
                <p className="font-bold text-ink">{item.stock}</p>
              </div>
              <div>
                <p className="text-ink-muted">Terjual/Hari</p>
                <p className="font-semibold text-ink">{formatDecimalId(item.avgDailySold)}</p>
              </div>
              <div>
                <p className="text-ink-muted">Saran Pesan</p>
                <p className={highlightOrder ? 'font-bold text-brand' : 'font-semibold text-ink-muted'}>
                  {item.suggestedOrder}
                </p>
              </div>
            </div>
            <p className="text-xs text-ink-muted">{item.note}</p>
          </div>
        ))}
      </div>
    </>
  )
}

export default function RekomendasiPage() {
  const rk = useRekomendasi()
  const isLoadingAi = rk.aiStatus === 'loading' || rk.aiStatus === 'idle'

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h2 className="text-2xl font-bold leading-8 text-ink">Rekomendasi Pesanan Mingguan</h2>
        <p className="mt-1 text-sm text-ink-muted">Berdasarkan penjualan {rk.periodLabel}</p>
      </header>

      {/* Kartu Ringkasan Saran AI (Slot Gen AI via Backend — DUMMY) */}
      <section aria-label="Ringkasan saran AI">
        {rk.aiStatus === 'error' ? (
          <div
            role="alert"
            className="flex flex-col gap-4 rounded-card border border-warning/40 bg-warning-soft p-5 sm:p-6"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle size={22} aria-hidden="true" className="mt-0.5 shrink-0 text-warning" />
              <div>
                <h3 className="text-base font-bold text-ink">Ringkasan Saran</h3>
                <p className="mt-1 text-sm leading-6 text-ink-secondary">
                  {rk.aiError ||
                    'Ringkasan AI belum tersedia saat ini. Angka rekomendasi di bawah tetap bisa dipakai.'}
                </p>
              </div>
            </div>
            <div>
              <Button variant="secondary" size="sm" leftIcon={RefreshCw} onClick={rk.refreshAiSummary}>
                Coba Lagi
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-5 rounded-card border border-info/25 border-l-4 border-l-info bg-info-soft p-5 sm:p-6">
            <div className="flex items-start gap-3.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-ink text-brand-accent">
                <Sparkles size={20} aria-hidden="true" />
              </span>

              <div className="min-w-0 flex-1">
                <h3 className="text-base font-bold text-ink">Ringkasan Saran</h3>
                {isLoadingAi ? (
                  <div className="mt-2 flex flex-col gap-2.5" aria-live="polite">
                    <div className="flex items-center gap-2 text-sm font-semibold text-info">
                      <Spinner size={16} label="Menyusun ringkasan" />
                      <span>Menyusun ringkasan...</span>
                    </div>
                    <Skeleton variant="text" className="w-full" />
                    <Skeleton variant="text" className="w-5/6" />
                  </div>
                ) : (
                  <p className="mt-1.5 text-sm leading-6 text-ink-secondary">{rk.latestSummary}</p>
                )}
                <p className="mt-2 text-xs text-ink-muted">
                  Dibuat otomatis oleh AI dari data penjualan dan stok. Mohon dicek sebelum
                  memesan.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                variant="secondary"
                leftIcon={RefreshCw}
                loading={isLoadingAi}
                loadingText="Menyusun ringkasan..."
                onClick={rk.refreshAiSummary}
              >
                Perbarui Saran AI
              </Button>
              <Button
                leftIcon={Copy}
                disabled={isLoadingAi || rk.recommendedItems.length === 0}
                onClick={rk.copyOrderList}
              >
                Salin Daftar Pesanan
              </Button>
            </div>
          </div>
        )}
      </section>

      {/* Tabel Disarankan Dipesan */}
      <Card padding="p-5 sm:p-6" className="flex flex-col gap-4">
        <h3 className="text-lg font-bold text-ink">
          Disarankan Dipesan ({rk.recommendedItems.length})
        </h3>
        <RecommendationTable
          items={rk.recommendedItems}
          highlightOrder
          emptyTitle="Semua stok aman"
          emptyDescription="Tidak ada produk aktif yang habis atau di bawah batas stok minimum."
        />
        <p className="text-xs text-ink-muted">
          Angka dihitung oleh AI dari data penjualan dan stok real-time (rata-rata harian &
          status kritis/waspada/aman).
        </p>
      </Card>

      {/* Tabel Tunda Dulu */}
      <Card padding="p-5 sm:p-6" className="flex flex-col gap-4">
        <h3 className="text-lg font-bold text-ink">Tunda Dulu ({rk.holdItems.length})</h3>
        <RecommendationTable
          items={rk.holdItems}
          emptyTitle="Tidak ada produk yang perlu ditunda"
          emptyDescription="Seluruh produk aktif bergerak normal dan tidak menumpuk."
        />
        <p className="text-xs text-ink-muted">Angka dihitung oleh AI dari data penjualan dan stok.</p>
      </Card>

      {/* Collapsible Riwayat Ringkasan (Slot Riwayat Gen AI — DUMMY) */}
      <Card padding="p-0" className="overflow-hidden">
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-base font-bold text-ink transition hover:bg-canvas/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand sm:px-6">
            <span className="flex items-center gap-2">
              <History size={18} aria-hidden="true" className="text-ink-muted" />
              <span>Riwayat Ringkasan ({rk.aiHistory.length})</span>
            </span>
            <ChevronDown
              size={18}
              aria-hidden="true"
              className="text-ink-muted transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
            />
          </summary>

          <div className="border-t border-line px-5 py-4 sm:px-6">
            <ul className="divide-y divide-line">
              {rk.aiHistory.map((item) => (
                <li key={item.id} className="flex flex-col gap-1.5 py-3.5 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-ink-muted">
                      {formatTanggalPendek(item.createdAt)} {formatJam(item.createdAt)}
                    </span>
                    <Badge tone={item.status === 'Tersimpan' ? 'success' : 'danger'}>
                      {item.status}
                    </Badge>
                  </div>
                  <p className="text-sm leading-6 text-ink-secondary">{item.summary}</p>
                </li>
              ))}
            </ul>
          </div>
        </details>
      </Card>
    </div>
  )
}
