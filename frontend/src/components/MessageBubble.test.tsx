import { describe, it, expect } from 'vitest'
import { MessageBubble } from './MessageBubble'
import { renderWithIntl } from '../../tests/test-providers'

describe('MessageBubble', () => {
  it('renders the message content', () => {
    const { getByText } = renderWithIntl(<MessageBubble content="hello" />)
    expect(getByText('hello')).toBeInTheDocument()
  })
})
