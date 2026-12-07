import { describe, it, expect } from 'vitest'
import { Thread } from './Thread'
import { renderWithIntl } from '@/test/test-providers'

describe('Thread', () => {
  it('is an accessible log region', () => {
    const { getByRole } = renderWithIntl(<Thread />)
    expect(getByRole('log', { name: 'Conversation thread' })).toBeInTheDocument()
  })
})
