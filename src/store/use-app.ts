'use client'

// Global client state for VayuPulse AI: language, city selection, profile id.
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Lang } from '@/lib/i18n'
import { CITIES, DEFAULT_CITY_ID, getCity } from '@/lib/cities'

export interface CustomCity {
  lat: number
  lon: number
  label: string
}

interface AppState {
  language: Lang
  cityId: string // preset city id (always meaningful; used when customCity is null)
  customCity: CustomCity | null
  profileId: string | null
  persona: string | null
  compareCityIds: string[] // extra cities shown in the City Compare tab (max 4)
  alertThreshold: number // AQI threshold for the Alert Guard tool
  breathVoice: boolean // voice guidance on Breath Coach
  setLanguage: (lang: Lang) => void
  setCityId: (cityId: string) => void
  setCustomCity: (city: CustomCity | null) => void
  setProfileId: (id: string | null) => void
  setPersona: (persona: string | null) => void
  toggleCompareCity: (cityId: string) => void
  clearCompareCities: () => void
  setAlertThreshold: (v: number) => void
  setBreathVoice: (v: boolean) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      language: 'hi',
      cityId: DEFAULT_CITY_ID,
      customCity: null,
      profileId: null,
      persona: null,
      compareCityIds: ['mumbai', 'bengaluru', 'kolkata'],
      alertThreshold: 200,
      breathVoice: true,
      setLanguage: (language) => set({ language }),
      setCityId: (cityId) => set({ cityId, customCity: null }),
      setCustomCity: (customCity) => {
        if (customCity === null) {
          set({ customCity: null })
        } else {
          // keep cityId closest to the custom location as a fallback label
          let best = CITIES[0]
          let bestDist = Number.POSITIVE_INFINITY
          for (const c of CITIES) {
            const d = (c.lat - customCity.lat) ** 2 + (c.lon - customCity.lon) ** 2
            if (d < bestDist) {
              bestDist = d
              best = c
            }
          }
          set({ customCity, cityId: best.id })
        }
      },
      setProfileId: (profileId) => set({ profileId }),
      setPersona: (persona) => set({ persona }),
      toggleCompareCity: (cityId) => {
        const current = get().compareCityIds
        if (current.includes(cityId)) {
          set({ compareCityIds: current.filter((id) => id !== cityId) })
        } else if (current.length < 4) {
          set({ compareCityIds: [...current, cityId] })
        }
      },
      clearCompareCities: () => set({ compareCityIds: [] }),
      setAlertThreshold: (alertThreshold) => set({ alertThreshold }),
      setBreathVoice: (breathVoice) => set({ breathVoice }),
    }),
    {
      name: 'vaayumitra-app',
    },
  ),
)

export interface ResolvedLocation {
  lat: number
  lon: number
  labelEn: string
  labelHi: string
  isCustom: boolean
}

export function resolveLocation(language: Lang, cityId: string, customCity: CustomCity | null): ResolvedLocation {
  if (customCity && Number.isFinite(customCity.lat) && Number.isFinite(customCity.lon)) {
    return {
      lat: customCity.lat,
      lon: customCity.lon,
      labelEn: customCity.label,
      labelHi: customCity.label,
      isCustom: true,
    }
  }
  const city = getCity(cityId)
  return {
    lat: city.lat,
    lon: city.lon,
    labelEn: city.nameEn,
    labelHi: city.nameHi,
    isCustom: false,
  }
}

export function useLocation(): ResolvedLocation {
  const language = useAppStore((s) => s.language)
  const cityId = useAppStore((s) => s.cityId)
  const customCity = useAppStore((s) => s.customCity)
  return resolveLocation(language, cityId, customCity)
}
