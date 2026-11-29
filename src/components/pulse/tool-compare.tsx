'use client'

// VayuPulse AI — Tool: City Compare.
// Live CPCB AQI of up to 4 picked cities side by side, ranked bars,
// best/worst callouts, delta vs your city — with an AI voice readout.

import { motion } from 'framer-motion'
import { Check, Crown, Plus, Trash2, TriangleAlert } from 'lucide-react'
import { getAqiCategory } from '@/lib/aqi'
import { CITIES } from '@/lib/cities'
import type { CityAqi } from '@/lib/types'
import type { UiText } from '@/lib/ui-text'
import { useAppStore } from '@/store/use-app'
import { AqiRingBadge } from './gauge'
import { ListenButton } from './audio'

export function CompareTool({
  cities,
  lang,
  T,
}: {
  cities: CityAqi[] | undefined
  lang: 'hi' | 'en'
  T: UiText
}) {
  const myCityId = useAppStore((s) => s.cityId)
  const compareCityIds = useAppStore((s) => s.compareCityIds)
  const toggleCompareCity = useAppStore((s) => s.toggleCompareCity)
  const clearCompareCities = useAppStore((s) => s.clearCompareCities)

  const aqiOf = (id: string): number | null => cities?.find((c) => c.id === id)?.aqi ?? null
  const pmOf = (id: string): number | null => cities?.find((c) => c.id === id)?.pm25 ?? null

  const shown = [myCityId, ...compareCityIds.filter((id) => id !== myCityId)]
  const maxAqi = Math.max(...shown.map((id) => aqiOf(id) ?? 0), 1)

  const ranked = [...shown].sort((a, b) => (aqiOf(a) ?? 999) - (aqiOf(b) ?? 999))
  const bestId = ranked[0]
  const worstId = ranked[ranked.length - 1]
  const myAqi = aqiOf(myCityId)

  const voiceText = shown
    .map((id) => {
      const city = CITIES.find((c) => c.id === id)
      const aqi = aqiOf(id)
      if (!city) return ''
      const cat = getAqiCategory(aqi)
      const name = lang === 'hi' ? city.nameHi : city.nameEn
      return lang === 'hi'
        ? `${name} में एक्यूआई ${aqi ?? 'पता नहीं'}, यानी ${cat.labelHi}`
        : `${name} at AQI ${aqi ?? 'unknown'}, which is ${cat.labelEn}`
    })
    .filter(Boolean)
    .join('. ')

  const bestName = bestId ? (lang === 'hi' ? (CITIES.find((c) => c.id === bestId)?.nameHi ?? '') : (CITIES.find((c) => c.id === bestId)?.nameEn ?? '')) : ''
  const bestLine =
    bestId && bestName
      ? lang === 'hi'
        ? `सबसे साफ़ हवा इनमें ${bestName} की है।`
        : `The cleanest air among these is in ${bestName}.`
      : ''

  return (
    <div className="space-y-4">
      {/* Picker */}
      <div className="glass-card p-4">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-teal-300/90">
            {T.compare.pick}
          </p>
          {compareCityIds.length > 0 && (
            <button
              onClick={clearCompareCities}
              className="glass-chip inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold text-slate-400 transition-colors hover:text-red-300"
            >
              <Trash2 className="h-3 w-3" /> {T.compare.clear}
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
          {CITIES.slice(0, 24).map((c) => {
            const picked = compareCityIds.includes(c.id)
            const full = compareCityIds.length >= 4 && !picked
            return (
              <button
                key={c.id}
                onClick={() => toggleCompareCity(c.id)}
                disabled={full}
                aria-pressed={picked}
                className={`glass-chip flex items-center justify-between gap-1.5 px-2.5 py-1.5 text-[11px] font-bold transition-all active:scale-95 ${
                  picked ? 'text-teal-300' : full ? 'text-slate-600' : 'text-slate-300 hover:text-teal-200'
                }`}
                style={picked ? { borderColor: 'rgba(45,212,191,0.5)' } : undefined}
              >
                <span className="truncate">{lang === 'hi' ? c.nameHi : c.nameEn}</span>
                {picked ? <Check className="h-3 w-3 shrink-0" /> : <Plus className="h-3 w-3 shrink-0 opacity-60" />}
              </button>
            )
          })}
        </div>
      </div>

      {/* Side-by-side cards */}
      <div className="grid gap-3 sm:grid-cols-2">
        {shown.map((id, i) => {
          const city = CITIES.find((c) => c.id === id)
          const aqi = aqiOf(id)
          const pm25 = pmOf(id)
          const cat = getAqiCategory(aqi)
          const isMine = id === myCityId
          const delta = aqi !== null && myAqi !== null ? aqi - myAqi : null
          return (
            <motion.div
              key={id}
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: i * 0.06, type: 'spring', stiffness: 140, damping: 17 }}
              className="glass-card relative p-4"
              style={{ boxShadow: `0 18px 44px -22px ${cat.color}66, inset 0 1px 0 rgba(255,255,255,0.09)` }}
            >
              {id === bestId && (
                <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-emerald-300">
                  <Crown className="h-3 w-3" /> {T.compare.best}
                </span>
              )}
              {id === worstId && ranked.length > 1 && (
                <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-red-400/15 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-red-300">
                  <TriangleAlert className="h-3 w-3" /> {T.compare.worst}
                </span>
              )}
              <div className="flex items-center gap-3">
                <AqiRingBadge aqi={aqi} size={52} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-black text-slate-100">
                    {city ? (lang === 'hi' ? city.nameHi : city.nameEn) : id}
                  </p>
                  <p className="text-[10px] font-semibold text-slate-500">
                    {isMine ? T.compare.vsMine.replace('vs', '★') : city?.regionEn}
                  </p>
                  <p className="mt-0.5 text-[11px] font-bold" style={{ color: cat.color }}>
                    {lang === 'hi' ? cat.labelHi : cat.labelEn} · PM2.5 {pm25 !== null ? Math.round(pm25) : '—'}
                  </p>
                </div>
              </div>
              {/* Ranked bar */}
              <div className="relative mt-3 h-2.5 overflow-hidden rounded-full bg-white/[0.06]">
                <motion.div
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{ background: `linear-gradient(90deg, ${cat.color}77, ${cat.color})`, boxShadow: `0 0 12px ${cat.color}aa` }}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(6, ((aqi ?? 0) / maxAqi) * 100)}%` }}
                  transition={{ type: 'spring', stiffness: 60, damping: 18 }}
                />
              </div>
              {delta !== null && !isMine && (
                <p
                  className={`mt-2 text-[11px] font-bold ${
                    delta < -12 ? 'text-emerald-300' : delta > 12 ? 'text-red-300' : 'text-slate-400'
                  }`}
                >
                  {T.compare.vsMine}:{' '}
                  {delta < -12
                    ? `${Math.abs(delta)} ${T.compare.cleaner}`
                    : delta > 12
                      ? `${Math.abs(delta)} ${T.compare.dirtier}`
                      : T.compare.same}
                </p>
              )}
            </motion.div>
          )
        })}
      </div>

      {/* Voice readout */}
      {voiceText && (
        <div className="glass-card flex flex-wrap items-center justify-between gap-3 p-4">
          <p className="text-[12px] font-semibold text-slate-300">{bestLine}</p>
          <ListenButton text={`${voiceText}. ${bestLine}`} lang={lang} T={T} />
        </div>
      )}
    </div>
  )
}
