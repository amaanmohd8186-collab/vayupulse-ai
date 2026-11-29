import { NextResponse } from 'next/server'
import {
  computeCpcbAqi,
  getAqiCategory,
  getGrapStage,
  findVentilationWindows,
  type HourlyPm,
  type PollutantKey,
} from '@/lib/aqi'
import { httpsGetJson } from '@/lib/http'
import type {
  AqiData,
  AqiHourlyPoint,
  AqiDailyPoint,
  WeatherDailyPoint,
  WeatherHourlyPoint,
} from '@/lib/types'

export const runtime = 'nodejs'

// In-memory cache: key -> { ts, data }, TTL 10 minutes.
const CACHE_TTL_MS = 10 * 60 * 1000
const cache = new Map<string, { ts: number; data: AqiData }>()

interface OpenMeteoCurrentAir {
  pm2_5?: number | null
  pm10?: number | null
  carbon_monoxide?: number | null
  nitrogen_dioxide?: number | null
  sulphur_dioxide?: number | null
  ozone?: number | null
  us_aqi?: number | null
  dust?: number | null
  uv_index?: number | null
  aerosol_optical_depth?: number | null
}

interface OpenMeteoAirResponse {
  utc_offset_seconds?: number
  current?: OpenMeteoCurrentAir
  hourly?: {
    time: string[]
    pm2_5: (number | null)[]
    pm10: (number | null)[]
    dust?: (number | null)[]
    uv_index?: (number | null)[]
  }
}

interface OpenMeteoForecastResponse {
  current?: {
    temperature_2m?: number | null
    apparent_temperature?: number | null
    relative_humidity_2m?: number | null
    wind_speed_10m?: number | null
    wind_direction_10m?: number | null
    weather_code?: number | null
    is_day?: number | null
  }
  hourly?: {
    time: string[]
    temperature_2m: (number | null)[]
    relative_humidity_2m: (number | null)[]
    wind_speed_10m: (number | null)[]
  }
  daily?: {
    time: string[]
    temperature_2m_max: (number | null)[]
    temperature_2m_min: (number | null)[]
    weather_code: (number | null)[]
    sunrise: (string | null)[]
    sunset: (string | null)[]
  }
}

