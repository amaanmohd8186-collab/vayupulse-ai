'use client'

// VayuPulse AI — Tool: Dust & UV Radar.
// Live dust (µg/m³), UV index and aerosol optical depth (haze thickness)
// from the CAMS model, with a 24h dual chart and AI voice readout.

import { motion } from 'framer-motion'
import { CloudSun, Eye, Layers, Sun } from 'lucide-react'
import { Area, AreaChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { AqiData } from '@/lib/types'
import type { UiText } from '@/lib/ui-text'
import { ListenButton } from './audio'
import { SectionHeading } from './fx'

function uvBand(uv: number | null, T: UiText): { label: string; color: string; frac: number } {
  if (uv === null) return { label: T.common.noData, color: '#64748b', frac: 0 }
  if (uv < 3) return { label: T.radar.uvLow, color: '#22c55e', frac: uv / 12 }
  if (uv < 6) return { label: T.radar.uvModerate, color: '#eab308', frac: uv / 12 }
  if (uv < 8) return { label: T.radar.uvHigh, color: '#f97316', frac: uv / 12 }
  if (uv < 11) return { label: T.radar.uvVeryHigh, color: '#ef4444', frac: uv / 12 }
  return { label: T.radar.uvExtreme, color: '#a855f7', frac: 1 }
}

function dustBand(dust: number | null, T: UiText): { label: string; color: string; frac: number } {
  if (dust === null) return { label: T.common.noData, color: '#64748b', frac: 0 }
  if (dust < 20) return { label: T.radar.dustLow, color: '#22c55e', frac: dust / 120 }
  if (dust < 80) return { label: T.radar.dustMed, color: '#eab308', frac: dust / 120 }
  return { label: T.radar.dustHigh, color: '#ef4444', frac: Math.min(1, dust / 120) }
}

function aodBand(aod: number | null, T: UiText): { frac: number; label: string } {
  if (aod === null) return { frac: 0, label: T.common.noData }
  const frac = Math.min(1, aod / 1.2)
  const label = aod < 0.15 ? T.radar.aodThin : aod < 0.7 ? T.radar.uvModerate : T.radar.aodThick
  return { frac, label }
}

export function RadarTool({ data, lang, T }: { data: AqiData | undefined; lang: 'hi' | 'en'; T: UiText }) {
  if (!data) return null
  const uv = data.current.uv
  const dust = data.current.dust
  const aod = data.current.aod
  const u = uvBand(uv, T)
  const d = dustBand(dust, T)
  const a = aodBand(aod, T)

  const chart = data.hourly
    .slice(0, 24)
    .map((h) => ({
      t: h.time.slice(11, 16),
      dust: h.dust ?? null,
      uv: h.uv !== null && h.uv !== undefined ? Math.round(h.uv * 10) / 10 : null,
    }))

  const voice =
    lang === 'hi'
      ? `धूल और यूवी रडार. धूल अभी ${dust !== null ? Math.round(dust) : 'पता नहीं'} माइक्रोग्राम प्रति क्यूबिक मीटर है, यानी ${d.label}. यूवी इंडेक्स ${uv !== null ? uv.toFixed(1) : 'पता नहीं'} है, यानी ${u.label}. ${uv !== null && uv >= 6 ? T.radar.uvAdviceHigh : ''}`
      : `Dust and UV radar. Dust is currently ${dust !== null ? Math.round(dust) : 'unknown'} micrograms per cubic metre — ${d.label}. The UV index is ${uv !== null ? uv.toFixed(1) : 'unknown'} — ${u.label}. ${uv !== null && uv >= 6 ? T.radar.uvAdviceHigh : ''}`

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <ListenButton text={voice} lang={lang} T={T} />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {/* UV */}
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-4">
          <div className="flex items-center gap-2 text-[11px] font-bold text-slate-300">
            <Sun className="h-4 w-4" style={{ color: u.color }} />
            {T.radar.uvTitle}
          </div>
          <p className="mt-2 text-3xl font-black tabular-nums" style={{ color: u.color, textShadow: `0 0 22px ${u.color}66` }}>
            {uv !== null ? uv.toFixed(1) : '—'}
          </p>
          <p className="text-[11px] font-bold" style={{ color: u.color }}>
            {u.label}
          </p>
          <div className="relative mt-2.5 h-2 overflow-hidden rounded-full bg-white/[0.06]">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{ background: 'linear-gradient(90deg, #22c55e, #eab308, #ef4444, #a855f7)' }}
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
            />
            <motion.div
              className="absolute inset-y-0 left-0 w-[3px] rounded bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]"
              initial={{ left: 0 }}
              animate={{ left: `${Math.min(97, u.frac * 100)}%` }}
              transition={{ type: 'spring', stiffness: 60, damping: 16 }}
            />
          </div>
        </motion.div>

        {/* Dust */}
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.07 }} className="glass-card p-4">
          <div className="flex items-center gap-2 text-[11px] font-bold text-slate-300">
            <Layers className="h-4 w-4" style={{ color: d.color }} />
            {T.radar.dustTitle}
          </div>
          <p className="mt-2 text-3xl font-black tabular-nums" style={{ color: d.color, textShadow: `0 0 22px ${d.color}66` }}>
            {dust !== null ? Math.round(dust) : '—'}
            <span className="ml-1 text-[10px] font-semibold text-slate-500">µg/m³</span>
          </p>
          <p className="text-[11px] font-bold" style={{ color: d.color }}>
            {d.label}
          </p>
          <div className="relative mt-2.5 h-2 overflow-hidden rounded-full bg-white/[0.06]">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{ background: `linear-gradient(90deg, ${d.color}66, ${d.color})`, boxShadow: `0 0 12px ${d.color}99` }}
              initial={{ width: 0 }}
              animate={{ width: `${Math.max(5, d.frac * 100)}%` }}
              transition={{ type: 'spring', stiffness: 60, damping: 18 }}
            />
          </div>
        </motion.div>

        {/* AOD */}
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14 }} className="glass-card p-4">
          <div className="flex items-center gap-2 text-[11px] font-bold text-slate-300">
            <Eye className="h-4 w-4 text-teal-300" />
            {T.radar.aodTitle}
          </div>
          <p className="mt-2 text-3xl font-black tabular-nums text-teal-300 text-shadow-[0_0_22px_rgba(45,212,191,0.4)]">
            {aod !== null ? aod.toFixed(2) : '—'}
          </p>
          <p className="text-[11px] font-bold text-teal-300/90">{a.label}</p>
          <div className="relative mt-2.5 h-2 overflow-hidden rounded-full bg-white/[0.06]">
            <motion.div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-teal-500/50 to-teal-300"
              initial={{ width: 0 }}
              animate={{ width: `${Math.max(5, a.frac * 100)}%` }}
              transition={{ type: 'spring', stiffness: 60, damping: 18 }}
            />
          </div>
          <p className="mt-2 text-[10px] leading-snug text-slate-500">{T.radar.aodSub}</p>
        </motion.div>
      </div>

      {/* Advice */}
      {(uv !== null && uv >= 6 ? [T.radar.uvAdviceHigh] : [T.radar.uvAdviceLow]).concat(
        dust !== null && dust >= 20 ? [T.radar.dustAdvice] : [],
      ).map((adv) => (
        <motion.div
          key={adv}
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card flex items-start gap-2.5 p-3.5"
        >
          <CloudSun className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <p className="text-[13px] font-medium leading-relaxed text-slate-200">{adv}</p>
        </motion.div>
      ))}

      {/* 24h chart */}
      <div className="glass-card p-4">
        <SectionHeading kicker="LIVE MODEL" title={T.radar.chartTitle} sub={T.radar.chartSub} />
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chart} margin={{ top: 6, right: 6, left: -14, bottom: 0 }}>
              <defs>
                <linearGradient id="dustFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f97316" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#f97316" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="uvFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#eab308" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#eab308" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,184,220,0.1)" />
              <XAxis dataKey="t" tickLine={false} axisLine={false} interval={4} />
              <YAxis tickLine={false} axisLine={false} width={42} />
              <Tooltip
                contentStyle={{
                  background: 'rgba(10, 15, 28, 0.94)',
                  border: '1px solid rgba(148,184,220,0.2)',
                  borderRadius: 12,
                  fontSize: 12,
                }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Area type="monotone" dataKey="dust" name={T.radar.dustTitle} stroke="#f97316" strokeWidth={2} fill="url(#dustFill)" dot={false} />
              <Area type="monotone" dataKey="uv" name={T.radar.uvTitle} stroke="#eab308" strokeWidth={2} fill="url(#uvFill)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
