import { cn } from '../../utils/cn'
import logo from '../../assets/logo.png'

// Kerangka halaman sederhana (dipakai sementara oleh /kit; AppLayout penuh di tahap berikutnya).
export default function PageContainer({ title, subtitle, className, children }) {
  return (
    <div className="min-h-svh bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line bg-surface shadow-sm">
        <div className="mx-auto flex h-[72px] max-w-[1200px] items-center gap-3 px-4 sm:px-8">
          <img src={logo} alt="Logo Sindoe 135" className="h-10 w-10 rounded-full" />
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold leading-6">Sindoe 135 Stok</p>
            <p className="truncate text-xs font-semibold tracking-[0.2px] text-ink-muted">
              Frozen Food, Snack &amp; Beverage
            </p>
          </div>
        </div>
      </header>
      <main className={cn('mx-auto max-w-[1200px] px-4 py-8 sm:px-8', className)}>
        <h1 className="text-2xl font-bold leading-8">{title}</h1>
        {subtitle && <p className="mt-1 text-ink-muted">{subtitle}</p>}
        <div className="mt-8 flex flex-col gap-10">{children}</div>
      </main>
    </div>
  )
}
