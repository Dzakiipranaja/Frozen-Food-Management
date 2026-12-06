import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { cn } from '../../utils/cn'

// Warna solid semantik dari docs/figma-inventory.md dengan teks & ikon putih
const variants = {
  success: { icon: CheckCircle2, style: 'bg-success text-white' },
  error: { icon: XCircle, style: 'bg-danger text-white' },
  warning: { icon: AlertTriangle, style: 'bg-warning text-white' },
  info: { icon: Info, style: 'bg-info text-white' },
}

export function Toast({ variant = 'info', message, onDismiss }) {
  const { icon: Icon, style } = variants[variant]
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={cn(
        'pointer-events-auto flex min-h-[52px] w-full items-center gap-3 rounded-control px-4 py-3 shadow-md animate-toast-in',
        style,
      )}
    >
      <Icon size={20} aria-hidden="true" className="shrink-0" />
      <p className="flex-1 text-sm font-semibold text-white">{message}</p>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup notifikasi"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-white/85 transition hover:bg-white/15 hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

export function ToastViewport({ toasts, onDismiss }) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 top-4 z-[60] flex flex-col gap-2 sm:left-auto sm:right-4 sm:w-[380px]"
    >
      {toasts.map((t) => (
        <Toast key={t.id} variant={t.variant} message={t.message} onDismiss={() => onDismiss(t.id)} />
      ))}
    </div>
  )
}
