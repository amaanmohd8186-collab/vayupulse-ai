import { NextResponse } from 'next/server'
import { computeCpcbAqi, getAqiCategory } from '@/lib/aqi'
import { httpsGetJson } from '@/lib/http'

export const runtime = 'nodejs'

// Daily AQI history (Smog Calendar). GET /api/history?lat=..&lon=..&days=60
// Uses the CAMS reanalysis/forecast hourly PM2.5 series via past_days (max 92).
// Returns the most recent `days` (default 60) fully-aggregated calendar days.

const CACHE_TTL_MS = 30 * 60 * 1000
const cache = new Map<string, { ts: number; data: HistoryResponse }>()

export interface HistoryDay {
  date: string // YYYY-MM-DD
  avgPm25: number
  maxAqi: number
  avgAqi: number
  categoryKey: string
}

export interface HistoryResponse {
  updatedAt: string
  days: HistoryDay[]
}

interface OpenMeteoAirResponse {
  utc_offset_seconds?: number
  hourly?: {
    time: string[]
    pm2_5: (number | null)[]
  }
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  // NB: Number(null) === 0, so a *missing* param would silently pass the finite
  // check and query the middle of the ocean. Require non-empty strings first.
  const latRaw = url.searchParams.get('lat')
  const lonRaw = url.searchParams.get('lon')
  const lat = Number(latRaw)
  const lon = Number(lonRaw)
  const days = Math.min(60, Math.max(7, Number(url.searchParams.get('days')) || 60))
  if (
    latRaw === null ||
    latRaw.trim() === '' ||
    lonRaw === null ||
    lonRaw.trim() === '' ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    Math.abs(lat) > 90 ||
    Math.abs(lon) > 180
  ) {
    return NextResponse.json({ error: 'Valid lat and lon query parameters are required' }, { status: 400 })
  }

  const cacheKey = `${lat.toFixed(2)},${lon.toFixed(2)},${days}`
  const cached = cache.get(cacheKey)
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return NextResponse.json(cached.data)
  }

  try {
    const airUrl =
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}` +
      '&hourly=pm2_5&past_days=92&forecast_days=0&timezone=auto'
    const airRes = await httpsGetJson<OpenMeteoAirResponse>(airUrl, 12000)

    const times = airRes.hourly?.time ?? []
    const pm25Arr = airRes.hourly?.pm2_5 ?? []
    const utcOffset = airRes.utc_offset_seconds ?? 0

    // Group hourly PM2.5 into local calendar days (upstream times are already local).
    const byDate = new Map<string, number[]>()
    for (let i = 0; i < times.length; i++) {
      const pm25 = pm25Arr[i]
      if (pm25 === null || pm25 === undefined) continue
      const day = times[i].slice(0, 10)
      const arr = byDate.get(day)
      if (arr) arr.push(pm25)
      else byDate.set(day, [pm25])
    }

    // "Today" in the city's wall clock — only complete days make a fair calendar.
    const todayKey = new Date(Date.now() + utcOffset * 1000).toISOString().slice(0, 10)
    const all: HistoryDay[] = [...byDate.entries()]
      .filter(([day]) => day < todayKey)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, pm25s]) => {
        const avgPm25 = pm25s.reduce((s, x) => s + x, 0) / pm25s.length
        let maxAqi = 0
        let sumAqi = 0
        let n = 0
        for (const p of pm25s) {
          const aqi = computeCpcbAqi({ pm25: p }).aqi ?? 0
          maxAqi = Math.max(maxAqi, aqi)
          sumAqi += aqi
          n++
        }
        const avgAqi = n > 0 ? sumAqi / n : 0
        return {
          date,
          avgPm25: Math.round(avgPm25 * 10) / 10,
          maxAqi: Math.round(maxAqi),
          avgAqi: Math.round(avgAqi),
          categoryKey: getAqiCategory(Math.round(avgAqi)).key,
        }
      })

    const data: HistoryResponse = {
      updatedAt: new Date().toISOString(),
      days: all.slice(-days),
    }
    cache.set(cacheKey, { ts: Date.now(), data })
    return NextResponse.json(data)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown'
    return NextResponse.json({ error: `Failed to load history: ${message}` }, { status: 502 })
  }
}
