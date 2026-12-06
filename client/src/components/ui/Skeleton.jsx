import { cn } from '../../utils/cn'

// Blok placeholder saat memuat data. variant: text | rect | circle
export default function Skeleton({ variant = 'rect', className, ...rest }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'bg-surface-disabled animate-shimmer motion-reduce:animate-none',
        variant === 'text' && 'h-4 rounded-sm',
        variant === 'rect' && 'rounded-control',
        variant === 'circle' && 'rounded-full',
        className,
      )}
      {...rest}
    />
  )
}
