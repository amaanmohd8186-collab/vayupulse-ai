import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET } from '../route'
import { httpsGetJson } from '@/lib/http'
import { computeCpcbAqi } from '@/lib/aqi'

vi.mock('@/lib/http', () => ({
  httpsGetJson: vi.fn(),
}))

const mockedGetJson = vi.mocked(httpsGetJson)

// IST wall-clock "YYYY-MM-DD HH:00" n hours from now
function istHourString(offsetHours: number): string {
  const IST_OFFSET_MS = 5.5 * 3600 * 1000
  const d = new Date(Date.now() + IST_OFFSET_MS + offsetHours * 3600 * 1000)
  return d.toISOString().slice(0, 13) + ':00'
}

function buildAirResponse() {
  const times: string[] = []
  const pm25: number[] = []
  const pm10: number[] = []
  // past 48h .. next 72h, PM2.5 cycling 45-75 (<=90 so ventilation windows exist)
  for (let i = -48; i <= 96; i++) {
    times.push(istHourString(i).replace('T', ' '))
    pm25.push(45 + Math.abs(i % 30))
    pm10.push(90 + Math.abs(i % 40))
  }
  return {
    utc_offset_seconds: 19800, // IST +5:30
    current: {
      pm2_5: 100,
      pm10: 150,
      carbon_monoxide: 800, // ug/m3 -> 0.8 mg/m3
      nitrogen_dioxide: 40,
      sulphur_dioxide: 20,
      ozone: 30,
      us_aqi: 118,
      dust: 10,
      uv_index: 3,
      aerosol_optical_depth: 0.4,
    },
    hourly: { time: times, pm2_5: pm25, pm10: pm10, dust: pm10.map(() => 5), uv_index: pm25.map(() => 2) },
  }
}

function buildWeatherResponse(times: string[]) {
  return {
    current: {
      temperature_2m: 22.5,
      apparent_temperature: 21,
      relative_humidity_2m: 60,
      wind_speed_10m: 8,
      wind_direction_10m: 120,
      weather_code: 1,
      is_day: 1,
    },
    hourly: {
      time: times,
      temperature_2m: times.map(() => 22),
      relative_humidity_2m: times.map(() => 55),
      wind_speed_10m: times.map(() => 7),
    },
    daily: {
      time: ['2026-11-27', '2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02'],
      temperature_2m_max: [26, 25, 24, 23, 22, 21],
      temperature_2m_min: [12, 11, 10, 10, 9, 9],
      weather_code: [1, 2, 3, 0, 1, 2],
      sunrise: Array(6).fill('2026-11-29T06:55'),
      sunset: Array(6).fill('2026-11-29T17:40'),
    },
  }
}

