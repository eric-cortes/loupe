import type { ReactNode, Ref } from 'react'
import { Button as BaseButton } from '@base-ui/react/button'
import type { ButtonProps as BaseButtonProps } from '@base-ui/react/button'
import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost'
export type ButtonSize = 'md' | 'lg'

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-action text-action-fg border-transparent hover:enabled:bg-action-hover',
  secondary: 'bg-surface text-ink border-line hover:enabled:bg-brand-soft/40',
  ghost: 'bg-transparent text-ink border-transparent hover:enabled:bg-surface',
}

const sizeClasses: Record<ButtonSize, string> = {
  md: 'px-4 py-2 text-sm min-h-9',
  lg: 'px-6 py-2.5 text-base min-h-11',
}

export function buttonVariants({
  variant = 'primary',
  size = 'md',
  className,
}: {
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
} = {}) {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-xl border font-semibold',
    'motion-safe:transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action',
    'disabled:bg-line disabled:text-ink-muted disabled:cursor-default disabled:opacity-100',
    variantClasses[variant],
    sizeClasses[size],
    className
  )
}

export type ButtonProps = BaseButtonProps & {
  ref?: Ref<HTMLButtonElement>
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  loadingLabel?: ReactNode
}

export function Button({
  variant,
  size,
  loading = false,
  loadingLabel,
  disabled,
  className,
  children,
  ref,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading
  return (
    <BaseButton
      ref={ref}
      disabled={isDisabled}
      className={
        typeof className === 'function'
          ? state => buttonVariants({ variant, size, className: className(state) })
          : buttonVariants({ variant, size, className })
      }
      {...props}
    >
      <span className="grid">
        <span
          className={cn('col-start-1 row-start-1', loading && loadingLabel != null && 'invisible')}
          aria-hidden={loading && loadingLabel != null ? true : undefined}
        >
          {children}
        </span>
        {loadingLabel != null && (
          <span
            className={cn('col-start-1 row-start-1', !loading && 'invisible')}
            aria-hidden={!loading ? true : undefined}
          >
            {loadingLabel}
          </span>
        )}
      </span>
    </BaseButton>
  )
}
