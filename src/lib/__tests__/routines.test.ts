import { describe, it, expect } from 'vitest'
import { PERSONAS, LOW_EMISSION_SWAPS, actionsForAqi, type RoutineAction } from '../routines'

describe('PERSONAS data integrity', () => {
  it('ships all 7 personas with 4 time blocks each', () => {
    expect(PERSONAS.length).toBe(7)
    for (const p of PERSONAS) {
      expect(p.id.length).toBeGreaterThan(0)
      expect(p.labelEn.length).toBeGreaterThan(0)
      expect(p.labelHi.length).toBeGreaterThan(0)
      expect(p.blocks.map((b) => b.id)).toEqual(['morning', 'noon', 'evening', 'night'])
      for (const b of p.blocks) {
        expect(b.actions.length).toBeGreaterThan(0)
      }
    }
  })

  it('every action has bilingual text and a unique id', () => {
    const ids = new Set<string>()
    for (const p of PERSONAS) {
      for (const b of p.blocks) {
        for (const a of b.actions) {
          expect(a.en.length).toBeGreaterThan(0)
          expect(a.hi.length).toBeGreaterThan(0)
          expect(ids.has(a.id)).toBe(false)
          ids.add(a.id)
        }
      }
    }
    expect(ids.size).toBeGreaterThanOrEqual(70)
  })
})

describe('LOW_EMISSION_SWAPS', () => {
  it('lists swaps with bilingual labels, notes and icons', () => {
    expect(LOW_EMISSION_SWAPS.length).toBeGreaterThanOrEqual(10)
    for (const s of LOW_EMISSION_SWAPS) {
      expect(s.en.length).toBeGreaterThan(0)
      expect(s.hi.length).toBeGreaterThan(0)
      expect(s.noteEn.length).toBeGreaterThan(0)
      expect(s.noteHi.length).toBeGreaterThan(0)
    }
  })
})

describe('actionsForAqi', () => {
  const actions: RoutineAction[] = [
    { id: 'a', en: 'A', hi: 'ए', whyEn: '', whyHi: '' }, // no thresholds
    { id: 'b', en: 'B', hi: 'बी', whyEn: '', whyHi: '', minAqi: 200 }, // smog-day action
    { id: 'c', en: 'C', hi: 'सी', whyEn: '', whyHi: '', maxAqi: 100 }, // clean-day action
    { id: 'd', en: 'D', hi: 'डी', whyEn: '', whyHi: '', minAqi: 100, maxAqi: 300 }, // mid band
  ]

  it('shows everything when AQI is unknown (null)', () => {
    expect(actionsForAqi(actions, null)).toHaveLength(4)
    expect(actionsForAqi(actions, undefined as unknown as null)).toHaveLength(4)
  })

  it('respects minAqi on smog days only', () => {
    const clean = actionsForAqi(actions, 50).map((a) => a.id)
    const smog = actionsForAqi(actions, 250).map((a) => a.id)
    expect(clean).toEqual(['a', 'c'])
    expect(smog).toEqual(['a', 'b', 'd'])
  })

  it('respects the maxAqi ceiling', () => {
    const ids = actionsForAqi(actions, 400).map((a) => a.id)
    expect(ids).toEqual(['a', 'b']) // c capped at 100, d capped at 300
  })

  it('includes boundary values (minAqi/maxAqi inclusive)', () => {
    expect(actionsForAqi(actions, 200).map((a) => a.id)).toContain('b')
    expect(actionsForAqi(actions, 300).map((a) => a.id)).toContain('d')
    expect(actionsForAqi(actions, 100).map((a) => a.id)).toContain('d')
    expect(actionsForAqi(actions, 99).map((a) => a.id)).not.toContain('d')
  })
})
