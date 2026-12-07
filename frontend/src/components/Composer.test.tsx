import { describe, it, expect, vi, beforeEach } from 'vitest'
import userEvent from '@testing-library/user-event'
import { Composer } from './Composer'
import { useChatStore } from '@/lib/stores/store'
import { renderWithIntl } from '@/test/test-providers'

vi.mock('@/lib/stores/store', async importOriginal => {
  const actual = await importOriginal<typeof import('@/lib/stores/store')>()
  return actual
})

describe('Composer', () => {
  beforeEach(() => {
    useChatStore.setState({ turns: [], sending: false })
  })

  it('renders a labelled textarea with a placeholder from messages', () => {
    const { getByRole } = renderWithIntl(<Composer />)
    const textarea = getByRole('textbox')
    expect(textarea).toHaveAccessibleName('Describe the images you need')
    expect(textarea).toHaveAttribute('placeholder')
    expect(textarea).toHaveAccessibleDescription('Press Enter to send, Shift+Enter for a new line.')
  })

  it('submits on Enter and clears the textarea', async () => {
    const user = userEvent.setup()
    const sendSpy = vi.spyOn(useChatStore.getState(), 'sendMessage').mockResolvedValue()
    const { getByRole } = renderWithIntl(<Composer />)
    const textarea = getByRole('textbox')
    await user.type(textarea, 'warm travel frames{Enter}')
    expect(sendSpy).toHaveBeenCalledWith('warm travel frames')
    expect(textarea).toHaveValue('')
  })

  it('adds a newline on Shift+Enter without submitting', async () => {
    const user = userEvent.setup()
    const sendSpy = vi.spyOn(useChatStore.getState(), 'sendMessage').mockResolvedValue()
    const { getByRole } = renderWithIntl(<Composer />)
    await user.type(getByRole('textbox'), 'warm{Shift>}{Enter/}{/Shift}travel')
    expect(getByRole('textbox')).toHaveValue('warm\ntravel')
    expect(sendSpy).not.toHaveBeenCalled()
  })

  it('does not submit an empty brief', async () => {
    const user = userEvent.setup()
    const sendSpy = vi.spyOn(useChatStore.getState(), 'sendMessage').mockResolvedValue()
    const { getByRole } = renderWithIntl(<Composer />)
    await user.click(getByRole('button', { name: 'Send' }))
    expect(sendSpy).not.toHaveBeenCalled()
  })

  it('disables the controls while sending', () => {
    useChatStore.setState({ sending: true })
    const { getByRole } = renderWithIntl(<Composer />)
    expect(getByRole('button', { name: 'Sending' })).toBeDisabled()
    expect(getByRole('textbox')).toBeDisabled()
  })
})
