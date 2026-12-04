import { describe, it, expect } from 'vitest'
import { AssistantTurn } from './AssistantTurn'
import type { Turn } from '@/lib/types'
import { renderWithIntl } from '../../tests/test-providers'

describe('AssistantTurn', () => {
  it('announces loading with a status role', () => {
    const turn: Turn = { id: '1', role: 'assistant', content: '', loading: true }
    const { getByRole } = renderWithIntl(<AssistantTurn turn={turn} />)
    expect(getByRole('status')).toBeInTheDocument()
    expect(getByRole('status')).toHaveTextContent('The curator is thinking')
  })

  it.each([
    [0, "Couldn't reach the curator. Check your connection and try again."],
    [500, "The curator couldn't answer (error 500). Please try again."],
  ])('renders friendly error text for status %s without raw details', (status, message) => {
    const turn: Turn = {
      id: '1',
      role: 'assistant',
      content: '',
      error: { status, message: 'private server detail' },
    }
    const { getByRole } = renderWithIntl(<AssistantTurn turn={turn} />)
    const alert = getByRole('alert')
    expect(alert).toHaveTextContent(message)
    expect(alert).not.toHaveTextContent('private server detail')
    expect(alert).not.toHaveTextContent('Error 0')
  })

  it('renders the answer text', () => {
    const turn: Turn = { id: '1', role: 'assistant', content: 'Warm frames found.' }
    const { getByText } = renderWithIntl(<AssistantTurn turn={turn} />)
    expect(getByText('Warm frames found.')).toBeInTheDocument()
  })

  it('shows the inspector title when structured calls exist', () => {
    const turn: Turn = {
      id: '1',
      role: 'assistant',
      content: 'answer',
      structured_calls: [{ tool: 'search_archive' }],
    }
    const { getByText } = renderWithIntl(<AssistantTurn turn={turn} />)
    expect(getByText(/Structured search the agent ran:/)).toBeInTheDocument()
  })

  it('hides the inspector when there are no structured calls', () => {
    const turn: Turn = { id: '1', role: 'assistant', content: 'answer' }
    const { queryByText } = renderWithIntl(<AssistantTurn turn={turn} />)
    expect(queryByText('Structured search the agent ran:')).not.toBeInTheDocument()
  })

  it('renders match cards for matches', () => {
    const turn: Turn = {
      id: '1',
      role: 'assistant',
      content: 'answer',
      matches: [
        {
          id: 0,
          file_path: 'x/a.jpg',
          caption: 'A road at dusk',
          camera_model: null,
          capture_time: null,
          rating: null,
          similarity: null,
          keywords: [],
          collections: ['travel'],
        },
      ],
    }
    const { getByLabelText, getByText } = renderWithIntl(<AssistantTurn turn={turn} />)
    expect(getByLabelText('Archive match: travel')).toBeInTheDocument()
    expect(getByText('A road at dusk')).toBeInTheDocument()
  })
})
