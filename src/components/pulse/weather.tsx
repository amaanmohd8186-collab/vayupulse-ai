'use client'

// VayuPulse AI — Weather fusion: live weather now, winter inversion meter
// (the science behind smog trapping), hourly + 5-day real forecasts.

import { motion } from 'framer-motion'
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudRain,
  CloudSnow,
  Droplets,
  Moon,
  Sun,
  Sunrise,
  Sunset,
  Thermometer,
  Wind,
  Zap,
} from 'lucide-react'
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { AqiData, WeatherDailyPoint } from '@/lib/types'
import type { UiText } from '@/lib/ui-text'
import { TiltCard } from './fx'

/* ---------------- WMO code → icon + bilingual label ---------------- */

export function weatherVisual(code: number | null, isDay = true) {
  const c = code ?? 0
  if (c === 0) return { Icon: isDay ? Sun : Moon, hi: 'साफ़ आसमान', en: 'Clear sky' }
  if (c <= 3) return { Icon: Cloud, hi: 'बादल छाए', en: 'Partly cloudy' }
  if (c === 45 || c === 48) return { Icon: CloudFog, hi: 'कोहरा', en: 'Fog' }
  if (c >= 51 && c <= 57) return { Icon: CloudDrizzle, hi: 'बूँदाबाँदी', en: 'Drizzle' }
  if ((c >= 61 && c <= 67) || (c >= 80 && c <= 82)) return { Icon: CloudRain, hi: 'बारिश', en: 'Rain' }
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return { Icon: CloudSnow, hi: 'बर्फ़बारी', en: 'Snow' }
  if (c >= 95) return { Icon: Zap, hi: 'आँधी-तूफ़ान', en: 'Thunderstorm' }
  return { Icon: Cloud, hi: 'बादल', en: 'Cloudy' }
}

function windLabel(kmh: number | null): string | null {
  if (kmh === null) return null
  if (kmh < 6) return 'calm'
  if (kmh < 20) return 'breeze'
  return 'strong'
}

function dirArrow(deg: number | null): string {
  if (deg === null) return '·'
  const dirs = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖']
  return dirs[Math.round(deg / 45) % 8]
}

/* ---------------- Inversion risk ---------------- */

export function inversionRisk(windKmh: number | null, tempC: number | null, humidity: number | null, isDay: boolean): number {
  // Heuristic smog-trap score 0-100: calm wind + cold + humid + night → trapped.
  if (windKmh === null) return 50
  let s = 0
  s += windKmh <= 5 ? 42 : windKmh <= 10 ? 30 : windKmh <= 18 ? 14 : 4
  if (tempC !== null) s += tempC <= 8 ? 30 : tempC <= 15 ? 22 : tempC <= 22 ? 10 : 2
  if (humidity !== null) s += humidity >= 80 ? 16 : humidity >= 60 ? 10 : 4
  s += isDay ? 0 : 12
  return Math.max(0, Math.min(100, s))
}

/* ---------------- Weather now strip ---------------- */

export function WeatherNow({ data, lang, T }: { data: AqiData; lang: 'hi' | 'en'; T: UiText }) {
  const w = data.current.weather
  const { Icon } = weatherVisual(w.weatherCode, w.isDay)
  const wl = windLabel(w.windSpeed)
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <TiltCard className="glass-card p-4" maxDeg={6}>
        <div className="flex items-center gap-2 text-slate-400">
          <Thermometer className="h-3.5 w-3.5" />
          <span className="text-[10px] font-bold uppercase tracking-wider">{T.weather.feelsLike}</span>
        </div>
        <div className="mt-2 flex items-baseline gap-1">
          <span className="text-2xl font-black text-slate-50 tabular-nums">
            {w.temp === null ? '—' : Math.round(w.temp)}°
          </span>
          <span className="text-xs text-slate-500">C</span>
        </div>
        <div className="mt-0.5 text-[11px] text-slate-400">
          {w.feelsLike === null ? '' : `${T.weather.feelsLike} ${Math.round(w.feelsLike)}°`}
        </div>
      </TiltCard>
      <TiltCard className="glass-card p-4" maxDeg={6}>
        <div className="flex items-center gap-2 text-slate-400">
          <Wind className="h-3.5 w-3.5" />
          <span className="text-[10px] font-bold uppercase tracking-wider">{T.weather.wind}</span>
        </div>
        <div className="mt-2 flex items-baseline gap-1">
          <span className="text-2xl font-black text-slate-50 tabular-nums">
            {w.windSpeed === null ? '—' : Math.round(w.windSpeed)}
          </span>
          <span className="text-xs text-slate-500">km/h {dirArrow(w.windDirection)}</span>
        </div>
        <div className="mt-0.5 text-[11px] text-slate-400">
          {wl === 'calm' ? T.weather.calm : wl === 'breeze' ? T.weather.breeze : T.weather.strong}
        </div>
      </TiltCard>
      <TiltCard className="glass-card p-4" maxDeg={6}>
        <div className="flex items-center gap-2 text-slate-400">
          <Droplets className="h-3.5 w-3.5" />
          <span className="text-[10px] font-bold uppercase tracking-wider">{T.weather.humidity}</span>
        </div>
        <div className="mt-2 flex items-baseline gap-1">
          <span className="text-2xl font-black text-slate-50 tabular-nums">
            {w.humidity === null ? '—' : Math.round(w.humidity)}
          </span>
          <span className="text-xs text-slate-500">%</span>
        </div>
      </TiltCard>
      <TiltCard className="glass-card p-4" maxDeg={6}>
        <div className="flex items-center justify-between text-slate-400">
          <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider">
            <Sun className="h-3.5 w-3.5 text-amber-300" /> {T.weather.sunrise}
          </span>
        </div>
        <div className="mt-2 text-lg font-black tabular-nums text-slate-50">
          {data.weatherDaily[0]?.sunrise ?? '—'}
        </div>
        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-400">
          <Sunset className="h-3 w-3 text-orange-400" />
          {T.weather.sunset} {data.weatherDaily[0]?.sunset ?? '—'}
        </div>
      </TiltCard>
    </div>
  )
}

