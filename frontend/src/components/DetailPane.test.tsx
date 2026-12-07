import { describe, it, expect, beforeEach } from 'vitest'
import { fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DetailPane } from './DetailPane'
import { useChatStore } from '@/lib/stores/store'
import { renderWithIntl } from '@/test/test-providers'
import type { Match } from '@/lib/types'

const match: Match = {
  id: 3,
  file_path: 'photos/2023/IMG_0003.jpg',
  caption: 'Fog rolling over the headland',
  camera_model: 'Fujifilm X100V',
  capture_time: '2023-09-14T17:30:00Z',
  rating: 4,
  similarity: 0.92,
  keywords: ['fog', 'coast'],
  collections: ['travel'],
}

describe('DetailPane', () => {
  beforeEach(() => {
    useChatStore.setState({ turns: [], sending: false, selectedMatch: null })
  })

  it('renders nothing when no match is selected', () => {
    const { queryByRole } = renderWithIntl(<DetailPane />)
    expect(queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows the selected match fields', () => {
    useChatStore.setState({ selectedMatch: match })
    const { getByRole, getByText, getAllByText } = renderWithIntl(<DetailPane />)
    expect(getByRole('dialog')).toBeInTheDocument()
    expect(getByRole('dialog')).toHaveTextContent('IMG_0003.jpg')
    expect(getByRole('dialog').querySelector('img')).toHaveAttribute(
      'src',
      '/images/3/preview?size=full'
    )
    expect(getByText('photos/2023/IMG_0003.jpg')).toBeInTheDocument()
    expect(getByText('Fog rolling over the headland')).toBeInTheDocument()
    expect(getByText('Fujifilm X100V')).toBeInTheDocument()
    expect(getByText('★ 4')).toBeInTheDocument()
    expect(getByText('sim 0.92')).toBeInTheDocument()
    expect(getByText('fog')).toBeInTheDocument()
    expect(getByText('coast')).toBeInTheDocument()
    expect(getAllByText('travel').length).toBeGreaterThan(0)
    expect(getByText(/Sep 14, 2023/)).toBeInTheDocument()
  })

  it('hides rows without data', () => {
    const empty: Match = {
      ...match,
      camera_model: null,
      capture_time: null,
      rating: null,
      similarity: null,
      keywords: [],
      collections: [],
    }
    useChatStore.setState({ selectedMatch: empty })
    const { queryByText } = renderWithIntl(<DetailPane />)
    expect(queryByText('Camera')).not.toBeInTheDocument()
    expect(queryByText('Captured')).not.toBeInTheDocument()
    expect(queryByText('Rating')).not.toBeInTheDocument()
    expect(queryByText('Similarity')).not.toBeInTheDocument()
    expect(queryByText('Keywords')).not.toBeInTheDocument()
    expect(queryByText('Collections')).not.toBeInTheDocument()
  })

  it('uses the no-caption fallback text', () => {
    useChatStore.setState({ selectedMatch: { ...match, caption: null } })
    const { getByText } = renderWithIntl(<DetailPane />)
    expect(getByText('no caption')).toBeInTheDocument()
  })

  it('shows the fallback color block when the preview fails', () => {
    useChatStore.setState({ selectedMatch: match })
    const { getByRole } = renderWithIntl(<DetailPane />)
    fireEvent.error(getByRole('dialog').querySelector('img')!)
    // The failed image hides and only the color block remains.
    expect(document.querySelector('img[src*="/images/3/preview"]')).toBeNull()
  })

  it('clears the selection via Close and Escape', async () => {
    const user = userEvent.setup()
    useChatStore.setState({ selectedMatch: match })
    const { getByRole } = renderWithIntl(<DetailPane />)
    await user.click(getByRole('button', { name: 'Close' }))
    expect(useChatStore.getState().selectedMatch).toBeNull()

    useChatStore.setState({ selectedMatch: match })
    await user.keyboard('{Escape}')
    expect(useChatStore.getState().selectedMatch).toBeNull()
  })
})
