import Spinner from './Spinner'
import { cn } from '../../utils/cn'

const base =
  'inline-flex items-center justify-center gap-2 rounded-control font-semibold whitespace-nowrap ' +
  'transition duration-150 ease-out active:scale-[0.98] motion-reduce:active:scale-100 ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-brand ' +
  'disabled:active:scale-100'

const variants = {
  primary:
    'bg-brand text-white shadow-sm hover:bg-brand-hover disabled:bg-surface-disabled disabled:text-ink-muted disabled:shadow-none',
  secondary:
    'bg-surface text-ink border border-line hover:bg-surface-subtle disabled:bg-surface-disabled disabled:text-ink-muted',
  soft: 'bg-brand-soft text-brand hover:bg-[#fadada] disabled:bg-surface-disabled disabled:text-ink-muted',
  ghost: 'text-ink-secondary hover:bg-surface-subtle disabled:text-ink-muted',
  danger:
    'bg-danger text-white shadow-sm hover:bg-danger-strong focus-visible:ring-danger disabled:bg-surface-disabled disabled:text-ink-muted',
}

const sizes = {
  sm: 'h-10 px-4 text-sm',
  md: 'h-12 px-5 text-base',
  lg: 'h-14 px-6 text-base',
}

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  loadingText,
  disabled = false,
  fullWidth = false,
  type = 'button',
  leftIcon: LeftIcon,
  className,
  children,
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(base, variants[variant], sizes[size], fullWidth && 'w-full', className)}
      {...rest}
    >
      {loading ? <Spinner size={18} label="Memproses" /> : LeftIcon && <LeftIcon size={18} aria-hidden="true" />}
      {loading && loadingText ? loadingText : children}
    </button>
  )
}
