import { cn } from '../../utils/cn'

const tones = {
  default: 'bg-surface border-line',
  subtle: 'bg-canvas border-line',
  info: 'bg-info-soft border-info/30',
  warning: 'bg-warning-soft border-warning/30',
}

// interactive: terangkat -2px + bayangan lembut saat hover
export default function Card({
  as: Tag = 'div',
  tone = 'default',
  interactive = false,
  padding = 'p-6',
  className,
  children,
  ...rest
}) {
  return (
    <Tag
      className={cn(
        'rounded-card border shadow-sm',
        tones[tone],
        padding,
        interactive &&
          'transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-card-hover motion-reduce:hover:translate-y-0',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  )
}
