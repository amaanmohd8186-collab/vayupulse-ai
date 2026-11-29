'use client'

// VayuPulse AI — Tool: Outing Planner.
// Picks the safest hours today for your exact plan (commute, walk, run,
// cycle, kids, errands) from the live hourly AQI + weather forecast.

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Baby, Bike, Footprints, ShoppingBag, TrainFront, Zap } from 'lucide-react'
import { getAqiCategory } from '@/lib/aqi'
import type { AqiData } from '@/lib/types'
import type { UiText } from '@/lib/ui-text'
import { ListenButton } from './audio'

type ActivityKey = 'commute' | 'walk' | 'workout' | 'cycle' | 'kids' | 'errand'

interface ActivitySpec {
  go: number // AQI at or below → green
  short: number // AQI at or below → amber
  minutes: number // recommended max minutes in the green
}

const ACTIVITIES: Record<ActivityKey, ActivitySpec> = {
  commute: { go: 200, short: 300, minutes: 45 },
  walk: { go: 150, short: 250, minutes: 40 },
  workout: { go: 100, short: 200, minutes: 30 },
  cycle: { go: 100, short: 200, minutes: 30 },
  kids: { go: 100, short: 200, minutes: 45 },
  errand: { go: 250, short: 350, minutes: 60 },
}

