import { describe, it, expect } from 'vitest'
import { createRef } from 'react'
import userEvent from '@testing-library/user-event'
import { Button } from './Button'
import { renderWithIntl } from '../../../tests/test-providers'

describe('Button', () => {
  it('accepts a ref prop and a className function', () => {
    const ref = createRef<HTMLButtonElement>()
    const { getByRole } = renderWithIntl(
      <Button ref={ref} className={() => 'custom-class'}>
        Send
      </Button>
    )
    expect(ref.current).toBe(getByRole('button'))
    expect(ref.current).toHaveClass('custom-class')
  })

  it('renders a native button with visible text and forwards props', async () => {
    const user = userEvent.setup()
    const handler = vi.fn()
    const { getByRole } = renderWithIntl(
      <Button onClick={handler} type="submit">
        Send
      </Button>
    )
    const button = getByRole('button', { name: 'Send' })
    expect(button).toHaveAttribute('type', 'submit')
    await user.click(button)
    expect(handler).toHaveBeenCalledOnce()
  })

  it('is disabled and keeps its label visible while loading', () => {
    const { getByRole } = renderWithIntl(<Button loading>Send</Button>)
    const button = getByRole('button', { name: 'Send' })
    expect(button).toBeDisabled()
    expect(button).toHaveTextContent('Send')
  })

  it.each([false, true])('reserves both label widths while loading is %s', loading => {
    const { getByRole, getByText } = renderWithIntl(
      <Button loading={loading} loadingLabel="Sending">
        Send
      </Button>
    )
    const button = getByRole('button', { name: loading ? 'Sending' : 'Send' })
    expect(button).toHaveProperty('disabled', loading)
    const active = getByText(loading ? 'Sending' : 'Send')
    const inactive = getByText(loading ? 'Send' : 'Sending')
    expect(active).toHaveClass('col-start-1', 'row-start-1')
    expect(active).not.toHaveClass('invisible')
    expect(inactive).toHaveClass('col-start-1', 'row-start-1', 'invisible')
    expect(inactive).toHaveAttribute('aria-hidden', 'true')
    expect(active.parentElement).toHaveClass('grid')
  })

  it('supports the ghost variant', () => {
    const { getByRole } = renderWithIntl(<Button variant="ghost">Send</Button>)
    expect(getByRole('button')).toHaveClass('bg-transparent')
  })

  it('applies variant and size classes and honors a custom className', () => {
    const { getByRole } = renderWithIntl(
      <Button variant="primary" size="lg" className="my-extra">
        Go
      </Button>
    )
    const button = getByRole('button', { name: 'Go' })
    expect(button.className).toContain('bg-action')
    expect(button.className).toContain('my-extra')
  })

  it('renders secondary variants without the brand background', () => {
    const { getByRole } = renderWithIntl(<Button variant="secondary">Go</Button>)
    expect(getByRole('button', { name: 'Go' }).className).toContain('bg-surface')
  })
})
