import { describe, it, expect, vi, afterEach } from 'vitest'
import { sendChat, ChatApiError } from './api-client'
import type { ChatResponse } from '@/lib/types'

function mockFetchOnce(status: number, body: string) {
  vi.stubGlobal(
    'fetch',
    vi.fn(
      async () => new Response(body, { status, headers: { 'Content-Type': 'application/json' } })
    )
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('sendChat', () => {
  it('returns the parsed chat response', async () => {
    const payload: ChatResponse = { answer: 'hi', structured_calls: [], matches: [] }
    mockFetchOnce(200, JSON.stringify(payload))
    await expect(sendChat([{ role: 'user', content: 'q' }])).resolves.toEqual(payload)
  })

  it('throws ChatApiError with the detail on error responses', async () => {
    mockFetchOnce(500, JSON.stringify({ detail: 'model unavailable' }))
    try {
      await sendChat([{ role: 'user', content: 'q' }])
      expect.unreachable()
    } catch (err) {
      expect(err).toBeInstanceOf(ChatApiError)
      expect((err as ChatApiError).status).toBe(500)
      expect((err as ChatApiError).message).toBe('model unavailable')
    }
  })

  it('keeps an empty response as an empty internal message', async () => {
    mockFetchOnce(502, '')
    await expect(sendChat([])).rejects.toMatchObject({ status: 502, message: '' })
  })

  it('falls back to raw text for non-JSON error bodies', async () => {
    mockFetchOnce(502, 'Bad Gateway')
    try {
      await sendChat([{ role: 'user', content: 'q' }])
      expect.unreachable()
    } catch (err) {
      expect((err as ChatApiError).message).toBe('Bad Gateway')
    }
  })
})
