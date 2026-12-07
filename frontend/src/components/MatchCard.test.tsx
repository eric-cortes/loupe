import { describe, it, expect, beforeEach } from 'vitest'
import { fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MatchCard } from './MatchCard'
import { useChatStore } from '@/lib/stores/store'
import type { Match } from '@/lib/types'
import { renderWithIntl } from '@/test/test-providers'

const base: Match = {
  id: 0,
  file_path: 'photos/IMG_0001.jpg',
  caption: 'Golden hour on the coast road',
  camera_model: 'Fujifilm X100V',
  capture_time: null,
  rating: 5,
  similarity: 0.87,
  keywords: ['travel', 'warm'],
  collections: ['travel'],
}

describe('MatchCard', () => {
  beforeEach(() => {
    useChatStore.setState({ selectedMatch: null })
  })

  it('renders a clickable button with an accessible label from the first collection', () => {
    const { getByLabelText } = renderWithIntl(<MatchCard match={base} />)
    const card = getByLabelText('Archive match: travel')
    expect(card).toBeInTheDocument()
    expect(card.tagName).toBe('BUTTON')
    expect(card).toHaveAttribute('type', 'button')
    expect(card).toHaveAttribute('aria-pressed', 'false')
  })

  it('falls back to the camera model and then Untitled for the label', () => {
    const { getByLabelText, rerender } = renderWithIntl(
      <MatchCard match={{ ...base, collections: [] }} />
    )
    expect(getByLabelText('Archive match: Fujifilm X100V')).toBeInTheDocument()
    rerender(<MatchCard match={{ ...base, collections: [], camera_model: null }} />)
    expect(getByLabelText('Archive match: Untitled')).toBeInTheDocument()
  })

  it('uses a stable theme-token background class derived from the id', () => {
    const { getByLabelText } = renderWithIntl(<MatchCard match={base} />)
    expect(getByLabelText('Archive match: travel').className).toContain('bg-match-plum')
  })

  it('shows the file name and pills, and the translated no-caption state', () => {
    const noCaption = { ...base, caption: null }
    const { getByText, getAllByText } = renderWithIntl(<MatchCard match={noCaption} />)
    expect(getByText('IMG_0001.jpg')).toBeInTheDocument()
    expect(getByText('no caption')).toBeInTheDocument()
    expect(getByText('★ 5')).toBeInTheDocument()
    expect(getByText('★ 5')).toHaveClass('border-action', 'bg-action', 'text-action-fg')
    expect(getByText('sim 0.87')).toBeInTheDocument()
    expect(getAllByText('travel')).toHaveLength(2)
    expect(getByText('warm')).toBeInTheDocument()
  })

  it('loads the Lightroom thumb preview', () => {
    const { getByRole, getByLabelText } = renderWithIntl(<MatchCard match={base} />)
    const img = getByLabelText('Archive match: travel').querySelector('img')
    expect(img).toHaveAttribute('src', '/images/0/preview?size=thumb')
    expect(getByRole('presentation')).toBeInTheDocument()
  })

  it('hides the thumb and keeps the color block when the preview fails', () => {
    const { getByLabelText, container } = renderWithIntl(<MatchCard match={base} />)
    const card = getByLabelText('Archive match: travel')
    fireEvent.error(card.querySelector('img')!)
    expect(container.querySelector('img')).toBeNull()
    expect(card.className).toContain('bg-match-')
  })

  it('toggles the selection via the store on click', async () => {
    const user = userEvent.setup()
    const { getByLabelText } = renderWithIntl(<MatchCard match={base} />)
    const card = getByLabelText('Archive match: travel')
    await user.click(card)
    expect(useChatStore.getState().selectedMatch).toBe(base)
    expect(card).toHaveAttribute('aria-pressed', 'true')
    expect(card.className).toContain('ring-2')
    await user.click(card)
    expect(useChatStore.getState().selectedMatch).toBeNull()
    expect(card).toHaveAttribute('aria-pressed', 'false')
  })
})
