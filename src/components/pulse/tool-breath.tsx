'use client'

// VayuPulse AI — Tool: Breath Coach.
// Voice-guided pranayama (Box, Anulom-Vilom, 4-7-8) with a breathing orb
// synced to phase durations, round counter and AQI-aware advice.

import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Pause, Play, RotateCcw, Wind } from 'lucide-react'
import { getAqiCategory } from '@/lib/aqi'
import type { AqiData } from '@/lib/types'
import type { UiText } from '@/lib/ui-text'
import { useAppStore } from '@/store/use-app'
import { useSpeech } from '@/hooks/use-speech'
import { cn } from '@/lib/utils'

type TechniqueKey = 'box' | 'anulom' | 'relax78'

interface Phase {
  key: 'inhale' | 'holdIn' | 'exhale' | 'holdOut'
  sec: number
}

const TECHNIQUES: Record<TechniqueKey, Phase[]> = {
  box: [
    { key: 'inhale', sec: 4 },
    { key: 'holdIn', sec: 4 },
    { key: 'exhale', sec: 4 },
    { key: 'holdOut', sec: 4 },
  ],
  anulom: [
    { key: 'inhale', sec: 4 },
    { key: 'exhale', sec: 6 },
  ],
  relax78: [
    { key: 'inhale', sec: 4 },
    { key: 'holdIn', sec: 7 },
    { key: 'exhale', sec: 8 },
  ],
}

const TOTAL_ROUNDS = 6

