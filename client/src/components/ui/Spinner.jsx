import { Loader2 } from 'lucide-react'
import { cn } from '../../utils/cn'

export default function Spinner({ size = 20, className, label = 'Memuat' }) {
  return (
    <span role="status" aria-label={label} className={cn('inline-flex', className)}>
      <Loader2
        width={size}
        height={size}
        className="animate-spin motion-reduce:animate-none"
        aria-hidden="true"
      />
    </span>
  )
}