/* ---------------- Inversion meter ---------------- */

export function InversionMeter({ data, lang, T }: { data: AqiData; lang: 'hi' | 'en'; T: UiText }) {
  const w = data.current.weather
  const score = inversionRisk(w.windSpeed, w.temp, w.humidity, w.isDay)
  const level = score >= 66 ? 'high' : score >= 38 ? 'med' : 'low'
  const color = level === 'high' ? '#ef4444' : level === 'med' ? '#eab308' : '#22c55e'
  const title = level === 'high' ? T.weather.invHigh : level === 'med' ? T.weather.invMed : T.weather.invLow
  const note = level === 'high' ? T.weather.invHighNote : level === 'med' ? T.weather.invMedNote : T.weather.invLowNote

  return (
    <TiltCard className="glass-card p-4" maxDeg={5}>
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-teal-300/90">{T.weather.inversionMeter}</div>
          <div className="mt-0.5 text-sm font-bold text-slate-100">{T.weather.inversion}</div>
        </div>
        <div className="text-2xl font-black tabular-nums" style={{ color, textShadow: `0 0 16px ${color}88` }}>
          {score}
        </div>
      </div>
      {/* Semi-circular risk meter */}
      <div className="mt-3 flex items-center gap-3">
        <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{ background: `linear-gradient(90deg, #22c55e, #eab308, #ef4444)` }}
            initial={{ width: 0 }}
            animate={{ width: `${score}%` }}
            transition={{ type: 'spring', stiffness: 60, damping: 16 }}
          />
        </div>
      </div>
      <div className="mt-2 text-xs font-bold" style={{ color }}>
        {title}
      </div>
      <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{note}</p>
    </TiltCard>
  )
}

/* ---------------- Weather hourly chart ---------------- */

export function WeatherHourlyChart({ data, T }: { data: AqiData; T: UiText }) {
  const pts = data.weatherHourly.slice(0, 24).map((h) => ({
    t: h.time.slice(11, 13),
    temp: h.temp,
    wind: h.wind,
  }))
  if (pts.length === 0) return null
  return (
    <div className="glass-card p-4">
      <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-teal-300/90">
        {T.weather.forecast} · 24 {T.common.hrs}
      </div>
      <div className="h-40">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={pts} margin={{ top: 6, right: 4, left: -22, bottom: 0 }}>
            <defs>
              <linearGradient id="tempFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f97316" stopOpacity={0.5} />
                <stop offset="100%" stopColor="#f97316" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <XAxis dataKey="t" tickLine={false} axisLine={false} interval={3} />
            <YAxis tickLine={false} axisLine={false} width={38} />
            <Tooltip
              contentStyle={{
                background: 'rgba(10, 15, 28, 0.92)',
                border: '1px solid rgba(148,184,220,0.2)',
                borderRadius: 12,
                fontSize: 12,
              }}
              labelFormatter={(l) => `${l}:00`}
            />
            <Area type="monotone" dataKey="temp" stroke="#fb923c" strokeWidth={2.5} fill="url(#tempFill)" name="°C" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

/* ---------------- 5-day weather cards ---------------- */

export function DailyWeatherCards({ data, lang, T }: { data: AqiData; lang: 'hi' | 'en'; T: UiText }) {
  const days: WeatherDailyPoint[] = data.weatherDaily.slice(0, 5)
  const dayNames = lang === 'hi' ? ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {days.map((d, i) => {
        const { Icon } = weatherVisual(d.weatherCode, true)
        const aqiOfDay = data.daily.find((x) => x.date === d.date)
        return (
          <motion.div
            key={d.date}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05, type: 'spring', stiffness: 130, damping: 16 }}
            className="glass-card p-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-300">
                {i === 0
                  ? lang === 'hi'
                    ? 'आज'
                    : 'Today'
                  : dayNames[new Date(`${d.date}T12:00:00`).getDay()]}
              </span>
              <Icon className="h-4 w-4 text-sky-300/80" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-xl font-black text-slate-50 tabular-nums">
                {d.tMax === null ? '—' : Math.round(d.tMax)}°
              </span>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                {d.tMin === null ? '' : `${Math.round(d.tMin)}°`}
              </span>
            </div>
            {aqiOfDay && (
              <div className="mt-2 flex items-center gap-1.5 text-[11px] font-bold text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                AQI {aqiOfDay.maxAqi} · PM2.5 {aqiOfDay.avgPm25}
              </div>
            )}
          </motion.div>
        )
      })}
    </div>
  )
}
