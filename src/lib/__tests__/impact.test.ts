import { describe, it, expect } from 'vitest'
import {
  commuteDose,
  requiredCadr,
  exposureBudget,
  cleanDayDose,
  biggestLever,
  MODE_FACTORS,
  MASK_FACTORS,
  COMMUTE_MODES,
  BREATHING_M3_PER_MIN,
  type ExposureBudgetInput,
} from '../impact'

const baseInput: ExposureBudgetInput = {
  pm25: 200,
  homeUnfilteredHours: 14,
  purifiedHours: 0,
  commuteMinutes: 40,
  commuteMode: 'scooter',
  outdoorMinutes: 30,
}

describe('commuteDose', () => {
  it('scales linearly with PM2.5 and minutes', () => {
    const d1 = commuteDose(100, 'walk', 'none', 30)
    const d2 = commuteDose(200, 'walk', 'none', 30)
    const d3 = commuteDose(100, 'walk', 'none', 60)
    expect(d2).toBeCloseTo(d1 * 2, 6)
    expect(d3).toBeCloseTo(d1 * 2, 6)
  })

  it('applies the mode factor (scooter is worse than metro)', () => {
    const scooter = commuteDose(150, 'scooter', 'none', 20)
    const metro = commuteDose(150, 'metro', 'none', 20)
    expect(scooter / metro).toBeCloseTo(MODE_FACTORS.scooter / MODE_FACTORS.metro, 4)
  })

  it('applies the mask factor (N95 cuts dose to 5%)', () => {
    const none = commuteDose(150, 'cycle', 'none', 20)
    const n95 = commuteDose(150, 'cycle', 'n95', 20)
    expect(n95 / none).toBeCloseTo(MASK_FACTORS.n95, 4)
  })

  it('uses the documented 0.015 m3/min resting breathing rate', () => {
    // 100 ug/m3 * walk factor 1.6 * no mask * 1 min * 0.015 m3 = 2.4 ug
    expect(commuteDose(100, 'walk', 'none', 1)).toBeCloseTo(2.4, 6)
    expect(BREATHING_M3_PER_MIN).toBe(0.015)
  })
})

describe('requiredCadr (AHAM rule)', () => {
  it('returns roughly 2/3 of the room area in sq ft', () => {
    expect(requiredCadr(150)).toBe(101) // 150 * 0.67 = 100.5 -> 101
    expect(requiredCadr(300)).toBe(201)
    expect(requiredCadr(200)).toBe(134)
  })

  it('enforces a 30 cfm floor for tiny rooms', () => {
    expect(requiredCadr(10)).toBe(30)
  })
})

describe('exposureBudget', () => {
  it('splits the day into home/purified/commute/outdoor segments', () => {
    const { segments, total } = exposureBudget(baseInput)
    expect(segments.map((s) => s.key)).toEqual(['home', 'purified', 'commute', 'outdoor'])
    expect(total).toBeCloseTo(segments.reduce((s, x) => s + x.dose, 0), 6)
  })

  it('purified room time contributes ~0.3 infiltration vs 0.7 unfiltered at home', () => {
    const home = exposureBudget({
      ...baseInput,
      homeUnfilteredHours: 1,
      purifiedHours: 0,
      commuteMinutes: 0,
      outdoorMinutes: 0,
    })
    const purified = exposureBudget({
      ...baseInput,
      homeUnfilteredHours: 0,
      purifiedHours: 1,
      commuteMinutes: 0,
      outdoorMinutes: 0,
    })
    expect(home.segments[0].dose).toBeGreaterThan(purified.segments[1].dose)
    expect(home.segments[0].dose / purified.segments[1].dose).toBeCloseTo(0.7 / 0.3, 4)
  })

  it('returns zero total when there is no exposure at all', () => {
    const r = exposureBudget({
      pm25: 200,
      homeUnfilteredHours: 0,
      purifiedHours: 0,
      commuteMinutes: 0,
      commuteMode: 'bus',
      outdoorMinutes: 0,
    })
    expect(r.total).toBe(0)
  })
})

describe('cleanDayDose', () => {
  it('equals the WHO annual guideline exposure for 24h', () => {
    // 5 ug/m3 * 24 h * 60 min * 0.015 m3/min = 108 ug
    expect(cleanDayDose()).toBeCloseTo(108, 6)
  })
})

describe('biggestLever', () => {
  it('returns null when there is no exposure to reduce', () => {
    expect(
      biggestLever(
        {
          pm25: 0,
          homeUnfilteredHours: 0,
          purifiedHours: 0,
          commuteMinutes: 0,
          commuteMode: 'walk',
          outdoorMinutes: 0,
        },
        'none',
      ),
    ).toBeNull()
  })

  it('suggests purifying the sleeping room for a typical unfiltered day', () => {
    const lever = biggestLever(baseInput, 'none')
    expect(lever).not.toBeNull()
    expect(lever?.key).toBe('purified')
    expect(lever?.reductionPct).toBeGreaterThan(10)
  })

  it('suggests WFH when the commute dominates the day', () => {
    const lever = biggestLever(
      {
        pm25: 200,
        homeUnfilteredHours: 0,
        purifiedHours: 16,
        commuteMinutes: 300, // 5 hours on a scooter, no mask
        commuteMode: 'scooter',
        outdoorMinutes: 0,
      },
      'none',
    )
    expect(lever?.key).toBe('wfh')
  })

  it('WFH always saves at least as much as upgrading to an N95 on the commute', () => {
    const input: ExposureBudgetInput = {
      pm25: 300,
      homeUnfilteredHours: 0,
      purifiedHours: 16,
      commuteMinutes: 240,
      commuteMode: 'scooter',
      outdoorMinutes: 0,
    }
    const lever = biggestLever(input, 'surgical')
    expect(lever?.key).toBe('wfh')
    const { total } = exposureBudget(input)
    const wfhTotal = exposureBudget({ ...input, commuteMinutes: 0 }).total
    expect(lever?.reductionPct).toBeCloseTo(((total - wfhTotal) / total) * 100, 4)
  })

  it('halving outdoor time is suggested when outdoor exposure dominates', () => {
    const lever = biggestLever(
      {
        pm25: 250,
        homeUnfilteredHours: 0,
        purifiedHours: 20,
        commuteMinutes: 0,
        commuteMode: 'metro',
        outdoorMinutes: 240,
      },
      'n95',
    )
    expect(lever?.key).toBe('outdoor')
  })
})

describe('mode/mask data integrity', () => {
  it('every commute mode has a factor in 0.4-3.0', () => {
    for (const mode of COMMUTE_MODES) {
      const f = MODE_FACTORS[mode]
      expect(f).toBeGreaterThan(0.4)
      expect(f).toBeLessThan(3.0)
    }
  })

  it('N95 masks filter more than surgical, which filters more than nothing', () => {
    expect(MASK_FACTORS.n95).toBeLessThan(MASK_FACTORS.surgical)
    expect(MASK_FACTORS.surgical).toBeLessThan(MASK_FACTORS.none)
    expect(MASK_FACTORS.none).toBe(1)
  })
})
