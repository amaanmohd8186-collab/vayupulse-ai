import { NextResponse } from 'next/server'
import ZAI from 'z-ai-web-dev-sdk'
import { db } from '@/lib/db'

export const runtime = 'nodejs'

interface ChatContext {
  cityLabel?: string
  aqi?: number | null
  categoryEn?: string | null
  pm25?: number | null
  grap?: string | null
}

interface ChatRequestBody {
  sessionId?: string
  message?: string
  profileId?: string | null
  context?: ChatContext
}

const SYSTEM_PROMPT = `You are VayuPulse AI (वायुपल्स), a warm, practical air-quality health assistant for Indian families dealing with winter smog. You know CPCB AQI categories, GRAP stages in Delhi-NCR, masks (N95/surgical), DIY box-fan purifiers, ventilation timing, and school/workplace precautions. Answer in the SAME language the user writes in (Hindi, Hinglish or English). Be specific and practical: short paragraphs or bullets, under 160 words. Never invent statistics or fake studies. For medical emergencies (severe breathlessness, chest pain, blue lips, confusion) tell the user to seek immediate medical help or call 112 (India emergency). You are not a doctor; for diagnoses suggest consulting one. Current live context: city {cityLabel}, AQI {aqi} ({categoryEn}), PM2.5 {pm25} µg/m³, GRAP: {grap}.`

function buildSystemPrompt(ctx: ChatContext): string {
  return SYSTEM_PROMPT.replace('{cityLabel}', ctx.cityLabel ?? 'unknown')
    .replace('{aqi}', String(ctx.aqi ?? 'unknown'))
    .replace('{categoryEn}', ctx.categoryEn ?? 'unknown')
    .replace('{pm25}', String(ctx.pm25 ?? 'unknown'))
    .replace('{grap}', ctx.grap ?? 'not applicable')
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const sessionId = url.searchParams.get('sessionId')
  if (!sessionId) {
    return NextResponse.json({ error: 'sessionId is required' }, { status: 400 })
  }
  try {
    const rows = await db.chatMessage.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' },
      take: 100,
    })
    return NextResponse.json({
      messages: rows.map((m) => ({
        id: m.id,
        role: m.role,
        content: m.content,
        createdAt: m.createdAt.toISOString(),
      })),
    })
  } catch {
    return NextResponse.json({ messages: [] })
  }
}

export async function POST(request: Request) {
  let body: ChatRequestBody
  try {
    body = (await request.json()) as ChatRequestBody
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const sessionId = body.sessionId?.trim()
  const message = body.message?.trim()
  if (!sessionId || !message) {
    return NextResponse.json({ error: 'sessionId and message are required' }, { status: 400 })
  }

  try {
    // Load the conversation history for this session (last 20 messages).
    const historyRows = await db.chatMessage.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    })
    const history = [...historyRows].reverse()

    const ctx = body.context ?? {}
    const messages: { role: 'assistant' | 'user'; content: string }[] = [
      { role: 'assistant', content: buildSystemPrompt(ctx) },
      ...history
        .filter((m) => m.role === 'user' || m.role === 'assistant')
        .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
      { role: 'user', content: message },
    ]

    const zai = await ZAI.create()
    const completion = await zai.chat.completions.create({
      messages,
      thinking: { type: 'disabled' },
    })
    const reply = completion.choices[0]?.message?.content

    if (!reply) {
      return NextResponse.json({ error: 'The assistant returned no reply' }, { status: 500 })
    }

    // Persist both sides of the exchange.
    await db.chatMessage.createMany({
      data: [
        {
          sessionId,
          profileId: body.profileId ?? null,
          role: 'user',
          content: message,
        },
        {
          sessionId,
          profileId: body.profileId ?? null,
          role: 'assistant',
          content: reply,
        },
      ],
    })

    return NextResponse.json({ reply, sessionId })
  } catch (err) {
    const messageText = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: `Chat failed: ${messageText}` }, { status: 500 })
  }
}
