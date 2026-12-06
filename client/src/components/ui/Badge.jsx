import { cn } from '../../utils/cn'

const tones = {
  success: 'bg-success-soft text-success',
  info: 'bg-info-soft text-info',
  warning: 'bg-warning-soft text-warning',
  expiry: 'bg-expiry-soft text-expiry',
  danger: 'bg-danger-soft text-danger',
  neutral: 'bg-surface-subtle text-ink-muted',
  brand: 'bg-brand text-white',
}

export default function Badge({ tone = 'neutral', icon: Icon, className, children }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold tracking-[0.2px]',
        tones[tone],
        className,
      )}
    >
      {Icon && <Icon size={12} aria-hidden="true" />}
      {children}
    </span>
  )
}
