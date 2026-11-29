import { describe, it, expect } from 'vitest'
import { INDOOR_HACKS } from '../indoor'
import { SCHOOL_ACTIONS, HOME_EMERGENCY_CHECKLIST, COMMUNITY_PLAYBOOK, OFFICIAL_RESOURCES } from '../community'
import { uiText } from '../ui-text'

describe('INDOOR_HACKS data integrity', () => {
  it('lists DIY indoor air quality hacks with bilingual steps', () => {
    expect(INDOOR_HACKS.length).toBeGreaterThanOrEqual(4)
    for (const h of INDOOR_HACKS) {
      expect(h.id.length).toBeGreaterThan(0)
      expect(h.titleEn.length).toBeGreaterThan(0)
      expect(h.titleHi.length).toBeGreaterThan(0)
      expect(h.stepsEn.length).toBeGreaterThan(0)
      expect(h.stepsHi).toHaveLength(h.stepsEn.length)
      expect(h.scienceEn.length).toBeGreaterThan(0)
      expect(h.scienceHi.length).toBeGreaterThan(0)
      expect(['high', 'medium', 'low']).toContain(h.impact)
    }
  })
})

describe('community content integrity', () => {
  it('school actions are thresholded and bilingual', () => {
    expect(SCHOOL_ACTIONS.length).toBeGreaterThanOrEqual(3)
    for (const a of SCHOOL_ACTIONS) {
      expect(a.aqiThreshold).toBeGreaterThan(0)
      expect(a.titleEn.length).toBeGreaterThan(0)
      expect(a.titleHi.length).toBeGreaterThan(0)
      expect(a.itemsEn.length).toBeGreaterThan(0)
      expect(a.itemsHi).toHaveLength(a.itemsEn.length)
    }
  })

  it('school action thresholds ascend with severity', () => {
    const thresholds = SCHOOL_ACTIONS.map((a) => a.aqiThreshold)
    for (let i = 1; i < thresholds.length; i++) {
      expect(thresholds[i]).toBeGreaterThan(thresholds[i - 1])
    }
  })

  it('home emergency checklist is bilingual with unique ids', () => {
    expect(HOME_EMERGENCY_CHECKLIST.length).toBeGreaterThanOrEqual(5)
    const ids = new Set<string>()
    for (const item of HOME_EMERGENCY_CHECKLIST) {
      expect(item.en.length).toBeGreaterThan(0)
      expect(item.hi.length).toBeGreaterThan(0)
      expect(ids.has(item.id)).toBe(false)
      ids.add(item.id)
    }
  })

  it('community playbook ships cards in both languages', () => {
    expect(COMMUNITY_PLAYBOOK.length).toBeGreaterThanOrEqual(6)
    for (const card of COMMUNITY_PLAYBOOK) {
      expect(card.titleEn.length).toBeGreaterThan(0)
      expect(card.titleHi.length).toBeGreaterThan(0)
      expect(card.descEn.length).toBeGreaterThan(0)
      expect(card.descHi.length).toBeGreaterThan(0)
      expect(card.noteEn.length).toBeGreaterThan(0)
      expect(card.noteHi.length).toBeGreaterThan(0)
    }
  })

  it('official resources expose working http(s) links', () => {
    expect(OFFICIAL_RESOURCES.length).toBeGreaterThanOrEqual(4)
    for (const r of OFFICIAL_RESOURCES) {
      expect(r.name.length).toBeGreaterThan(0)
      expect(/^https?:\/\//.test(r.url)).toBe(true)
      expect(r.descEn.length).toBeGreaterThan(0)
      expect(r.descHi.length).toBeGreaterThan(0)
    }
  })
})

describe('uiText dictionary parity', () => {
  it('both languages cover the same UI sections', () => {
    expect(Object.keys(uiText.hi).sort()).toEqual(Object.keys(uiText.en).sort())
  })

  it('every section\'s keys match between Hindi and English', () => {
    for (const [section, value] of Object.entries(uiText.hi)) {
      if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        const enSection = (uiText.en as Record<string, unknown>)[section]
        expect(Object.keys(enSection as object).sort()).toEqual(Object.keys(value).sort())
      }
    }
  })

  it('contains the core dashboard strings used on the main screen', () => {
    for (const lang of ['hi', 'en'] as const) {
      const T = uiText[lang]
      expect(T.dashboard).toBeDefined()
      expect(typeof T.dashboard.cpcbScale).toBe('string')
      expect(T.dashboard.cpcbScale.length).toBeGreaterThan(0)
    }
  })
})