export function BreathTool({ data, lang, T }: { data: AqiData | undefined; lang: 'hi' | 'en'; T: UiText }) {
  const [technique, setTechnique] = useState<TechniqueKey>('box')
  const [running, setRunning] = useState(false)
  const [phaseIdx, setPhaseIdx] = useState(0)
  const [countdown, setCountdown] = useState(0)
  const [round, setRound] = useState(1)
  const [finished, setFinished] = useState(false)

  const voiceGuide = useAppStore((s) => s.breathVoice)
  const setVoiceGuide = useAppStore((s) => s.setBreathVoice)
  const { speak, stop: stopSpeech, speaking } = useSpeech()

  const cat = getAqiCategory(data?.current.aqi ?? null)
  const phases = TECHNIQUES[technique]
  const phase = phases[phaseIdx]

  const phaseLabel = (k: Phase['key']) =>
    k === 'inhale' ? T.breath.inhale : k === 'holdIn' ? T.breath.holdIn : k === 'exhale' ? T.breath.exhale : T.breath.holdOut

  const say = useCallback(
    (text: string) => {
      if (!voiceGuide) return
      speak(text, { lang, rate: 1.05 })
    },
    [voiceGuide, speak, lang],
  )

  /* Phase engine — rAF countdown loop; every state update happens in the
     animation-frame callback, and the phase advances when it hits zero. */
  useEffect(() => {
    if (!running) return
    say(phaseLabel(phase.key))

    const started = Date.now()
    let raf = 0
    const tick = () => {
      const left = Math.max(0, Math.ceil(phase.sec - (Date.now() - started) / 1000))
      setCountdown(left)
      if (left <= 0) {
        setPhaseIdx((prev) => {
          const next = (prev + 1) % phases.length
          if (next === 0) {
            setRound((r) => {
              const nr = r + 1
              if (nr > TOTAL_ROUNDS) {
                setRunning(false)
                setFinished(true)
                return TOTAL_ROUNDS
              }
              return nr
            })
          }
          return next
        })
        return // phase advanced; this effect re-runs
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [running, phaseIdx, technique])

  /* Reset when the technique changes mid-session */
  const chooseTechnique = (k: TechniqueKey) => {
    setTechnique(k)
    setRunning(false)
    setPhaseIdx(0)
    setRound(1)
    setFinished(false)
    stopSpeech()
  }

  useEffect(() => () => stopSpeech(), [stopSpeech])

  const start = () => {
    setFinished(false)
    setRound(1)
    setPhaseIdx(0)
    setRunning(true)
  }
  const reset = () => {
    setRunning(false)
    setPhaseIdx(0)
    setRound(1)
    setFinished(false)
    stopSpeech()
  }

  const orbScale = running
    ? phase.key === 'inhale'
      ? 1.42
      : phase.key === 'exhale'
        ? 1.0
        : phaseIdx > 0 && phases[Math.max(0, phaseIdx - 1)].key === 'inhale'
          ? 1.42
          : 1.0
    : 1.0

  const labels: Record<TechniqueKey, string> = {
    box: T.breath.box,
    anulom: T.breath.anulom,
    relax78: T.breath.relax78,
  }

  return (
    <div className="space-y-4">
      {/* Technique picker */}
      <div className="glass-card p-4">
        <p className="mb-2.5 text-[10px] font-black uppercase tracking-[0.2em] text-teal-300/90">{T.breath.choose}</p>
        <div className="grid grid-cols-3 gap-2">
          {(Object.keys(TECHNIQUES) as TechniqueKey[]).map((k) => {
            const active = technique === k
            return (
              <motion.button
                key={k}
                whileTap={{ scale: 0.96 }}
                onClick={() => chooseTechnique(k)}
                aria-pressed={active}
                className={cn(
                  'glass-chip px-2 py-2 text-[11px] font-bold transition-all',
                  active ? 'text-[#03211d]' : 'text-slate-300 hover:text-teal-200',
                )}
                style={
                  active
                    ? {
                        background: 'linear-gradient(150deg, #5eead4, #2dd4bf)',
                        borderColor: 'rgba(45,212,191,0.6)',
                        boxShadow: '0 8px 24px -8px rgba(45,212,191,0.7)',
                      }
                    : undefined
                }
              >
                {labels[k]}
              </motion.button>
            )
          })}
        </div>
        <button
          onClick={() => setVoiceGuide(!voiceGuide)}
          role="switch"
          aria-checked={voiceGuide}
          className="glass-chip mt-2.5 flex w-full items-center justify-between px-3 py-2 text-[11px] font-bold text-slate-300"
        >
          <span className="flex items-center gap-2">
            <Wind className="h-3.5 w-3.5 text-teal-300" />
            {T.breath.voiceGuide} {speaking ? '· AI' : ''}
          </span>
          <span
            className={cn('relative h-4.5 w-8 rounded-full transition-colors', voiceGuide ? 'bg-teal-400' : 'bg-white/15')}
            style={{ height: 18, width: 32 }}
          >
            <motion.span
              className="absolute top-0.5 h-3.5 w-3.5 rounded-full bg-white shadow"
              animate={{ left: voiceGuide ? 16 : 2 }}
              transition={{ type: 'spring', stiffness: 500, damping: 32 }}
            />
          </span>
        </button>
      </div>

      {/* Breathing orb */}
      <div className="glass-card relative overflow-hidden p-6">
        <div className="relative mx-auto flex h-64 max-w-[300px] items-center justify-center">
          {/* halo rings */}
          {[1, 2, 3].map((i) => (
            <motion.span
              key={i}
              className="absolute rounded-full"
              style={{
                width: 120 + i * 34,
                height: 120 + i * 34,
                border: `1px solid ${cat.color}${i === 1 ? '55' : i === 2 ? '33' : '1e'}`,
              }}
              animate={running ? { scale: [1, 1.1, 1], opacity: [0.35, 0.8, 0.35] } : { opacity: 0.2 }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: i * 0.35 }}
              aria-hidden="true"
            />
          ))}
          {/* the orb */}
          <motion.div
            className="relative flex h-32 w-32 items-center justify-center rounded-full"
            style={{
              background: `radial-gradient(circle at 32% 28%, ${cat.color}cc, ${cat.color}55 55%, rgba(6,14,26,0.9))`,
              boxShadow: `0 0 60px -8px ${cat.color}cc, inset 0 2px 0 rgba(255,255,255,0.35)`,
            }}
            animate={{ scale: orbScale }}
            transition={{ duration: phase?.sec ?? 4, ease: 'easeInOut' }}
          >
            <span className="text-center">
              <span className="block text-4xl font-black tabular-nums text-white drop-shadow-lg">{running ? countdown : '—'}</span>
              <span className="mt-1 block text-[10px] font-black uppercase tracking-widest text-white/85">
                {running ? phaseLabel(phase.key) : T.breath.start}
              </span>
            </span>
          </motion.div>
        </div>

        {/* rounds */}
        <div className="mt-2 flex items-center justify-center gap-1.5">
          {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => (
            <motion.span
              key={i}
              className="h-1.5 rounded-full"
              style={{ background: i < round - 1 ? cat.color : 'rgba(255,255,255,0.15)', width: 18 }}
              animate={i === round - 1 && running ? { opacity: [0.5, 1, 0.5] } : { opacity: 1 }}
              transition={{ duration: 1.6, repeat: Infinity }}
            />
          ))}
        </div>
        <p className="mt-1.5 text-center text-[11px] font-bold text-slate-400">
          {T.breath.rounds}: {Math.min(round, TOTAL_ROUNDS)} / {TOTAL_ROUNDS}
        </p>

        {/* controls */}
        <div className="mt-4 flex items-center justify-center gap-3">
          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={() => (running ? setRunning(false) : start())}
            className="flex h-14 w-14 items-center justify-center rounded-full"
            style={{
              background: `radial-gradient(circle at 32% 28%, ${cat.color}, ${cat.color}bb)`,
              boxShadow: `0 0 34px -6px ${cat.color}aa, inset 0 2px 0 rgba(255,255,255,0.35)`,
            }}
            aria-label={running ? T.breath.pauseBtn : T.breath.start}
          >
            {running ? <Pause className="h-5 w-5 text-white" /> : <Play className="ml-0.5 h-5 w-5 text-white" fill="white" />}
          </motion.button>
          <button
            onClick={reset}
            className="glass-chip inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-bold text-slate-300 transition-colors hover:text-teal-200"
          >
            <RotateCcw className="h-3.5 w-3.5" /> {T.breath.reset}
          </button>
        </div>

        {finished && (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 text-center text-sm font-black text-emerald-300"
          >
            {T.breath.done}
          </motion.p>
        )}
      </div>

      {/* AQI-aware note */}
      <div className="glass-card flex items-start gap-2.5 p-3.5">
        <span
          className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-black"
          style={{ background: `${cat.color}22`, color: cat.color }}
        >
          i
        </span>
        <p className="text-[13px] font-medium leading-relaxed text-slate-200">{T.breath.aqiNote}</p>
      </div>
    </div>
  )
}
