import { describe, it, expect } from 'vitest'
import { MatchCard } from './MatchCard'
import type { Match } from '@/lib/types'
import { renderWithIntl } from '../../tests/test-providers'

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
  it('renders an accessible label from the first collection', () => {
    const { getByLabelText } = renderWithIntl(<MatchCard match={base} />)
    expect(getByLabelText('Archive match: travel')).toBeInTheDocument()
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
})
