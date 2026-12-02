import { describe, it, expect } from 'vitest'
import { Topbar } from './Topbar'
import { renderWithIntl } from '../../tests/test-providers'

describe('Topbar', () => {
  it('renders the brand and translated navigation', () => {
    const { getByText, getByRole } = renderWithIntl(<Topbar />)
    expect(getByRole('navigation', { name: 'Site' })).toBeInTheDocument()
    expect(getByText('loupe')).toBeInTheDocument()
    expect(getByText('Archive')).toBeInTheDocument()
    expect(getByText('Curator')).toBeInTheDocument()
  })
})
