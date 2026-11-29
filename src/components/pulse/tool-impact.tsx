'use client'

// VayuPulse AI — Impact Translator: live PM2.5 → cigarette equivalence,
// personal commute/workout dose calculator, and mask evidence guide.

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Cigarette, FlaskConical, ShieldCheck } from 'lucide-react'
import { Slider } from '@/components/ui/slider'
import {
  cleanDayDose,
  COMMUTE_MODES,
  commuteDose,
  MASK_EVIDENCE,
  MASK_FIT_TIPS,
  MODE_FACTORS,
  type CommuteMode,
  type MaskChoice,
} from '@/lib/impact'
import { getAqiCategory } from '@/lib/aqi'
import type { AqiData } from '@/lib/types'
import type { UiText } from '@/lib/ui-text'
import { cn } from '@/lib/utils'
import { SectionHeading } from './fx'

// Berkeley Earth equivalence: breathing air at 22 µg/m³ PM2.5 for 24h
// ≈ health impact of 1 cigarette per day.
const CIG_PM25_PER_DAY = 22

export function ImpactTool({
  data,
  lang,
  T,
}: {
  data: AqiData | undefined
  lang: 'hi' | 'en'
  T: UiText
}) {
  const pm25 = data?.current.readings.pm25 ?? null
  const aqi = data?.current.aqi ?? null
  const cat = aqi !== null ? getAqiCategory(aqi) : null

  // Cigarette translator state
  const [hours, setHours] = useState(2)

  // Dose calculator state
  const [mode, setMode] = useState<CommuteMode>('walk')
  const [mask, setMask] = useState<MaskChoice>('none')
  const [minutes, setMinutes] = useState(30)

  const cigs = useMemo(() => {
    if (pm25 === null) return null
    return Math.max(0, (pm25 * (hours / 24)) / CIG_PM25_PER_DAY)
  }, [pm25, hours])

  const dose = useMemo(() => {
    if (pm25 === null) return null
    return commuteDose(pm25, mode, mask, minutes)
  }, [pm25, mode, mask, minutes])

  const whoPct = useMemo(() => {
    if (dose === null) return null
    return Math.round((dose / cleanDayDose()) * 100)
  }, [dose])

  const cigIcons = cigs === null ? 0 : Math.min(30, Math.ceil(cigs))

  return (
    <div className="space-y-6">
      {/* Live chip */}
      <div className="glass-card flex flex-wrap items-center gap-2.5 p-4">
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
          {T.impact.pm25Now}
        </span>
        <span className="text-2xl font-black tabular-nums text-slate-50">
          {pm25 === null ? '—' : Math.round(pm25)}
        </span>
        <span className="text-[10px] font-semibold text-slate-500">µg/m³</span>
        {cat && (
          <span className="ml-auto glass-chip px-2.5 py-1 text-[10px] font-bold" style={{ color: cat.color }}>
            AQI {aqi}
          </span>
        )}
      </div>

      {/* Cigarette translator */}
      <section>
        <SectionHeading
          kicker="TRANSLATOR"
          title={T.impact.cigTitle}
          sub={T.impact.cigSub}
          icon={<Cigarette className="h-3.5 w-3.5" />}
        />
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-[11px] font-bold text-slate-400">{T.impact.hoursOut}</span>
            <span className="text-2xl font-black tabular-nums text-slate-50">
              {hours} <span className="text-xs font-bold text-slate-500">{T.common.hrs}</span>
            </span>
          </div>
          <Slider
            min={1}
            max={10}
            step={1}
            value={[hours]}
            onValueChange={(v) => setHours(v[0] ?? hours)}
            className="mt-2"
            aria-label={T.impact.hoursOut}
          />
          <div className="mt-4 rounded-2xl bg-white/[0.03] p-4 text-center ring-1 ring-white/[0.06]">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
              {T.impact.result}
            </div>
            <div
              className="mt-1 text-4xl font-black tabular-nums text-orange-300"
              style={{ textShadow: '0 0 22px rgba(249,115,22,0.5)' }}
            >
              {cigs === null ? '—' : cigs < 0.05 ? '<0.1' : cigs.toFixed(1)}
            </div>
            <div className="text-[11px] font-bold text-slate-400">
              {cigs !== null && cigs < 0.05 ? T.impact.cig : T.impact.cigs}
            </div>
            {/* Cigarette pictogram */}
            {cigIcons > 0 && (
              <div className="mt-3 flex flex-wrap justify-center gap-1">
                {Array.from({ length: cigIcons }).map((_, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, scale: 0.4, rotate: -20 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    transition={{ delay: Math.min(i * 0.04, 0.6) }}
                  >
                    <Cigarette className="h-3.5 w-3.5 text-orange-400/80" />
                  </motion.span>
                ))}
              </div>
            )}
            <p className="mt-3 text-[10px] leading-relaxed text-slate-500">{T.impact.cigNote}</p>
          </div>
        </motion.div>
      </section>

      {/* Dose calculator */}
      <section>
        <SectionHeading
          kicker="DOSE"
          title={T.impact.doseTitle}
          sub={T.impact.doseSub}
          icon={<FlaskConical className="h-3.5 w-3.5" />}
        />
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="glass-card space-y-4 p-4">
          <div>
            <div className="mb-1.5 text-[11px] font-bold text-slate-400">{T.impact.mode}</div>
            <div className="flex flex-wrap gap-1.5">
              {COMMUTE_MODES.map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={cn(
                    'rounded-full px-3 py-1.5 text-[11px] font-bold transition-all',
                    mode === m
                      ? 'bg-teal-400/15 text-teal-200 ring-1 ring-teal-400/50'
                      : 'bg-white/[0.05] text-slate-400 ring-1 ring-white/10 hover:text-slate-200',
                  )}
                  aria-pressed={mode === m}
                >
                  {T.impact.modeLabels[m]}
                  <span className="ml-1 text-[9px] text-slate-500">×{MODE_FACTORS[m]}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-1.5 text-[11px] font-bold text-slate-400">{T.impact.mask}</div>
            <div className="flex flex-wrap gap-1.5">
              {(['none', 'surgical', 'n95'] as MaskChoice[]).map((m) => (
                <button
                  key={m}
                  onClick={() => setMask(m)}
                  className={cn(
                    'rounded-full px-3 py-1.5 text-[11px] font-bold transition-all',
                    mask === m
                      ? 'bg-teal-400/15 text-teal-200 ring-1 ring-teal-400/50'
                      : 'bg-white/[0.05] text-slate-400 ring-1 ring-white/10 hover:text-slate-200',
                  )}
                  aria-pressed={mask === m}
                >
                  {T.impact.maskLabels[m]}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-1.5 flex items-baseline justify-between text-[11px] font-bold text-slate-400">
              <span>{T.impact.minutes}</span>
              <span className="text-base text-slate-50">{minutes}</span>
            </div>
            <Slider
              min={5}
              max={180}
              step={5}
              value={[minutes]}
              onValueChange={(v) => setMinutes(v[0] ?? minutes)}
              aria-label={T.impact.minutes}
            />
          </div>
          <div className="rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/[0.06]">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
              {T.impact.inhaled}
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-3xl font-black tabular-nums text-teal-300">
                {dose === null ? '—' : Math.round(dose)}
              </span>
              <span className="text-xs font-bold text-slate-500">µg PM2.5</span>
            </div>
            {whoPct !== null && (
              <>
                <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/[0.06]">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-teal-400 to-emerald-300"
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, whoPct)}%` }}
                    transition={{ type: 'spring', stiffness: 60, damping: 16 }}
                  />
                </div>
                <div className="mt-1 text-[10px] font-semibold text-slate-500">
                  {whoPct}% {T.impact.ofDailyWho}
                </div>
              </>
            )}
          </div>
        </motion.div>
      </section>

      {/* Mask evidence */}
      <section>
        <SectionHeading
          kicker="MASK SCIENCE"
          title={lang === 'hi' ? 'मास्क गाइड' : 'Mask guide'}
          sub={lang === 'hi' ? 'असली फ़िल्टरेशन आँकड़े' : 'Real filtration numbers'}
          icon={<ShieldCheck className="h-3.5 w-3.5" />}
        />
        <div className="space-y-2.5">
          {MASK_EVIDENCE.map((m, i) => (
            <motion.div
              key={m.key}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-black text-slate-100">{m.labelEn}</span>
                <span className="text-sm font-black tabular-nums text-emerald-300">{m.pct}%</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-300"
                  initial={{ width: 0 }}
                  animate={{ width: `${m.pct}%` }}
                  transition={{ delay: 0.15 + i * 0.05, type: 'spring', stiffness: 60, damping: 16 }}
                />
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
                {lang === 'hi' ? m.noteHi : m.noteEn}
              </p>
            </motion.div>
          ))}
        </div>
        <div className="glass-card mt-2.5 space-y-1.5 p-3.5">
          {(lang === 'hi' ? MASK_FIT_TIPS.map((t) => t.hi) : MASK_FIT_TIPS.map((t) => t.en)).map((tip, i) => (
            <p key={i} className="flex items-start gap-2 text-[11.5px] leading-snug text-slate-300">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400" />
              {tip}
            </p>
          ))}
        </div>
      </section>
    </div>
  )
}
