import type { ComponentProps } from 'react'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'

export type DialogProps = ComponentProps<typeof BaseDialog.Root>

export type DialogPopupProps = ComponentProps<typeof BaseDialog.Popup>

export type DialogTitleProps = ComponentProps<typeof BaseDialog.Title>

// Thin wrapper over Base UI's dialog. Each part simply passes its props
// straight through, so callers keep full control over behavior and styling.
export const Dialog = {
  Root: (props: DialogProps) => <BaseDialog.Root {...props} />,
  Popup: ({ className, ...props }: DialogPopupProps) => (
    <BaseDialog.Portal>
      <BaseDialog.Popup className={className} {...props} />
    </BaseDialog.Portal>
  ),
  Title: ({ className, ...props }: DialogTitleProps) => (
    <BaseDialog.Title className={className} {...props} />
  ),
  Close: BaseDialog.Close,
}
