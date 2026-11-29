import { NextResponse } from 'next/server'
import { httpsGetJson } from '@/lib/http'

export const runtime = 'nodejs'

interface GeoResult {
  name: string
  admin1?: string
  country?: string
  lat: number
  lon: number
}

// Open-Meteo geocoding returns `latitude` / `longitude`.
interface UpstreamGeoResult {
  name?: string
  admin1?: string
  country?: string
  latitude?: number
  longitude?: number
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const q = (url.searchParams.get('q') ?? '').trim()
  if (!q || q.length < 2) {
    return NextResponse.json({ results: [] })
  }

  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`
    // IPv4-forced fetch - see src/lib/http.ts for why plain fetch is not used.
    const data = await httpsGetJson<{ results?: UpstreamGeoResult[] }>(geoUrl, 8000)

    const results: GeoResult[] = (data.results ?? [])
      .filter(
        (r): r is UpstreamGeoResult & { latitude: number; longitude: number } =>
          typeof r.latitude === 'number' && Number.isFinite(r.latitude) &&
          typeof r.longitude === 'number' && Number.isFinite(r.longitude),
      )
      .map((r) => ({
        name: r.name ?? '',
        admin1: r.admin1 ?? '',
        country: r.country ?? '',
        lat: r.latitude,
        lon: r.longitude,
      }))
    // India-first ordering.
    results.sort((a, b) => Number(b.country === 'India') - Number(a.country === 'India'))
    return NextResponse.json({ results })
  } catch {
    return NextResponse.json({ results: [] })
  }
}
