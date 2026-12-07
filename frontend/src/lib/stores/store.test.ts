import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useChatStore } from './store'
import { sendChat, ChatApiError } from '@/services/api-client'
import type { ChatResponse } from '@/lib/types'

vi.mock('@/services/api-client', () => ({
  ChatApiError: class ChatApiError extends Error {
    status: number
    constructor(status: number, message: string) {
      super(message)
      this.status = status
    }
  },
  sendChat: vi.fn(),
}))

const mockedSend = vi.mocked(sendChat)

const success: ChatResponse = {
  answer: 'Here are warm travel frames.',
  structured_calls: [{ tool: 'search_archive' }],
  matches: [
    {
      id: 1,
      file_path: 'a/b.jpg',
      caption: null,
      camera_model: 'X100V',
      capture_time: null,
      rating: 4,
      similarity: 0.9,
      keywords: [],
      collections: ['travel'],
    },
  ],
}

describe('useChatStore', () => {
  beforeEach(() => {
    useChatStore.setState({ turns: [], sending: false, selectedMatch: null })
    mockedSend.mockReset()
  })

  it('ignores empty or whitespace-only messages', async () => {
    await useChatStore.getState().sendMessage('   ')
    expect(useChatStore.getState().turns).toHaveLength(0)
    expect(mockedSend).not.toHaveBeenCalled()
  })

  it('replaces the turns with the new user and assistant turns on success', async () => {
    mockedSend.mockResolvedValueOnce(success)
    await useChatStore.getState().sendMessage('first brief')
    mockedSend.mockResolvedValueOnce(success)
    await useChatStore.getState().sendMessage('second brief')
    const { turns, sending } = useChatStore.getState()
    expect(turns).toHaveLength(2)
    expect(turns[0]).toMatchObject({ role: 'user', content: 'second brief' })
    expect(turns[1]).toMatchObject({
      role: 'assistant',
      content: success.answer,
      matches: success.matches,
    })
    expect(turns[1].loading).toBe(false)
    expect(sending).toBe(false)
  })

  it('sends only the trimmed current message, with no history', async () => {
    mockedSend.mockResolvedValueOnce(success)
    await useChatStore.getState().sendMessage('first brief')
    mockedSend.mockResolvedValueOnce(success)
    await useChatStore.getState().sendMessage('second brief')
    expect(mockedSend).toHaveBeenLastCalledWith([{ role: 'user', content: 'second brief' }])
  })

  it('selects and deselects a match', () => {
    const match = success.matches[0]
    useChatStore.getState().selectMatch(match)
    expect(useChatStore.getState().selectedMatch).toBe(match)
    useChatStore.getState().selectMatch(null)
    expect(useChatStore.getState().selectedMatch).toBeNull()
  })

  it('resets the selected match when a new search is sent', async () => {
    mockedSend.mockReturnValueOnce(new Promise(() => {}))
    useChatStore.setState({ selectedMatch: success.matches[0] })
    await useChatStore.getState().sendMessage('another brief')
    expect(useChatStore.getState().selectedMatch).toBeNull()
  })

  it('records a status and message on API failure', async () => {
    mockedSend.mockRejectedValueOnce(new ChatApiError(500, 'boom'))
    await useChatStore.getState().sendMessage('hello')
    const turn = useChatStore.getState().turns[1]
    expect(turn.error).toEqual({ status: 500, message: 'boom' })
    expect(useChatStore.getState().sending).toBe(false)
  })

  it('records network failure details internally with status zero', async () => {
    mockedSend.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    await useChatStore.getState().sendMessage('hello')
    expect(useChatStore.getState().turns[1].error).toEqual({
      status: 0,
      message: 'TypeError: Failed to fetch',
    })
    expect(useChatStore.getState().sending).toBe(false)
  })

  it('does not send while a request is in flight', async () => {
    let resolve!: (v: ChatResponse) => void
    mockedSend.mockReturnValueOnce(new Promise(r => (resolve = r)))
    const first = useChatStore.getState().sendMessage('first')
    await useChatStore.getState().sendMessage('second')
    resolve(success)
    await first
    expect(mockedSend).toHaveBeenCalledTimes(1)
  })
})
