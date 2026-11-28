'use client'

// VayuPulse AI — "Har Saans Ki Raksha"
// Ultra-3D bilingual air quality super-app: 100% live data (Open-Meteo CAMS
// + CPCB AQI scale), weather fusion, 6 tools, auto-refresh every 10 minutes.

import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import { RotateCcw, Wind, WifiOff } from 'lucide-react'
import { getAqiCategory } from '@/lib/aqi'
import { nearestCity } from '@/lib/cities'
import { uiText } from '@/lib/ui-text'
import type { AqiData, CityAqiResponse } from '@/lib/types'
import { useAppStore, useLocation } from '@/store/use-app'
import { AuroraBackground, LiveBadge, ShimmerBlock } from '@/components/pulse/fx'
import { AppHeader, BottomNav, ToolOverlay, type TabKey } from '@/components/pulse/shell'
import { DashboardView } from '@/components/pulse/dashboard'
import { ForecastView } from '@/components/pulse/forecast'
import { HealthView } from '@/components/pulse/health'
import { CityView } from '@/components/pulse/city'
import { TOOL_DEFS, ToolContent, ToolsHub, type ToolKey } from '@/components/pulse/tools'

const REFRESH_MS = 10 * 60 * 1000

export default function Page() {
  const language = useAppStore((s) => s.language)
  const setLanguage = useAppStore((s) => s.setLanguage)
  const setCityId = useAppStore((s) => s.setCityId)
  const setCustomCity = useAppStore((s) => s.setCustomCity)
  const cityId = useAppStore((s) => s.cityId)
  const location = useLocation()

  const [tab, setTab] = useState<TabKey>('home')
  const [tool, setTool] = useState<ToolKey | null>(null)
  const [locating, setLocating] = useState(false)

  const T = uiText[language]
  const lang: 'hi' | 'en' = language

  /* ---------------- Live data: AQI + weather (auto-refresh) ---------------- */
  const aqiQuery = useQuery<AqiData>({
    queryKey: ['aqi', location.lat, location.lon],
    queryFn: async () => {
      const res = await fetch(`/api/aqi?lat=${location.lat}&lon=${location.lon}`)
      if (!res.ok) {
        const j = (await res.json().catch(() => null)) as { error?: string } | null
        throw new Error(j?.error ?? `AQI service error ${res.status}`)
      }
      return res.json()
    },
    refetchInterval: REFRESH_MS,
    refetchOnWindowFocus: true,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  })

  /* ---------------- Live data: 38-city leaderboard ---------------- */
  const citiesQuery = useQuery<CityAqiResponse>({
    queryKey: ['cities-aqi'],
    queryFn: async () => {
      const res = await fetch('/api/cities-aqi')
      if (!res.ok) throw new Error('City AQI service unavailable')
      return res.json()
    },
    refetchInterval: REFRESH_MS,
    refetchOnWindowFocus: true,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  })

  /* ---------------- Geolocation ---------------- */
  const locate = () => {
    if (!('geolocation' in navigator)) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const near = nearestCity(pos.coords.latitude, pos.coords.longitude)
        setCustomCity({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          label: near.nameEn,
        })
        setLocating(false)
      },
      () => setLocating(false),
      { timeout: 8000, maximumAge: 5 * 60 * 1000 },
    )
  }

  const data = aqiQuery.data
  const cat = data ? getAqiCategory(data.current.aqi) : null
  const accent = cat?.color ?? '#2dd4bf'

  const activeToolDef = useMemo(() => TOOL_DEFS.find((t) => t.key === tool) ?? null, [tool])

  const cityLabel = lang === 'hi' ? location.labelHi : location.labelEn

  return (
    <div className="relative flex min-h-screen flex-col">
      <AuroraBackground accent={accent} />

      <AppHeader
        T={T}
        lang={lang}
        setLang={setLanguage}
        cityLabel={cityLabel}
        updatedAt={data?.nowLocal ?? null}
        onPickCity={(id) => setCityId(id)}
        onLocate={locate}
        locating={locating}
        onOpenVoice={() => setTool('voice')}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28">
        {/* ---------- Loading ---------- */}
        {aqiQuery.isLoading && (
          <div className="space-y-4 pt-4">
            <div className="flex items-center gap-3">
              <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-400/10 ring-1 ring-teal-400/30">
                <Wind className="h-6 w-6 text-teal-300 breathe" />
              </span>
              <div>
                <LiveBadge label={T.header.live} />
                <p className="mt-1.5 text-sm font-bold text-slate-300">{T.common.loading}</p>
                <p className="text-[11px] text-slate-500">{T.common.loadingWeather}</p>
              </div>
            </div>
            <ShimmerBlock className="h-72" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <ShimmerBlock key={i} className="h-32" />
              ))}
            </div>
            <ShimmerBlock className="h-40" />
          </div>
        )}

        {/* ---------- Error ---------- */}
        {aqiQuery.isError && !aqiQuery.isLoading && (
          <div className="flex flex-1 items-center justify-center py-24">
            <div className="glass-card max-w-md p-8 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/12 text-red-400 ring-1 ring-red-500/30">
                <WifiOff className="h-6 w-6" />
              </span>
              <h2 className="mt-4 text-lg font-black text-slate-100">{T.common.error}</h2>
              <p className="mt-2 text-[13px] leading-relaxed text-slate-400">{T.common.errorBody}</p>
              <button
                onClick={() => aqiQuery.refetch()}
                className="mx-auto mt-5 flex items-center gap-2 rounded-xl bg-gradient-to-br from-teal-300 to-teal-500 px-5 py-2.5 text-sm font-black text-[#03211d] transition-transform active:scale-95"
              >
                <RotateCcw className="h-4 w-4" />
                {T.common.retry}
              </button>
            </div>
          </div>
        )}

        {/* ---------- Views ---------- */}
        {data && (
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.26, ease: 'easeOut' }}
            >
              {tab === 'home' && (
                <DashboardView
                  data={data}
                  cities={citiesQuery.data?.cities}
                  lang={lang}
                  T={T}
                  cityLabel={cityLabel}
                  myCityId={cityId}
                  onOpenPlaybook={() => setTool('playbook')}
                  onOpenVoice={() => setTool('voice')}
                  onOpenMap={() => setTool('bharat')}
                  onViewForecast={() => setTab('forecast')}
                  onSelectCity={(id) => setCityId(id)}
                />
              )}
              {tab === 'forecast' && <ForecastView data={data} lang={lang} T={T} cityLabel={cityLabel} />}
              {tab === 'health' && <HealthView data={data} lang={lang} T={T} />}
              {tab === 'city' && (
                <CityView
                  cities={citiesQuery.data?.cities}
                  myCityId={cityId}
                  onSelectCity={(id) => setCityId(id)}
                  lang={lang}
                  T={T}
                  updatedAt={citiesQuery.data?.updatedAt ?? null}
                />
              )}
              {tab === 'tools' && <ToolsHub T={T} lang={lang} onOpen={(k) => setTool(k)} />}
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {/* Footer pinned to bottom */}
      <footer className="mt-auto border-t border-white/[0.05] px-4 py-4 pb-28">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-1.5 text-center">
          <span className="flex items-center gap-2 text-[11px] font-black tracking-wider text-slate-400">
            <Wind className="h-3.5 w-3.5 text-teal-400" />
            VayuPulse AI · {T.header.tagline}
          </span>
          <p className="text-[10px] text-slate-600">
            {T.common.dataSource} · {T.common.sourceNote}
          </p>
        </div>
      </footer>

      {/* Floating dock */}
      <BottomNav tab={tab} setTab={setTab} T={T} />

      {/* Tool overlay */}
      <ToolOverlay
        open={tool !== null}
        onClose={() => setTool(null)}
        title={activeToolDef ? activeToolDef.title(T) : ''}
        icon={activeToolDef ? <activeToolDef.icon className="h-5 w-5" /> : null}
      >
        {tool !== null && (
          <ToolContent
            tool={tool}
            data={aqiQuery.data}
            cities={citiesQuery.data?.cities}
            lang={lang}
            T={T}
            cityLabel={cityLabel}
          />
        )}
      </ToolOverlay>
    </div>
  )
}
