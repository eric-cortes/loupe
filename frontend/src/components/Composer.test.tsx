import { describe, it, expect, vi, beforeEach } from 'vitest'
import userEvent from '@testing-library/user-event'
import { Composer } from './Composer'
import { useChatStore } from '@/lib/stores/store'
import { renderWithIntl } from '../../tests/test-providers'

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
    expect(textarea).toHaveAccessibleDescription('Use the send button to submit your brief.')
  })

  it('submits on button press and clears the textarea', async () => {
    const user = userEvent.setup()
    const sendSpy = vi.spyOn(useChatStore.getState(), 'sendMessage').mockResolvedValue()
    const { getByRole } = renderWithIntl(<Composer />)
    await user.type(getByRole('textbox'), 'warm travel frames')
    await user.click(getByRole('button', { name: 'Send' }))
    expect(sendSpy).toHaveBeenCalledWith('warm travel frames')
    expect(getByRole('textbox')).toHaveValue('')
  })

  it('adds a newline on Enter without submitting', async () => {
    const user = userEvent.setup()
    const sendSpy = vi.spyOn(useChatStore.getState(), 'sendMessage').mockResolvedValue()
    const { getByRole } = renderWithIntl(<Composer />)
    await user.type(getByRole('textbox'), 'warm{Enter}travel')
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
