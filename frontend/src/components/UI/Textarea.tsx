import type { ComponentPropsWithRef } from 'react'
import { Field } from '@base-ui/react/field'
import { cn } from '@/lib/cn'

export type TextareaProps = ComponentPropsWithRef<'textarea'> & {
  label: string
  instructions?: string
  className?: string
  rows?: number
  placeholder?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  disabled?: boolean
  name?: string
}

// Note: Base UI has no Textarea primitive, so this composes Base UI's Field
// (Label/Description/Control wiring) around a native <textarea>.
export function Textarea({
  label,
  instructions,
  className,
  rows = 2,
  placeholder,
  value,
  defaultValue,
  onValueChange,
  disabled,
  name,
  ref,
  onChange,
  ...rest
}: TextareaProps) {
  return (
    <Field.Root disabled={disabled} className="contents">
      <Field.Label className="sr-only">{label}</Field.Label>
      {instructions && <Field.Description className="sr-only">{instructions}</Field.Description>}
      <Field.Control
        render={
          <textarea
            {...rest}
            ref={ref}
            rows={rows}
            name={name}
            placeholder={placeholder}
            value={value}
            defaultValue={defaultValue}
            onChange={event => {
              onChange?.(event)
              onValueChange?.(event.currentTarget.value)
            }}
            className={cn(
              'w-full resize-none rounded-xl border border-line bg-surface px-4 py-3',
              'font-sans text-sm text-ink placeholder:text-ink-muted',
              'motion-safe:transition-colors',
              'focus:outline-none focus-visible:border-brand-soft focus-visible:ring-2 focus-visible:ring-brand-soft',
              'disabled:bg-line disabled:text-ink-muted',
              className
            )}
          />
        }
      />
    </Field.Root>
  )
}
