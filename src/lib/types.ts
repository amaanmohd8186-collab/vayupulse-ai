// Shared API response types for VayuPulse AI
import type { CategoryKey, PollutantKey, VentilationWindow } from '@/lib/aqi'

export interface AqiReadings {
  pm25: number | null
  pm10: number | null
  no2: number | null
  so2: number | null
  o3: number | null
  coUgm3: number | null
}

export interface WeatherInfo {
  temp: number | null
  feelsLike: number | null
  humidity: number | null
  windSpeed: number | null
  windDirection: number | null
  weatherCode: number | null
  isDay: boolean
}

export interface AqiCurrent {
  aqi: number
  usAqi: number | null
  categoryKey: CategoryKey
  dominant: PollutantKey | null
  subIndices: Partial<Record<PollutantKey, number>>
  readings: AqiReadings
  weather: WeatherInfo
  uv: number | null
  dust: number | null
  aod: number | null
}

export interface AqiHourlyPoint {
  time: string // "YYYY-MM-DDTHH:MM" in the city's local wall-clock time
  pm25: number
  pm10: number | null
  aqi: number
  categoryKey: CategoryKey
  uv?: number | null
  dust?: number | null
}

export interface AqiDailyPoint {
  date: string // "YYYY-MM-DD"
  maxAqi: number
  minAqi: number
  avgPm25: number
  categoryKey: CategoryKey
}

export interface WeatherHourlyPoint {
  time: string
  temp: number | null
  humidity: number | null
  wind: number | null
}

export interface WeatherDailyPoint {
  date: string
  tMax: number | null
  tMin: number | null
  weatherCode: number | null
  sunrise: string | null
  sunset: string | null
}

export interface AqiData {
  updatedAt: string
  nowLocal: string
  current: AqiCurrent
  hourly: AqiHourlyPoint[]
  pastHourly: AqiHourlyPoint[]
  daily: AqiDailyPoint[]
  weatherHourly: WeatherHourlyPoint[]
  weatherDaily: WeatherDailyPoint[]
  yesterdayAqi: number | null
  ventilation: VentilationWindow[]
  grapStage: number | null
}

export interface CityAqi {
  id: string
  nameEn: string
  nameHi: string
  aqi: number | null
  pm25: number | null
  categoryKey: CategoryKey | null
}

export interface CityAqiResponse {
  updatedAt: string
  cities: CityAqi[]
}
