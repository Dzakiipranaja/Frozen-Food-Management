import { useId } from 'react'
import { cn } from '../../utils/cn'
import { fieldControl } from '../../utils/fieldStyles'

export default function Input({
  label,
  error,
  invalid = false,
  hint,
  required = false,
  id,
  className,
  rightSlot,
  ...rest
}) {
  const autoId = useId()
  const inputId = id ?? autoId
  const isInvalid = Boolean(error) || invalid
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={inputId} className="text-sm font-semibold text-ink">
          {label}
          {required && <span className="text-danger"> *</span>}
        </label>
      )}
      <div className="relative">
        <input
          id={inputId}
          aria-invalid={isInvalid || undefined}
          aria-describedby={describedBy}
          required={required}
          className={cn(
            fieldControl,
            'h-12',
            isInvalid ? 'border-danger focus-visible:ring-danger/30 focus-visible:border-danger' : 'border-line',
            rightSlot && 'pr-12',
          )}
          {...rest}
        />
        {rightSlot && <div className="absolute inset-y-0 right-1 flex items-center">{rightSlot}</div>}
      </div>
      {error ? (
        <p id={`${inputId}-error`} role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${inputId}-hint`} className="text-sm text-ink-muted">
            {hint}
          </p>
        )
      )}
    </div>
  )
}
