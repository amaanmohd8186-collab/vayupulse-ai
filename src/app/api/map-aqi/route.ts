import { NextResponse } from 'next/server'
import { computeCpcbAqi, getAqiCategory } from '@/lib/aqi'
import { httpsGetJson } from '@/lib/http'

export const runtime = 'nodejs'

// Batch live AQI for many coordinates at once (Bharat Map: states + districts).
// GET /api/map-aqi?points=28.6,77.2;19.1,72.9;...
// Returns { updatedAt, points: [{ aqi, pm25, categoryKey }] } aligned to input order.

const CACHE_TTL_MS = 10 * 60 * 1000
const cache = new Map<string, { ts: number; data: MapAqiResponse }>()

export interface MapAqiPoint {
  aqi: number | null
  pm25: number | null
  categoryKey: string | null
}

export interface MapAqiResponse {
  updatedAt: string
  points: MapAqiPoint[]
}

interface OpenMeteoMultiResponseItem {
  current?: {
    pm2_5?: number | null
    pm10?: number | null
  }
}

async function fetchBatch(coords: { lat: number; lon: number }[]): Promise<MapAqiPoint[]> {
  if (coords.length === 0) return []
  const lats = coords.map((c) => c.lat.toFixed(3)).join(',')
  const lons = coords.map((c) => c.lon.toFixed(3)).join(',')
  const url =
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lats}&longitude=${lons}` +
    '&current=pm2_5,pm10&timezone=auto'
  // Upstream returns a single object for one coordinate and an array for many.
  const raw = await httpsGetJson<OpenMeteoMultiResponseItem | OpenMeteoMultiResponseItem[]>(url, 12000)
  const items = Array.isArray(raw) ? raw : [raw]
  return coords.map((_, i) => {
    const cur = items[i]?.current
    const pm25 = cur?.pm2_5 ?? null
    const pm10 = cur?.pm10 ?? null
    const aqi = pm25 === null && pm10 === null ? null : computeCpcbAqi({ pm25, pm10 }).aqi
    return {
      aqi,
      pm25,
      categoryKey: aqi === null ? null : getAqiCategory(aqi).key,
    }
  })
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const raw = url.searchParams.get('points') ?? ''
  const parsed: { lat: number; lon: number }[] = []
  for (const token of raw.split(';').filter(Boolean).slice(0, 120)) {
    const [latStr, lonStr] = token.split(',')
    const lat = Number(latStr)
    const lon = Number(lonStr)
    if (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
      parsed.push({ lat: Number(lat.toFixed(2)), lon: Number(lon.toFixed(2)) })
    }
  }
  if (parsed.length === 0) {
    return NextResponse.json({ error: 'Valid points query parameter required (lat,lon;lat,lon...)' }, { status: 400 })
  }

  const cacheKey = parsed.map((p) => `${p.lat},${p.lon}`).join(';')
  const cached = cache.get(cacheKey)
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return NextResponse.json(cached.data)
  }

  try {
    // Upstream handles comma-separated multi coordinates; chunk to keep URLs sane.
    const chunks: { lat: number; lon: number }[][] = []
    for (let i = 0; i < parsed.length; i += 50) chunks.push(parsed.slice(i, i + 50))
    const results = await Promise.all(chunks.map((c) => fetchBatch(c)))
    const points = results.flat()

    const data: MapAqiResponse = {
      updatedAt: new Date().toISOString(),
      points,
    }
    cache.set(cacheKey, { ts: Date.now(), data })
    return NextResponse.json(data)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown'
    return NextResponse.json({ error: `Failed to load map AQI data: ${message}` }, { status: 502 })
  }
}
