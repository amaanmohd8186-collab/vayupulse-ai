'use client'

// VayuPulse AI — Smog Emergency Playbook: school go/no-go (live AQI tiers),
// home emergency kit checklist (saved on device), official resources.

import { motion } from 'framer-motion'
import { CheckSquare, ExternalLink, GraduationCap, Package, Square } from 'lucide-react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { getAqiCategory } from '@/lib/aqi'
import { HOME_EMERGENCY_CHECKLIST, OFFICIAL_RESOURCES, SCHOOL_ACTIONS } from '@/lib/community'
import type { AqiData } from '@/lib/types'
import type { UiText } from '@/lib/ui-text'
import { cn } from '@/lib/utils'
import { SectionHeading, TiltCard } from './fx'

interface KitState {
  checked: string[]
  toggle: (id: string) => void
}

const useKitStore = create<KitState>()(
  persist(
    (set) => ({
      checked: [],
      toggle: (id) =>
        set((s) => ({
          checked: s.checked.includes(id) ? s.checked.filter((x) => x !== id) : [...s.checked, id],
        })),
    }),
    { name: 'vayupulse-kit' },
  ),
)

export function PlaybookTool({
  data,
  lang,
  T,
}: {
  data: AqiData | undefined
  lang: 'hi' | 'en'
  T: UiText
}) {
  const aqi = data?.current.aqi ?? null
  const cat = aqi !== null ? getAqiCategory(aqi) : null
  const { checked, toggle } = useKitStore()

  // Active school tier: highest threshold at-or-below current AQI
  const activeTier = aqi === null ? null : [...SCHOOL_ACTIONS].reverse().find((s) => aqi >= s.aqiThreshold) ?? null

  return (
    <div className="space-y-6">
      {/* Live AQI banner */}
      {cat && (
        <TiltCard className="glass-card p-4" maxDeg={4}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                {T.routine.aqiNow} · {lang === 'hi' ? cat.labelHi : cat.labelEn}
              </div>
              <div className="mt-0.5 text-3xl font-black tabular-nums" style={{ color: cat.color }}>
                {aqi}
              </div>
            </div>
            <p className="max-w-[55%] text-[11px] leading-relaxed text-slate-300">
              {lang === 'hi' ? cat.healthHi : cat.healthEn}
            </p>
          </div>
        </TiltCard>
      )}

      {/* School decisions */}
      <section>
        <SectionHeading
          kicker="SCHOOL"
          title={T.playbook.schoolTitle}
          sub={T.playbook.schoolSub}
          icon={<GraduationCap className="h-3.5 w-3.5" />}
        />
        <div className="space-y-3">
          {SCHOOL_ACTIONS.map((s, i) => {
            const active = activeTier?.aqiThreshold === s.aqiThreshold
            const tierCat = getAqiCategory(s.aqiThreshold + 1)
            return (
              <motion.div
                key={s.aqiThreshold}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className={cn('glass-card p-4', active && 'ring-1')}
                style={active ? { borderColor: `${tierCat.color}55`, boxShadow: `0 0 26px -10px ${tierCat.color}88` } : undefined}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-black" style={{ color: active ? tierCat.color : '#cbd5e1' }}>
                    {lang === 'hi' ? s.titleHi : s.titleEn}
                  </span>
                  {active && (
                    <span
                      className="rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wider"
                      style={{ background: `${tierCat.color}22`, color: tierCat.color }}
                    >
                      {T.common.now}
                    </span>
                  )}
                </div>
                <ul className="mt-2.5 space-y-2">
                  {(lang === 'hi' ? s.itemsHi : s.itemsEn).map((item) => (
                    <li key={item} className="flex items-start gap-2 text-[13px] leading-snug text-slate-200">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: tierCat.color }} />
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            )
          })}
        </div>
      </section>

      {/* Emergency kit */}
      <section>
        <SectionHeading
          kicker="HOME KIT"
          title={T.playbook.kitTitle}
          sub={`${T.playbook.kitSub} · ${checked.length}/${HOME_EMERGENCY_CHECKLIST.length}`}
          icon={<Package className="h-3.5 w-3.5" />}
        />
        <div className="glass-card divide-y divide-white/[0.05] p-2">
          {HOME_EMERGENCY_CHECKLIST.map((item) => {
            const on = checked.includes(item.id)
            return (
              <button
                key={item.id}
                onClick={() => toggle(item.id)}
                className="flex w-full items-start gap-3 p-3 text-left transition-colors hover:bg-white/[0.03]"
              >
                {on ? (
                  <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                ) : (
                  <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-600" />
                )}
                <span className="min-w-0">
                  <span className={cn('block text-[13px] font-semibold leading-snug', on ? 'text-emerald-200' : 'text-slate-200')}>
                    {lang === 'hi' ? item.hi : item.en}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-slate-500">
                    {lang === 'hi' ? item.noteHi : item.noteEn}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Official resources */}
      <section>
        <SectionHeading
          kicker="OFFICIAL"
          title={T.playbook.resourcesTitle}
          sub={T.playbook.resourcesSub}
          icon={<ExternalLink className="h-3.5 w-3.5" />}
        />
        <div className="grid gap-2.5 sm:grid-cols-2">
          {OFFICIAL_RESOURCES.map((r) => (
            <a
              key={r.name}
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-card group flex items-center justify-between gap-2 p-3.5 transition-colors hover:border-teal-400/40"
            >
              <span className="min-w-0">
                <span className="block text-[13px] font-black text-slate-100">{r.name}</span>
                <span className="block truncate text-[11px] text-slate-400">
                  {lang === 'hi' ? r.descHi : r.descEn}
                </span>
              </span>
              <ExternalLink className="h-4 w-4 shrink-0 text-slate-500 transition-colors group-hover:text-teal-300" />
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}
