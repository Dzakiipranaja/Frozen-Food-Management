import { useState } from 'react'
import { AlertTriangle, Ban, CheckCircle2, Clock } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Badge, Button, Card, EmptyState, Modal } from '../../components/ui'
import { useAuth } from '../../hooks/useAuth'
import { useStore } from '../../hooks/useStore'
import { useToast } from '../../hooks/useToast'
import { cn } from '../../utils/cn'
import { formatTanggalPendek } from '../../utils/format'

const FILTERS = [
  { id: 'semua', label: 'Semua' },
  { id: 'stok', label: 'Stok' },
  { id: 'kedaluwarsa', label: 'Kedaluwarsa' },
]

function formatExpiryBadgeText(daysLeft) {
  if (daysLeft < 0) {
    return `Kedaluwarsa - lewat ${Math.abs(daysLeft)} hari`
  }
  if (daysLeft === 0) {
    return 'Segera - hari ini'
  }
  return `Segera - ${daysLeft} hari lagi`
}

export default function PeringatanPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { alerts, adjustStock } = useStore()
  const toast = useToast()

  const [activeFilter, setActiveFilter] = useState('semua')
  const [discardTarget, setDiscardTarget] = useState(null)
  const [discarding, setDiscarding] = useState(false)

  const showStockSection = activeFilter === 'semua' || activeFilter === 'stok'
  const showExpirySection = activeFilter === 'semua' || activeFilter === 'kedaluwarsa'

  const visibleStockAlerts = showStockSection ? alerts.stockAlerts : []
  const visibleExpiryAlerts = showExpirySection ? alerts.expiryAlerts : []
  const visibleTotal = visibleStockAlerts.length + visibleExpiryAlerts.length

  const handleConfirmDiscard = async () => {
    if (!discardTarget || discarding) return
    setDiscarding(true)
    try {
      await adjustStock({
        productId: discardTarget.productId,
        discardBatchId: discardTarget.batchId,
        reason: 'Rusak/Kedaluwarsa',
        note: `Batch exp ${formatTanggalPendek(discardTarget.expiryDate)} dicatat dibuang dari Peringatan.`,
        staff: user,
      })
      toast.success(
        `${discardTarget.qty} ${discardTarget.unit} ${discardTarget.productName} dicatat dibuang. Stok diperbarui.`,
      )
      setDiscardTarget(null)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Gagal mencatat barang dibuang.')
    } finally {
      setDiscarding(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Ringkasan jumlah peringatan */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card padding="p-4 sm:p-5" className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-warning-soft text-warning">
            <AlertTriangle size={20} aria-hidden="true" />
          </span>
          <p className="text-base font-semibold text-ink">
            Stok Perlu Dipesan: {alerts.stockAlerts.length}
          </p>
        </Card>

        <Card padding="p-4 sm:p-5" className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-expiry-soft text-expiry">
            <Clock size={20} aria-hidden="true" />
          </span>
          <p className="text-base font-semibold text-ink">
            Kedaluwarsa: {alerts.expiryAlerts.length}
          </p>
        </Card>
      </div>

      {/* Filter tab / pill */}
      <div>
        <div
          role="group"
          aria-label="Filter jenis peringatan"
          className="inline-flex flex-wrap gap-1 rounded-control border border-line bg-surface p-1 shadow-sm"
        >
          {FILTERS.map((filter) => {
            const isActive = activeFilter === filter.id
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveFilter(filter.id)}
                className={cn(
                  'h-9 rounded-md px-4 text-sm font-semibold transition duration-150',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                  isActive
                    ? 'bg-brand text-white shadow-sm'
                    : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink',
                )}
              >
                {filter.label}
              </button>
            )
          })}
        </div>
      </div>

      {visibleTotal === 0 ? (
        <Card padding="p-6">
          <EmptyState
            icon={CheckCircle2}
            title="Tidak ada peringatan saat ini"
            description={
              activeFilter === 'stok'
                ? 'Semua stok produk berada di atas batas minimum.'
                : activeFilter === 'kedaluwarsa'
                  ? 'Tidak ada batch produk yang kedaluwarsa atau mendekati tanggal kedaluwarsa.'
                  : 'Semua stok aman dan belum ada batch yang mendekati kedaluwarsa.'
            }
          />
        </Card>
      ) : (
        <div className="flex flex-col gap-6">
          {/* Seksi 1: Stok Perlu Dipesan */}
          {showStockSection && visibleStockAlerts.length > 0 && (
            <section aria-labelledby="heading-stok-perlu-dipesan" className="flex flex-col gap-3">
              <h2
                id="heading-stok-perlu-dipesan"
                className="text-base font-semibold text-ink"
              >
                Stok Perlu Dipesan
              </h2>

              <ul className="flex flex-col gap-3">
                {visibleStockAlerts.map((item) => {
                  const isHabis = item.severity === 'habis'
                  return (
                    <li key={item.id}>
                      <Card
                        padding="p-4 sm:p-5"
                        className={cn(
                          'flex flex-col gap-4 border-l-4 sm:flex-row sm:items-center sm:justify-between',
                          isHabis ? 'border-l-danger' : 'border-l-warning',
                        )}
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-semibold text-ink">
                              {item.productName}
                            </h3>
                            <Badge
                              tone={isHabis ? 'danger' : 'warning'}
                              icon={isHabis ? Ban : AlertTriangle}
                            >
                              {isHabis ? 'Habis' : 'Menipis'}
                            </Badge>
                          </div>
                          <p className="mt-1 text-sm text-ink-muted">
                            Stok {item.stock} / minimum {item.minStock}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            size="sm"
                            onClick={() => navigate('/barang-masuk')}
                          >
                            Catat Barang Masuk
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => navigate('/rekomendasi')}
                          >
                            Lihat di Rekomendasi
                          </Button>
                        </div>
                      </Card>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}

          {/* Seksi 2: Kedaluwarsa */}
          {showExpirySection && visibleExpiryAlerts.length > 0 && (
            <section aria-labelledby="heading-peringatan-kedaluwarsa" className="flex flex-col gap-3">
              <h2
                id="heading-peringatan-kedaluwarsa"
                className="text-base font-semibold text-ink"
              >
                Kedaluwarsa
              </h2>

              <ul className="flex flex-col gap-3">
                {visibleExpiryAlerts.map((item) => {
                  const isExpired = item.severity === 'expired'
                  return (
                    <li key={item.id}>
                      <Card
                        padding="p-4 sm:p-5"
                        className={cn(
                          'flex flex-col gap-4 border-l-4 sm:flex-row sm:items-center sm:justify-between',
                          isExpired
                            ? 'border-l-danger-strong bg-surface'
                            : 'border-l-expiry bg-[#FFF9F2]',
                        )}
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-semibold text-ink">
                              {item.productName}
                            </h3>
                            <Badge
                              tone={isExpired ? 'danger' : 'expiry'}
                              icon={Clock}
                              className={isExpired ? 'bg-danger-strong text-white' : undefined}
                            >
                              {formatExpiryBadgeText(item.daysLeft)}
                            </Badge>
                          </div>
                          <p className="mt-1 text-sm text-ink-muted">
                            {item.qty} {item.unit}, exp {formatTanggalPendek(item.expiryDate)}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {isExpired ? (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => setDiscardTarget(item)}
                              className="border-danger/40 text-danger hover:bg-danger-soft"
                            >
                              Catat Dibuang
                            </Button>
                          ) : (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() =>
                                navigate('/stok', {
                                  state: { highlightProductId: item.productId },
                                })
                              }
                            >
                              Lihat di Stok
                            </Button>
                          )}
                        </div>
                      </Card>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}
        </div>
      )}

      {/* Modal konfirmasi Catat Dibuang */}
      <Modal
        open={Boolean(discardTarget)}
        onClose={() => !discarding && setDiscardTarget(null)}
        title="Catat batch kedaluwarsa dibuang?"
        footer={
          <>
            <Button
              variant="secondary"
              disabled={discarding}
              onClick={() => setDiscardTarget(null)}
            >
              Batal
            </Button>
            <Button
              variant="danger"
              loading={discarding}
              loadingText="Menyimpan..."
              onClick={handleConfirmDiscard}
            >
              Ya, Catat Dibuang
            </Button>
          </>
        }
      >
        {discardTarget && (
          <p className="text-sm leading-6 text-ink-secondary">
            Stok <span className="font-semibold text-ink">{discardTarget.productName}</span> akan
            dikurangi sebanyak{' '}
            <span className="font-semibold text-ink">
              {discardTarget.qty} {discardTarget.unit}
            </span>{' '}
            (batch exp {formatTanggalPendek(discardTarget.expiryDate)}) dan peringatan ini akan
            diselesaikan.
          </p>
        )}
      </Modal>
    </div>
  )
}
