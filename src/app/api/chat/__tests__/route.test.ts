import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET, POST } from '../route'
import { db } from '@/lib/db'

vi.mock('@/lib/db', () => ({
  db: {
    chatMessage: {
      findMany: vi.fn(),
      createMany: vi.fn(),
    },
  },
}))

vi.mock('z-ai-web-dev-sdk', () => ({
  default: {
    create: vi.fn(async () => ({
      chat: {
        completions: {
          create: vi.fn(async ({ messages }: { messages: { role: string; content: string }[] }) => {
            const system = messages.find((m) => m.role === 'assistant')
            return {
              choices: [
                {
                  message: {
                    content: `Echo of "${messages[messages.length - 1].content}" | system has AQI: ${
                      system?.content.includes('AQI 234') ? 'yes' : 'no'
                    }`,
                  },
                },
              ],
            }
          }),
        },
      },
    })),
  },
}))

const mockedFindMany = vi.mocked(db.chatMessage.findMany)
const mockedCreateMany = vi.mocked(db.chatMessage.createMany)

beforeEach(() => {
  vi.clearAllMocks()
})

describe('POST /api/chat', () => {
  it('rejects an invalid JSON body with 400', async () => {
    const res = await POST(
      new Request('http://localhost/api/chat', {
        method: 'POST',
        body: 'this is not json',
      }),
    )
    expect(res.status).toBe(400)
  })

  it('requires both sessionId and message', async () => {
    const noSession = await POST(
      new Request('http://localhost/api/chat', {
        method: 'POST',
        body: JSON.stringify({ message: 'hello' }),
      }),
    )
    const noMessage = await POST(
      new Request('http://localhost/api/chat', {
        method: 'POST',
        body: JSON.stringify({ sessionId: 's1' }),
      }),
    )
    const blanks = await POST(
      new Request('http://localhost/api/chat', {
        method: 'POST',
        body: JSON.stringify({ sessionId: '   ', message: '  ' }),
      }),
    )
    expect(noSession.status).toBe(400)
    expect(noMessage.status).toBe(400)
    expect(blanks.status).toBe(400)
  })

  it('returns the assistant reply and persists both messages', async () => {
    mockedFindMany.mockResolvedValue([
      {
        id: '1',
        role: 'user',
        content: 'purana sawal',
        createdAt: new Date('2026-11-28T10:00:00Z'),
      },
    ])
    mockedCreateMany.mockResolvedValue({ count: 2 })

    const res = await POST(
      new Request('http://localhost/api/chat', {
        method: 'POST',
        body: JSON.stringify({
          sessionId: 'sess-1',
          message: 'Delhi mein AQI kya hai?',
          context: { cityLabel: 'Delhi', aqi: 234, categoryEn: 'Poor', pm25: 100 },
        }),
      }),
    )

    expect(res.status).toBe(200)
    const body = (await res.json()) as { reply: string; sessionId: string }
    expect(body.sessionId).toBe('sess-1')
    expect(body.reply).toContain('Echo of "Delhi mein AQI kya hai?"')

    // History lookup used the session id
    expect(mockedFindMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { sessionId: 'sess-1' } }),
    )
    // Both the user message and the reply were stored
    expect(mockedCreateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: [
          expect.objectContaining({ sessionId: 'sess-1', role: 'user', content: 'Delhi mein AQI kya hai?' }),
          expect.objectContaining({ sessionId: 'sess-1', role: 'assistant', content: body.reply }),
        ],
      }),
    )
  })

  it('injects the live AQI context into the system prompt', async () => {
    mockedFindMany.mockResolvedValue([])
    mockedCreateMany.mockResolvedValue({ count: 2 })

    const res = await POST(
      new Request('http://localhost/api/chat', {
        method: 'POST',
        body: JSON.stringify({
          sessionId: 'sess-ctx',
          message: 'kya karun?',
          context: { cityLabel: 'Delhi', aqi: 234, categoryEn: 'Poor', pm25: 100 },
        }),
      }),
    )
    const body = (await res.json()) as { reply: string }
    // The mocked model echoes whether the system prompt carried the AQI
    expect(body.reply).toContain('system has AQI: yes')
  })

  it('answers 500 when the model returns no reply', async () => {
    const { default: ZAI } = await import('z-ai-web-dev-sdk')
    vi.mocked(ZAI.create).mockResolvedValueOnce({
      chat: {
        completions: {
          create: vi.fn(async () => ({ choices: [{ message: { content: null } }] })),
        },
      },
    } as unknown as Awaited<ReturnType<typeof ZAI.create>>)
    mockedFindMany.mockResolvedValue([])
    mockedCreateMany.mockResolvedValue({ count: 0 })

    const res = await POST(
      new Request('http://localhost/api/chat', {
        method: 'POST',
        body: JSON.stringify({ sessionId: 'sess-2', message: 'hello' }),
      }),
    )
    expect(res.status).toBe(500)
  })
})

describe('GET /api/chat', () => {
  it('requires a sessionId', async () => {
    const res = await GET(new Request('http://localhost/api/chat'))
    expect(res.status).toBe(400)
    const body = (await res.json()) as { error: string }
    expect(body.error).toMatch(/sessionId/i)
  })

  it('returns the session history in chronological order with ISO dates', async () => {
    mockedFindMany.mockResolvedValue([
      {
        id: '2',
        role: 'assistant',
        content: 'jawab',
        createdAt: new Date('2026-11-28T10:01:00Z'),
      },
      {
        id: '1',
        role: 'user',
        content: 'sawal',
        createdAt: new Date('2026-11-28T10:00:00Z'),
      },
    ])

    const res = await GET(new Request('http://localhost/api/chat?sessionId=sess-1'))
    expect(res.status).toBe(200)
    const body = (await res.json()) as {
      messages: { id: string; role: string; content: string; createdAt: string }[]
    }
    expect(body.messages).toHaveLength(2)
    expect(body.messages[0].id).toBe('2')
    expect(body.messages[1].id).toBe('1')
    expect(body.messages[0].createdAt).toBe('2026-11-28T10:01:00.000Z')
  })

  it('falls back to an empty list on database errors', async () => {
    mockedFindMany.mockRejectedValue(new Error('db down'))
    const res = await GET(new Request('http://localhost/api/chat?sessionId=sess-3'))
    expect(res.status).toBe(200)
    const body = (await res.json()) as { messages: unknown[] }
    expect(body.messages).toEqual([])
  })
})
