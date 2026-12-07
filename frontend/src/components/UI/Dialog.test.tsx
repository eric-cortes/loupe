import { describe, it, expect, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { Dialog } from './Dialog'
import { renderWithIntl } from '@/test/test-providers'

describe('Dialog', () => {
  it('renders nothing while closed', () => {
    const { queryByRole } = renderWithIntl(
      <Dialog.Root open={false} onOpenChange={() => {}}>
        <Dialog.Popup className="p-4">
          <Dialog.Title>Hello</Dialog.Title>
        </Dialog.Popup>
      </Dialog.Root>
    )
    expect(queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('renders the popup and title when open, passing className through', () => {
    const { getByRole } = renderWithIntl(
      <Dialog.Root open onOpenChange={() => {}}>
        <Dialog.Popup className="rounded-xl border border-line bg-canvas p-4">
          <Dialog.Title>Hello</Dialog.Title>
        </Dialog.Popup>
      </Dialog.Root>
    )
    const dialog = getByRole('dialog')
    expect(dialog).toHaveTextContent('Hello')
    expect(dialog).toHaveClass('rounded-xl', 'bg-canvas')
  })

  it('reports open changes from the Close part', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const { getByRole } = renderWithIntl(
      <Dialog.Root open onOpenChange={onOpenChange}>
        <Dialog.Popup>
          <Dialog.Title>Hello</Dialog.Title>
          <Dialog.Close>Close</Dialog.Close>
        </Dialog.Popup>
      </Dialog.Root>
    )
    await user.click(getByRole('button', { name: 'Close' }))
    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything())
  })
})
