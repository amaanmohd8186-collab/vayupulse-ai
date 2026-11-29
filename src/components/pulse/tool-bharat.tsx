'use client'

// VayuPulse AI — Bharat AQI Map: the whole of India, for real.
// States coloured by live CPCB AQI -> tap a state to zoom into its
// districts (each with live AQI at its centroid) -> search any town or
// village for point-level AQI from the CAMS satellite model.

import { useMemo, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Check, Home, Loader2, MapPin, Search, X } from 'lucide-react'
import { AQI_CATEGORIES, getAqiCategory } from '@/lib/aqi'
import {
  MAP_H,
  MAP_W,
  displayStateName,
  featureBBox,
  featurePath,
  loadDistricts,
  loadStates,
  project,
  stateNameHi,
  type IndiaFeature,
} from '@/lib/india-map'
import { useAppStore } from '@/store/use-app'
import type { UiText } from '@/lib/ui-text'
import { cn } from '@/lib/utils'
import { ListenButton } from './audio'
import { LiveBadge } from './fx'

interface MapAqiResponse {
  updatedAt: string
  points: { aqi: number | null; pm25: number | null; categoryKey: string | null }[]
}

interface GeoResult {
  name: string
  admin1: string
  country: string
  lat: number
  lon: number
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

function pointsParam(features: IndiaFeature[]): string {
  return features.map((f) => `${f.p.c[0].toFixed(2)},${f.p.c[1].toFixed(2)}`).join(';')
}

function useMapAqi(features: IndiaFeature[] | undefined, key: string, enabled: boolean) {
  return useQuery<MapAqiResponse>({
    queryKey: ['map-aqi', key],
    enabled: enabled && features !== undefined && features.length > 0,
    queryFn: async () => {
      const res = await fetch(`/api/map-aqi?points=${encodeURIComponent(pointsParam(features!))}`)
      if (!res.ok) throw new Error('Map AQI service unavailable')
      return res.json()
    },
    refetchInterval: 10 * 60 * 1000,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  })
}

export function BharatMapTool({ lang, T, cityLabel }: { lang: 'hi' | 'en'; T: UiText; cityLabel: string }) {
  const setCustomCity = useAppStore((s) => s.setCustomCity)
  const [selState, setSelState] = useState<string | null>(null)
  const [selDistrict, setSelDistrict] = useState<IndiaFeature | null>(null)
  const [hover, setHover] = useState<{ x: number; y: number; name: string; aqi: number | null } | null>(null)
  const [pin, setPin] = useState<GeoResult | null>(null)
  const [pinAqi, setPinAqi] = useState<MapAqiResponse['points'][number] | null>(null)
  const [savedCity, setSavedCity] = useState(false)
  const [q, setQ] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const svgRef = useRef<SVGSVGElement>(null)

  /* ---------- Geometry ---------- */
  const statesQuery = useQuery<IndiaFeature[], Error>({
    queryKey: ['india-states'],
    queryFn: loadStates,
    staleTime: Infinity,
    retry: 1,
  })
  const districtsQuery = useQuery<IndiaFeature[], Error>({
    queryKey: ['india-districts'],
    queryFn: loadDistricts,
    enabled: selState !== null,
    staleTime: Infinity,
    retry: 1,
  })

  const states = statesQuery.data

  /* ---------- Live AQI: all states, or the selected state's districts ---------- */
  const stateAqi = useMapAqi(states, 'states:all', states !== undefined)
  const stateAqiMap = useMemo(() => {
    const m = new Map<string, number | null>()
    if (states && stateAqi.data) {
      states.forEach((s, i) => m.set(s.p.n, stateAqi.data.points[i]?.aqi ?? null))
    }
    return m
  }, [states, stateAqi.data])

  const stateDistricts = useMemo(
    () => (districtsQuery.data ?? []).filter((d) => d.p.s === selState),
    [districtsQuery.data, selState],
  )
  const distAqi = useMapAqi(stateDistricts, `districts:${selState}`, selState !== null)
  const distAqiMap = useMemo(() => {
    const m = new Map<string, number | null>()
    if (stateDistricts && distAqi.data) {
      stateDistricts.forEach((d, i) => m.set(d.p.n, distAqi.data.points[i]?.aqi ?? null))
    }
    return m
  }, [stateDistricts, distAqi.data])

  /* ---------- Village / town search ---------- */
  const geoQuery = useQuery<{ results: GeoResult[] }, Error>({
    queryKey: ['geo-search', q],
    enabled: q.trim().length >= 2,
    staleTime: 60 * 1000,
    queryFn: async () => {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(q.trim())}`)
      if (!res.ok) throw new Error('Search unavailable')
      return res.json()
    },
  })
  const geoResults = (geoQuery.data?.results ?? []).filter((r) => r.country === 'India').slice(0, 6)

  const pinQuery = useQuery<MapAqiResponse, Error>({
    queryKey: ['map-aqi', `pin:${pin?.lat.toFixed(2)},${pin?.lon.toFixed(2)}`],
    enabled: pin !== null,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const res = await fetch(`/api/map-aqi?points=${pin!.lat.toFixed(2)},${pin!.lon.toFixed(2)}`)
      if (!res.ok) throw new Error('Map AQI service unavailable')
      return res.json()
    },
  })
  const pinCat = pinQuery.data?.points[0]?.aqi != null ? getAqiCategory(pinQuery.data.points[0].aqi) : null

  /* ---------- Zoom transform for the selected state ---------- */
  const selFeature = states?.find((s) => s.p.n === selState) ?? null
  const transform = useMemo(() => {
    if (!selFeature) return { k: 1, tx: 0, ty: 0 }
    const bb = featureBBox(selFeature)
    const bw = Math.max(bb.maxX - bb.minX, 30)
    const bh = Math.max(bb.maxY - bb.minY, 30)
    const k = clamp(Math.min(MAP_W / bw, MAP_H / bh) * 0.72, 1.15, 8)
    const cx = (bb.minX + bb.maxX) / 2
    const cy = (bb.minY + bb.maxY) / 2
    return { k, tx: MAP_W / 2 - k * cx, ty: MAP_H / 2 - k * cy }
  }, [selFeature])

  /* ---------- Stats ---------- */
  const rankedStates = useMemo(() => {
    if (!states) return []
    return states
      .map((s) => ({ n: s.p.n, aqi: stateAqiMap.get(s.p.n) ?? null }))
      .filter((s) => s.aqi !== null)
      .sort((a, b) => (a.aqi ?? 0) - (b.aqi ?? 0))
  }, [states, stateAqiMap])

  const pathCache = useMemo(() => {
    const m = new Map<string, string>()
    if (states) for (const s of states) m.set(`s:${s.p.n}`, featurePath(s))
    if (districtsQuery.data && selState) {
      for (const d of stateDistricts) m.set(`d:${d.p.n}`, featurePath(d))
    }
    return m
  }, [states, stateDistricts, districtsQuery.data, selState])

  /* ---------- Handlers ---------- */
  const onSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!hover) return
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect) return
    setHover((h) => (h ? { ...h, x: e.clientX - rect.left, y: e.clientY - rect.top } : h))
  }

  const pickPlace = (r: GeoResult) => {
    setPin(r)
    setSavedCity(false)
    setQ('')
    setSearchOpen(false)
    const p = pinQuery.data?.points[0]
    setPinAqi(p ?? null)
  }

  const pinPt = pin ? project(pin.lon, pin.lat) : null

  /* ---------- District / place detail card ---------- */
  const detail = useMemo(() => {
    if (pin) {
      const pt = pinQuery.data?.points[0] ?? pinAqi
      const aqi = pt?.aqi ?? null
      const cat = aqi !== null ? getAqiCategory(aqi) : null
      return {
        title: pin.name,
        sub: pin.admin1,
        aqi,
        pm25: pt?.pm25 ?? null,
        cat,
        kind: 'place' as const,
      }
    }
    if (selDistrict) {
      const aqi = distAqiMap.get(selDistrict.p.n) ?? null
      const cat = aqi !== null ? getAqiCategory(aqi) : null
      const pm25 = (() => {
        const i = stateDistricts.findIndex((d) => d.p.n === selDistrict.p.n)
        return i >= 0 ? (distAqi.data?.points[i]?.pm25 ?? null) : null
      })()
      return {
        title: selDistrict.p.n,
        sub: `${lang === 'hi' ? 'ज़िला' : 'district'} · ${stateNameHi(selState ?? '')}`,
        aqi,
        pm25,
        cat,
        kind: 'district' as const,
      }
    }
    return null
  }, [pin, pinQuery.data, pinAqi, selDistrict, distAqiMap, distAqi.data, stateDistricts, lang, selState])

  const detailSpeech = useMemo(() => {
    if (!detail || detail.aqi === null) return ''
    const cat = detail.cat!
    return lang === 'hi'
      ? `${detail.title} में अभी एक्यूआई ${detail.aqi} है — ${cat.labelHi}. ${cat.healthHi}`
      : `The AQI in ${detail.title} right now is ${detail.aqi} — ${cat.labelEn}. ${cat.healthEn}`
  }, [detail, lang])

  /* ---------- Render ---------- */
  const updatedAt = stateAqi.data?.updatedAt ?? distAqi.data?.updatedAt ?? null

  return (
    <div className="space-y-4">
      {/* Search + breadcrumb bar */}
      <div className="flex flex-wrap items-center gap-2">
        {selState ? (
          <button
            onClick={() => {
              setSelState(null)
              setSelDistrict(null)
            }}
            className="glass-chip flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold text-teal-300 transition-colors hover:text-teal-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {T.bharat.backIndia}
          </button>
        ) : (
          <span className="glass-chip flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-black text-slate-200">
            <MapPin className="h-3.5 w-3.5 text-teal-300" />
            {selState ? displayStateName(selState) : 'भारत / India'}
          </span>
        )}
        <button
          onClick={() => setSearchOpen((v) => !v)}
          className="glass-chip flex min-w-0 flex-1 items-center gap-2 px-3 py-1.5 text-left text-[11px] font-semibold text-slate-400 transition-colors hover:border-teal-400/50 sm:max-w-xs"
        >
          <Search className="h-3.5 w-3.5 shrink-0 text-teal-300" />
          <span className="truncate">{q || T.bharat.searchPlaceholder}</span>
        </button>
        {updatedAt && (
          <LiveBadge label={T.header.live} time={updatedAt.slice(11, 16)} className="ml-auto" />
        )}
      </div>

      {/* Village / town search panel */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="glass-card overflow-hidden"
          >
            <div className="flex items-center gap-2 border-b border-white/[0.07] px-4 py-2.5">
              <Search className="h-4 w-4 shrink-0 text-teal-300" />
              <input
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={T.bharat.searchPlaceholder}
                className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
              />
              <button onClick={() => { setSearchOpen(false); setQ('') }} aria-label={T.common.close}>
                <X className="h-4 w-4 text-slate-500 hover:text-slate-200" />
              </button>
            </div>
            {q.trim().length >= 2 && (
              <div className="max-h-56 overflow-y-auto p-2">
                {geoQuery.isLoading && (
                  <p className="flex items-center gap-2 px-3 py-3 text-xs text-slate-500">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> {T.common.loading}
                  </p>
                )}
                {geoResults.length === 0 && !geoQuery.isLoading && (
                  <p className="px-3 py-3 text-xs text-slate-500">{T.bharat.noResults}</p>
                )}
                {geoResults.map((r) => (
                  <button
                    key={`${r.name}-${r.lat}-${r.lon}`}
                    onClick={() => pickPlace(r)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-white/[0.05]"
                  >
                    <span className="text-sm font-semibold text-slate-100">{r.name}</span>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{r.admin1}</span>
                  </button>
                ))}
              </div>
            )}
            {q.trim().length < 2 && (
              <p className="px-4 py-3 text-[11px] leading-relaxed text-slate-500">{T.bharat.searchHint}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* The map */}
      <div className="glass-card relative overflow-hidden p-2">
        {statesQuery.isLoading && (
          <div className="flex h-[420px] flex-col items-center justify-center gap-3 text-slate-400">
            <Loader2 className="h-7 w-7 animate-spin text-teal-300" />
            <p className="text-xs font-bold">{T.bharat.loadingMap}</p>
          </div>
        )}
        {statesQuery.isError && (
          <div className="flex h-[420px] items-center justify-center text-xs text-red-300">
            {T.common.error} —{' '}
            <button className="ml-1 underline" onClick={() => statesQuery.refetch()}>
              {T.common.retry}
            </button>
          </div>
        )}
        {states && (
          <>
            <svg
              ref={svgRef}
              viewBox={`0 0 ${MAP_W} ${MAP_H}`}
              className="h-auto w-full touch-pan-y select-none"
              style={{ maxHeight: 580, aspectRatio: '800 / 980' }}
              role="img"
              aria-label="India AQI map"
              onPointerMove={onSvgPointerMove}
              onPointerLeave={() => setHover(null)}
            >
              <defs>
                <filter id="mapGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="6" result="b" />
                  <feMerge>
                    <feMergeNode in="b" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <g
                style={{
                  transform: `translate(${transform.tx}px, ${transform.ty}px) scale(${transform.k})`,
                  transition: 'transform 700ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {/* States layer */}
                {states.map((s) => {
                  const isSel = selState === s.p.n
                  const aqi = stateAqiMap.get(s.p.n) ?? null
                  const cat = aqi !== null ? getAqiCategory(aqi) : null
                  const dim = selState !== null && !isSel
                  return (
                    <path
                      key={s.p.n}
                      d={pathCache.get(`s:${s.p.n}`)}
                      fill={cat ? cat.color : 'rgba(100, 130, 170, 0.14)'}
                      fillOpacity={isSel ? 0.35 : dim ? 0.08 : 0.62}
                      stroke={isSel ? 'rgba(94, 234, 212, 0.95)' : 'rgba(10, 18, 32, 0.9)'}
                      strokeWidth={isSel ? 2.2 / transform.k : 1.2 / transform.k}
                      className={cn('cursor-pointer transition-[fill-opacity,filter] duration-150 hover:brightness-125', dim && 'pointer-events-none')}
                      filter={isSel ? 'url(#mapGlow)' : undefined}
                      onPointerEnter={() => {
                        const bb = featureBBox(s)
                        setHover({
                          x: (bb.minX + bb.maxX) / 2,
                          y: bb.minY,
                          name: lang === 'hi' ? stateNameHi(s.p.n) : displayStateName(s.p.n),
                          aqi,
                        })
                      }}
                      onClick={() => {
                        setSelState(s.p.n)
                        setSelDistrict(null)
                        setPin(null)
                      }}
                    />
                  )
                })}

                {/* Districts layer (selected state only) */}
                {selState &&
                  stateDistricts.map((d, i) => {
                    const aqi = distAqiMap.get(d.p.n) ?? null
                    const cat = aqi !== null ? getAqiCategory(aqi) : null
                    const isSel = selDistrict?.p.n === d.p.n
                    const pop = i * 14 // stagger
                    return (
                      <motion.path
                        key={`${d.p.s}:${d.p.n}`}
                        d={pathCache.get(`d:${d.p.n}`)}
                        fill={cat ? cat.color : 'rgba(100, 130, 170, 0.14)'}
                        fillOpacity={isSel ? 0.95 : 0.88}
                        stroke={isSel ? 'rgba(255,255,255,0.95)' : 'rgba(8, 14, 26, 0.95)'}
                        strokeWidth={(isSel ? 2 : 1) / transform.k}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: Math.min(pop, 700) / 1000, duration: 0.35 }}
                        className="cursor-pointer transition-[fill-opacity] duration-150 hover:brightness-125"
                        onPointerEnter={() => {
                          const bb = featureBBox(d)
                          setHover({
                            x: (bb.minX + bb.maxX) / 2,
                            y: bb.minY,
                            name: d.p.n,
                            aqi,
                          })
                        }}
                        onClick={() => {
                          setSelDistrict(d)
                          setPin(null)
                        }}
                      />
                    )
                  })}

                {/* Searched village/town pin */}
                {pinPt && (
                  <g style={{ transform: `translate(${pinPt.x}px, ${pinPt.y}px)`, pointerEvents: 'none' }}>
                    <circle r={10 / transform.k} fill="none" stroke="#5eead4" strokeWidth={1.5 / transform.k}>
                      <animate attributeName="r" values={`${6 / transform.k};${16 / transform.k}`} dur="1.6s" repeatCount="indefinite" />
                      <animate attributeName="stroke-opacity" values="0.9;0" dur="1.6s" repeatCount="indefinite" />
                    </circle>
                    <circle r={3.4 / transform.k} fill="#5eead4" stroke="#03211d" strokeWidth={1 / transform.k} />
                  </g>
                )}
              </g>
            </svg>

            {/* Hover tooltip */}
            {hover && (
              <div
                className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-xl px-3 py-1.5 text-xs font-bold shadow-lg"
                style={{
                  left: clamp(hover.x, 60, MAP_W - 60),
                  top: hover.y,
                  background: 'rgba(6, 12, 24, 0.92)',
                  border: '1px solid rgba(148, 184, 220, 0.25)',
                  color: '#e8f4ff',
                }}
              >
                {hover.name}
                {hover.aqi !== null && (
                  <span
                    className="ml-1.5 rounded-md px-1.5 py-0.5 tabular-nums text-[#03211d]"
                    style={{ background: getAqiCategory(hover.aqi).color }}
                  >
                    {hover.aqi}
                  </span>
                )}
              </div>
            )}

            {/* Status chips */}
            <div className="absolute left-3 top-3 flex flex-col gap-1.5">
              {stateAqi.isLoading && !stateAqi.data && (
                <span className="glass-chip flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold text-slate-300">
                  <Loader2 className="h-3 w-3 animate-spin text-teal-300" />
                  {T.bharat.loadingAqi}
                </span>
              )}
              {selState && (
                <span className="glass-chip flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-black text-slate-200">
                  {lang === 'hi' ? stateNameHi(selState) : displayStateName(selState)} · {stateDistricts.length}{' '}
                  {T.bharat.districtCount}
                </span>
              )}
            </div>
          </>
        )}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-1">
        <span className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">{T.bharat.legendTitle}</span>
        {AQI_CATEGORIES.map((c) => (
          <span key={c.key} className="flex items-center gap-1 text-[10px] font-semibold text-slate-400">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: c.color }} />
            {lang === 'hi' ? c.labelHi : c.labelEn}
          </span>
        ))}
      </div>

      {/* Detail card: district or searched place */}
      <AnimatePresence>
        {detail && (
          <motion.div
            key={`${detail.title}-${detail.aqi ?? 'na'}`}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="glass-card flex items-center gap-4 p-4"
            style={{
              boxShadow:
                detail.cat
                  ? `0 18px 44px -22px ${detail.cat.color}88, inset 0 1px 0 rgba(255,255,255,0.09)`
                  : undefined,
            }}
          >
            {detail.aqi !== null && detail.cat ? (
              <div
                className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl"
                style={{
                  background: `radial-gradient(circle at 32% 28%, ${detail.cat.color}66, rgba(6,14,26,0.9))`,
                  border: `1px solid ${detail.cat.color}88`,
                  boxShadow: `0 0 24px -8px ${detail.cat.color}cc`,
                }}
              >
                <span className="text-xl font-black tabular-nums text-slate-50">{detail.aqi}</span>
                <span className="text-[8px] font-black uppercase tracking-widest text-slate-300">AQI</span>
              </div>
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/[0.06] text-slate-400">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-black text-slate-100">{detail.title}</p>
              <p className="mt-0.5 truncate text-[11px] font-semibold text-slate-400">{detail.sub}</p>
              {detail.cat && (
                <p className="mt-1 flex items-center gap-1.5 text-xs font-bold" style={{ color: detail.cat.color }}>
                  <span className="h-2 w-2 rounded-full" style={{ background: detail.cat.color }} />
                  {lang === 'hi' ? detail.cat.labelHi : detail.cat.labelEn}
                  {detail.pm25 !== null && (
                    <span className="ml-1 font-semibold text-slate-500">
                      · {T.bharat.pm25Now}: {Math.round(detail.pm25)} µg/m³
                    </span>
                  )}
                </p>
              )}
            </div>
            <div className="flex shrink-0 flex-col items-end gap-2">
              {detailSpeech && (
                <ListenButton text={detailSpeech} lang={lang} T={T} compact label={T.bharat.listenLabel} />
              )}
              {detail.kind === 'place' && pin && (
                <button
                  onClick={() => {
                    setCustomCity({ lat: pin.lat, lon: pin.lon, label: pin.name })
                    setSavedCity(true)
                  }}
                  className={cn(
                    'flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-black transition-transform active:scale-95',
                    savedCity ? 'bg-emerald-400 text-[#03211d]' : 'bg-gradient-to-br from-teal-300 to-teal-500 text-[#03211d]',
                  )}
                >
                  {savedCity ? <Check className="h-3.5 w-3.5" /> : <Home className="h-3.5 w-3.5" />}
                  {savedCity ? T.bharat.setMyCityDone : T.bharat.setMyCity}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cleanest / worst live ranking chips */}
      {!selState && rankedStates.length >= 2 && (
        <div className="grid grid-cols-2 gap-3">
          {[0, rankedStates.length - 1].map((i, idx) => {
            const s = rankedStates[i]
            const cat = getAqiCategory(s.aqi)
            return (
              <div
                key={s.n}
                className="glass-card flex items-center gap-3 p-3.5"
                style={{ boxShadow: `0 16px 38px -22px ${cat.color}88, inset 0 1px 0 rgba(255,255,255,0.08)` }}
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black tabular-nums"
                  style={{ background: `${cat.color}22`, color: cat.color, border: `1px solid ${cat.color}55` }}
                >
                  {s.aqi}
                </span>
                <div className="min-w-0">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-500">
                    {idx === 0 ? T.bharat.cleanest : T.bharat.worst}
                  </p>
                  <p className="truncate text-xs font-bold text-slate-100">
                    {lang === 'hi' ? stateNameHi(s.n) : displayStateName(s.n)}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <p className="px-2 text-center text-[10px] leading-relaxed text-slate-500">
        {T.bharat.tapState} · {cityLabel}
      </p>
    </div>
  )
}
