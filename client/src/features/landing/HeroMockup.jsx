import { CheckCircle2, Sparkles, TrendingDown } from 'lucide-react'
import { Badge } from '../../components/ui'
import { HERO_MOCKUP_CART, HERO_MOCKUP_PRODUCTS } from '../../data/landingData'

const SUNBURST_BG =
  'repeating-conic-gradient(from 0deg at 50% 50%, #c8161d 0deg 10deg, #a60f17 10deg 20deg)'

export default function HeroMockup() {
  return (
    <div className="relative">
      <div
        className="relative overflow-hidden rounded-card border border-line p-4 shadow-lg sm:p-6"
        style={{ backgroundImage: SUNBURST_BG }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,199,44,0.20),transparent_55%)]"
        />

        <div className="relative rounded-card bg-ink p-2.5 shadow-xl sm:p-3">
          <div className="overflow-hidden rounded-[12px] bg-canvas">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-brand" aria-hidden="true" />
                <span className="text-sm font-bold text-ink">Kasir</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone="info">Shift Pagi</Badge>
                <span className="text-xs font-semibold text-ink-muted">Rina Safitri</span>
              </div>
            </div>

            <div className="grid gap-3 p-3 sm:grid-cols-12">
              <div className="grid grid-cols-2 gap-2 sm:col-span-7">
                {HERO_MOCKUP_PRODUCTS.map((item) => (
                  <div
                    key={item.name}
                    className="flex flex-col justify-between gap-1.5 rounded-control border border-line bg-surface p-2.5 shadow-sm"
                  >
                    <p className="text-xs font-semibold leading-4 text-ink">{item.name}</p>
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={
                          item.status === 'low'
                            ? 'inline-flex items-center gap-1 text-[11px] font-semibold text-warning'
                            : 'inline-flex items-center gap-1 text-[11px] font-semibold text-success'
                        }
                      >
                        {item.status === 'low' ? (
                          <TrendingDown size={12} aria-hidden="true" />
                        ) : (
                          <CheckCircle2 size={12} aria-hidden="true" />
                        )}
                        {item.stock}
                      </span>
                      <span className="text-xs font-bold text-brand">{item.price}</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col justify-between gap-3 rounded-control border border-line bg-surface p-3 shadow-sm sm:col-span-5">
                <div>
                  <div className="flex items-center justify-between border-b border-line pb-2">
                    <span className="text-xs font-bold text-ink">Keranjang</span>
                    <span className="text-[11px] font-semibold text-ink-muted">3 item</span>
                  </div>
                  <ul className="mt-2 flex flex-col gap-1.5">
                    {HERO_MOCKUP_CART.map((row) => (
                      <li
                        key={row.label}
                        className="flex items-center justify-between gap-2 text-xs text-ink-secondary"
                      >
                        <span className="truncate">{row.label}</span>
                        <span className="shrink-0 font-semibold text-ink">{row.subtotal}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-line pt-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ink-muted">Total</span>
                    <span className="text-sm font-bold text-ink">Rp 83.000</span>
                  </div>
                  <div className="mt-2 rounded-md bg-brand py-1.5 text-center text-xs font-semibold text-white">
                    Simpan Penjualan
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating pill penegasan nilai utama */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 sm:mt-0 sm:pointer-events-none">
        <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink shadow-md sm:absolute sm:-bottom-4 sm:left-5">
          <CheckCircle2 size={15} aria-hidden="true" className="text-success" />
          <span>Stok otomatis terpotong</span>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-2 text-xs font-semibold text-ink shadow-md sm:absolute sm:-bottom-4 sm:right-5">
          <Sparkles size={15} aria-hidden="true" className="text-brand" />
          <span>Siap di iPad, HP &amp; Laptop</span>
        </div>
      </div>
    </div>
  )
}
