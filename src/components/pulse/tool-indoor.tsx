'use client'

// VayuPulse AI — Indoor Air Lab: ranked science-backed fixes (expandable
// steps) + a live purifier CADR sizing calculator.

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Home, Ruler } from 'lucide-react'
import { INDOOR_HACKS, type HackImpact } from '@/lib/indoor'
import { requiredCadr } from '@/lib/impact'
import type { UiText } from '@/lib/ui-text'
import { cn } from '@/lib/utils'
import { SectionHeading } from './fx'

const IMPACT_STYLE: Record<HackImpact, { color: string; labelKey: 'high' | 'med' | 'low' }> = {
  high: { color: '#22c55e', labelKey: 'high' },
  medium: { color: '#e5c100', labelKey: 'med' },
  low: { color: '#38bdf8', labelKey: 'low' },
}

function impactLabel(k: 'high' | 'med' | 'low', T: UiText): string {
  if (k === 'high') return T.indoor.impactHigh
  if (k === 'med') return T.indoor.impactMed
  return T.indoor.impactLow
}

export function IndoorTool({ lang, T }: { lang: 'hi' | 'en'; T: UiText }) {
  const [openId, setOpenId] = useState<string | null>(INDOOR_HACKS[0]?.id ?? null)
  const [area, setArea] = useState(150)

  return (
    <div className="space-y-6">
      {/* CADR calculator */}
      <section>
        <SectionHeading
          kicker="CALCULATOR"
          title={T.indoor.cadrTitle}
          sub={T.indoor.cadrSub}
          icon={<Ruler className="h-3.5 w-3.5" />}
        />
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-[11px] font-bold text-slate-400">{T.indoor.roomArea}</span>
            <span className="text-2xl font-black tabular-nums text-slate-50">{area}</span>
          </div>
          <input
            type="range"
            min={60}
            max={600}
            step={10}
            value={area}
            onChange={(e) => setArea(Number(e.target.value))}
            className="mt-2 w-full accent-teal-400"
            aria-label={T.indoor.roomArea}
          />
          <div className="mt-4 flex items-center justify-between rounded-xl bg-teal-400/[0.07] p-3.5 ring-1 ring-teal-400/25">
            <span className="text-[11px] font-bold uppercase tracking-wider text-teal-300">
              {T.indoor.needCadr}
            </span>
            <span
              className="text-2xl font-black tabular-nums text-teal-300"
              style={{ textShadow: '0 0 18px rgba(45,212,191,0.55)' }}
            >
              {requiredCadr(area)}
            </span>
          </div>
          <p className="mt-2 text-[10.5px] leading-relaxed text-slate-500">{T.indoor.purifierNote}</p>
        </motion.div>
      </section>

      {/* Hacks */}
      <section>
        <SectionHeading
          kicker="SCIENCE"
          title={T.indoor.hacksTitle}
          sub={T.indoor.hacksSub}
          icon={<Home className="h-3.5 w-3.5" />}
        />
        <div className="space-y-2.5">
          {INDOOR_HACKS.map((h, i) => {
            const open = openId === h.id
            const st = IMPACT_STYLE[h.impact]
            return (
              <motion.div
                key={h.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="glass-card overflow-hidden"
                style={{ borderColor: open ? `${st.color}44` : undefined }}
              >
                <button
                  onClick={() => setOpenId(open ? null : h.id)}
                  className="flex w-full items-center gap-3 p-4 text-left"
                  aria-expanded={open}
                >
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-black"
                    style={{ background: `${st.color}1c`, color: st.color, boxShadow: `0 0 14px -6px ${st.color}` }}
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-bold leading-snug text-slate-100">
                      {lang === 'hi' ? h.titleHi : h.titleEn}
                    </span>
                    <span
                      className="mt-0.5 inline-block rounded-full px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider"
                      style={{ background: `${st.color}18`, color: st.color }}
                    >
                      {impactLabel(st.labelKey, T)}
                    </span>
                  </span>
                  <ChevronDown className={cn('h-4 w-4 shrink-0 text-slate-500 transition-transform', open && 'rotate-180')} />
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28 }}
                      className="overflow-hidden"
                    >
                      <div className="space-y-3 border-t border-white/[0.06] px-4 pb-4 pt-3">
                        <ol className="space-y-2">
                          {(lang === 'hi' ? h.stepsHi : h.stepsEn).map((s, si) => (
                            <li key={si} className="flex items-start gap-2.5">
                              <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-white/[0.07] px-1.5 text-[9.5px] font-black text-teal-300">
                                {si + 1}
                              </span>
                              <span className="text-[12.5px] leading-relaxed text-slate-300">{s}</span>
                            </li>
                          ))}
                        </ol>
                        <div className="rounded-xl bg-white/[0.03] p-3">
                          <p className="text-[12px] leading-relaxed text-slate-300">
                            <span className="font-bold text-teal-300">{T.common.why} </span>
                            {lang === 'hi' ? h.scienceHi : h.scienceEn}
                          </p>
                          <p className="mt-1.5 text-[10px] text-slate-500">
                            {lang === 'hi' ? h.sourceHi : h.sourceEn}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
