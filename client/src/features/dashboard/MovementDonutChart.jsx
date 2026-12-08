// Donut chart SVG ringan untuk perbandingan Fast vs Slow Moving + legenda teks lengkap.
export default function MovementDonutChart({ fast, slow, total }) {
  const radius = 56
  const circumference = 2 * Math.PI * radius
  const fastRatio = total > 0 ? fast / total : 0
  const fastLength = fastRatio * circumference
  const slowLength = circumference - fastLength

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative flex items-center justify-center">
        <svg
          width="148"
          height="148"
          viewBox="0 0 148 148"
          role="img"
          aria-label={`Fast Moving ${fast} produk, Slow Moving ${slow} produk dari total ${total} produk`}
          className="-rotate-90"
        >
          <circle
            cx="74"
            cy="74"
            r={radius}
            fill="none"
            stroke="#FFC72C"
            strokeWidth="18"
            strokeDasharray={`${slowLength} ${circumference}`}
            strokeDashoffset={-fastLength}
          />
          <circle
            cx="74"
            cy="74"
            r={radius}
            fill="none"
            stroke="#C8161D"
            strokeWidth="18"
            strokeDasharray={`${fastLength} ${circumference}`}
            strokeDashoffset="0"
          />
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold leading-7 text-ink">{total}</span>
          <span className="text-xs font-medium text-ink-muted">produk</span>
        </div>
      </div>

      <div className="grid w-full grid-cols-2 gap-4 border-t border-line pt-4">
        <div className="flex items-start gap-2">
          <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
          <div>
            <p className="text-xs font-bold text-ink">Fast Moving</p>
            <p className="text-xs text-ink-muted">{fast} produk</p>
          </div>
        </div>
        <div className="flex items-start gap-2">
          <span
            className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-accent"
            aria-hidden="true"
          />
          <div>
            <p className="text-xs font-bold text-ink">Slow Moving</p>
            <p className="text-xs text-ink-muted">{slow} produk</p>
          </div>
        </div>
      </div>
    </div>
  )
}
