import { describe, it, expect, beforeEach } from 'vitest'
import { useAppStore, resolveLocation } from '../../store/use-app'
import { CITIES } from '../../lib/cities'

describe('useAppStore (zustand)', () => {
  beforeEach(() => {
    // reset to initial state before each test
    useAppStore.setState({
      language: 'hi',
      cityId: 'delhi',
      customCity: null,
      profileId: null,
      persona: null,
      compareCityIds: ['mumbai', 'bengaluru', 'kolkata'],
      alertThreshold: 200,
      breathVoice: true,
    })
  })

  it('starts on Hindi with Delhi as the default city', () => {
    const s = useAppStore.getState()
    expect(s.language).toBe('hi')
    expect(s.cityId).toBe('delhi')
    expect(s.customCity).toBeNull()
  })

  it('setLanguage switches hi/en', () => {
    useAppStore.getState().setLanguage('en')
    expect(useAppStore.getState().language).toBe('en')
    useAppStore.getState().setLanguage('hi')
    expect(useAppStore.getState().language).toBe('hi')
  })

  it('setCityId selects a preset city and clears any custom pin', () => {
    useAppStore.getState().setCustomCity({ lat: 28.6, lon: 77.2, label: 'Home' })
    useAppStore.getState().setCityId('mumbai')
    const s = useAppStore.getState()
    expect(s.cityId).toBe('mumbai')
    expect(s.customCity).toBeNull()
  })

  it('setCustomCity keeps the nearest preset city as fallback label', () => {
    useAppStore.getState().setCustomCity({ lat: 28.61, lon: 77.21, label: 'Karol Bagh' })
    const s = useAppStore.getState()
    expect(s.customCity).toEqual({ lat: 28.61, lon: 77.21, label: 'Karol Bagh' })
    expect(s.cityId).toBe('delhi') // closest preset
  })

  it('toggleCompareCity adds, removes and caps at 4 cities', () => {
    useAppStore.getState().clearCompareCities()
    const st = useAppStore.getState
    st().toggleCompareCity('pune')
    expect(st().compareCityIds).toEqual(['pune'])
    st().toggleCompareCity('chennai')
    st().toggleCompareCity('hyderabad')
    st().toggleCompareCity('jaipur')
    expect(st().compareCityIds).toHaveLength(4)
    // 5th city is rejected
    st().toggleCompareCity('patna')
    expect(st().compareCityIds).toHaveLength(4)
    expect(st().compareCityIds).not.toContain('patna')
    // toggling an existing city removes it
    st().toggleCompareCity('pune')
    expect(st().compareCityIds).not.toContain('pune')
  })

  it('clearCompareCities empties the comparison list', () => {
    expect(useAppStore.getState().compareCityIds.length).toBeGreaterThan(0)
    useAppStore.getState().clearCompareCities()
    expect(useAppStore.getState().compareCityIds).toEqual([])
  })

  it('setAlertThreshold and setBreathVoice persist their values', () => {
    useAppStore.getState().setAlertThreshold(300)
    useAppStore.getState().setBreathVoice(false)
    const s = useAppStore.getState()
    expect(s.alertThreshold).toBe(300)
    expect(s.breathVoice).toBe(false)
  })
})

describe('resolveLocation', () => {
  it('prefers a valid custom pin over the preset city', () => {
    const r = resolveLocation('en', 'mumbai', { lat: 28.6, lon: 77.2, label: 'My Home' })
    expect(r.isCustom).toBe(true)
    expect(r.lat).toBe(28.6)
    expect(r.lon).toBe(77.2)
    expect(r.labelEn).toBe('My Home')
    expect(r.labelHi).toBe('My Home')
  })

  it('ignores a malformed custom pin (non-finite coords) and uses the preset', () => {
    const r = resolveLocation('hi', 'mumbai', { lat: Number.NaN, lon: 77.2, label: 'broken' })
    expect(r.isCustom).toBe(false)
    expect(r.labelHi).toBe('मुंबई')
    expect(r.labelEn).toBe('Mumbai')
  })

  it('falls back to Delhi coordinates for an unknown city id', () => {
    const r = resolveLocation('en', 'atlantis', null)
    expect(r.isCustom).toBe(false)
    expect(r.labelEn).toBe('Delhi')
  })

  it('returns bilingual labels for every preset city', () => {
    for (const c of CITIES) {
      const r = resolveLocation('hi', c.id, null)
      expect(r.labelHi).toBe(c.nameHi)
      expect(r.lat).toBe(c.lat)
      expect(r.lon).toBe(c.lon)
    }
  })
})
