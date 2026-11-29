'use client'

// VayuPulse AI — Community Pulse: neighbourhood playbook + on-device report
// feed for local pollution sources (garbage burning, dust, trucks).

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Flag, MapPin, Send, Users } from 'lucide-react'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { COMMUNITY_PLAYBOOK } from '@/lib/community'
import type { UiText } from '@/lib/ui-text'
import { cn } from '@/lib/utils'
import { SectionHeading } from './fx'

/* ---------------- Store ---------------- */

export interface Report {
  id: string
  kind: string
  note: string
  city: string
  date: string
}

interface ReportState {
  reports: Report[]
  addReport: (r: Omit<Report, 'id' | 'date'>) => void
  removeReport: (id: string) => void
}

const useReportStore = create<ReportState>()(
  persist(
    (set) => ({
      reports: [],
      addReport: (r) =>
        set((s) => ({
          reports: [
            { ...r, id: crypto.randomUUID(), date: new Date().toISOString().slice(0, 16).replace('T', ' ') },
            ...s.reports,
          ].slice(0, 30),
        })),
      removeReport: (id) => set((s) => ({ reports: s.reports.filter((r) => r.id !== id) })),
    }),
    { name: 'vayupulse-reports' },
  ),
)

/* ---------------- Kinds ---------------- */

const KINDS = [
  { key: 'burning', hi: 'कूड़ा/पत्ते जलाना', en: 'Garbage/leaf burning', color: '#ef4444' },
  { key: 'dust', hi: 'कंस्ट्रक्शन धूल', en: 'Construction dust', color: '#f97316' },
  { key: 'truck', hi: 'खुली ट्रक/मिट्टी ढलाई', en: 'Uncovered truck', color: '#e5c100' },
  { key: 'industry', hi: 'फ़ैक्ट्री धुआँ', en: 'Factory smoke', color: '#a855f7' },
  { key: 'other', hi: 'अन्य', en: 'Other', color: '#38bdf8' },
]

export function CommunityTool({
  lang,
  T,
  cityLabel,
}: {
  lang: 'hi' | 'en'
  T: UiText
  cityLabel: string
}) {
  const { reports, addReport, removeReport } = useReportStore()
  const [kind, setKind] = useState(KINDS[0].key)
  const [note, setNote] = useState('')
  const [done, setDone] = useState(false)

  const submit = () => {
    addReport({ kind, note: note.trim(), city: cityLabel })
    setNote('')
    setDone(true)
    window.setTimeout(() => setDone(false), 2200)
  }

  return (
    <div className="space-y-6">
      {/* Report a source */}
      <section>
        <SectionHeading
          kicker="REPORT"
          title={T.community.reportTitle}
          sub={T.community.reportSub}
          icon={<Flag className="h-3.5 w-3.5" />}
        />
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="glass-card space-y-3.5 p-4">
          <div className="flex flex-wrap gap-1.5">
            {KINDS.map((k) => {
              const on = kind === k.key
              return (
                <button
                  key={k.key}
                  onClick={() => setKind(k.key)}
                  className={cn(
                    'rounded-full px-3 py-1.5 text-[11px] font-bold transition-all',
                    on ? 'text-white' : 'bg-white/[0.05] text-slate-400 ring-1 ring-white/10 hover:text-slate-200',
                  )}
                  style={on ? { background: `${k.color}2e`, boxShadow: `0 0 14px -6px ${k.color}`, color: k.color, borderColor: k.color } : undefined}
                  aria-pressed={on}
                >
                  {lang === 'hi' ? k.hi : k.en}
                </button>
              )
            })}
          </div>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={lang === 'hi' ? 'जगह/गली का नाम लिखें...' : 'Name the spot/lane...'}
            rows={2}
            className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-teal-400/50 focus:outline-none"
          />
          <div className="flex items-center gap-2.5">
            <span className="glass-chip inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[10.5px] font-bold text-slate-300">
              <MapPin className="h-3 w-3 text-teal-300" />
              {cityLabel}
            </span>
            <button
              onClick={submit}
              className="ml-auto flex items-center gap-2 rounded-xl bg-gradient-to-br from-teal-300 to-teal-500 px-4 py-2.5 text-xs font-black text-[#03211d] transition-transform active:scale-95"
            >
              <Send className="h-3.5 w-3.5" />
              {T.community.reportBtn}
            </button>
          </div>
          <AnimatePresence>
            {done && (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="text-[11px] font-bold text-emerald-300"
              >
                {T.community.reported}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* My reports feed */}
      {reports.length > 0 && (
        <section>
          <SectionHeading
            kicker="MY LOG"
            title={lang === 'hi' ? 'दर्ज शिकायतें' : 'Logged reports'}
            sub={lang === 'hi' ? 'यह डेटा आपके ही डिवाइस पर सुरक्षित है' : 'Stored on your device only'}
            icon={<MapPin className="h-3.5 w-3.5" />}
          />
          <div className="space-y-2">
            {reports.map((r, i) => {
              const k = KINDS.find((x) => x.key === r.kind) ?? KINDS[4]
              return (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="glass-card flex items-start gap-3 p-3.5"
                >
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full" style={{ background: k.color, boxShadow: `0 0 10px ${k.color}` }} />
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-bold text-slate-100">
                      {lang === 'hi' ? k.hi : k.en}
                    </div>
                    {r.note && <div className="mt-0.5 text-[11.5px] text-slate-400">{r.note}</div>}
                    <div className="mt-1 text-[10px] font-semibold text-slate-500">
                      {r.city} · {r.date}
                    </div>
                  </div>
                  <button
                    onClick={() => removeReport(r.id)}
                    className="rounded-full px-2 py-1 text-[10px] font-bold text-slate-500 transition-colors hover:bg-red-500/10 hover:text-red-300"
                  >
                    {T.health.remove}
                  </button>
                </motion.div>
              )
            })}
          </div>
        </section>
      )}

      {/* Neighbourhood playbook */}
      <section>
        <SectionHeading
          kicker="TOGETHER"
          title={T.community.playT}
          sub={T.community.playSub}
          icon={<Users className="h-3.5 w-3.5" />}
        />
        <div className="grid gap-2.5 sm:grid-cols-2">
          {COMMUNITY_PLAYBOOK.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card p-3.5"
            >
              <p className="text-[13px] font-bold leading-snug text-slate-100">
                {lang === 'hi' ? p.titleHi : p.titleEn}
              </p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-slate-400">
                {lang === 'hi' ? p.descHi : p.descEn}
              </p>
              <p className="mt-2 rounded-lg bg-white/[0.03] px-2.5 py-1.5 text-[10.5px] leading-snug text-teal-200/90">
                {lang === 'hi' ? p.noteHi : p.noteEn}
              </p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  )
}
