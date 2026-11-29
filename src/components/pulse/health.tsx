'use client'

// VayuPulse AI — Health view: per-member Saans Score (live AQI x personal
// vulnerability), family advice, and a symptom diary correlated with real AQI.

import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { HeartPulse, Plus, Trash2, UserPlus } from 'lucide-react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { getAqiCategory } from '@/lib/aqi'
import type { AqiData } from '@/lib/types'
import type { UiText } from '@/lib/ui-text'
import { cn } from '@/lib/utils'
import { SectionHeading, TiltCard } from './fx'

/* ---------------- Store (localStorage) ---------------- */

const FLAGS = ['kids', 'elder', 'asthma', 'heart', 'copd', 'diabetes', 'pregnancy', 'smoker', 'outdoor', 'cyclist'] as const
type Flag = (typeof FLAGS)[number]

interface Member {
  id: string
  name: string
  age: number
  flags: Flag[]
}

interface SymptomLog {
  date: string
  aqi: number
  symptoms: string[] // cough/breath/eyes/throat — empty = none
}

interface HealthState {
  members: Member[]
  logs: SymptomLog[]
  addMember: (m: Omit<Member, 'id'>) => void
  removeMember: (id: string) => void
  logDay: (date: string, aqi: number, symptoms: string[]) => void
  clearLogs: () => void
}

export const useHealthStore = create<HealthState>()(
  persist(
    (set) => ({
      members: [],
      logs: [],
      addMember: (m) =>
        set((s) => ({ members: [...s.members, { ...m, id: crypto.randomUUID() }] })),
      removeMember: (id) => set((s) => ({ members: s.members.filter((m) => m.id !== id) })),
      logDay: (date, aqi, symptoms) =>
        set((s) => ({
          logs: [...s.logs.filter((l) => l.date !== date), { date, aqi, symptoms }].sort((a, b) =>
            a.date.localeCompare(b.date),
          ),
        })),
      clearLogs: () => set({ logs: [] }),
    }),
    { name: 'vayupulse-health' },
  ),
)

/* ---------------- Saans Score ---------------- */

const FLAG_WEIGHT: Record<Flag, number> = {
  kids: 10,
  elder: 10,
  asthma: 12,
  heart: 12,
  copd: 14,
  diabetes: 6,
  pregnancy: 12,
  smoker: 7,
  outdoor: 6,
  cyclist: 4,
}

function saansScore(aqi: number, m: Member): number {
  const base = 100 - (Math.min(aqi, 500) / 500) * 62
  const vuln = m.flags.reduce((s, f) => s + FLAG_WEIGHT[f], 0)
  // Age curve: very young and very old are more vulnerable.
  const ageCurve = m.age <= 5 ? 6 : m.age <= 12 ? 3 : m.age >= 65 ? 6 : m.age >= 60 ? 3 : 0
  return Math.max(0, Math.min(100, Math.round(base - vuln - ageCurve)))
}

function scoreMeta(score: number): { level: 'safe' | 'caution' | 'risk' | 'danger'; color: string } {
  if (score >= 75) return { level: 'safe', color: '#22c55e' }
  if (score >= 55) return { level: 'caution', color: '#e5c100' }
  if (score >= 35) return { level: 'risk', color: '#f97316' }
  return { level: 'danger', color: '#dc2626' }
}

function scoreLabel(level: 'safe' | 'caution' | 'risk' | 'danger', T: UiText): string {
  if (level === 'safe') return T.health.scoreSafe
  if (level === 'caution') return T.health.scoreCaution
  if (level === 'risk') return T.health.scoreRisk
  return T.health.scoreDanger
}

