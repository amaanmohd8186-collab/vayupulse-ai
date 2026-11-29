import { describe, it, expect } from 'vitest'
import { CITIES, DEFAULT_CITY_ID, getCity, nearestCity } from '../cities'

describe('CITIES data integrity', () => {
  it('ships a curated list across Indian regions', () => {
    expect(CITIES.length).toBeGreaterThanOrEqual(35)
    for (const c of CITIES) {
      expect(c.id.length).toBeGreaterThan(0)
      expect(c.nameEn.length).toBeGreaterThan(0)
      expect(c.nameHi.length).toBeGreaterThan(0)
      expect(Math.abs(c.lat)).toBeLessThanOrEqual(90)
      expect(Math.abs(c.lon)).toBeLessThanOrEqual(180)
    }
  })

  it('has unique ids', () => {
    const ids = CITIES.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('all cities are inside India\'s bounding box', () => {
    for (const c of CITIES) {
      expect(c.lat).toBeGreaterThan(6)
      expect(c.lat).toBeLessThan(38)
      expect(c.lon).toBeGreaterThan(67)
      expect(c.lon).toBeLessThan(98)
    }
  })
})

describe('getCity', () => {
  it('returns Delhi as the default city', () => {
    expect(DEFAULT_CITY_ID).toBe('delhi')
    expect(getCity('delhi').id).toBe('delhi')
  })

  it('falls back to Delhi for unknown or missing ids', () => {
    expect(getCity('nonexistent').id).toBe('delhi')
    expect(getCity(null).id).toBe('delhi')
    expect(getCity(undefined).id).toBe('delhi')
    expect(getCity('').id).toBe('delhi')
  })

  it('finds every preset city by id', () => {
    for (const c of CITIES) {
      expect(getCity(c.id).nameEn).toBe(c.nameEn)
    }
  })
})

describe('nearestCity', () => {
  it('finds the city closest to the given coordinates', () => {
    // Noida 28.5355, 77.391
    expect(nearestCity(28.54, 77.39).id).toBe('noida')
    // Bandra, Mumbai ~19.06, 72.83
    expect(nearestCity(19.06, 72.83).id).toBe('mumbai')
    // Whitefield, Bengaluru ~12.97, 77.59
    expect(nearestCity(12.97, 77.6).id).toBe('bengaluru')
  })

  it('uses squared distance, so it never throws and always returns a city', () => {
    // (0,0) in the Atlantic: Mumbai (72.9E) is nearer than Kochi (76.3E)
    expect(nearestCity(0, 0).id).toBe('mumbai')
    const far = nearestCity(90, 180)
    expect(CITIES.map((c) => c.id)).toContain(far.id)
  })
})