export function TravelTool({ data, lang, T }: { data: AqiData | undefined; lang: 'hi' | 'en'; T: UiText }) {
  const [activity, setActivity] = useState<ActivityKey>('commute')

  const spec = ACTIVITIES[activity]
  const nowLocal = data?.nowLocal ?? ''
  const today = nowLocal.slice(0, 10)

  const labels: Record<ActivityKey, string> = useMemo(
    () => ({
      commute: T.travel.commute,
      walk: T.travel.walk,
      workout: T.travel.workout,
      cycle: T.travel.cycle,
      kids: T.travel.kids,
      errand: T.travel.errand,
    }),
    [T],
  )

  const icons: Record<ActivityKey, typeof TrainFront> = {
    commute: TrainFront,
    walk: Footprints,
    workout: Zap,
    cycle: Bike,
    kids: Baby,
    errand: ShoppingBag,
  }

  /* Today's remaining hours, wall-clock local */
  const hours = useMemo(
    () => (data?.hourly ?? []).filter((h) => h.time >= nowLocal.slice(0, 13) + ':00').slice(0, 24),
    [data, nowLocal],
  )

  /* Best consecutive green run today, else the best amber-only run */
  const windows = useMemo(() => {
    const todayHours = hours.filter((h) => h.time.slice(0, 10) === today)
    const findBest = (limit: number) => {
      let best: { start: string; end: string; avg: number } | null = null
      let run: typeof todayHours = []
      const flush = () => {
        if (run.length > 0) {
          const avg = run.reduce((s, h) => s + h.aqi, 0) / run.length
          if (!best || avg < best.avg) best = { start: run[0].time, end: run[run.length - 1].time, avg }
        }
        run = []
      }
      for (const h of todayHours) {
        if (h.aqi <= limit) run.push(h)
        else flush()
      }
      flush()
      return best
    }
    return { green: findBest(spec.go), amber: findBest(spec.short) }
  }, [hours, spec.go, spec.short, today])

  const win = windows.green ?? windows.amber
  const winGo = !!windows.green

  const winWeather = useMemo(() => {
    if (!win || !data) return null
    return data.weatherHourly.find((x) => x.time === win.start) ?? null
  }, [win, data])

  const cat = getAqiCategory(data?.current.aqi ?? null)
  const mask =
    (data?.current.aqi ?? 0) > 300
      ? lang === 'hi'
        ? 'N95 लाज़मी — बाहर ज़रूरी काम तक सीमित रहें।'
        : 'N95 mandatory — keep outdoor time to essentials only.'
      : (data?.current.aqi ?? 0) > 200
        ? lang === 'hi'
          ? 'N95 पहनें, ज़रूरत पर ही बाहर जाएँ।'
          : 'Wear an N95 and go out only when needed.'
        : (data?.current.aqi ?? 0) > 100
          ? lang === 'hi'
            ? 'N95 साथ रखें; व्यस्त सड़कों पर पहन लें।'
            : 'Carry an N95; wear it on busy roads.'
          : lang === 'hi'
            ? 'मास्क की ज़रूरत नहीं।'
            : 'No mask needed.'

  const voice = win
    ? lang === 'hi'
      ? `${labels[activity]} के लिए सबसे अच्छा समय है ${win.start.slice(11, 16)} से ${win.end.slice(11, 16)} बजे तक. ${mask}`
      : `For ${labels[activity].toLowerCase()}, the best time is ${win.start.slice(11, 16)} to ${win.end.slice(11, 16)}. ${mask}`
    : T.travel.noSlot

  if (!data) return null

  return (
    <div className="space-y-4">
      {/* Activity picker */}
      <div className="glass-card p-4">
        <p className="mb-2.5 text-[10px] font-black uppercase tracking-[0.2em] text-teal-300/90">
          {T.travel.activity}
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {(Object.keys(ACTIVITIES) as ActivityKey[]).map((k) => {
            const Icon = icons[k]
            const active = activity === k
            return (
              <motion.button
                key={k}
                whileTap={{ scale: 0.96 }}
                onClick={() => setActivity(k)}
                aria-pressed={active}
                className={`glass-chip flex items-center gap-2 px-3 py-2 text-[11.5px] font-bold transition-all ${
                  active ? 'text-[#03211d]' : 'text-slate-300 hover:text-teal-200'
                }`}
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
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{labels[k]}</span>
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* Best slot card */}
      <div
        className="glass-card p-5"
        style={{
          boxShadow: `0 24px 56px -26px ${winGo ? '#22c55e' : cat.color}66, inset 0 1px 0 rgba(255,255,255,0.09)`,
        }}
      >
        <p className="text-[10px] font-black uppercase tracking-[0.22em] text-teal-300/90">
          {T.travel.bestSlot} · {labels[activity]}
        </p>
        {win ? (
          <>
            <p className="mt-1.5 text-2xl font-black tabular-nums text-slate-100">
              {win.start.slice(11, 16)} – {win.end.slice(11, 16)}
            </p>
            <p className="mt-1 text-[12px] font-semibold text-slate-400">
              {T.travel.go} · {lang === 'hi' ? 'औसत AQI' : 'avg AQI'} ≈ {Math.round(win.avg)} ·{' '}
              {lang === 'hi' ? `${spec.minutes} मिनट तक ठीक` : `fine for about ${spec.minutes} min`}
            </p>
            {winWeather && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                <span className="glass-chip px-2.5 py-1 text-slate-300">
                  {T.travel.weatherNote}: {winWeather.temp !== null ? `${Math.round(winWeather.temp)}°C` : '—'}
                </span>
                <span className="glass-chip px-2.5 py-1 text-slate-300">
                  {lang === 'hi' ? 'हवा' : 'wind'}: {winWeather.wind !== null ? `${Math.round(winWeather.wind)} km/h` : '—'}
                </span>
              </div>
            )}
          </>
        ) : (
          <p className="mt-1.5 text-sm font-bold leading-relaxed text-amber-300">{T.travel.noSlot}</p>
        )}
        <div className="mt-3 flex justify-end">
          <ListenButton text={voice} lang={lang} T={T} />
        </div>
      </div>

      {/* Hour strip */}
      <div className="glass-card p-4">
        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-teal-300/90">
          {T.travel.hourlyTitle}
        </p>
        <p className="mb-3 mt-0.5 text-[11px] text-slate-500">{T.travel.hourlySub}</p>
        <div className="flex gap-1 overflow-x-auto pb-1 no-scrollbar">
          {hours.map((h, i) => {
            const go = h.aqi <= spec.go
            const amber = !go && h.aqi <= spec.short
            const color = go ? '#22c55e' : amber ? '#eab308' : '#ef4444'
            const now = h.time === nowLocal.slice(0, 13) + ':00'
            return (
              <motion.div
                key={h.time}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.02, 0.4) }}
                className={`flex min-w-[34px] flex-col items-center gap-1 rounded-lg px-1 py-1.5 ${now ? 'bg-white/[0.08] ring-1 ring-white/30' : ''}`}
                title={`AQI ${h.aqi}`}
              >
                <span className="text-[9px] font-bold text-slate-500">{h.time.slice(11, 13)}</span>
                <motion.span
                  className="w-6 rounded-full"
                  style={{ background: color, boxShadow: `0 0 10px ${color}aa` }}
                  initial={{ height: 4 }}
                  animate={{ height: 6 + Math.min(26, (h.aqi / 500) * 26) }}
                  transition={{ delay: Math.min(i * 0.02, 0.4), type: 'spring', stiffness: 90, damping: 15 }}
                />
                <span className="text-[9px] font-black tabular-nums" style={{ color }}>
                  {h.aqi}
                </span>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Mask advice */}
      <div className="glass-card flex items-start gap-2.5 p-3.5">
        <span
          className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-black"
          style={{ background: `${cat.color}22`, color: cat.color }}
        >
          N95
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">{T.travel.maskAdvice}</p>
          <p className="mt-0.5 text-[13px] font-medium leading-snug text-slate-200">{mask}</p>
        </div>
      </div>
    </div>
  )
}
