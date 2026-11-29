'use client'

// VayuPulse AI — Ask VayuPulse: AI chat that receives the city's live AQI
// as context (z-ai sdk runs server-side in /api/chat).

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bot, Loader2, Send, User } from 'lucide-react'
import { getAqiCategory } from '@/lib/aqi'
import type { AqiData } from '@/lib/types'
import type { UiText } from '@/lib/ui-text'
import { cn } from '@/lib/utils'

interface Msg {
  id: string
  role: 'user' | 'assistant'
  content: string
}

function newSessionId(): string {
  try {
    return crypto.randomUUID()
  } catch {
    return `s-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  }
}

export function ChatTool({
  data,
  lang,
  T,
  cityLabel,
}: {
  data: AqiData | undefined
  lang: 'hi' | 'en'
  T: UiText
  cityLabel: string
}) {
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Session persists across tool opens (same tab)
  useEffect(() => {
    if (!sessionId) {
      let id: string | null = null
      try {
        id = sessionStorage.getItem('vayupulse-chat-session')
      } catch {
        /* private mode */
      }
      const sid = id ?? newSessionId()
      try {
        sessionStorage.setItem('vayupulse-chat-session', sid)
      } catch {
        /* ignore */
      }
      setSessionId(sid)
    }
  }, [sessionId])

  // Load history once
  useEffect(() => {
    if (!sessionId || loaded) return
    setLoaded(true)
    fetch(`/api/chat?sessionId=${encodeURIComponent(sessionId)}`)
      .then((r) => (r.ok ? r.json() : { messages: [] }))
      .then((j: { messages?: Msg[] }) => {
        if (j.messages && j.messages.length > 0) setMessages(j.messages)
      })
      .catch(() => undefined)
  }, [sessionId, loaded])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, busy])

  const send = async () => {
    const text = input.trim()
    if (!text || busy || !sessionId) return
    setInput('')
    const userMsg: Msg = { id: newSessionId(), role: 'user', content: text }
    setMessages((m) => [...m, userMsg])
    setBusy(true)
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          message: text,
          context: {
            cityLabel,
            aqi: data?.current.aqi ?? null,
            categoryEn: data ? getAqiCategory(data.current.aqi).labelEn : null,
            pm25: data?.current.readings.pm25 ?? null,
            grap: data?.grapStage ? `stage ${data.grapStage}` : null,
          },
        }),
      })
      const j = (await res.json()) as { reply?: string; error?: string }
      const reply =
        j.reply ??
        (j.error ?? (lang === 'hi' ? 'क्षमा करें, अभी जवाब नहीं दे पाया।' : 'Sorry, could not answer right now.'))
      setMessages((m) => [...m, { id: newSessionId(), role: 'assistant', content: reply }])
    } catch {
      setMessages((m) => [
        ...m,
        {
          id: newSessionId(),
          role: 'assistant',
          content: lang === 'hi' ? 'नेटवर्क दिक्कत। फिर कोशिश करें।' : 'Network issue. Please try again.',
        },
      ])
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header context */}
      <div className="glass-card mb-3 flex items-center gap-2.5 p-3.5">
        <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/12 text-emerald-300 ring-1 ring-emerald-400/30">
          <Bot className="h-4.5 w-4.5" />
        </span>
        <div className="min-w-0">
          <div className="text-[13px] font-black text-slate-100">{T.chat.title}</div>
          <div className="truncate text-[10.5px] text-slate-500">
            {cityLabel} · AQI {data?.current.aqi ?? '—'} · {T.common.liveData}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto pb-2">
        {messages.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-4">
            <p className="text-[13px] leading-relaxed text-slate-300">{T.chat.welcome}</p>
          </motion.div>
        )}
        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 240, damping: 22 }}
              className={cn('flex gap-2.5', m.role === 'user' && 'flex-row-reverse')}
            >
              <span
                className={cn(
                  'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
                  m.role === 'user'
                    ? 'bg-teal-400/15 text-teal-300 ring-1 ring-teal-400/30'
                    : 'bg-emerald-400/12 text-emerald-300 ring-1 ring-emerald-400/25',
                )}
              >
                {m.role === 'user' ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
              </span>
              <div
                className={cn(
                  'max-w-[82%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap',
                  m.role === 'user'
                    ? 'bg-teal-400/[0.13] text-teal-50 ring-1 ring-teal-400/25'
                    : 'bg-white/[0.05] text-slate-200 ring-1 ring-white/[0.08]',
                )}
              >
                {m.content}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {busy && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-400/12 text-emerald-300 ring-1 ring-emerald-400/25">
              <Bot className="h-3.5 w-3.5" />
            </span>
            <span className="glass-chip inline-flex items-center gap-2 px-3 py-2 text-[11px] font-semibold text-slate-400">
              <Loader2 className="h-3 w-3 animate-spin" />
              {T.chat.thinking}
            </span>
          </motion.div>
        )}
      </div>

      {/* Composer */}
      <div className="mt-3 space-y-2">
        <div className="glass-card flex items-end gap-2 p-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                send()
              }
            }}
            rows={1}
            placeholder={T.chat.placeholder}
            className="max-h-24 min-h-[38px] w-full resize-none bg-transparent px-2 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />
          <button
            onClick={send}
            disabled={busy || input.trim().length === 0}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-300 to-teal-500 text-[#03211d] transition-all disabled:opacity-40"
            aria-label={T.chat.send}
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
        <p className="text-center text-[9.5px] text-slate-500">{T.chat.disclaimer}</p>
      </div>
    </div>
  )
}
