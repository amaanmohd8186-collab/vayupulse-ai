'use client'

// VayuPulse AI — speech engine (Web Speech API).
// Speaks any text aloud in Hindi or English using the device's AI voices.
// Long text is chunked per sentence to avoid the ~200 char cut-off bug
// present in some browsers; chunks are queued and spoken in order.

import { useCallback, useEffect, useRef, useState } from 'react'

export interface SpeakOptions {
  lang: 'hi' | 'en'
  rate?: number // 0.5 - 1.5
  onDone?: () => void
}

function chunkText(text: string, max = 180): string[] {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (!clean) return []
  // Split on Hindi + Latin sentence ends, keeping the punctuation.
  const sentences = clean.split(/(?<=[\u0964.!??\n])\s+/)
  const chunks: string[] = []
  let current = ''
  for (const s of sentences) {
    if (s.length > max) {
      // Very long sentence: hard-split at commas / spaces.
      if (current) {
        chunks.push(current)
        current = ''
      }
      for (let i = 0; i < s.length; i += max) {
        chunks.push(s.slice(i, i + max).trim())
      }
      continue
    }
    if ((current + ' ' + s).trim().length > max) {
      chunks.push(current.trim())
      current = s
    } else {
      current = current ? `${current} ${s}` : s
    }
  }
  if (current.trim()) chunks.push(current.trim())
  return chunks
}

export function useSpeech() {
  const [supported, setSupported] = useState(false)
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [speaking, setSpeaking] = useState(false)
  const [paused, setPaused] = useState(false)
  const [voiceFound, setVoiceFound] = useState(true)
  const cancelledRef = useRef(false)
  const onDoneRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    const synth = window.speechSynthesis
    let cancelled = false
    const load = () => {
      if (cancelled) return
      setSupported(true)
      const v = synth.getVoices()
      if (v.length > 0) setVoices(v)
    }
    synth.addEventListener('voiceschanged', load)
    // Chrome populates voices async; Safari needs a second tick.
    const t1 = setTimeout(load, 0)
    const t2 = setTimeout(load, 600)
    return () => {
      cancelled = true
      synth.removeEventListener('voiceschanged', load)
      clearTimeout(t1)
      clearTimeout(t2)
      synth.cancel()
    }
  }, [])

  const pickVoice = useCallback(
    (lang: 'hi' | 'en') => {
      if (voices.length === 0) return null
      const wanted = lang === 'hi' ? ['hi-in', 'hi'] : ['en-in', 'en-gb', 'en-us', 'en']
      for (const prefix of wanted) {
        const hit = voices.find((v) => v.lang.toLowerCase().replace('_', '-').startsWith(prefix))
        if (hit) return hit
      }
      return voices.find((v) => v.default) ?? voices[0]
    },
    [voices],
  )

  const stop = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    cancelledRef.current = true
    window.speechSynthesis.cancel()
    setSpeaking(false)
    setPaused(false)
  }, [])

  const speak = useCallback(
    (text: string, { lang, rate = 0.98, onDone }: SpeakOptions) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
      window.speechSynthesis.cancel()
      cancelledRef.current = false
      onDoneRef.current = onDone ?? null
      setPaused(false)

      const chunks = chunkText(text)
      if (chunks.length === 0) return

      const voice = pickVoice(lang)
      setVoiceFound(!!voice)

      const utterFor = (chunk: string, isLast: boolean) => {
        const u = new SpeechSynthesisUtterance(chunk)
        if (voice) u.voice = voice
        u.lang = voice?.lang ?? (lang === 'hi' ? 'hi-IN' : 'en-IN')
        u.rate = rate
        u.pitch = 1
        u.onend = () => {
          if (cancelledRef.current) return
          if (isLast) {
            setSpeaking(false)
            onDoneRef.current?.()
          }
        }
        u.onerror = () => {
          if (isLast) {
            setSpeaking(false)
          }
        }
        return u
      }

      // Chrome sometimes drops the last utterance; nudge the queue.
      chunks.forEach((c, i) => {
        const u = utterFor(c, i === chunks.length - 1)
        if (i === 0) {
          u.onstart = () => setSpeaking(true)
        }
        window.speechSynthesis.speak(u)
      })
      setSpeaking(true)
      if (window.speechSynthesis.speaking === false) {
        // Queue race on some browsers — retry once next tick.
        setTimeout(() => {
          for (const u of chunks) window.speechSynthesis.speak(utterFor(u, false))
        }, 250)
      }
    },
    [pickVoice],
  )

  const pause = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.pause()
    setPaused(true)
  }, [])

  const resume = useCallback(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    window.speechSynthesis.resume()
    setPaused(false)
  }, [])

  return { supported, speaking, paused, voiceFound, speak, stop, pause, resume, hasVoices: voices.length > 0 }
}
