import { cn } from '../../utils/cn'
import { formatRupiah } from '../../utils/format'

const thousandsFmt = new Intl.NumberFormat('id-ID')

// Grafik batang ringan tanpa dependency tambahan + tabel alternatif sr-only untuk aksesibilitas.
export default function SalesBarChart({ series }) {
  const maxRevenue = Math.max(1, ...series.map((item) => item.revenue))

  return (
    <div>
      <div
        role="img"
        aria-label="Grafik batang penjualan 7 hari terakhir dalam ribu rupiah"
        className="grid grid-cols-7 items-end gap-2 pt-4 sm:gap-3"
      >
        {series.map((item) => {
          const heightPct = Math.max(12, Math.round((item.revenue / maxRevenue) * 100))
          const inThousands = thousandsFmt.format(Math.round(item.revenue / 1000))
          return (
            <div key={item.label} className="flex flex-col items-center gap-2">
              <span
                className={cn(
                  'text-[11px] font-semibold sm:text-xs',
                  item.isToday ? 'text-brand' : 'text-ink-muted',
                )}
              >
                {inThousands}
              </span>
              <div className="flex h-40 w-full items-end justify-center sm:h-44">
                <div
                  style={{ height: `${heightPct}%` }}
                  className={cn(
                    'w-full max-w-[36px] rounded-t-md transition-all duration-300 motion-reduce:transition-none',
                    item.isToday ? 'bg-brand' : 'bg-brand-soft',
                  )}
                  title={`${item.label}: ${formatRupiah(item.revenue)}`}
                />
              </div>
              <span
                className={cn(
                  'text-center text-[10px] font-semibold leading-tight sm:text-xs',
                  item.isToday ? 'text-brand' : 'text-ink-muted',
                )}
              >
                {item.label}
              </span>
            </div>
          )
        })}
      </div>

      {/* Alternatif teks/tabel untuk pembaca layar agar tidak bergantung pada warna/visual saja */}
      <table className="sr-only">
        <caption>Penjualan 7 Hari Terakhir</caption>
        <thead>
          <tr>
            <th scope="col">Hari</th>
            <th scope="col">Penjualan</th>
          </tr>
        </thead>
        <tbody>
          {series.map((item) => (
            <tr key={item.label}>
              <td>{item.label}</td>
              <td>{formatRupiah(item.revenue)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
