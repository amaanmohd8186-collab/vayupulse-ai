'use client'

// VayuPulse AI — City pulse: live leaderboard of 38 Indian cities (real data,
// one batched Open-Meteo call), cleanest/most polluted highlights.

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Building2, Crown, Search, Skull, Sparkles } from 'lucide-react'
import { getAqiCategory } from '@/lib/aqi'
import type { CityAqi } from '@/lib/types'
import type { UiText } from '@/lib/ui-text'
import { cn } from '@/lib/utils'
import { SectionHeading, ShimmerBlock, TiltCard } from './fx'
import { AqiRingBadge } from './gauge'

export function CityView({
  cities,
  myCityId,
  onSelectCity,
  lang,
  T,
  updatedAt,
}: {
  cities: CityAqi[] | undefined
  myCityId: string
  onSelectCity: (id: string) => void
  lang: 'hi' | 'en'
  T: UiText
  updatedAt: string | null
}) {
  const [q, setQ] = useState('')

  const sorted = useMemo(() => {
    const list = [...(cities ?? [])].filter((c) => c.aqi !== null)
    list.sort((a, b) => (a.aqi ?? 0) - (b.aqi ?? 0))
    return list
  }, [cities])

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const list = needle
      ? sorted.filter((c) => c.nameEn.toLowerCase().includes(needle) || c.nameHi.includes(q.trim()))
      : sorted
    return list
  }, [sorted, q])

  const best = sorted[0]
  const worst = sorted[sorted.length - 1]
  const my = sorted.find((c) => c.id === myCityId)
  const myRank = my ? sorted.findIndex((c) => c.id === myCityId) + 1 : null

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-teal-300/90">
          <Building2 className="h-3.5 w-3.5" />
          {T.city.leaderboard}
        </div>
        <h2 className="mt-1 text-xl font-black leading-tight text-slate-100 sm:text-2xl">
          <span className="text-aurora">{T.city.title}</span>
        </h2>
        <p className="mt-1 text-xs text-slate-400">{T.city.subtitle}</p>
        {updatedAt && (
          <p className="mt-1 text-[10px] font-semibold text-slate-500">
            {T.city.updated}: {updatedAt.slice(11, 16)} · {T.header.autoRefresh}
          </p>
        )}
      </div>

      {/* Best / worst / my rank */}
      {!cities ? (
        <div className="grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <ShimmerBlock key={i} className="h-28" />
          ))}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-3">
          {best && (
            <TiltCard className="glass-card p-4" maxDeg={6}>
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                <Crown className="h-3.5 w-3.5" /> {T.city.cleanest}
              </div>
              <div className="mt-2 flex items-center gap-3">
                <AqiRingBadge aqi={best.aqi} />
                <div>
                  <div className="text-sm font-black text-slate-100">
                    {lang === 'hi' ? best.nameHi : best.nameEn}
                  </div>
                  <div className="text-[11px] font-semibold" style={{ color: getAqiCategory(best.aqi ?? 0).color }}>
                    {lang === 'hi' ? getAqiCategory(best.aqi ?? 0).labelHi : getAqiCategory(best.aqi ?? 0).labelEn}
                  </div>
                </div>
              </div>
            </TiltCard>
          )}
          {worst && worst !== best && (
            <TiltCard className="glass-card p-4" maxDeg={6}>
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-red-400">
                <Skull className="h-3.5 w-3.5" /> {T.city.mostPolluted}
              </div>
              <div className="mt-2 flex items-center gap-3">
                <AqiRingBadge aqi={worst.aqi} />
                <div>
                  <div className="text-sm font-black text-slate-100">
                    {lang === 'hi' ? worst.nameHi : worst.nameEn}
                  </div>
                  <div className="text-[11px] font-semibold" style={{ color: getAqiCategory(worst.aqi ?? 0).color }}>
                    {lang === 'hi' ? getAqiCategory(worst.aqi ?? 0).labelHi : getAqiCategory(worst.aqi ?? 0).labelEn}
                  </div>
                </div>
              </div>
            </TiltCard>
          )}
          {my && (
            <TiltCard className="glass-card p-4" maxDeg={6}>
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-teal-300">
                <Sparkles className="h-3.5 w-3.5" /> {T.city.myCity}
              </div>
              <div className="mt-2 flex items-center gap-3">
                <AqiRingBadge aqi={my.aqi} />
                <div>
                  <div className="text-sm font-black text-slate-100">
                    {lang === 'hi' ? my.nameHi : my.nameEn} · #{myRank}
                  </div>
                  <div className="text-[11px] font-semibold" style={{ color: getAqiCategory(my.aqi ?? 0).color }}>
                    {lang === 'hi' ? getAqiCategory(my.aqi ?? 0).labelHi : getAqiCategory(my.aqi ?? 0).labelEn}
                  </div>
                </div>
              </div>
            </TiltCard>
          )}
        </div>
      )}

      {/* Leaderboard */}
      <section>
        <SectionHeading
          kicker="38 CITIES"
          title={T.city.leaderboard}
          sub={T.common.sourceNote}
          icon={<Building2 className="h-3.5 w-3.5" />}
        />
        <div className="glass-card overflow-hidden p-3">
          <div className="mb-3 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3">
            <Search className="h-3.5 w-3.5 shrink-0 text-slate-500" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={T.city.search}
              className="h-9 w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
            />
          </div>
          <div className="max-h-[60vh] space-y-1.5 overflow-y-auto pr-1">
            {!cities &&
              Array.from({ length: 10 }).map((_, i) => <ShimmerBlock key={i} className="h-14" />)}
            {cities &&
              filtered.map((c, i) => {
                const cat = getAqiCategory(c.aqi ?? 0)
                const isMine = c.id === myCityId
                return (
                  <motion.button
                    key={c.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: Math.min(i * 0.02, 0.4) }}
                    onClick={() => onSelectCity(c.id)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
                      isMine ? 'bg-teal-400/[0.08] ring-1 ring-teal-400/30' : 'hover:bg-white/[0.04]',
                    )}
                  >
                    <span className="w-5 shrink-0 text-center text-[11px] font-black text-slate-500 tabular-nums">
                      {i + 1}
                    </span>
                    <AqiRingBadge aqi={c.aqi} size={40} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-bold text-slate-100">
                        {lang === 'hi' ? c.nameHi : c.nameEn}
                        {isMine && (
                          <span className="ml-1.5 rounded-full bg-teal-400/15 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-teal-300">
                            {T.city.yourCity}
                          </span>
                        )}
                      </span>
                      <span className="text-[10px] font-semibold" style={{ color: cat.color }}>
                        {lang === 'hi' ? cat.labelHi : cat.labelEn} · {T.city.pm25} {c.pm25 ?? '—'}
                      </span>
                    </span>
                    <span className="text-lg font-black tabular-nums" style={{ color: cat.color }}>
                      {c.aqi}
                    </span>
                  </motion.button>
                )
              })}
            {cities && filtered.length === 0 && (
              <p className="py-8 text-center text-sm text-slate-500">{T.header.noResults}</p>
            )}
          </div>
        </div>
      </section>

      <p className="px-2 pb-2 text-center text-[10px] leading-relaxed text-slate-500">{T.common.sourceNote}</p>
    </div>
  )
}
