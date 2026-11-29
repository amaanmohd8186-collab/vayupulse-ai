'use client'

// VayuPulse AI — Forecast view: real 72h AQI model forecast, 5-day outlook,
// safest outdoor/ventilation windows, hourly weather.

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Activity, Clock, TrendingDown, TrendingUp, Wind } from 'lucide-react'
import { Area, AreaChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { getAqiCategory } from '@/lib/aqi'
import type { AqiData } from '@/lib/types'
import type { UiText } from '@/lib/ui-text'
import { cn } from '@/lib/utils'
import { SectionHeading } from './fx'
import { DailyWeatherCards, WeatherHourlyChart } from './weather'

type Range = 24 | 72

export function ForecastView({
  data,
  lang,
  T,
  cityLabel,
}: {
  data: AqiData
  lang: 'hi' | 'en'
  T: UiText
  cityLabel: string
}) {
  const [range, setRange] = useState<Range>(24)

  const series = useMemo(() => {
    const pts = data.hourly.slice(0, range)
    return pts.map((h, i) => ({
      t: h.time,
      label: h.time.slice(11, 13),
      aqi: h.aqi,
      pm25: Math.round(h.pm25),
      kind: i < 8 ? 'near' : 'far',
    }))
  }, [data.hourly, range])

  const cat = getAqiCategory(data.current.aqi)

  // Trend: compare next 12h avg vs current
  const next12 = data.hourly.slice(0, 12).reduce((s, h) => s + h.aqi, 0) / Math.min(12, data.hourly.length)
  const trend = next12 - data.current.aqi
  const trendLabel = trend > 15 ? T.forecast.trendUp : trend < -15 ? T.forecast.trendDown : T.forecast.trendFlat

  const windows = data.ventilation.slice(0, 3)
  const days = data.daily.slice(0, 5)
  const dayNamesHi = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि']
  const dayNamesEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-teal-300/90">
          <Activity className="h-3.5 w-3.5" />
          {T.forecast.title}
        </div>
        <h2 className="mt-1 text-xl font-black leading-tight text-slate-100 sm:text-2xl">
          <span className="text-aurora">{cityLabel}</span> · {T.forecast.subtitle.split('·')[0]}
        </h2>
      </div>

      {/* Trend chip */}
      <div className="flex flex-wrap items-center gap-2.5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-chip flex items-center gap-2 px-3.5 py-2 text-xs font-bold"
        >
          {trend > 15 ? (
            <TrendingUp className="h-4 w-4 text-red-400" />
          ) : trend < -15 ? (
            <TrendingDown className="h-4 w-4 text-emerald-400" />
          ) : (
            <Activity className="h-4 w-4 text-slate-300" />
          )}
          <span className={trend > 15 ? 'text-red-300' : trend < -15 ? 'text-emerald-300' : 'text-slate-300'}>
            {trendLabel}
          </span>
        </motion.div>
        <span className="glass-chip px-3.5 py-2 text-xs font-bold text-slate-300 tabular-nums">
          {T.routine.aqiNow}: {data.current.aqi}
        </span>
      </div>

      {/* 24/72h chart */}
      <section>
        <SectionHeading
          kicker="HOURLY MODEL"
          title={`${T.forecast.next72} · ${cityLabel}`}
          sub={T.common.dataSource}
          icon={<Clock className="h-3.5 w-3.5" />}
          action={
            <div className="glass-chip flex items-center p-0.5 text-[11px] font-black">
              {([24, 72] as Range[]).map((r) => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={cn(
                    'relative rounded-full px-2.5 py-1 transition-colors',
                    range === r ? 'text-[#03211d]' : 'text-slate-400 hover:text-slate-200',
                  )}
                  aria-pressed={range === r}
                >
                  {range === r && (
                    <motion.span
                      layoutId="range-pill"
                      className="absolute inset-0 rounded-full bg-teal-400"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className="relative">{r}h</span>
                </button>
              ))}
            </div>
          }
        />
        <div className="glass-card p-4">
          <div className="h-64 sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ top: 8, right: 6, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="fcFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={cat.color} stopOpacity={0.5} />
                    <stop offset="100%" stopColor={cat.color} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" tickLine={false} axisLine={false} interval={range === 24 ? 2 : 8} />
                <YAxis tickLine={false} axisLine={false} width={42} domain={[0, 'dataMax + 40']} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(10, 15, 28, 0.94)',
                    border: '1px solid rgba(148,184,220,0.2)',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                  labelFormatter={(l) => `${l}:00`}
                />
                <Area
                  type="monotone"
                  dataKey="aqi"
                  stroke={cat.color}
                  strokeWidth={2.5}
                  fill="url(#fcFill)"
                  dot={false}
                  activeDot={{ r: 4, fill: cat.color, stroke: '#fff', strokeWidth: 1.5 }}
                />
                <ReferenceLine
                  y={100}
                  stroke="rgba(163,198,20,0.5)"
                  strokeDasharray="4 4"
                  label={{ value: '100', fill: '#a3c614', fontSize: 10, position: 'left' }}
                />
                <ReferenceLine
                  y={200}
                  stroke="rgba(249,115,22,0.5)"
                  strokeDasharray="4 4"
                  label={{ value: '200', fill: '#f97316', fontSize: 10, position: 'left' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Safest windows */}
      <section>
        <SectionHeading
          kicker={T.nav.forecast.toUpperCase()}
          title={T.forecast.windowTitle}
          sub={T.forecast.windowSub}
          icon={<Wind className="h-3.5 w-3.5" />}
        />
        {windows.length === 0 ? (
          <div className="glass-card p-4 text-sm font-semibold text-amber-300/90">{T.forecast.noWindow}</div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            {windows.map((w, i) => {
              const wCat = getAqiCategory(w.avgPm25 ? Math.round(w.avgPm25) : 0)
              return (
                <motion.div
                  key={w.start}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07, type: 'spring', stiffness: 130, damping: 16 }}
                  className="glass-card p-4"
                  style={{ borderColor: `${wCat.color}33` }}
                >
                  <div className="flex items-baseline justify-between">
                    <span className="text-lg font-black tabular-nums text-slate-50">
                      {w.start.slice(11, 16)}–{w.end.slice(11, 16)}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300/90">
                      {T.forecast.windowBest}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: wCat.color, boxShadow: `0 0 10px ${wCat.color}` }}
                    />
                    <span className="text-xs font-bold text-slate-300">
                      {T.forecast.windowAvg}: {Math.round(w.avgPm25)} µg/m³
                    </span>
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">
                    {T.forecast.windowBest}: {w.bestHour.slice(11, 16)}
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </section>

      {/* 5-day AQI outlook */}
      <section>
        <SectionHeading
          kicker="5-DAY"
          title={T.forecast.dailyTitle}
          sub={T.forecast.dailySub}
          icon={<Activity className="h-3.5 w-3.5" />}
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {days.map((d, i) => {
            const dCat = getAqiCategory(d.maxAqi)
            const dn = lang === 'hi' ? dayNamesHi : dayNamesEn
            const label = i === 0 ? (lang === 'hi' ? 'आज' : 'Today') : dn[new Date(`${d.date}T12:00:00`).getDay()]
            return (
              <motion.div
                key={d.date}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, type: 'spring', stiffness: 130, damping: 16 }}
                className="glass-card p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300">{label}</span>
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: dCat.color, boxShadow: `0 0 10px ${dCat.color}` }}
                  />
                </div>
                <div className="mt-2 text-2xl font-black tabular-nums" style={{ color: dCat.color }}>
                  {d.maxAqi}
                </div>
                <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: dCat.color }}>
                  {lang === 'hi' ? dCat.labelHi : dCat.labelEn}
                </div>
                <div className="mt-2 text-[11px] font-semibold text-slate-500 tabular-nums">
                  PM2.5 ≈ {d.avgPm25} µg/m³
                </div>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* Hourly weather + 5-day weather */}
      <section className="space-y-3">
        <SectionHeading
          kicker="WEATHER"
          title={T.weather.forecastTitle}
          sub={T.weather.forecastSub}
          icon={<Wind className="h-3.5 w-3.5" />}
        />
        <WeatherHourlyChart data={data} T={T} />
        <DailyWeatherCards data={data} lang={lang} T={T} />
      </section>

      <p className="px-2 pb-2 text-center text-[10px] leading-relaxed text-slate-500">{T.common.sourceNote}</p>
    </div>
  )
}
