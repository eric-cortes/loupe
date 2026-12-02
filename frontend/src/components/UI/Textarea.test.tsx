import { describe, it, expect } from 'vitest'
import { createRef } from 'react'
import userEvent from '@testing-library/user-event'
import { Textarea } from './Textarea'
import { renderWithIntl } from '../../../tests/test-providers'

describe('Textarea', () => {
  it('accepts a ref and native props while preserving value callbacks', async () => {
    const user = userEvent.setup()
    const ref = createRef<HTMLTextAreaElement>()
    const onChange = vi.fn()
    const onValueChange = vi.fn()
    const { getByRole } = renderWithIntl(
      <Textarea
        label="Brief"
        ref={ref}
        maxLength={3}
        onChange={onChange}
        onValueChange={onValueChange}
      />
    )
    const textarea = getByRole('textbox')
    expect(ref.current).toBe(textarea)
    expect(textarea).toHaveAttribute('maxlength', '3')
    await user.type(textarea, 'warm')
    expect(textarea).toHaveValue('war')
    expect(onChange).toHaveBeenCalledTimes(3)
    expect(onValueChange).toHaveBeenLastCalledWith('war')
  })

  it('associates the label and instructions with the textarea', () => {
    const { getByRole } = renderWithIntl(
      <Textarea
        label="Describe the images you need"
        instructions="Use the send button to submit your brief."
      />
    )
    const textarea = getByRole('textbox')
    expect(textarea).toHaveAccessibleName('Describe the images you need')
    expect(textarea).toHaveAccessibleDescription('Use the send button to submit your brief.')
  })

  it('supports typing and reports value changes', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const { getByRole } = renderWithIntl(<Textarea label="Brief" onValueChange={onValueChange} />)
    await user.type(getByRole('textbox'), 'warm tones')
    expect(onValueChange).toHaveBeenCalled()
  })

  it('is disabled when the disabled prop is set', () => {
    const { getByRole } = renderWithIntl(<Textarea label="Brief" disabled />)
    expect(getByRole('textbox')).toBeDisabled()
  })
})
