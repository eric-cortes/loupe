import { describe, it, expect } from 'vitest'
import { Hero } from './Hero'
import { renderWithIntl } from '@/test/test-providers'

describe('Hero', () => {
  it('renders the translated heading and lede', () => {
    const { getByRole, getByText } = renderWithIntl(<Hero />)
    expect(getByRole('heading', { level: 1 })).toHaveTextContent(
      'Every frame ever shot, one brief away.'
    )
    expect(getByText(/Describe a campaign, a mood, a story/)).toBeInTheDocument()
  })
})
