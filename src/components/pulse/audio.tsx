'use client'

// VayuPulse AI — AI audio UI kit: ListenButton reads any text aloud
// (Hindi/English), VoiceWave renders an animated equalizer while speaking.

import { motion } from 'framer-motion'
import { Pause, Play, Square, Volume2 } from 'lucide-react'
import { useSpeech } from '@/hooks/use-speech'
import type { UiText } from '@/lib/ui-text'
import { cn } from '@/lib/utils'

/* ------------------------------------------------------------------ */
/* ListenButton: speaker chip that reads the given text aloud          */
/* ------------------------------------------------------------------ */

export function ListenButton({
  text,
  lang,
  T,
  compact = false,
  className,
  label,
}: {
  text: string
  lang: 'hi' | 'en'
  T: UiText
  compact?: boolean
  className?: string
  label?: string
}) {
  const { supported, speaking, paused, speak, stop, pause, resume } = useSpeech()

  if (!supported) return null

  const onClick = () => {
    if (speaking && !paused) {
      pause()
    } else if (speaking && paused) {
      resume()
    } else {
      speak(text, { lang })
    }
  }

  return (
    <span className={cn('inline-flex', className)}>
      <button
        type="button"
        onClick={onClick}
        onDoubleClick={stop}
        title={speaking ? T.audio.speaking : (label ?? T.audio.listenPage)}
        aria-label={speaking ? T.audio.speaking : (label ?? T.audio.listenPage)}
        className={cn(
          'glass-chip group/listen inline-flex items-center gap-1.5 font-bold transition-all active:scale-95',
          compact ? 'px-2 py-1 text-[10px]' : 'px-2.5 py-1.5 text-[11px]',
          speaking && !paused ? 'text-teal-300' : 'text-slate-400 hover:text-teal-300',
        )}
      >
        {speaking && !paused ? (
          <VoiceBars active className="scale-90" />
        ) : speaking && paused ? (
          <Pause className="h-3 w-3" />
        ) : (
          <Volume2 className="h-3 w-3 transition-transform group-hover/listen:scale-110" />
        )}
        {!compact && (
          <span>{speaking && paused ? T.audio.resume : speaking ? T.audio.pause : (label ?? T.audio.listen)}</span>
        )}
      </button>
      {speaking && !compact && (
        <button
          type="button"
          onClick={stop}
          aria-label={T.audio.stop}
          className="glass-chip ml-1.5 inline-flex items-center px-2 py-1.5 text-[11px] font-bold text-slate-400 transition-colors hover:text-red-300"
        >
          <Square className="h-3 w-3" />
        </button>
      )}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* VoiceBars: animated equalizer (visible while the AI voice speaks)  */
/* ------------------------------------------------------------------ */

export function VoiceBars({ active, className }: { active: boolean; className?: string }) {
  return (
    <span className={cn('voice-bars inline-flex h-3.5 items-end gap-[2px]', className)} aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} className="voice-bar" style={{ animationDelay: `${i * 0.12}s` }} />
      ))}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* VoiceWave: large centered waveform orb for the briefing player     */
/* ------------------------------------------------------------------ */

export function VoiceWave({ active, color = '#2dd4bf' }: { active: boolean; color?: string }) {
  return (
    <div className="relative mx-auto flex h-24 items-center justify-center" aria-hidden="true">
      {active && (
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{ background: `radial-gradient(circle, ${color}22, transparent 70%)` }}
          animate={{ scale: [1, 1.25, 1], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      <div className="flex items-end gap-1.5">
        {Array.from({ length: 13 }).map((_, i) => (
          <motion.span
            key={i}
            className="w-1.5 rounded-full"
            style={{ background: `linear-gradient(180deg, ${color}, ${color}44)` }}
            animate={
              active
                ? { height: [12, 14 + ((i * 13) % 46), 10, 30 + ((i * 7) % 22), 12] }
                : { height: 10 }
            }
            transition={
              active
                ? { duration: 1.15 + (i % 4) * 0.22, repeat: Infinity, ease: 'easeInOut', delay: i * 0.05 }
                : { duration: 0.4 }
            }
          />
        ))}
      </div>
    </div>
  )
}
