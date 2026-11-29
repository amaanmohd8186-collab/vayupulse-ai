import { describe, it, expect } from 'vitest'
import {
  subIndex,
  computeCpcbAqi,
  getAqiCategory,
  pm25Category,
  getGrapStage,
  AQI_CATEGORIES,
  GRAP_STAGES,
  findVentilationWindows,
  pickVentilationWindow,
  type HourlyPm,
} from '../aqi'

describe('subIndex (CPCB 2014 breakpoints)', () => {
  it('returns null for null, undefined and NaN inputs', () => {
    expect(subIndex('pm25', null)).toBeNull()
    expect(subIndex('pm25', undefined)).toBeNull()
    expect(subIndex('pm25', Number.NaN)).toBeNull()
  })

  it('maps the lower breakpoint edge of every pollutant to AQI 0', () => {
    expect(subIndex('pm25', 0)).toBe(0)
    expect(subIndex('pm10', 0)).toBe(0)
    expect(subIndex('no2', 0)).toBe(0)
    expect(subIndex('so2', 0)).toBe(0)
    expect(subIndex('co', 0)).toBe(0)
    expect(subIndex('o3', 0)).toBe(0)
  })

  it('interpolates linearly inside a breakpoint band', () => {
    // PM2.5 30-60 -> AQI 51-100; midpoint 45 should be 75 or 76 (rounded).
    const si = subIndex('pm25', 45)
    expect(si).toBeGreaterThanOrEqual(75)
    expect(si).toBeLessThanOrEqual(76)
  })

  it('hits exactly 100 at the Good/Satisfactory boundary', () => {
    expect(subIndex('pm25', 60)).toBe(100)
    expect(subIndex('pm10', 100)).toBe(100)
    expect(subIndex('no2', 80)).toBe(100)
  })

  it('hits exactly 200 at the Satisfactory/Moderate boundary', () => {
    expect(subIndex('pm25', 90)).toBe(200)
    expect(subIndex('pm10', 250)).toBe(200)
  })

  it('clamps above the highest breakpoint to 500', () => {
    expect(subIndex('pm25', 5000)).toBe(500)
    expect(subIndex('pm10', 5000)).toBe(500)
  })

  it('clamps negative concentrations to 0', () => {
    expect(subIndex('pm25', -25)).toBe(0)
  })

  it('CO is specified in mg/m3 (1.0 mg/m3 -> boundary of 50)', () => {
    expect(subIndex('co', 1.0)).toBe(50)
    expect(subIndex('co', 2.0)).toBe(100)
  })
})

describe('computeCpcbAqi', () => {
  it('returns the max of all pollutant sub-indices with the dominant pollutant', () => {
    const r = computeCpcbAqi({ pm25: 100, pm10: 80, no2: 20, so2: 10, o3: 30, co: 0.5 })
    expect(r.aqi).toBe(subIndex('pm25', 100))
    expect(r.dominant).toBe('pm25')
    expect(r.subIndices.pm25).toBeGreaterThan((r.subIndices.pm10 ?? 0))
  })

  it('pm10 can dominate when dust is the main pollutant', () => {
    const r = computeCpcbAqi({ pm25: 35, pm10: 300 })
    expect(r.dominant).toBe('pm10')
    expect(r.aqi).toBe(subIndex('pm10', 300))
  })

  it('returns null aqi when no readings are available', () => {
    const r = computeCpcbAqi({ pm25: null, pm10: null, no2: null, so2: null, o3: null, co: null })
    expect(r.aqi).toBeNull()
    expect(r.dominant).toBeNull()
    expect(Object.keys(r.subIndices)).toHaveLength(0)
  })

  it('ignores a single null reading but still uses the rest', () => {
    const r = computeCpcbAqi({ pm25: 50, pm10: null })
    expect(r.aqi).toBe(subIndex('pm25', 50))
    expect(r.subIndices.pm10).toBeUndefined()
  })
})

describe('getAqiCategory', () => {
  const boundaries: [number, string][] = [
    [0, 'good'],
    [50, 'good'],
    [51, 'satisfactory'],
    [100, 'satisfactory'],
    [101, 'moderate'],
    [200, 'moderate'],
    [201, 'poor'],
    [300, 'poor'],
    [301, 'very-poor'],
    [400, 'very-poor'],
    [401, 'severe'],
    [500, 'severe'],
  ]

  it.each(boundaries)('AQI %i -> category %s', (aqi, key) => {
    expect(getAqiCategory(aqi).key).toBe(key)
  })

  it('clamps out-of-range values into 0-500', () => {
    expect(getAqiCategory(9999).key).toBe('severe')
    expect(getAqiCategory(-10).key).toBe('good')
  })

  it('falls back to Moderate for null/undefined/NaN', () => {
    expect(getAqiCategory(null).key).toBe('moderate')
    expect(getAqiCategory(undefined).key).toBe('moderate')
    expect(getAqiCategory(Number.NaN).key).toBe('moderate')
  })

  it('categories form a contiguous 0-500 scale with bilingual content', () => {
    expect(AQI_CATEGORIES[0].min).toBe(0)
    expect(AQI_CATEGORIES[AQI_CATEGORIES.length - 1].max).toBe(500)
    for (let i = 1; i < AQI_CATEGORIES.length; i++) {
      expect(AQI_CATEGORIES[i].min).toBe(AQI_CATEGORIES[i - 1].max + 1)
    }
    for (const c of AQI_CATEGORIES) {
      expect(c.labelEn.length).toBeGreaterThan(0)
      expect(c.labelHi.length).toBeGreaterThan(0)
      expect(c.actionsEn.length).toBeGreaterThan(0)
      expect(c.actionsHi).toHaveLength(c.actionsEn.length)
    }
  })
})

