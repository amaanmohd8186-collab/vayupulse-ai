'use client'

// VayuPulse AI — 3D AQI gauge (layered SVG dial with glowing progress arc,
// orbit cursor, CPCB scale ticks), pollutant orb cards, metro AQI race strip.

import { motion } from 'framer-motion'
import { Gauge, Trophy } from 'lucide-react'
import { AQI_CATEGORIES, getAqiCategory, POLLUTANT_LABELS, type CategoryKey, type PollutantKey } from '@/lib/aqi'
import type { AqiData, CityAqi } from '@/lib/types'
import type { UiText } from '@/lib/ui-text'
import { cn } from '@/lib/utils'
import { Counter, TiltCard } from './fx'

/* ------------------------------------------------------------------ */
/* 3D AQI Gauge                                                        */
/* ------------------------------------------------------------------ */

const START_ANGLE = 135 // degrees
const SWEEP = 270

function polar(cx: number, cy: number, r: number, angleDeg: number): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}

export function AqiGauge3D({ aqi, T }: { aqi: number; T: UiText }) {
  const cat = getAqiCategory(aqi)
  const pct = Math.min(1, Math.max(0.004, aqi / 500))
  const cursorAngle = START_ANGLE + pct * SWEEP
  const cur = polar(130, 130, 100, cursorAngle)

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[340px]" role="img" aria-label={`AQI ${aqi} ${cat.labelEn}`}>
      {/* Breathing halo */}
      <div
        className="breathe absolute inset-4 rounded-full"
        style={{ boxShadow: `0 0 90px -18px ${cat.color}66, 0 0 160px -30px ${cat.color}55` }}
        aria-hidden="true"
      />
      <svg viewBox="0 0 260 260" className="relative h-full w-full drop-shadow-[0_24px_36px_rgba(0,0,0,0.6)]">
        <defs>
          <radialGradient id="gauge-face" cx="50%" cy="38%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.10)" />
            <stop offset="55%" stopColor="rgba(255,255,255,0.03)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.42)" />
          </radialGradient>
          <linearGradient id="gauge-bezel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.32)" />
            <stop offset="42%" stopColor="rgba(140,170,205,0.10)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.16)" />
          </linearGradient>
          <filter id="glow-arc" x="-40%" y="-40%" width="180%" height="180%">
            <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor={cat.color} floodOpacity="0.9" />
          </filter>
        </defs>

        {/* Bezel rings (3D depth) */}
        <circle cx="130" cy="130" r="126" fill="none" stroke="url(#gauge-bezel)" strokeWidth="2.5" />
        <circle cx="130" cy="130" r="119" fill="none" stroke="rgba(0,0,0,0.55)" strokeWidth="7" />
        <circle cx="130" cy="130" r="112" fill="url(#gauge-face)" />

        {/* CPCB scale base arc */}
        <circle
          cx="130"
          cy="130"
          r="100"
          fill="none"
          stroke="rgba(255,255,255,0.07)"
          strokeWidth="13"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray="75 100"
          transform="rotate(135 130 130)"
        />

        {/* Faint category ticks on the outer rim */}
        {AQI_CATEGORIES.map((c) => {
          const a = START_ANGLE + (c.min / 500) * SWEEP
          const p1 = polar(130, 130, 107, a)
          const p2 = polar(130, 130, 114, a)
          return (
            <line
              key={c.key}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke={c.color}
              strokeOpacity="0.65"
              strokeWidth="2"
              strokeLinecap="round"
            />
          )
        })}

        {/* Progress arc — spring-animated */}
        <motion.circle
          cx="130"
          cy="130"
          r="100"
          fill="none"
          stroke={cat.color}
          strokeWidth="13"
          strokeLinecap="round"
          filter="url(#glow-arc)"
          pathLength={100}
          initial={{ strokeDasharray: '0 100' }}
          animate={{ strokeDasharray: `${pct * 75} 100` }}
          transition={{ type: 'spring', stiffness: 38, damping: 15 }}
          transform="rotate(135 130 130)"
        />

        {/* Inner dashed depth ring */}
        <circle
          cx="130"
          cy="130"
          r="80"
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="1"
          strokeDasharray="1 7"
          className="spin-slow"
          style={{ transformOrigin: '130px 130px' }}
        />

        {/* Orbit cursor */}
        <motion.g
          initial={{ x: polar(130, 130, 100, START_ANGLE).x, y: polar(130, 130, 100, START_ANGLE).y, opacity: 0 }}
          animate={{ x: cur.x, y: cur.y, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 38, damping: 15 }}
        >
          <circle r="10" fill={cat.color} opacity="0.25" />
          <circle r="4.5" fill="#ffffff" stroke={cat.color} strokeWidth="2.5" />
        </motion.g>

        {/* Center readout label */}
        <text x="130" y="90" textAnchor="middle" fill="rgba(190,214,240,0.75)" fontSize="10.5" fontWeight="700" letterSpacing="2.4">
          CPCB AQI
        </text>
      </svg>
      {/* Animated counter (HTML overlay) */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[56px] font-black leading-none tabular-nums sm:text-[64px]"
        style={{ color: cat.color, textShadow: `0 0 24px ${cat.color}bb, 0 0 64px ${cat.color}55` }}
      >
        <Counter value={aqi} />
      </div>
      {/* Category chip under the number */}
      <div className="absolute left-1/2 top-[64%] -translate-x-1/2">
        <span
          className="glass-chip inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold"
          style={{ color: cat.color, borderColor: `${cat.color}55`, boxShadow: `0 0 20px -6px ${cat.color}88` }}
        >
          {cat.labelEn} · {cat.labelHi}
        </span>
      </div>
      <div className="absolute bottom-[4%] left-1/2 w-full -translate-x-1/2 px-6 text-center">
        <p className="text-[10px] font-medium tracking-wide text-slate-500">{T.dashboard.cpcbScale}</p>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Pollutant orb cards                                                 */
/* ------------------------------------------------------------------ */

const LIMITS: Record<PollutantKey, { who: number; cpcb: number; unit: string }> = {
  pm25: { who: 15, cpcb: 60, unit: 'µg/m³' },
  pm10: { who: 45, cpcb: 100, unit: 'µg/m³' },
  no2: { who: 25, cpcb: 80, unit: 'µg/m³' },
  so2: { who: 40, cpcb: 80, unit: 'µg/m³' },
  o3: { who: 100, cpcb: 100, unit: 'µg/m³' },
  co: { who: 4, cpcb: 4, unit: 'mg/m³' },
}

const POLLUTANT_ICONS: Record<PollutantKey, string> = {
  pm25: 'PM2.5',
  pm10: 'PM10',
  no2: 'NO₂',
  so2: 'SO₂',
  o3: 'O₃',
  co: 'CO',
}

export function PollutantGrid({ data, lang, T }: { data: AqiData; lang: 'hi' | 'en'; T: UiText }) {
  const r = data.current.readings
  const values: Record<PollutantKey, number | null> = {
    pm25: r.pm25,
    pm10: r.pm10,
    no2: r.no2,
    so2: r.so2,
    o3: r.o3,
    co: r.coUgm3 === null ? null : r.coUgm3 / 1000,
  }
  const keys = Object.keys(LIMITS) as PollutantKey[]

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {keys.map((key, i) => {
        const v = values[key]
        const lim = LIMITS[key]
        const labels = POLLUTANT_LABELS[key]
        const sub = data.current.subIndices[key] ?? null
        const cat = sub !== null ? getAqiCategory(sub) : null
        const color = cat?.color ?? '#64748b'
        const valPct = v === null ? 0 : Math.min(100, (v / (lim.cpcb * 1.2)) * 100)
        const whoPct = (lim.who / (lim.cpcb * 1.2)) * 100
        return (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: i * 0.06, type: 'spring', stiffness: 120, damping: 16 }}
          >
            <TiltCard maxDeg={9} className="glass-card h-full p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[13px] font-extrabold tracking-wide text-slate-100">
                    {POLLUTANT_ICONS[key]}
                  </div>
                  <div className="mt-0.5 text-[10px] leading-tight text-slate-500">
                    {lang === 'hi' ? labels.hi : labels.en}
                  </div>
                </div>
                <span
                  className="glass-chip px-2 py-0.5 text-[10px] font-bold tabular-nums"
                  style={{ color, borderColor: `${color}44` }}
                >
                  AQI {sub ?? '—'}
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span
                  className="text-[26px] font-black leading-none tabular-nums"
                  style={{ color, textShadow: `0 0 22px ${color}55` }}
                >
                  {v === null ? '—' : key === 'co' ? v.toFixed(1) : Math.round(v)}
                </span>
                <span className="text-[10px] font-medium text-slate-500">{lim.unit}</span>
              </div>
              {/* Live value bar with WHO + CPCB ticks */}
              <div className="relative mt-3 h-2 overflow-hidden rounded-full bg-white/[0.06]">
                <motion.div
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{ background: `linear-gradient(90deg, ${color}66, ${color})`, boxShadow: `0 0 12px ${color}99` }}
                  initial={{ width: 0 }}
                  animate={{ width: `${valPct}%` }}
                  transition={{ type: 'spring', stiffness: 60, damping: 18 }}
                />
                {/* WHO tick */}
                <div
                  className="absolute inset-y-0 w-px bg-white/45"
                  style={{ left: `${whoPct}%` }}
                  title={T.dashboard.whoSafe}
                />
              </div>
              <div className="mt-1.5 flex justify-between text-[9px] font-semibold text-slate-500">
                <span>
                  {T.dashboard.whoSafe} {lim.who}
                </span>
                <span>
                  {T.dashboard.cpcbLimit} {lim.cpcb}
                </span>
              </div>
            </TiltCard>
          </motion.div>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Metro AQI race strip (marquee)                                     */
/* ------------------------------------------------------------------ */

const RACE_CITY_IDS = ['delhi', 'gurugram', 'noida', 'mumbai', 'kolkata', 'chennai', 'bengaluru', 'hyderabad', 'lucknow', 'patna', 'jaipur', 'kanpur']

export function MetroRace({ cities, T }: { cities: CityAqi[]; T: UiText }) {
  const race = RACE_CITY_IDS.map((id) => cities.find((c) => c.id === id)).filter(
    (c): c is CityAqi => !!c && c.aqi !== null,
  )
  if (race.length === 0) return null

  const strip = [...race, ...race]
  return (
    <div className="glass-card overflow-hidden p-4">
      <div className="mb-3 flex items-center gap-2">
        <Trophy className="h-4 w-4 text-amber-300" />
        <span className="text-sm font-bold text-slate-100">{T.dashboard.raceTitle}</span>
        <span className="ml-auto flex items-center gap-1.5 text-[10px] text-slate-500">
          <span className="ping-dot inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
          {T.dashboard.raceNote}
        </span>
      </div>
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#0a0f1c] to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#0a0f1c] to-transparent" />
        <div className="marquee-track gap-2.5">
          {strip.map((c, i) => {
            const cat = getAqiCategory(c.aqi ?? 0)
            return (
              <span
                key={`${c.id}-${i}`}
                className="glass-chip inline-flex shrink-0 items-center gap-2 px-3 py-1.5 text-xs font-bold"
              >
                <span className="text-slate-300">{c.nameEn}</span>
                <span className="tabular-nums" style={{ color: cat.color, textShadow: `0 0 12px ${cat.color}88` }}>
                  {c.aqi}
                </span>
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: cat.color, boxShadow: `0 0 8px ${cat.color}` }} />
              </span>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Category scale legend                                               */
/* ------------------------------------------------------------------ */

export function AqiScaleLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
      {AQI_CATEGORIES.map((c) => (
        <span key={c.key} className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-slate-400">
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: c.color, boxShadow: `0 0 8px ${c.color}` }}
          />
          {c.min}–{c.max === 500 ? '500' : c.max - 1}
        </span>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* AQI ring badge (used in lists)                                      */
/* ------------------------------------------------------------------ */

export function AqiRingBadge({ aqi, size = 44 }: { aqi: number | null; size?: number }) {
  const cat = getAqiCategory(aqi ?? 0)
  return (
    <span
      className={cn('relative inline-flex items-center justify-center rounded-full font-black tabular-nums')}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.3,
        color: cat.color,
        background: `radial-gradient(circle at 35% 30%, ${cat.color}30, rgba(0,0,0,0.35))`,
        border: `1.5px solid ${cat.color}77`,
        boxShadow: `0 0 16px -4px ${cat.color}99, inset 0 0 12px -6px ${cat.color}aa`,
      }}
    >
      {aqi ?? '—'}
    </span>
  )
}

export function categoryGlowClass(key: CategoryKey | null | undefined): string {
  return key ? `glow-${key}` : ''
}

export { Gauge }
