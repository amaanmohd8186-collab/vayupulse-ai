'use client'

// VayuPulse AI — Low-Emission Routine: pick your household persona, get a
// time-blocked plan that filters actions against the LIVE AQI, plus swaps.

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeftRight, ChevronDown, Moon, Sunrise, Sunset, SunriseIcon } from 'lucide-react'
import { actionsForAqi, LOW_EMISSION_SWAPS, PERSONAS } from '@/lib/routines'
import type { AqiData } from '@/lib/types'
import type { UiText } from '@/lib/ui-text'
import { cn } from '@/lib/utils'
import { SectionHeading } from './fx'

const BLOCK_ICONS: Record<string, typeof Sunrise> = {
  morning: Sunrise,
  noon: SunriseIcon,
  evening: Sunset,
  night: Moon,
}

export function RoutineTool({
  data,
  lang,
  T,
}: {
  data: AqiData | undefined
  lang: 'hi' | 'en'
  T: UiText
}) {
  const [personaId, setPersonaId] = useState(PERSONAS[0].id)
  const [openWhy, setOpenWhy] = useState<string | null>(null)
  const aqi = data?.current.aqi ?? null
  const persona = PERSONAS.find((p) => p.id === personaId) ?? PERSONAS[0]

  return (
    <div className="space-y-6">
      {/* Live AQI context */}
      <div className="glass-card flex flex-wrap items-center gap-2.5 p-4">
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{T.routine.aqiNow}</span>
        <span
          className="text-2xl font-black tabular-nums"
          style={{ color: aqi === null ? '#94a3b8' : undefined }}
        >
          {aqi ?? '—'}
        </span>
        <span className="glass-chip px-2.5 py-1 text-[10px] font-bold text-teal-300">{T.routine.actionsLive}</span>
      </div>

      {/* Persona picker */}
      <section>
        <SectionHeading
          kicker="PERSONA"
          title={T.routine.personaTitle}
          sub={T.routine.personaSub}
          icon={<ArrowLeftRight className="h-3.5 w-3.5" />}
        />
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {PERSONAS.map((p) => {
            const on = p.id === personaId
            return (
              <button
                key={p.id}
                onClick={() => setPersonaId(p.id)}
                className={cn(
                  'relative shrink-0 rounded-xl px-3.5 py-2.5 text-[12px] font-bold transition-all',
                  on
                    ? 'bg-teal-400/15 text-teal-200 ring-1 ring-teal-400/50'
                    : 'bg-white/[0.05] text-slate-400 ring-1 ring-white/10 hover:text-slate-200',
                )}
                aria-pressed={on}
              >
                {lang === 'hi' ? p.labelHi : p.labelEn}
              </button>
            )
          })}
        </div>
      </section>

      {/* Time blocks */}
      <section className="space-y-3">
        {persona.blocks.map((b, bi) => {
          const Icon = BLOCK_ICONS[b.id] ?? Sunrise
          const actions = actionsForAqi(b.actions, aqi)
          return (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: bi * 0.05 }}
              className="glass-card p-4"
            >
              <div className="mb-3 flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-400/12 text-teal-300 ring-1 ring-teal-400/25">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-sm font-black text-slate-100">
                    {lang === 'hi' ? b.labelHi : b.labelEn}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-500">
                    {lang === 'hi' ? b.timeHi : b.timeEn}
                  </div>
                </div>
                <span className="ml-auto glass-chip px-2 py-0.5 text-[10px] font-bold text-slate-400">
                  {actions.length} {lang === 'hi' ? 'काम' : 'actions'}
                </span>
              </div>
              <div className="space-y-2">
                <AnimatePresence initial={false}>
                  {actions.map((a, ai) => {
                    const open = openWhy === a.id
                    return (
                      <motion.div
                        key={a.id}
                        layout
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: Math.min(ai * 0.03, 0.25) }}
                        className="rounded-xl bg-white/[0.03] ring-1 ring-white/[0.06]"
                      >
                        <button
                          onClick={() => setOpenWhy(open ? null : a.id)}
                          className="flex w-full items-start gap-2.5 p-3 text-left"
                        >
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-400/15 text-[10px] font-black text-teal-300">
                            {ai + 1}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[13px] font-semibold leading-snug text-slate-200">
                              {lang === 'hi' ? a.hi : a.en}
                            </span>
                            <AnimatePresence>
                              {open && (
                                <motion.span
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  className="block overflow-hidden"
                                >
                                  <span className="mt-1.5 block text-[11.5px] leading-relaxed text-slate-400">
                                    <span className="font-bold text-teal-300/90">{T.common.why} </span>
                                    {lang === 'hi' ? a.whyHi : a.whyEn}
                                  </span>
                                </motion.span>
                              )}
                            </AnimatePresence>
                          </span>
                          <ChevronDown
                            className={cn(
                              'mt-1 h-3.5 w-3.5 shrink-0 text-slate-500 transition-transform',
                              open && 'rotate-180',
                            )}
                          />
                        </button>
                      </motion.div>
                    )
                  })}
                </AnimatePresence>
                {actions.length === 0 && (
                  <p className="px-2 py-3 text-[12px] text-slate-500">
                    {lang === 'hi' ? 'इस समय के लिए फ़िलहाल कोई ख़ास काम नहीं।' : 'No specific actions for this block right now.'}
                  </p>
                )}
              </div>
            </motion.div>
          )
        })}
      </section>

      {/* Swaps */}
      <section>
        <SectionHeading
          kicker="SWAPS"
          title={T.routine.swapsTitle}
          sub={T.routine.swapsSub}
          icon={<ArrowLeftRight className="h-3.5 w-3.5" />}
        />
        <div className="grid gap-2.5 sm:grid-cols-2">
          {LOW_EMISSION_SWAPS.map((s, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card p-3.5"
            >
              <p className="text-[13px] font-bold leading-snug text-slate-100">
                {lang === 'hi' ? s.hi : s.en}
              </p>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
                {lang === 'hi' ? s.noteHi : s.noteEn}
              </p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  )
}
