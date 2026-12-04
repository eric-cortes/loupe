import { describe, it, expect, vi, beforeEach } from 'vitest'
import { Route } from './index'
import { useChatStore } from '@/lib/stores/store'
import { renderWithIntl } from '../../tests/test-providers'

const ChatPage = Route.options.component!

const motion = vi.hoisted(() => ({ reduced: false }))

vi.mock('motion/react', async importOriginal => ({
  ...(await importOriginal<typeof import('motion/react')>()),
  useReducedMotion: () => motion.reduced,
}))

describe('ChatPage', () => {
  beforeEach(() => {
    useChatStore.setState({ turns: [], sending: false })
    document.title = ''
    motion.reduced = false
    vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => {})
  })

  it('sets the page title and description from messages', () => {
    renderWithIntl(<ChatPage />)
    expect(document.title).toBe('Loupe — Archive Curator')
    const meta = document.head.querySelector('meta[name="description"]')
    expect(meta?.getAttribute('content')).toContain('conversational curator agent')
  })

  it.each([false, true])('scrolls through the marker with reduced motion %s', reduced => {
    motion.reduced = reduced
    renderWithIntl(<ChatPage />)
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({
      behavior: reduced ? 'auto' : 'smooth',
      block: 'end',
    })
  })

  it('renders the chat shell landmarks', () => {
    const { getByRole } = renderWithIntl(<ChatPage />)
    expect(getByRole('main', { name: 'Conversation' })).toBeInTheDocument()
    expect(getByRole('log', { name: 'Conversation thread' })).toBeInTheDocument()
    expect(getByRole('heading', { level: 1 })).toBeInTheDocument()
  })
})
