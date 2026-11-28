import { NextResponse } from 'next/server'
import { computeCpcbAqi, getAqiCategory } from '@/lib/aqi'
import { httpsGetJson } from '@/lib/http'
import { CITIES } from '@/lib/cities'
import type { CityAqi, CityAqiResponse } from '@/lib/types'

export const runtime = 'nodejs'

const CACHE_TTL_MS = 10 * 60 * 1000
let cached: { ts: number; data: CityAqiResponse } | null = null

interface OpenMeteoMultiCurrent {
  current?: {
    pm2_5?: number | null
    pm10?: number | null
  }
}

type MultiResponse = OpenMeteoMultiCurrent[] | OpenMeteoMultiCurrent

export async function GET() {
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return NextResponse.json(cached.data)
  }

  try {
    // Open-Meteo supports multiple locations in a single request via
    // comma-separated coordinates; the response is an array in input order.
    const lats = CITIES.map((c) => c.lat.toFixed(4)).join(',')
    const lons = CITIES.map((c) => c.lon.toFixed(4)).join(',')
    const url =
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lats}&longitude=${lons}` +
      '&current=pm2_5,pm10&timezone=auto'

    const raw = await httpsGetJson<MultiResponse>(url, 15000)
    const arr: OpenMeteoMultiCurrent[] = Array.isArray(raw) ? raw : [raw]

    const cities: CityAqi[] = CITIES.map((city, i) => {
      const cur = arr[i]?.current ?? {}
      const pm25 = cur.pm2_5 ?? null
      const pm10 = cur.pm10 ?? null
      const aqi = computeCpcbAqi({ pm25, pm10 }).aqi
      return {
        id: city.id,
        nameEn: city.nameEn,
        nameHi: city.nameHi,
        aqi,
        pm25,
        categoryKey: aqi === null ? null : getAqiCategory(aqi).key,
      }
    })

    const data: CityAqiResponse = { updatedAt: new Date().toISOString(), cities }
    cached = { ts: Date.now(), data }
    return NextResponse.json(data)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown error'
    return NextResponse.json({ error: `City AQI service failed: ${message}` }, { status: 502 })
  }
}
