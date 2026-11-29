'use client'

// VayuPulse AI — app shell: 3D glass header with city search + language
// toggle, floating dock navigation, and full-screen tool overlay.

import { useMemo, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  BarChart3,
  Building2,
  Crosshair,
  Headphones,
  HeartPulse,
  Home,
  LayoutGrid,
  LocateFixed,
  Search,
  Wind,
  X,
} from 'lucide-react'
import { CITIES } from '@/lib/cities'
import type { UiText } from '@/lib/ui-text'
import { cn } from '@/lib/utils'
import { LiveBadge } from './fx'

export type TabKey = 'home' | 'forecast' | 'health' | 'city' | 'tools'

/* ------------------------------------------------------------------ */
/* Header                                                              */
/* ------------------------------------------------------------------ */

export function AppHeader({
  T,
  lang,
  setLang,
  cityLabel,
  updatedAt,
  onPickCity,
  onLocate,
  locating,
  onOpenVoice,
}: {
  T: UiText
  lang: 'hi' | 'en'
  setLang: (l: 'hi' | 'en') => void
  cityLabel: string
  updatedAt: string | null
  onPickCity: (cityId: string) => void
  onLocate: () => void
  locating: boolean
  onOpenVoice: () => void
}) {
  const [searchOpen, setSearchOpen] = useState(false)
  const time = updatedAt ? updatedAt.slice(11, 16) : undefined

  return (
    <>
      <header className="sticky top-0 z-40 mb-4 border-b border-white/[0.06] bg-[#04070d]/75 py-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4">
          {/* Logo orb */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
            style={{
              background: 'radial-gradient(circle at 32% 28%, rgba(45,212,191,0.35), rgba(6,14,26,0.9))',
              border: '1px solid rgba(45,212,191,0.4)',
              boxShadow: '0 0 22px -6px rgba(45,212,191,0.55), inset 0 1px 0 rgba(255,255,255,0.15)',
            }}
          >
            <Wind className="h-5 w-5 text-teal-300 breathe" />
          </motion.div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-base font-black tracking-tight sm:text-lg">
                <span className="text-aurora">VayuPulse</span> <span className="text-slate-200">AI</span>
              </h1>
              <LiveBadge label={T.header.live} time={time} className="hidden sm:inline-flex" />
            </div>
            <p className="truncate text-[10px] font-semibold text-slate-400 sm:text-[11px]">
              {T.header.tagline} · {T.header.autoRefresh}
            </p>
          </div>

          {/* Language toggle */}
          <div className="glass-chip flex items-center p-0.5 text-[11px] font-black">
            {(['hi', 'en'] as const).map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className={cn(
                  'relative rounded-full px-2.5 py-1 uppercase transition-colors',
                  lang === l ? 'text-[#03211d]' : 'text-slate-400 hover:text-slate-200',
                )}
                aria-pressed={lang === l}
              >
                {lang === l && (
                  <motion.span
                    layoutId="lang-pill"
                    className="absolute inset-0 rounded-full bg-teal-400"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="relative">{l === 'hi' ? 'हिं' : 'EN'}</span>
              </button>
            ))}
          </div>

          {/* AI voice briefing button */}
          <motion.button
            onClick={onOpenVoice}
            whileTap={{ scale: 0.92 }}
            title={T.tools.voiceT}
            aria-label={T.tools.voiceT}
            className="voice-fab relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform"
            style={{
              background: 'radial-gradient(circle at 32% 28%, rgba(45,212,191,0.35), rgba(6,14,26,0.95))',
              border: '1px solid rgba(45,212,191,0.5)',
              boxShadow: '0 0 22px -6px rgba(45,212,191,0.75), inset 0 1px 0 rgba(255,255,255,0.18)',
            }}
          >
            <Headphones className="h-4 w-4 text-teal-300 breathe" />
          </motion.button>

          {/* City button */}
          <button
            onClick={() => setSearchOpen(true)}
            className="glass-chip flex min-w-0 items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-200 transition-colors hover:border-teal-400/50"
            aria-label={T.header.searchTitle}
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-teal-300" />
            <span className="max-w-[84px] truncate sm:max-w-[140px]">{cityLabel}</span>
          </button>
        </div>
      </header>

      <CitySearchDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        T={T}
        lang={lang}
        onPick={(id) => {
          onPickCity(id)
          setSearchOpen(false)
        }}
        onLocate={() => {
          onLocate()
          setSearchOpen(false)
        }}
        locating={locating}
      />
    </>
  )
}

/* ------------------------------------------------------------------ */
/* City search dialog                                                  */
/* ------------------------------------------------------------------ */

function CitySearchDialog({
  open,
  onClose,
  T,
  lang,
  onPick,
  onLocate,
  locating,
}: {
  open: boolean
  onClose: () => void
  T: UiText
  lang: 'hi' | 'en'
  onPick: (cityId: string) => void
  onLocate: () => void
  locating: boolean
}) {
  const [q, setQ] = useState('')
  const results = useMemo(() => {
    const needle = q.trim().toLowerCase()
    if (!needle) return CITIES
    return CITIES.filter(
      (c) => c.nameEn.toLowerCase().includes(needle) || c.nameHi.includes(q.trim()),
    )
  }, [q])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ y: 28, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 20, scale: 0.97, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="glass-card relative w-full max-w-lg overflow-hidden"
            role="dialog"
            aria-label={T.header.searchTitle}
          >
            <div className="flex items-center gap-3 border-b border-white/[0.07] px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-teal-300" />
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={T.header.searchPlaceholder}
                className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
              />
              <button onClick={onClose} className="rounded-full p-1 text-slate-500 hover:text-slate-200" aria-label={T.common.close}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <button
              onClick={onLocate}
              disabled={locating}
              className="flex w-full items-center gap-3 border-b border-white/[0.07] px-4 py-3 text-left transition-colors hover:bg-white/[0.04]"
            >
              {locating ? (
                <LocateFixed className="h-4 w-4 animate-pulse text-teal-300" />
              ) : (
                <Crosshair className="h-4 w-4 text-teal-300" />
              )}
              <span className="text-sm font-bold text-slate-100">
                {locating ? T.header.locating : T.header.useMyLocation}
              </span>
            </button>
            <div className="max-h-[46vh] overflow-y-auto p-2">
              {results.length === 0 && (
                <p className="px-3 py-6 text-center text-sm text-slate-500">{T.header.noResults}</p>
              )}
              {results.map((c) => (
                <button
                  key={c.id}
                  onClick={() => onPick(c.id)}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-white/[0.05]"
                >
                  <span className="text-sm font-semibold text-slate-100">{lang === 'hi' ? c.nameHi : c.nameEn}</span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                    {lang === 'hi' ? c.regionHi : c.regionEn}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ------------------------------------------------------------------ */
/* Floating dock navigation                                            */
/* ------------------------------------------------------------------ */

const TABS: { key: TabKey; icon: typeof Home; labelKey: keyof UiText['nav'] }[] = [
  { key: 'home', icon: Home, labelKey: 'home' },
  { key: 'forecast', icon: BarChart3, labelKey: 'forecast' },
  { key: 'health', icon: HeartPulse, labelKey: 'health' },
  { key: 'city', icon: Building2, labelKey: 'city' },
  { key: 'tools', icon: LayoutGrid, labelKey: 'tools' },
]

export function BottomNav({
  tab,
  setTab,
  T,
}: {
  tab: TabKey
  setTab: (t: TabKey) => void
  T: UiText
}) {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2"
      aria-label="Main navigation"
    >
      <div className="dock flex items-center gap-1 rounded-full p-1.5">
        {TABS.map(({ key, icon: Icon, labelKey }) => {
          const active = tab === key
          return (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={cn(
                'relative flex min-w-[58px] flex-col items-center gap-0.5 rounded-full px-3 py-2 transition-colors sm:min-w-[72px]',
                active ? 'text-[#03211d]' : 'text-slate-400 hover:text-slate-100',
              )}
              aria-current={active ? 'page' : undefined}
              aria-label={T.nav[labelKey]}
            >
              {active && (
                <motion.span
                  layoutId="dock-pill"
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: 'linear-gradient(150deg, #5eead4, #2dd4bf)',
                    boxShadow: '0 6px 24px -6px rgba(45,212,191,0.65), inset 0 1px 0 rgba(255,255,255,0.4)',
                  }}
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <Icon className="relative h-[18px] w-[18px]" />
              <span className="relative text-[9.5px] font-bold sm:text-[10px]">{T.nav[labelKey]}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

/* ------------------------------------------------------------------ */
/* Full-screen tool overlay                                            */
/* ------------------------------------------------------------------ */

export function ToolOverlay({
  open,
  onClose,
  title,
  icon,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  icon: ReactNode
  children: ReactNode
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-[#04070d]/92 backdrop-blur-lg" onClick={onClose} />
          <motion.div
            className="relative mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col px-4 pt-4"
            initial={{ y: 48, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 30 }}
          >
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-400/15 text-teal-300 ring-1 ring-teal-400/30">
                {icon}
              </div>
              <h2 className="flex-1 text-lg font-black text-slate-100">{title}</h2>
              <button
                onClick={onClose}
                className="glass-chip flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-slate-300 transition-colors hover:text-white"
                aria-label="Close"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto pb-24">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
