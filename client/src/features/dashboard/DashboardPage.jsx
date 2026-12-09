import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  Boxes,
  CheckCircle2,
  Clock,
  Info,
  Sparkles,
  XCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge, Card } from '../../components/ui'
import { cn } from '../../utils/cn'
import { formatRupiah } from '../../utils/format'
import MovementDonutChart from './MovementDonutChart'
import SalesBarChart from './SalesBarChart'
import { useDashboard } from './useDashboard'

const PERIOD_TABS = [
  { value: '7d', label: '7 Hari' },
  { value: '30d', label: '30 Hari' },
  { value: 'month', label: 'Bulan Ini' },
]

function statusIcon(tone) {
  if (tone === 'danger') return XCircle
  if (tone === 'warning') return AlertTriangle
  if (tone === 'expiry') return Clock
  return CheckCircle2
}

export default function DashboardPage() {
  const db = useDashboard()
  const maxTopSold = Math.max(1, ...db.topSelling.map((p) => p.sold))

  return (
    <div className="flex flex-col gap-6">
      {/* Header subbar + filter periode */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-muted">Ringkasan stok dan penjualan Sindoe 135</p>
        <div
          role="group"
          aria-label="Filter periode ringkasan"
          className="inline-flex self-start rounded-control border border-line bg-surface p-1 shadow-sm"
        >
          {PERIOD_TABS.map((tab) => {
            const active = db.period === tab.value
            return (
              <button
                key={tab.value}
                type="button"
                aria-pressed={active}
                onClick={() => db.setPeriod(tab.value)}
                className={cn(
                  'rounded-md px-3.5 py-1.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                  active ? 'bg-brand text-white' : 'text-ink-secondary hover:text-ink',
                )}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* 4 KPI Cards */}
      <section aria-label="Ringkasan utama" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card padding="p-5" className="flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-ink-muted">
            <span className="text-sm font-medium">Total Stok</span>
            <Boxes size={18} aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold text-ink">{db.totalUnits} unit</p>
          <p className="text-xs text-ink-muted">dari {db.activeProductCount} produk</p>
        </Card>

        <Card padding="p-5" className="flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-warning">
            <span className="text-sm font-medium text-ink-muted">Perlu Restock</span>
            <AlertTriangle size={18} aria-hidden="true" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-2xl font-bold text-ink">{db.needRestockCount} produk</p>
            <Link
              to="/peringatan"
              className="text-sm font-semibold text-brand hover:text-brand-hover"
            >
              Lihat
            </Link>
          </div>
          <div>
            <Badge tone="warning" icon={AlertTriangle}>
              Menipis
            </Badge>
          </div>
        </Card>

        <Card padding="p-5" className="flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-expiry">
            <span className="text-sm font-medium text-ink-muted">Peringatan Kedaluwarsa</span>
            <Clock size={18} aria-hidden="true" />
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-2xl font-bold text-ink">{db.expiryAlertCount} batch</p>
            <Link
              to="/peringatan"
              className="text-sm font-semibold text-brand hover:text-brand-hover"
            >
              Lihat
            </Link>
          </div>
          <div>
            <Badge tone="expiry" icon={Clock}>
              Segera
            </Badge>
          </div>
        </Card>

        <Card padding="p-5" className="flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between text-success">
            <span className="text-sm font-medium text-ink-muted">Penjualan Hari Ini</span>
            <Banknote size={18} aria-hidden="true" />
          </div>
          <p className="text-2xl font-bold text-ink">{formatRupiah(db.todayRevenue)}</p>
          <p className="text-xs text-ink-muted">{db.todayTrxCount} transaksi</p>
        </Card>
      </section>

      {/* Grafik Penjualan + Fast vs Slow Moving */}
      <section aria-label="Analitik penjualan dan pergerakan" className="grid gap-6 lg:grid-cols-12">
        <Card padding="p-5 sm:p-6" className="flex flex-col justify-between gap-4 lg:col-span-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-bold text-ink">Penjualan 7 Hari Terakhir</h2>
            <span className="text-xs font-medium text-ink-muted">Dalam Rp ribu</span>
          </div>
          <SalesBarChart series={db.salesSeries} />
          <p className="border-t border-line pt-3 text-xs text-ink-muted">
            Dihitung dari data penjualan dan stok (6 hari sebelumnya data demo Data Science, hari
            ini live dari Kasir).
          </p>
        </Card>

        <Card padding="p-5 sm:p-6" className="flex flex-col justify-between gap-4 lg:col-span-5">
          <h2 className="text-lg font-bold text-ink">Fast vs Slow Moving</h2>
          <MovementDonutChart
            fast={db.movementStats.fast}
            slow={db.movementStats.slow}
            total={db.movementStats.total}
          />
          <p className="text-xs text-ink-muted">Dihitung dari data penjualan dan stok.</p>
        </Card>
      </section>

      {/* Banner Saran Pesanan Minggu Ini (Slot Gen AI) */}
      <section aria-label="Saran pesanan AI">
        <div className="flex flex-col gap-4 rounded-card border border-info/25 border-l-4 border-l-info bg-info-soft p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-surface text-brand-accent shadow-sm">
              <Sparkles size={20} aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1">
              <h2 className="text-base font-bold text-ink">Saran Pesanan Minggu Ini</h2>
              <p className="text-sm leading-6 text-ink-secondary">{db.latestAiSummary}</p>
              <p className="text-xs text-ink-muted">
                Dibuat otomatis oleh AI dari data penjualan dan stok.
              </p>
            </div>
          </div>

          <Link
            to="/rekomendasi"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand transition hover:text-brand-hover"
          >
            <span>Lihat rekomendasi lengkap</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Baris Bawah: Stok Terkini + Produk Terlaris & Kurang Laku */}
      <section aria-label="Stok terkini dan performa produk" className="grid gap-6 lg:grid-cols-12">
        <Card padding="p-5 sm:p-6" className="flex flex-col justify-between gap-4 lg:col-span-7">
          <div>
            <h2 className="text-lg font-bold text-ink">Stok Terkini</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-xs font-semibold text-ink-muted">
                    <th scope="col" className="pb-2.5 pr-3">Produk</th>
                    <th scope="col" className="pb-2.5 pr-3 text-right">Stok</th>
                    <th scope="col" className="pb-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {db.recentStockRows.map((row) => (
                    <tr key={row.id}>
                      <td className="py-3 pr-3 font-medium text-ink">{row.name}</td>
                      <td className="py-3 pr-3 text-right font-bold text-ink">{row.stock}</td>
                      <td className="py-3 text-right">
                        <Badge
                          tone={row.displayStatus.tone}
                          icon={statusIcon(row.displayStatus.tone)}
                        >
                          {row.displayStatus.label}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="border-t border-line pt-3">
            <Link
              to="/stok"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition hover:text-brand-hover"
            >
              <span>Lihat semua stok</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </Card>

        <div className="flex flex-col gap-6 lg:col-span-5">
          <Card padding="p-5 sm:p-6" className="flex flex-col gap-4">
            <h2 className="text-lg font-bold text-ink">Produk Terlaris</h2>
            <ul className="flex flex-col gap-3">
              {db.topSelling.map((item) => {
                const widthPct = Math.max(10, Math.round((item.sold / maxTopSold) * 100))
                return (
                  <li key={item.id} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="truncate font-medium text-ink">{item.name}</span>
                      <span className="shrink-0 font-bold text-ink">{item.sold}</span>
                    </div>
                    <div
                      className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle"
                      aria-hidden="true"
                    >
                      <div
                        className="h-full rounded-full bg-brand"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </li>
                )
              })}
            </ul>
            <p className="text-xs text-ink-muted">Dihitung dari data penjualan dan stok.</p>
          </Card>

          <Card padding="p-5 sm:p-6" className="flex flex-col gap-4">
            <h2 className="text-lg font-bold text-ink">Produk Kurang Laku</h2>
            <ul className="divide-y divide-line">
              {db.slowSelling.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="truncate font-medium text-ink">{item.name}</span>
                    <Badge tone="neutral">Slow</Badge>
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-ink-muted">
                    {item.sold} terjual
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-2 rounded-control bg-info-soft px-3 py-2 text-xs font-semibold text-info">
              <Info size={15} aria-hidden="true" className="shrink-0" />
              <span>Stok masih banyak, tunda pesan</span>
            </div>
            <p className="text-xs text-ink-muted">Dihitung dari data penjualan dan stok.</p>
          </Card>
        </div>
      </section>
    </div>
  )
}
