'use client'

// VayuPulse AI — Smog Calendar: 60 days of real AQI history for the
// selected city (CAMS hourly PM2.5 aggregated into CPCB daily AQI),
// rendered as a GitHub-style heatmap with stats and an AI voice summary.

import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { CalendarDays, Loader2 } from 'lucide-react'
import { AQI_CATEGORIES, getAqiCategory } from '@/lib/aqi'
import { useLocation } from '@/store/use-app'
import type { UiText } from '@/lib/ui-text'
import { cn } from '@/lib/utils'
import { ListenButton } from './audio'

interface HistoryDay {
  date: string
  avgPm25: number
  maxAqi: number
  avgAqi: number
  categoryKey: string
}

interface HistoryResponse {
  updatedAt: string
  days: HistoryDay[]
}

const DAY_LABELS_HI = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि']
const DAY_LABELS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS_HI = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्तूबर', 'नवंबर', 'दिसंबर']
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function HistoryTool({ lang, T, cityLabel }: { lang: 'hi' | 'en'; T: UiText; cityLabel: string }) {
  const location = useLocation()
  const [picked, setPicked] = useState<HistoryDay | null>(null)

  const q = useQuery<HistoryResponse, Error>({
    queryKey: ['history', location.lat.toFixed(2), location.lon.toFixed(2)],
    queryFn: async () => {
      const res = await fetch(`/api/history?lat=${location.lat}&lon=${location.lon}&days=60`)
      if (!res.ok) {
        const j = (await res.json().catch(() => null)) as { error?: string } | null
        throw new Error(j?.error ?? `History service error ${res.status}`)
      }
      return res.json()
    },
    staleTime: 30 * 60 * 1000,
    retry: 1,
  })

  const days = q.data?.days ?? []

  /* Calendar grid: weeks x 7, aligned to weekday. */
  const grid = useMemo(() => {
    if (days.length === 0) return []
    const byDate = new Map(days.map((d) => [d.date, d]))
    const first = new Date(days[0].date + 'T00:00:00')
    // pad from the first Sunday on/before the first day
    const lead = first.getDay()
    const cells: (HistoryDay | null)[] = Array.from({ length: lead }, () => null)
    for (const d of days) cells.push(d)
    const weeks: (HistoryDay | null)[][] = []
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
    // month separators: mark weeks where a new month starts
    void byDate
    return weeks
  }, [days])

  const stats = useMemo(() => {
    if (days.length === 0) return null
    const n = days.length
    const avg = Math.round(days.reduce((s, d) => s + d.avgAqi, 0) / n)
    const sorted = [...days].sort((a, b) => a.avgAqi - b.avgAqi)
    const best = sorted[0]
    const worst = sorted[sorted.length - 1]
    const half = Math.floor(n / 2)
    const firstAvg = days.slice(0, half).reduce((s, d) => s + d.avgAqi, 0) / half
    const secondAvg = days.slice(half).reduce((s, d) => s + d.avgAqi, 0) / (n - half)
    const delta = Math.round(secondAvg - firstAvg)
    const goodDays = days.filter((d) => d.avgAqi <= 100).length
    const badDays = days.filter((d) => d.avgAqi >= 201).length
    return { avg, best, worst, delta, goodDays, badDays, n }
  }, [days])

  const trend =
    stats === null ? null : stats.delta <= -10 ? 'better' : stats.delta >= 10 ? 'worse' : 'flat'

  const speech = useMemo(() => {
    if (!stats) return ''
    return lang === 'hi'
      ? `${cityLabel} में पिछले 60 दिन का औसत एक्यूआई ${stats.avg} रहा। सबसे साफ़ दिन ${stats.best.date} को था, एक्यूआई ${stats.best.avgAqi}। सबसे ख़राब दिन ${stats.worst.date} को, एक्यूआई ${stats.worst.avgAqi}। ${stats.goodDays} दिन हवा साफ़ रही और ${stats.badDays} दिन ख़राब। ${
          trend === 'better' ? 'हाल के दिनों में हवा सुधर रही है।' : trend === 'worse' ? 'हाल के दिनों में हवा बिगड़ रही है, सावधान रहें।' : 'हवा का रुझान लगभग स्थिर है।'
        }`
      : `Over the last 60 days in ${cityLabel}, the average AQI was ${stats.avg}. The cleanest day was ${stats.best.date} with AQI ${stats.best.avgAqi}. The worst was ${stats.worst.date} with AQI ${stats.worst.avgAqi}. Air was good on ${stats.goodDays} days and poor or worse on ${stats.badDays}. ${
          trend === 'better' ? 'Air quality has been improving recently.' : trend === 'worse' ? 'Air quality has been getting worse — stay careful.' : 'The trend has been roughly steady.'
        }`
  }, [stats, lang, cityLabel, trend])

  const healthMsg =
    stats === null
      ? ''
      : stats.goodDays / stats.n >= 0.6
        ? T.history.healthGood
        : stats.badDays / stats.n >= 0.4
          ? T.history.healthBad
          : T.history.healthMixed

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-400">
          {T.history.subtitle} · <span className="font-bold text-slate-200">{cityLabel}</span>
        </p>
        {speech && <ListenButton text={speech} lang={lang} T={T} label={T.history.listenLabel} />}
      </div>

      {q.isLoading && (
        <div className="glass-card flex h-64 flex-col items-center justify-center gap-3 text-slate-400">
          <Loader2 className="h-7 w-7 animate-spin text-teal-300" />
          <p className="text-xs font-bold">{T.history.loading}</p>
        </div>
      )}

      {q.isError && (
        <div className="glass-card p-6 text-center">
          <p className="text-sm font-black text-slate-100">{T.common.error}</p>
          <p className="mt-1 text-xs text-slate-400">{q.error.message}</p>
          <button
            onClick={() => q.refetch()}
            className="mx-auto mt-4 flex items-center gap-2 rounded-xl bg-gradient-to-br from-teal-300 to-teal-500 px-4 py-2 text-xs font-black text-[#03211d]"
          >
            {T.common.retry}
          </button>
        </div>
      )}

      {days.length > 0 && grid.length > 0 && (
        <>
          {/* Calendar heatmap */}
          <div className="glass-card overflow-x-auto p-4">
            <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-teal-300/90">
              <CalendarDays className="h-3.5 w-3.5" />
              {T.history.days60}
            </div>
            <div className="mt-3 min-w-[420px]">
              <div className="mb-1 grid grid-cols-[26px_repeat(7,1fr)] gap-1 text-center text-[9px] font-bold text-slate-500">
                <span />
                {(lang === 'hi' ? DAY_LABELS_HI : DAY_LABELS_EN).map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>
              <div className="space-y-1">
                {grid.map((week, wi) => (
                  <div key={wi} className="grid grid-cols-[26px_repeat(7,1fr)] items-center gap-1">
                    <span className="text-right text-[8.5px] font-bold text-slate-600">
                      {new Date((week.find((c) => c) ?? week[0])?.date ?? '').getDate() === 1 ||
                      wi === 0
                        ? lang === 'hi'
                          ? MONTHS_HI[new Date(days[0].date + 'T00:00:00').getMonth()]
                          : MONTHS_EN[new Date(days[0].date + 'T00:00:00').getMonth()]
                        : ''}
                    </span>
                    {(week.length < 7 ? [...week, ...Array.from({ length: 7 - week.length }, () => null)] : week).map(
                      (cell, ci) => {
                        if (!cell) return <span key={ci} className="aspect-square rounded-md bg-white/[0.02]" />
                        const cat = getAqiCategory(cell.avgAqi)
                        const isPicked = picked?.date === cell.date
                        return (
                          <motion.button
                            key={cell.date}
                            whileHover={{ scale: 1.12 }}
                            whileTap={{ scale: 0.92 }}
                            onClick={() => setPicked(cell)}
                            className={cn(
                              'relative aspect-square rounded-md text-[8px] font-black tabular-nums transition-shadow',
                              isPicked && 'ring-2 ring-white/90',
                            )}
                            style={{ background: cat.color, color: 'rgba(3, 20, 16, 0.85)' }}
                            title={`${cell.date} · AQI ${cell.avgAqi}`}
                            aria-label={`${cell.date}, AQI ${cell.avgAqi}`}
                          >
                            {new Date(cell.date + 'T00:00:00').getDate()}
                          </motion.button>
                        )
                      },
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Picked day detail */}
            {picked && (
              <motion.div
                key={picked.date}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 flex items-center justify-between rounded-xl px-3 py-2"
                style={{ background: 'rgba(8, 14, 28, 0.7)', border: `1px solid ${getAqiCategory(picked.avgAqi).color}55` }}
              >
                <span className="text-xs font-bold text-slate-200">
                  {picked.date}
                  <span className="ml-2 font-semibold text-slate-500">
                    {lang === 'hi' ? 'औसत' : 'avg'} AQI {picked.avgAqi} · PM2.5 {picked.avgPm25} µg/m³
                  </span>
                </span>
                <span
                  className="rounded-md px-2 py-0.5 text-[10px] font-black"
                  style={{
                    background: getAqiCategory(picked.avgAqi).color,
                    color: '#03211d',
                  }}
                >
                  {lang === 'hi' ? getAqiCategory(picked.avgAqi).labelHi : getAqiCategory(picked.avgAqi).labelEn}
                </span>
              </motion.div>
            )}
          </div>

          {/* Stats grid */}
          {stats && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="glass-card p-3.5">
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">{T.history.avgAqi}</p>
                <p className="mt-1 text-xl font-black tabular-nums text-slate-100">{stats.avg}</p>
              </div>
              <div className="glass-card p-3.5" style={{ boxShadow: '0 16px 38px -24px #16a34a99' }}>
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">{T.history.cleanestDay}</p>
                <p className="mt-1 text-sm font-black tabular-nums text-emerald-300">
                  {stats.best.avgAqi} · {stats.best.date.slice(5)}
                </p>
              </div>
              <div className="glass-card p-3.5" style={{ boxShadow: '0 16px 38px -24px #dc262699' }}>
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">{T.history.worstDay}</p>
                <p className="mt-1 text-sm font-black tabular-nums text-red-300">
                  {stats.worst.avgAqi} · {stats.worst.date.slice(5)}
                </p>
              </div>
              <div className="glass-card p-3.5">
                <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">
                  {T.history.trendBetter}/{T.history.trendWorse}
                </p>
                <p
                  className={cn(
                    'mt-1 text-sm font-black',
                    trend === 'better' ? 'text-emerald-300' : trend === 'worse' ? 'text-red-300' : 'text-slate-200',
                  )}
                >
                  {trend === 'better' ? '↓ ' : trend === 'worse' ? '↑ ' : '→ '}
                  {Math.abs(stats.delta)} {T.history.vsFirstHalf}
                </p>
              </div>
            </div>
          )}

          {/* Good vs bad days + health read */}
          {stats && (
            <div className="glass-card space-y-3 p-4">
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-bold">
                <span className="text-emerald-300">
                  {T.history.goodDays}: {stats.goodDays} {T.history.of60}
                </span>
                <span className="text-red-300">
                  {T.history.badDays}: {stats.badDays} {T.history.of60}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(stats.goodDays / stats.n) * 100}%` }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-300"
                />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">{T.history.healthTitle}</p>
                <p className="mt-1 text-[13px] font-medium leading-relaxed text-slate-200">{healthMsg}</p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-1">
            <span className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">
              {T.bharat.legendTitle}
            </span>
            {AQI_CATEGORIES.map((c) => (
              <span key={c.key} className="flex items-center gap-1 text-[10px] font-semibold text-slate-400">
                <span className="h-2.5 w-2.5 rounded-sm" style={{ background: c.color }} />
                {lang === 'hi' ? c.labelHi : c.labelEn}
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
