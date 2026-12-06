import { useScrollReveal } from '../../hooks/useScrollReveal'
import { cn } from '../../utils/cn'

// Fade-in + slide-up saat masuk viewport (IntersectionObserver). delay dalam ms.
export default function ScrollReveal({ as: Tag = 'div', delay = 0, className, children, ...rest }) {
  const [ref, visible] = useScrollReveal()

  return (
    <Tag
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={cn(
        'transition duration-500 ease-out motion-reduce:transition-none',
        visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0 motion-reduce:translate-y-0',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  )
}