function withServerOffset(isoLocal: string): string {
  const offsetMinutes = -new Date().getTimezoneOffset()
  const sign = offsetMinutes >= 0 ? '+' : '-'
  const abs = Math.abs(offsetMinutes)
  const oh = String(Math.floor(abs / 60)).padStart(2, '0')
  const om = String(abs % 60).padStart(2, '0')
  return `${isoLocal}${sign}${oh}:${om}`
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  // NB: Number(null) === 0, so a *missing* param would silently pass the finite
  // check and query the middle of the ocean. Require non-empty strings first.
  const latRaw = url.searchParams.get('lat')
  const lonRaw = url.searchParams.get('lon')
  const lat = Number(latRaw)
  const lon = Number(lonRaw)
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

  const cacheKey = `${lat.toFixed(2)},${lon.toFixed(2)}`
  const cached = cache.get(cacheKey)
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return NextResponse.json(cached.data)
  }

  try {
    const airUrl =
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}` +
      '&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,us_aqi,dust,uv_index,aerosol_optical_depth' +
      '&hourly=pm2_5,pm10,dust,uv_index&past_days=2&forecast_days=5&timezone=auto'
    const weatherUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      '&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_direction_10m,weather_code,is_day' +
      '&hourly=temperature_2m,relative_humidity_2m,wind_speed_10m&forecast_days=5&timezone=auto' +
      '&daily=temperature_2m_max,temperature_2m_min,weather_code,sunrise,sunset'

    const [airRes, weatherRes] = await Promise.all([
      httpsGetJson<OpenMeteoAirResponse>(airUrl, 9000).catch((err: unknown) => {
        throw new Error(`Air quality service unavailable (${err instanceof Error ? err.message : 'unknown'})`)
      }),
      httpsGetJson<OpenMeteoForecastResponse>(weatherUrl, 9000).catch(() => null),
    ])

    const cur = airRes.current ?? {}
    const utcOffset = airRes.utc_offset_seconds ?? 0

    // CO arrives in µg/m³; CPCB sub-index expects mg/m³.
    const coUgm3 = cur.carbon_monoxide ?? null
    const coMgm3 = coUgm3 === null ? null : coUgm3 / 1000

    const computed = computeCpcbAqi({
      pm25: cur.pm2_5 ?? null,
      pm10: cur.pm10 ?? null,
      no2: cur.nitrogen_dioxide ?? null,
      so2: cur.sulphur_dioxide ?? null,
      o3: cur.ozone ?? null,
      co: coMgm3,
    })

    if (computed.aqi === null) {
      return NextResponse.json({ error: 'No pollutant readings available for this location' }, { status: 502 })
    }

    const category = getAqiCategory(computed.aqi)
    const weatherCur = weatherRes?.current ?? {}

    // ---- Hourly series (full arrays, including past days) ----
    const hourlyRaw: { time: string; pm25: number; pm10: number | null; dust: number | null; uv: number | null }[] = []
    const times = airRes.hourly?.time ?? []
    const pm25Arr = airRes.hourly?.pm2_5 ?? []
    const pm10Arr = airRes.hourly?.pm10 ?? []
    const dustArr = airRes.hourly?.dust ?? []
    const uvArr = airRes.hourly?.uv_index ?? []
    for (let i = 0; i < times.length; i++) {
      const pm25 = pm25Arr[i]
      if (pm25 === null || pm25 === undefined) continue
      hourlyRaw.push({
        time: times[i].replace(' ', 'T').slice(0, 16),
        pm25,
        pm10: pm10Arr[i] ?? null,
        dust: dustArr[i] ?? null,
        uv: uvArr[i] ?? null,
      })
    }

    // "Now" in the city's wall clock, floored to the current hour.
    const nowLocalHour =
      new Date(Date.now() + utcOffset * 1000).toISOString().slice(0, 13) + ':00'

    const toHourlyPoint = (h: {
      time: string
      pm25: number
      pm10: number | null
      dust: number | null
      uv: number | null
    }): AqiHourlyPoint => {
      const sub = computeCpcbAqi({ pm25: h.pm25, pm10: h.pm10 })
      const aqi = sub.aqi ?? 0
      return {
        time: h.time,
        pm25: h.pm25,
        pm10: h.pm10,
        aqi,
        categoryKey: getAqiCategory(aqi).key,
        uv: h.uv,
        dust: h.dust,
      }
    }

    // ---- Past 48h series (for charts + history) ----
    const pastHourly: AqiHourlyPoint[] = hourlyRaw
      .filter((h) => h.time < nowLocalHour)
      .slice(-48)
      .map(toHourlyPoint)

    // ---- 72-hour forward series ----
    const hourly: AqiHourlyPoint[] = hourlyRaw
      .filter((h) => h.time >= nowLocalHour)
      .slice(0, 72)
      .map(toHourlyPoint)

    // ---- Yesterday average AQI (for the hero delta) ----
    const yesterdayKey = new Date(Date.now() + utcOffset * 1000 - 24 * 3600 * 1000)
      .toISOString()
      .slice(0, 10)
    const yesterdayHours = hourlyRaw.filter((h) => h.time.slice(0, 10) === yesterdayKey)
    const yesterdayAqi =
      yesterdayHours.length > 0
        ? Math.round(
            yesterdayHours.reduce((s, h) => s + (computeCpcbAqi({ pm25: h.pm25, pm10: h.pm10 }).aqi ?? 0), 0) /
              yesterdayHours.length,
          )
        : null

    // ---- Daily forecast (5 calendar days from today) ----
    const todayKey = nowLocalHour.slice(0, 10)
    const byDate = new Map<string, { pm25s: number[]; maxAqi: number; minAqi: number }>()
    for (const h of hourlyRaw) {
      const day = h.time.slice(0, 10)
      const sub = computeCpcbAqi({ pm25: h.pm25, pm10: h.pm10 })
      const aqi = sub.aqi ?? 0
      const entry = byDate.get(day) ?? { pm25s: [], maxAqi: 0, minAqi: 500 }
      entry.pm25s.push(h.pm25)
      entry.maxAqi = Math.max(entry.maxAqi, aqi)
      entry.minAqi = day === todayKey ? entry.minAqi : Math.min(entry.minAqi, aqi)
      byDate.set(day, entry)
    }
    const daily: AqiDailyPoint[] = [...byDate.entries()]
      .filter(([day]) => day >= todayKey)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(0, 5)
      .map(([date, v]) => {
        const avg = v.pm25s.length > 0 ? Math.round(v.pm25s.reduce((s, x) => s + x, 0) / v.pm25s.length) : 0
        return {
          date,
          maxAqi: Math.round(v.maxAqi),
          minAqi: Math.round(v.minAqi === 500 ? v.maxAqi : v.minAqi),
          avgPm25: avg,
          categoryKey: getAqiCategory(v.maxAqi).key,
        }
      })

    // ---- Weather hourly (aligned with AQI hours, next 48h) ----
    const weatherHourly: WeatherHourlyPoint[] = []
    const whTime = weatherRes?.hourly?.time ?? []
    const whTemp = weatherRes?.hourly?.temperature_2m ?? []
    const whHum = weatherRes?.hourly?.relative_humidity_2m ?? []
    const whWind = weatherRes?.hourly?.wind_speed_10m ?? []
    const whIdx = new Map<string, number>()
    for (let i = 0; i < whTime.length; i++) whIdx.set(whTime[i].slice(0, 16), i)
    for (const h of hourly.slice(0, 48)) {
      const i = whIdx.get(h.time)
      weatherHourly.push({
        time: h.time,
        temp: i !== undefined ? (whTemp[i] ?? null) : null,
        humidity: i !== undefined ? (whHum[i] ?? null) : null,
        wind: i !== undefined ? (whWind[i] ?? null) : null,
      })
    }

    // ---- Weather daily (5 days) ----
    const weatherDaily: WeatherDailyPoint[] = []
    const dTime = weatherRes?.daily?.time ?? []
    const dMax = weatherRes?.daily?.temperature_2m_max ?? []
    const dMin = weatherRes?.daily?.temperature_2m_min ?? []
    const dCode = weatherRes?.daily?.weather_code ?? []
    const dRise = weatherRes?.daily?.sunrise ?? []
    const dSet = weatherRes?.daily?.sunset ?? []
    for (let i = 0; i < Math.min(dTime.length, 5); i++) {
      if (dTime[i] < todayKey) continue
      weatherDaily.push({
        date: dTime[i],
        tMax: dMax[i] ?? null,
        tMin: dMin[i] ?? null,
        weatherCode: dCode[i] ?? null,
        sunrise: (dRise[i] ?? '').slice(11, 16) || null,
        sunset: (dSet[i] ?? '').slice(11, 16) || null,
      })
    }

    // ---- Ventilation windows (future only) ----
    const ventInput: HourlyPm[] = hourly.map((h) => ({
      time: withServerOffset(h.time),
      pm25: h.pm25,
    }))
    const ventilation = findVentilationWindows(ventInput).map((w) => ({
      start: w.start.slice(0, 16),
      end: w.end.slice(0, 16),
      avgPm25: w.avgPm25,
      bestHour: w.bestHour.slice(0, 16),
    }))

    const data: AqiData = {
      updatedAt: new Date().toISOString(),
      nowLocal: new Date(Date.now() + utcOffset * 1000).toISOString().slice(0, 16),
      current: {
        aqi: computed.aqi,
        usAqi: cur.us_aqi ?? null,
        categoryKey: category.key,
        dominant: computed.dominant as PollutantKey | null,
        subIndices: computed.subIndices,
        readings: {
          pm25: cur.pm2_5 ?? null,
          pm10: cur.pm10 ?? null,
          no2: cur.nitrogen_dioxide ?? null,
          so2: cur.sulphur_dioxide ?? null,
          o3: cur.ozone ?? null,
          coUgm3,
        },
        weather: {
          temp: weatherCur.temperature_2m ?? null,
          feelsLike: weatherCur.apparent_temperature ?? null,
          humidity: weatherCur.relative_humidity_2m ?? null,
          windSpeed: weatherCur.wind_speed_10m ?? null,
          windDirection: weatherCur.wind_direction_10m ?? null,
          weatherCode: weatherCur.weather_code ?? null,
          isDay: weatherCur.is_day === 1,
        },
        uv: cur.uv_index ?? null,
        dust: cur.dust ?? null,
        aod: cur.aerosol_optical_depth ?? null,
      },
      hourly,
      pastHourly,
      daily,
      weatherHourly,
      weatherDaily,
      yesterdayAqi,
      ventilation,
      grapStage: getGrapStage(computed.aqi)?.stage ?? null,
    }

    cache.set(cacheKey, { ts: Date.now(), data })
    return NextResponse.json(data)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: `Failed to load air quality data: ${message}` }, { status: 500 })
  }
}