describe('pm25Category', () => {
  it('maps a PM2.5 concentration through its sub-index', () => {
    expect(pm25Category(25).key).toBe('good') // sub-index ~42
    expect(pm25Category(75).key).toBe('moderate') // sub-index ~150
    expect(pm25Category(300).key).toBe('severe')
    expect(pm25Category(null).key).toBe('moderate') // fallback
  })
})

describe('getGrapStage', () => {
  it('returns null below AQI 201 (no GRAP)', () => {
    expect(getGrapStage(null)).toBeNull()
    expect(getGrapStage(undefined)).toBeNull()
    expect(getGrapStage(150)).toBeNull()
    expect(getGrapStage(200)).toBeNull()
  })

  it('returns stages 1-4 on the right AQI ranges', () => {
    expect(getGrapStage(201)?.stage).toBe(1)
    expect(getGrapStage(300)?.stage).toBe(1)
    expect(getGrapStage(301)?.stage).toBe(2)
    expect(getGrapStage(400)?.stage).toBe(2)
    expect(getGrapStage(401)?.stage).toBe(3)
    expect(getGrapStage(450)?.stage).toBe(3)
    expect(getGrapStage(451)?.stage).toBe(4)
    expect(getGrapStage(500)?.stage).toBe(4)
  })

  it('each stage lists restrictions in both languages', () => {
    for (const s of GRAP_STAGES) {
      expect(s.restrictionsEn.length).toBeGreaterThan(0)
      expect(s.restrictionsHi).toHaveLength(s.restrictionsEn.length)
      expect(s.nameHi.length).toBeGreaterThan(0)
    }
  })
})

describe('findVentilationWindows', () => {
  const day = '2026-11-24'

  function hour(h: number, pm25: number, date = day): HourlyPm {
    return { time: `${date}T${String(h).padStart(2, '0')}:00`, pm25 }
  }

  it('keeps only 09:00-17:00 hours with PM2.5 <= 90', () => {
    const hours: HourlyPm[] = [
      hour(5, 30), // night/morning - ignored
      hour(9, 40),
      hour(10, 50),
      hour(12, 120), // too polluted - splits the window
      hour(13, 60),
      hour(14, 70),
    ]
    const w = findVentilationWindows(hours)
    expect(w).toHaveLength(2)
    expect(w[0].start).toBe(`${day}T09:00`)
    expect(w[0].end).toBe(`${day}T10:00`)
    expect(w[1].start).toBe(`${day}T13:00`)
  })

  it('never spans midnight - a gap to the next day flushes the run', () => {
    const hours = [hour(16, 40), hour(17, 45), hour(9, 50, '2026-11-25'), hour(10, 55, '2026-11-25')]
    const w = findVentilationWindows(hours)
    expect(w).toHaveLength(2)
    expect(w[0].start).toBe(`${day}T16:00`)
    expect(w[1].start).toBe('2026-11-25T09:00')
  })

  it('reports the average PM2.5 and the best hour of each window', () => {
    const w = findVentilationWindows([hour(9, 60), hour(10, 40), hour(11, 80)])
    expect(w).toHaveLength(1)
    expect(w[0].avgPm25).toBe(60)
    expect(w[0].bestHour).toBe(`${day}T10:00`)
  })

  it('returns at most 3 windows sorted by cleanliness', () => {
    const hours: HourlyPm[] = []
    for (let d = 0; d < 5; d++) {
      for (let h = 9; h <= 12; h++) hours.push(hour(h, d * 10 + 20, `2026-11-2${4 + d}`))
    }
    const w = findVentilationWindows(hours)
    expect(w).toHaveLength(3)
    expect(w[0].avgPm25).toBeLessThanOrEqual(w[1].avgPm25)
    expect(w[1].avgPm25).toBeLessThanOrEqual(w[2].avgPm25)
  })

  it('returns [] when nothing qualifies', () => {
    expect(findVentilationWindows([hour(9, 200), hour(10, 150)])).toHaveLength(0)
    expect(findVentilationWindows([])).toHaveLength(0)
  })
})

describe('pickVentilationWindow', () => {
  const w = (date: string) => ({
    start: `${date}T12:00`,
    end: `${date}T14:00`,
    avgPm25: 50,
    bestHour: `${date}T13:00`,
  })

  it('prefers a window starting today', () => {
    const picked = pickVentilationWindow([w('2026-11-25'), w('2026-11-26')], '2026-11-26T08:00')
    expect(picked?.isToday).toBe(true)
    expect(picked?.window.start).toBe('2026-11-26T12:00')
  })

  it('falls back to the earliest future window when nothing starts today', () => {
    const picked = pickVentilationWindow([w('2026-11-28'), w('2026-11-27')], '2026-11-26T08:00')
    expect(picked?.isToday).toBe(false)
    expect(picked?.window.start).toBe('2026-11-27T12:00')
  })

  it('returns null for an empty list', () => {
    expect(pickVentilationWindow([], '2026-11-26')).toBeNull()
  })
})
