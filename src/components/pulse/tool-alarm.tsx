'use client'

// VayuPulse AI — Tool: AQI Alert Guard.
// Set your personal danger line; the guard watches the live AQI + the
// 72h forecast and tells you exactly when the line gets crossed.

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { BellRing, ShieldCheck, Siren, TriangleAlert } from 'lucide-react'
import { getAqiCategory } from '@/lib/aqi'
import type { AqiData } from '@/lib/types'
import type { UiText } from '@/lib/ui-text'
import { useAppStore } from '@/store/use-app'
import { ListenButton } from './audio'

export function AlarmTool({ data, lang, T }: { data: AqiData | undefined; lang: 'hi' | 'en'; T: UiText }) {
  const threshold = useAppStore((s) => s.alertThreshold)
  const setThreshold = useAppStore((s) => s.setAlertThreshold)

  const aqi = data?.current.aqi ?? null
  const cat = getAqiCategory(aqi)
  const status = useMemo(() => {
    if (aqi === null) return 'unknown' as const
    if (aqi >= threshold) return 'alarm' as const
    if (aqi >= threshold * 0.82) return 'warn' as const
    return 'safe' as const
  }, [aqi, threshold])

  /* Forecast crossings (up past / down below the line) */
  const crossings = useMemo(() => {
    if (!data) return []
    const out: { time: string; dir: 'up' | 'down'; aqi: number }[] = []
    let prev: number | null = null
    for (const h of data.hourly.slice(0, 72)) {
      if (prev !== null) {
        if (prev < threshold && h.aqi >= threshold) out.push({ time: h.time, dir: 'up', aqi: h.aqi })
        if (prev >= threshold && h.aqi < threshold) out.push({ time: h.time, dir: 'down', aqi: h.aqi })
      }
      prev = h.aqi
    }
    return out
  }, [data, threshold])

  const thresholdCat = getAqiCategory(threshold)
  const actions = lang === 'hi' ? thresholdCat.actionsHi : thresholdCat.actionsEn

  const statusText =
    status === 'alarm'
      ? `${T.alarm.statusAlarm}: AQI ${aqi} / ${threshold}`
      : status === 'warn'
        ? `${T.alarm.statusWarn}: AQI ${aqi} / ${threshold}`
        : `${T.alarm.statusSafe}: AQI ${aqi} / ${threshold}`

  const voice =
    lang === 'hi'
      ? `अलर्ट गार्ड. आपकी लाइन एक्यूआई ${threshold} है. अभी एक्यूआई ${aqi ?? 'पता नहीं'} है. ${status === 'alarm' ? T.alarm.statusAlarm : status === 'warn' ? T.alarm.statusWarn : T.alarm.statusSafe}. ${crossings.length > 0 ? `अगले 72 घंटे में ${crossings[0].time.slice(11, 16)} बजे आपकी लाइन ${crossings[0].dir === 'up' ? 'ऊपर जाएगी' : 'नीचे आएगी'}.` : T.alarm.noCross}`
      : `Alert guard. Your line is AQI ${threshold}. Right now the AQI is ${aqi ?? 'unknown'}. ${status === 'alarm' ? T.alarm.statusAlarm : status === 'warn' ? T.alarm.statusWarn : T.alarm.statusSafe}. ${crossings.length > 0 ? `In the next 72 hours your line will be crossed ${crossings[0].dir === 'up' ? 'upward' : 'downward'} around ${crossings[0].time.slice(11, 16)}.` : T.alarm.noCross}`

  if (!data) return null

  const statusColor = status === 'alarm' ? '#ef4444' : status === 'warn' ? '#f59e0b' : '#22c55e'
  const StatusIcon = status === 'alarm' ? Siren : status === 'warn' ? TriangleAlert : ShieldCheck

  return (
    <div className="space-y-4">
      {/* Status card */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className={`glass-card p-5 ${status === 'alarm' ? 'emergency-pulse' : ''}`}
        style={{ boxShadow: `0 24px 56px -26px ${statusColor}77, inset 0 1px 0 rgba(255,255,255,0.09)` }}
      >
        <div className="flex items-center gap-4">
          <motion.span
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl"
            style={{
              background: `radial-gradient(circle at 32% 28%, ${statusColor}44, rgba(6,14,26,0.9))`,
              border: `1px solid ${statusColor}66`,
              boxShadow: `0 0 26px -6px ${statusColor}aa`,
            }}
            animate={status === 'warn' ? { scale: [1, 1.06, 1] } : {}}
            transition={{ duration: 1.6, repeat: Infinity }}
          >
            <StatusIcon className="h-6 w-6" style={{ color: statusColor }} />
          </motion.span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-black uppercase tracking-[0.22em]" style={{ color: statusColor }}>
              {T.alarm.nowVsLine}
            </p>
            <p className="mt-0.5 text-2xl font-black tabular-nums text-slate-100">
              {aqi ?? '—'} <span className="text-slate-500">/ {threshold}</span>
            </p>
          </div>
          <ListenButton text={voice} lang={lang} T={T} compact />
        </div>
        <p className="mt-2 text-[13px] font-bold" style={{ color: statusColor }}>
          {statusText}
        </p>
      </motion.div>

      {/* Threshold slider */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-teal-300/90">{T.alarm.threshold}</p>
          <span
            className="glass-chip px-3 py-1 text-sm font-black tabular-nums"
            style={{ color: thresholdCat.color, borderColor: `${thresholdCat.color}55` }}
          >
            AQI {threshold}
          </span>
        </div>
        <input
          type="range"
          min={50}
          max={500}
          step={10}
          value={threshold}
          onChange={(e) => setThreshold(Number(e.target.value))}
          className="alarm-slider mt-4 w-full"
          aria-label={T.alarm.threshold}
        />
        <div className="mt-2 flex justify-between text-[10px] font-bold text-slate-500">
          <span>50</span>
          <span>200</span>
          <span>350</span>
          <span>500</span>
        </div>
        <p className="mt-2 text-[11px] font-semibold" style={{ color: thresholdCat.color }}>
          {lang === 'hi' ? thresholdCat.labelHi : thresholdCat.labelEn} · {lang === 'hi' ? thresholdCat.meaningHi : thresholdCat.meaningEn}
        </p>
      </div>

      {/* Forecast crossings */}
      <div className="glass-card p-4">
        <div className="mb-2.5 flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-teal-300/90">
          <BellRing className="h-3.5 w-3.5" />
          {lang === 'hi' ? 'अगले 72 घंटे' : 'Next 72 hours'}
        </div>
        {crossings.length === 0 ? (
          <p className="text-[13px] font-medium leading-relaxed text-emerald-300">{T.alarm.noCross}</p>
        ) : (
          <ul className="space-y-2">
            {crossings.slice(0, 4).map((c, i) => (
              <motion.li
                key={`${c.time}-${c.dir}`}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.04] px-3 py-2"
              >
                <span className="flex items-center gap-2 text-[12px] font-bold text-slate-200">
                  {c.dir === 'up' ? (
                    <Siren className="h-3.5 w-3.5 shrink-0 text-red-400" />
                  ) : (
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  )}
                  {c.time.slice(5, 10)} · {c.time.slice(11, 16)}
                </span>
                <span
                  className="text-[11px] font-black"
                  style={{ color: c.dir === 'up' ? '#f87171' : '#34d399' }}
                >
                  {c.dir === 'up' ? T.alarm.crossUp : T.alarm.crossDown} · AQI {c.aqi}
                </span>
              </motion.li>
            ))}
          </ul>
        )}
      </div>

      {/* Action plan */}
      <div className="glass-card p-4">
        <p className="mb-2.5 text-[10px] font-black uppercase tracking-[0.2em] text-teal-300/90">{T.alarm.actionTitle}</p>
        <div className="grid gap-2">
          {actions.slice(0, 3).map((a, i) => (
            <motion.div
              key={a}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06 }}
              className="flex items-start gap-2.5 rounded-xl bg-white/[0.04] p-2.5"
            >
              <span
                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-black"
                style={{ background: `${thresholdCat.color}22`, color: thresholdCat.color }}
              >
                {i + 1}
              </span>
              <p className="text-[12.5px] font-medium leading-snug text-slate-200">{a}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
