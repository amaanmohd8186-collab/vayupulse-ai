'use client'

// VayuPulse AI — Home dashboard: 3D gauge hero, live pollutant orbs,
// emergency banner, weather fusion, 48h timeline chart, metro race.

import { motion } from 'framer-motion'
import { Activity, ArrowDownRight, ArrowUpRight, Flame, Headphones, Map as MapIcon, Minus, MoveHorizontal, ShieldAlert, Sparkles } from 'lucide-react'
import { Area, AreaChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { getAqiCategory, POLLUTANT_LABELS } from '@/lib/aqi'
import type { AqiData, CityAqi } from '@/lib/types'
import type { UiText } from '@/lib/ui-text'
import { cn } from '@/lib/utils'
import { SectionHeading, TiltCard } from './fx'
import { AqiGauge3D, AqiScaleLegend, MetroRace, PollutantGrid } from './gauge'
import { AqiGlobe } from './globe'
import { ListenButton } from './audio'
import { DailyWeatherCards, InversionMeter, WeatherNow } from './weather'

function greetingKey(): 'morning' | 'noon' | 'evening' | 'night' {
  const h = new Date().getHours()
  if (h < 5) return 'night'
  if (h < 12) return 'morning'
  if (h < 17) return 'noon'
  if (h < 21) return 'evening'
  return 'night'
}

export function DashboardView({
  data,
  cities,
  lang,
  T,
  cityLabel,
  myCityId,
  onOpenPlaybook,
  onOpenVoice,
  onOpenMap,
  onViewForecast,
  onSelectCity,
}: {
  data: AqiData
  cities: CityAqi[] | undefined
  lang: 'hi' | 'en'
  T: UiText
  cityLabel: string
  myCityId: string
  onOpenPlaybook: () => void
  onOpenVoice: () => void
  onOpenMap: () => void
  onViewForecast: () => void
  onSelectCity: (id: string) => void
}) {
  const cat = getAqiCategory(data.current.aqi)
  const g =
    greetingKey() === 'morning'
      ? T.dashboard.greetingMorning
      : greetingKey() === 'noon'
        ? T.dashboard.greetingNoon
        : greetingKey() === 'evening'
          ? T.dashboard.greetingEvening
          : T.dashboard.greetingNight

  // Yesterday delta
  const yAqi = data.yesterdayAqi
  const delta = yAqi === null ? null : data.current.aqi - yAqi
  const deltaLabel =
    delta === null
      ? null
      : delta > 12
        ? `+${delta} ${T.dashboard.deltaWorse}`
        : delta < -12
          ? `${delta} ${T.dashboard.deltaBetter}`
          : T.dashboard.deltaSame

  const dominant =
    data.current.dominant !== null ? POLLUTANT_LABELS[data.current.dominant] : null

  // Timeline chart data: past 24h + next 24h
  const nowIso = data.nowLocal.slice(0, 13) + ':00'
  const timeline = [...data.pastHourly.slice(-24), ...data.hourly.slice(0, 24)].map((h) => ({
    t: h.time,
    label: h.time.slice(11, 13),
    aqi: h.aqi,
    isNow: h.time === nowIso,
  }))
  const emergency = data.current.aqi >= 201

  // AI voice briefing one-tap script (same engine as the Voice tool)
  const briefingPreview =
    lang === 'hi'
      ? `${cityLabel} में अभी एक्यूआई ${data.current.aqi} है — ${cat.labelHi}. ${cat.healthHi}`
      : `The AQI in ${cityLabel} right now is ${data.current.aqi} — ${cat.labelEn}. ${cat.healthEn}`

  // Best window today
  const best = data.ventilation[0]

  // Accent for the voice CTA (uses the live AQI category colour)
  const accent2 = cat.color

  return (
    <div className="space-y-6">
      {/* Greeting + city */}
      <div>
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-teal-300/90">
          <Sparkles className="h-3.5 w-3.5" />
          {g}
        </div>
        <h2 className="mt-1 text-xl font-black leading-tight text-slate-100 sm:text-2xl">
          {T.dashboard.aqiOf} <span className="text-aurora">{cityLabel}</span>
        </h2>
      </div>

      {/* 3D India AQI globe */}
      <TiltCard className="glass-card overflow-hidden p-4 pb-2" maxDeg={3}>
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-teal-300/90">
              <MoveHorizontal className="h-3 w-3" />
              {T.globe.subtitle}
            </div>
            <h3 className="mt-0.5 truncate text-base font-black text-slate-100">{T.globe.title}</h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="glass-chip inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold text-emerald-300">
              <span className="ping-dot inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {cities && cities.length > 0 ? `${cities.length} ${T.globe.liveNodes}` : 'LIVE'}
            </span>
            <button
              onClick={onOpenMap}
              className="glass-chip flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-black text-teal-300 transition-all hover:border-teal-400/60 hover:text-teal-200 active:scale-95"
            >
              <MapIcon className="h-3.5 w-3.5" />
              {lang === 'hi' ? 'पूरा भारत' : 'All India'}
            </button>
          </div>
        </div>
        <AqiGlobe cities={cities} lang={lang} myCityId={myCityId} onSelectCity={onSelectCity} height={300} />
        <p className="px-2 pb-1 text-center text-[10px] font-semibold text-slate-500">
          {T.globe.drag} · {T.globe.tapCity}
        </p>
      </TiltCard>

      {/* AI voice briefing CTA */}
      <motion.button
        onClick={onOpenVoice}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        whileTap={{ scale: 0.98 }}
        className="glass-card group relative flex w-full items-center gap-3 overflow-hidden p-4 text-left"
        style={{ boxShadow: `0 20px 48px -22px ${accent2}88, inset 0 1px 0 rgba(255,255,255,0.1)` }}
      >
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
          style={{
            background: `radial-gradient(circle at 32% 28%, ${accent2}55, rgba(6,14,26,0.9))`,
            border: `1px solid ${accent2}77`,
            boxShadow: `0 0 22px -6px ${accent2}aa`,
          }}
        >
          <Headphones className="h-5 w-5 breathe" style={{ color: accent2 }} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 text-sm font-black text-slate-100">
            {T.tools.voiceT}
            <span className="holo-tag rounded-full px-2 py-0.5 text-[8.5px] font-black uppercase tracking-widest text-[#03211d]">
              {T.tools.newTag}
            </span>
          </span>
          <span className="mt-0.5 block truncate text-[11.5px] font-medium text-slate-400">
            {T.tools.voiceD}
          </span>
        </span>
        <span className="glass-chip shrink-0 px-3 py-1.5 text-[11px] font-bold" style={{ color: accent2 }}>
          {T.audio.listen}
        </span>
        <span className="pointer-events-none absolute inset-0 shimmer" aria-hidden="true" />
      </motion.button>

      {/* Emergency banner */}
      {emergency && (
        <motion.button
          onClick={onOpenPlaybook}
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="emergency-pulse glass-card flex w-full items-center gap-3 border-red-500/40 p-4 text-left"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-400 ring-1 ring-red-500/40">
            <ShieldAlert className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-black tracking-wide text-red-300">
              {T.dashboard.emergencyTitle} · AQI {data.current.aqi}
            </span>
            <span className="mt-0.5 block truncate text-[11px] text-red-200/70">{cat.labelHi} · {cat.labelEn}</span>
          </span>
          <span className="glass-chip shrink-0 px-3 py-1.5 text-[11px] font-bold text-red-200">
            {T.dashboard.emergencyCta}
          </span>
        </motion.button>
      )}

      {/* Hero: gauge + side stats */}
      <TiltCard className="glass-card p-5 sm:p-6" maxDeg={4}>
        <div className="grid items-center gap-6 sm:grid-cols-[minmax(0,340px)_1fr]">
          <AqiGauge3D aqi={data.current.aqi} T={T} />
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="glass-chip p-3">
                <div className="text-[9px] font-bold uppercase tracking-widest text-slate-500">
                  {T.dashboard.dominant}
                </div>
                <div className="mt-1 text-sm font-black text-slate-100">
                  {dominant ? (lang === 'hi' ? dominant.hi : dominant.en) : T.common.noData}
                </div>
              </div>
              <div className="glass-chip p-3">
                <div className="text-[9px] font-bold uppercase tracking-widest text-slate-500">
                  {T.dashboard.vsYesterday}
                </div>
                <div
                  className={cn(
                    'mt-1 flex items-center gap-1 text-sm font-black',
                    delta === null ? 'text-slate-300' : delta > 12 ? 'text-red-400' : delta < -12 ? 'text-emerald-400' : 'text-slate-300',
                  )}
                >
                  {delta === null ? (
                    '—'
                  ) : delta > 12 ? (
                    <ArrowUpRight className="h-4 w-4" />
                  ) : delta < -12 ? (
                    <ArrowDownRight className="h-4 w-4" />
                  ) : (
                    <Minus className="h-4 w-4" />
                  )}
                  {deltaLabel}
                </div>
              </div>
              {data.current.usAqi !== null && (
                <div className="glass-chip p-3">
                  <div className="text-[9px] font-bold uppercase tracking-widest text-slate-500">
                    {T.dashboard.usAqi}
                  </div>
                  <div className="mt-1 text-sm font-black text-slate-100 tabular-nums">{data.current.usAqi}</div>
                </div>
              )}
              {data.grapStage !== null && (
                <div className="glass-chip p-3">
                  <div className="text-[9px] font-bold uppercase tracking-widest text-slate-500">
                    {T.dashboard.grapStage}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-sm font-black text-orange-300">
                    <Flame className="h-3.5 w-3.5" /> {data.grapStage}
                  </div>
                </div>
              )}
            </div>

            <div className="glass-chip p-3.5">
              <div className="text-[9px] font-bold uppercase tracking-widest text-slate-500">
                {T.dashboard.healthImpact}
              </div>
              <p className="mt-1 text-[13px] font-medium leading-relaxed text-slate-200">
                {lang === 'hi' ? cat.healthHi : cat.healthEn}
              </p>
            </div>

            <div>
              <AqiScaleLegend />
            </div>
          </div>
        </div>
      </TiltCard>

      {/* Act now */}
      <section>
        <SectionHeading
          kicker={T.dashboard.actNowTitle}
          title={lang === 'hi' ? cat.labelHi : cat.labelEn}
          sub={lang === 'hi' ? cat.meaningHi : cat.meaningEn}
          icon={<Activity className="h-3.5 w-3.5" />}
          action={<ListenButton text={briefingPreview} lang={lang} T={T} compact />}
        />
        <div className="grid gap-2.5 sm:grid-cols-3">
          {(lang === 'hi' ? cat.actionsHi : cat.actionsEn).slice(0, 3).map((a, i) => (
            <motion.div
              key={a}
              initial={{ opacity: 0, x: -14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}
              className="glass-card flex items-start gap-2.5 p-3.5"
              style={{ borderColor: `${cat.color}33` }}
            >
              <span
                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-black"
                style={{ background: `${cat.color}22`, color: cat.color }}
              >
                {i + 1}
              </span>
              <p className="text-[13px] font-medium leading-snug text-slate-200">{a}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Pollutants */}
      <section>
        <SectionHeading
          kicker={T.common.liveData}
          title={T.dashboard.pollutantsTitle}
          sub={T.dashboard.pollutantsNote}
          icon={<Activity className="h-3.5 w-3.5" />}
        />
        <PollutantGrid data={data} lang={lang} T={T} />
      </section>

      {/* Weather fusion */}
      <section>
        <SectionHeading
          kicker="LIVE WEATHER"
          title={T.dashboard.weatherTitle}
          sub={T.common.dataSource}
          icon={<Activity className="h-3.5 w-3.5" />}
          action={
            <button
              onClick={onViewForecast}
              className="glass-chip px-3 py-1.5 text-[11px] font-bold text-teal-300 transition-colors hover:text-teal-200"
            >
              {T.dashboard.viewFull}
            </button>
          }
        />
        <div className="space-y-3">
          <WeatherNow data={data} lang={lang} T={T} />
          <InversionMeter data={data} lang={lang} T={T} />
        </div>
      </section>

      {/* Timeline */}
      <section>
        <SectionHeading
          kicker="AQI TIMELINE"
          title={T.dashboard.chartTitle}
          sub={`${T.dashboard.chartPast} → ${T.dashboard.chartNext}`}
          icon={<Activity className="h-3.5 w-3.5" />}
        />
        <div className="glass-card p-4">
          <div className="h-56 sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeline} margin={{ top: 8, right: 6, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="aqiFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={cat.color} stopOpacity={0.45} />
                    <stop offset="100%" stopColor={cat.color} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" tickLine={false} axisLine={false} interval={4} />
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
                  fill="url(#aqiFill)"
                  dot={false}
                  activeDot={{ r: 4, fill: cat.color, stroke: '#fff', strokeWidth: 1.5 }}
                />
                <ReferenceLine x={nowIso.slice(11, 13)} stroke="rgba(255,255,255,0.35)" strokeDasharray="3 3" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          {/* Safest window */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {best ? (
              <>
                <span className="glass-chip px-3 py-1.5 text-[11px] font-bold text-emerald-300">
                  {T.dashboard.bestWindowNow}: {best.start.slice(11, 16)}–{best.end.slice(11, 16)}
                </span>
                <span className="text-[11px] text-slate-500">
                  PM2.5 ≈ {Math.round(best.avgPm25)} µg/m³
                </span>
              </>
            ) : (
              <span className="text-[11px] font-semibold text-amber-300/90">{T.dashboard.bestWindowNone}</span>
            )}
          </div>
        </div>
      </section>

      {/* Metro race */}
      {cities && cities.length > 0 && (
        <section>
          <MetroRace cities={cities} T={T} />
        </section>
      )}

      {/* 5-day outlook */}
      <section>
        <SectionHeading
          kicker="5-DAY"
          title={T.forecast.dailyTitle}
          sub={T.forecast.dailySub}
          icon={<Activity className="h-3.5 w-3.5" />}
        />
        <DailyWeatherCards data={data} lang={lang} T={T} />
      </section>

      {/* Source note */}
      <p className="px-2 pb-2 text-center text-[10px] leading-relaxed text-slate-500">
        {T.common.sourceNote}
      </p>
    </div>
  )
}