function memberAdvice(m: Member, aqi: number, lang: 'hi' | 'en'): string {
  const hi = lang === 'hi'
  const bad = aqi >= 201
  const veryBad = aqi >= 301
  const tips: string[] = []
  if (m.flags.includes('kids')) tips.push(hi ? 'आज बाहर खेलना टालें, इनडोर गेम्स चुनें' : 'Skip outdoor play today; choose indoor games')
  if (m.flags.includes('elder')) tips.push(hi ? 'सुबह की सैर रद्द; दवाइयाँ आस-पास रखें' : 'Cancel the morning walk; keep medicines nearby')
  if (m.flags.includes('asthma')) tips.push(hi ? 'इनहेलर साथ रखें, तेज़ दौड़-भाग न करें' : 'Keep the inhaler handy; avoid exertion')
  if (m.flags.includes('heart')) tips.push(hi ? 'भारी मेहनत टालें, लक्षण हों तो डॉक्टर से मिलें' : 'Avoid heavy exertion; see a doctor if symptoms appear')
  if (m.flags.includes('copd')) tips.push(hi ? 'बाहर N95 ज़रूरी, साँस में तकलीफ़ पर तुरंत मदद' : 'N95 outdoors; get help at once if breathing worsens')
  if (m.flags.includes('pregnancy')) tips.push(hi ? 'बाहर का समय न्यूनतम रखें' : 'Minimise outdoor time')
  if (m.flags.includes('outdoor') && bad) tips.push(hi ? 'N95 पहनें और हर घंटे अंदर ब्रेक लें' : 'Wear an N95 and take hourly indoor breaks')
  if (m.flags.includes('cyclist') && bad) tips.push(hi ? 'आज वर्कआउट घर के अंदर करें' : 'Work out indoors today')
  if (m.flags.includes('smoker')) tips.push(hi ? 'स्मॉग + धूम्रपान मिलकर फेफड़ों पर दोहरा वार करते हैं — आज कम करें' : 'Smog + smoking double the lung hit — cut back today')
  if (veryBad) tips.push(hi ? 'AQI 300+: ज़रूरी न हो तो बाहर न निकलें' : 'AQI 300+: stay indoors unless essential')
  else if (!bad && !veryBad && tips.length === 0) tips.push(hi ? 'सामान्य गतिविधियाँ ठीक हैं' : 'Normal activities are fine')
  return tips[0] ?? (hi ? 'सामान्य गतिविधियाँ ठीक हैं' : 'Normal activities are fine')
}

/* ---------------- Saans ring ---------------- */

function SaansRing({ score, size = 74 }: { score: number; size?: number }) {
  const meta = scoreMeta(score)
  const r = size / 2 - 6
  const c = 2 * Math.PI * r
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="h-full w-full -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={meta.color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (score / 100) * c }}
          transition={{ type: 'spring', stiffness: 50, damping: 16 }}
          style={{ filter: `drop-shadow(0 0 6px ${meta.color})` }}
        />
      </svg>
      <div
        className="absolute inset-0 flex flex-col items-center justify-center"
        style={{ textShadow: `0 0 14px ${meta.color}88` }}
      >
        <span className="text-xl font-black leading-none tabular-nums" style={{ color: meta.color }}>
          {score}
        </span>
      </div>
    </div>
  )
}

/* ---------------- Main view ---------------- */