function airTimes(): string[] {
  return Array.from({ length: 145 }, (_, i) => istHourString(i - 48).replace('T', ' '))
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('GET /api/aqi', () => {
  it('rejects requests without coordinates with 400', async () => {
    const res = await GET(new Request('http://localhost/api/aqi'))
    expect(res.status).toBe(400)
    const body = (await res.json()) as { error: string }
    expect(body.error).toMatch(/lat and lon/i)
  })

  it('rejects out-of-range coordinates with 400', async () => {
    const res1 = await GET(new Request('http://localhost/api/aqi?lat=95&lon=77'))
    const res2 = await GET(new Request('http://localhost/api/aqi?lat=28.6&lon=200'))
    const res3 = await GET(new Request('http://localhost/api/aqi?lat=abc&lon=def'))
    expect(res1.status).toBe(400)
    expect(res2.status).toBe(400)
    expect(res3.status).toBe(400)
  })

  it('returns the computed CPCB AQI and full payload for valid coordinates', async () => {
    const air = buildAirResponse()
    const weather = buildWeatherResponse(air.hourly.time)
    mockedGetJson.mockImplementation(async (url: string) => {
      if (url.includes('air-quality-api')) return air
      if (url.includes('api.open-meteo.com')) return weather
      throw new Error('Unexpected upstream: ' + url)
    })

    const res = await GET(new Request('http://localhost/api/aqi?lat=28.6139&lon=77.209'))
    expect(res.status).toBe(200)
    const data = await res.json()

    // PM2.5 = 100 dominates (sub-index ~234, Poor band)
    const expected = computeCpcbAqi({
      pm25: 100,
      pm10: 150,
      no2: 40,
      so2: 20,
      o3: 30,
      co: 0.8,
    })
    expect(data.current.aqi).toBe(expected.aqi)
    expect(data.current.dominant).toBe('pm25')
    expect(['good', 'satisfactory', 'moderate', 'poor', 'very-poor', 'severe']).toContain(
      data.current.categoryKey,
    )

    // Full response shape
    expect(typeof data.updatedAt).toBe('string')
    expect(typeof data.nowLocal).toBe('string')
    expect(typeof data.current.subIndices).toBe('object')
    expect(data.current.readings.pm25).toBe(100)
    expect(data.current.readings.coUgm3).toBe(800)
    expect(data.current.weather.temp).toBe(22.5)
    expect(Array.isArray(data.hourly)).toBe(true)
    expect(data.hourly.length).toBeGreaterThan(0)
    expect(data.hourly.length).toBeLessThanOrEqual(72)
    expect(Array.isArray(data.pastHourly)).toBe(true)
    expect(Array.isArray(data.daily)).toBe(true)
    expect(data.daily.length).toBeGreaterThan(0)
    expect(data.daily.length).toBeLessThanOrEqual(5)
    expect(Array.isArray(data.weatherHourly)).toBe(true)
    expect(Array.isArray(data.weatherDaily)).toBe(true)
    expect(Array.isArray(data.ventilation)).toBe(true)

    // Hourly points carry AQI + category
    for (const h of data.hourly) {
      expect(h.pm25).toBeGreaterThanOrEqual(0)
      expect(h.aqi).toBeGreaterThanOrEqual(0)
      expect(['good', 'satisfactory', 'moderate', 'poor', 'very-poor', 'severe']).toContain(h.categoryKey)
    }

    // Yesterday average computed over real hours
    expect(data.yesterdayAqi === null || data.yesterdayAqi > 0).toBe(true)
  })

  it('computes the CO sub-index from mg/m3 (upstream ug/m3 / 1000)', async () => {
    const air = {
      ...buildAirResponse(),
      current: { pm2_5: 20, pm10: 40, carbon_monoxide: 2500 },
    }
    mockedGetJson.mockImplementation(async (url: string) =>
      url.includes('air-quality-api') ? air : buildWeatherResponse(airTimes()),
    )
    const res = await GET(new Request('http://localhost/api/aqi?lat=28.0&lon=77.0'))
    const data = await res.json()
    expect(data.current.readings.coUgm3).toBe(2500)
    // CO 2.5 mg/m3 sits above the 2 mg/m3 breakpoint -> sub-index in 101-200 band
    expect(data.current.subIndices.co).toBeGreaterThanOrEqual(101)
    expect(data.current.subIndices.co).toBeLessThanOrEqual(200)
  })

  it('answers 502 when the upstream has no pollutant readings', async () => {
    mockedGetJson.mockImplementation(async (url: string) =>
      url.includes('air-quality-api')
        ? { utc_offset_seconds: 19800, current: {}, hourly: { time: [], pm2_5: [], pm10: [] } }
        : buildWeatherResponse(airTimes()),
    )
    const res = await GET(new Request('http://localhost/api/aqi?lat=27.0&lon=76.0'))
    expect(res.status).toBe(502)
    const body = (await res.json()) as { error: string }
    expect(body.error).toMatch(/no pollutant readings/i)
  })

  it('answers 500 with a helpful message when the air service is down', async () => {
    mockedGetJson.mockImplementation(async (url: string) => {
      if (url.includes('air-quality-api')) throw new Error('Upstream timeout after 9000ms')
      return buildWeatherResponse(airTimes())
    })
    const res = await GET(new Request('http://localhost/api/aqi?lat=26.0&lon=75.0'))
    expect(res.status).toBe(500)
    const body = (await res.json()) as { error: string }
    expect(body.error).toMatch(/air quality service unavailable/i)
  })

  it('serves the next identical request from the 10-minute cache', async () => {
    const air = buildAirResponse()
    mockedGetJson.mockImplementation(async (url: string) =>
      url.includes('air-quality-api') ? air : buildWeatherResponse(airTimes()),
    )
    const url = 'http://localhost/api/aqi?lat=25.0&lon=74.0'
    await GET(new Request(url))
    const firstCallCount = mockedGetJson.mock.calls.length
    await GET(new Request(url))
    // second call must be a cache hit - no new upstream requests
    expect(mockedGetJson.mock.calls.length).toBe(firstCallCount)
  })
})