export function HealthView({
  data,
  lang,
  T,
}: {
  data: AqiData
  lang: 'hi' | 'en'
  T: UiText
}) {
  const { members, addMember, removeMember, logs, logDay, clearLogs } = useHealthStore()
  const [name, setName] = useState('')
  const [age, setAge] = useState('')
  const [flags, setFlags] = useState<Flag[]>([])

  const aqi = data.current.aqi
  const today = data.nowLocal.slice(0, 10)
  const todayLog = logs.find((l) => l.date === today)
  const [todaySymptoms, setTodaySymptoms] = useState<string[]>(todayLog?.symptoms ?? [])

  const add = () => {
    const n = name.trim()
    const a = parseInt(age, 10)
    if (!n || !Number.isFinite(a) || a <= 0 || a > 120) return
    addMember({ name: n, age: a, flags })
    setName('')
    setAge('')
    setFlags([])
  }

  const familyScore =
    members.length > 0
      ? Math.round(members.reduce((s, m) => s + saansScore(aqi, m), 0) / members.length)
      : null

  // Correlation: symptom days vs clean days
  const corr = useMemo(() => {
    if (logs.length < 3) return null
    const withS = logs.filter((l) => l.symptoms.length > 0)
    const withoutS = logs.filter((l) => l.symptoms.length === 0)
    if (withS.length === 0 || withoutS.length === 0) return null
    const avg = (arr: SymptomLog[]) => Math.round(arr.reduce((s, l) => s + l.aqi, 0) / arr.length)
    return { symptomAqi: avg(withS), cleanAqi: avg(withoutS), ratio: withS.length / logs.length }
  }, [logs])

  const symptomOptions = [
    { key: 'cough', label: T.health.cough },
    { key: 'breath', label: T.health.breath },
    { key: 'eyes', label: T.health.eyes },
    { key: 'throat', label: T.health.throat },
  ]

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-teal-300/90">
          <HeartPulse className="h-3.5 w-3.5" />
          {T.health.title}
        </div>
        <h2 className="mt-1 text-xl font-black leading-tight text-slate-100 sm:text-2xl">
          {T.health.subtitle.split('+')[0]}
        </h2>
        <p className="mt-1 text-xs text-slate-400">{T.health.saansSub}</p>
      </div>

      {/* Family average */}
      {familyScore !== null && (
        <TiltCard className="glass-card p-5" maxDeg={4}>
          <div className="flex items-center gap-5">
            <SaansRing score={familyScore} size={92} />
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                {T.health.familyAdvice}
              </div>
              <div className="mt-1 text-lg font-black" style={{ color: scoreMeta(familyScore).color }}>
                {scoreLabel(scoreMeta(familyScore).level, T)}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">{T.health.scoreNote.split('.')[0]}.</p>
            </div>
          </div>
        </TiltCard>
      )}

      {/* Members */}
      <section>
        <SectionHeading
          kicker="LIVE × PROFILE"
          title={T.health.members}
          sub={`${T.health.saansScore} · ${T.common.estimateNote}`}
          icon={<UserPlus className="h-3.5 w-3.5" />}
        />
        {members.length === 0 ? (
          <div className="glass-card flex flex-col items-center gap-2 p-8 text-center">
            <UserPlus className="h-8 w-8 text-teal-300/60" />
            <p className="text-sm font-bold text-slate-200">{T.health.emptyTitle}</p>
            <p className="max-w-xs text-xs leading-relaxed text-slate-400">{T.health.emptyBody}</p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {members.map((m, i) => {
                const score = saansScore(aqi, m)
                const meta = scoreMeta(score)
                return (
                  <motion.div
                    key={m.id}
                    layout
                    initial={{ opacity: 0, y: 20, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ delay: i * 0.04, type: 'spring', stiffness: 140, damping: 17 }}
                  >
                    <TiltCard className="glass-card h-full p-4" maxDeg={6}>
                      <div className="flex items-center gap-4">
                        <SaansRing score={score} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-sm font-black text-slate-100">
                              {m.name} <span className="font-semibold text-slate-500">· {m.age}</span>
                            </span>
                            <button
                              onClick={() => removeMember(m.id)}
                              className="rounded-full p-1 text-slate-600 transition-colors hover:bg-red-500/10 hover:text-red-400"
                              aria-label={`${T.health.remove} ${m.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="mt-0.5 text-[10px] font-black uppercase tracking-wider" style={{ color: meta.color }}>
                            {meta.label}
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {m.flags.map((f) => (
                              <span key={f} className="glass-chip px-1.5 py-0.5 text-[9px] font-bold text-slate-300">
                                {T.health.conditionLabels[f]}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 rounded-xl bg-white/[0.03] p-2.5 text-[12px] font-medium leading-snug text-slate-300">
                        <span className="font-bold text-teal-300">{T.health.adviceFor} {m.name}:</span>{' '}
                        {memberAdvice(m, aqi, lang)}
                      </div>
                    </TiltCard>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        )}

        {/* Add member */}
        <div className="glass-card mt-3 space-y-3 p-4">
          <div className="grid grid-cols-[1fr_84px] gap-2.5">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={T.health.name}
              className="h-10 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-teal-400/50 focus:outline-none"
            />
            <input
              value={age}
              onChange={(e) => setAge(e.target.value.replace(/\D/g, '').slice(0, 3))}
              placeholder={T.health.age}
              inputMode="numeric"
              className="h-10 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-teal-400/50 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {FLAGS.map((f) => {
              const on = flags.includes(f)
              return (
                <button
                  key={f}
                  onClick={() => setFlags(on ? flags.filter((x) => x !== f) : [...flags, f])}
                  className={cn(
                    'rounded-full px-2.5 py-1 text-[10.5px] font-bold transition-all',
                    on
                      ? 'bg-teal-400/20 text-teal-200 ring-1 ring-teal-400/50'
                      : 'bg-white/[0.05] text-slate-400 ring-1 ring-white/10 hover:text-slate-200',
                  )}
                  aria-pressed={on}
                >
                  {T.health.conditionLabels[f]}
                </button>
              )
            })}
          </div>
          <button
            onClick={add}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-teal-300 to-teal-500 text-sm font-black text-[#03211d] transition-transform active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            {T.health.addBtn}
          </button>
        </div>
      </section>

      {/* Symptom diary */}
      <section>
        <SectionHeading
          kicker="SYMPTOM × AQI"
          title={T.health.symptomTitle}
          sub={T.health.symptomSub}
          icon={<HeartPulse className="h-3.5 w-3.5" />}
          action={
            logs.length > 0 ? (
              <button
                onClick={clearLogs}
                className="glass-chip px-2.5 py-1.5 text-[10px] font-bold text-slate-400 transition-colors hover:text-red-300"
              >
                {T.health.clearLog}
              </button>
            ) : undefined
          }
        />
        <div className="glass-card space-y-3 p-4">
          <div className="flex flex-wrap items-center gap-2">
            {symptomOptions.map((s) => {
              const on = todaySymptoms.includes(s.key)
              return (
                <button
                  key={s.key}
                  onClick={() =>
                    setTodaySymptoms(on ? todaySymptoms.filter((x) => x !== s.key) : [...todaySymptoms, s.key])
                  }
                  className={cn(
                    'rounded-full px-3 py-1.5 text-xs font-bold transition-all',
                    on
                      ? 'bg-amber-400/20 text-amber-200 ring-1 ring-amber-400/50'
                      : 'bg-white/[0.05] text-slate-400 ring-1 ring-white/10 hover:text-slate-200',
                  )}
                  aria-pressed={on}
                >
                  {s.label}
                </button>
              )
            })}
            <button
              onClick={() => {
                logDay(today, aqi, todaySymptoms)
                if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(8)
              }}
              className="ml-auto rounded-xl bg-gradient-to-br from-teal-300 to-teal-500 px-4 py-2 text-xs font-black text-[#03211d] transition-transform active:scale-95"
            >
              {T.health.logToday}
            </button>
          </div>

          {todayLog && (
            <p className="text-[11px] font-semibold text-emerald-300">
              {T.health.logToday}: {today} — AQI {todayLog.aqi} ·{' '}
              {todayLog.symptoms.length === 0 ? T.health.none : todayLog.symptoms.join(', ')}
            </p>
          )}

          {/* History + correlation */}
          {logs.length > 0 && (
            <div className="space-y-2 pt-1">
              <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                {T.health.correlationTitle}
              </div>
              <div className="flex items-end gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {logs.slice(-14).map((l) => {
                  const cat = getAqiCategory(l.aqi)
                  const h = Math.min(56, 14 + (l.aqi / 500) * 46)
                  return (
                    <div key={l.date} className="flex shrink-0 flex-col items-center gap-1" title={`${l.date} · AQI ${l.aqi}`}>
                      <div
                        className={cn('w-6 rounded-t-md', l.symptoms.length > 0 && 'ring-2 ring-amber-400/70')}
                        style={{ height: h, background: `linear-gradient(180deg, ${cat.color}cc, ${cat.color}33)` }}
                      />
                      <span className="text-[8.5px] font-bold text-slate-500">{l.date.slice(8)}</span>
                    </div>
                  )
                })}
              </div>
              {corr && (
                <p className="text-[11px] leading-relaxed text-slate-400">
                  {corr.ratio >= 0.45 ? T.health.correlationHigh : T.health.correlationLow}{' '}
                  <span className="font-bold text-slate-200 tabular-nums">
                    ({T.health.days}: {logs.length} · AQI {corr.symptomAqi} vs {corr.cleanAqi})
                  </span>
                </p>
              )}
            </div>
          )}
        </div>
      </section>

      <p className="px-2 pb-2 text-center text-[10px] leading-relaxed text-slate-500">{T.health.scoreNote}</p>
    </div>
  )
}
