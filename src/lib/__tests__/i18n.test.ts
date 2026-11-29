import { describe, it, expect } from 'vitest'
import { t, fmt, hhmm, DEFAULT_LANG } from '../i18n'

describe('i18n dictionaries', () => {
  it('ships both Hindi and English with Hindi as the default', () => {
    expect(DEFAULT_LANG).toBe('hi')
    expect(Object.keys(t).sort()).toEqual(['en', 'hi'])
  })

  it('Hindi and English expose the same top-level sections', () => {
    expect(Object.keys(t.hi).sort()).toEqual(Object.keys(t.en).sort())
  })

  it('every Hindi section has an English counterpart with the same keys', () => {
    for (const [section, value] of Object.entries(t.hi)) {
      if (typeof value === 'object' && value !== null) {
        expect(Object.keys(t.en[section as keyof typeof t.en] as object).sort()).toEqual(
          Object.keys(value).sort(),
        )
      }
    }
  })
})

describe('fmt (template interpolation)', () => {
  it('substitutes {placeholders} with values', () => {
    expect(fmt('AQI {x} in {city}', { x: 234, city: 'Delhi' })).toBe('AQI 234 in Delhi')
    expect(fmt('{done}/{total} तैयार', { done: 3, total: 7 })).toBe('3/7 तैयार')
  })

  it('leaves unknown placeholders untouched', () => {
    expect(fmt('Hello {name}', {})).toBe('Hello {name}')
  })

  it('handles numeric and string values', () => {
    expect(fmt('PM2.5 {v} µg/m³', { v: 42.5 })).toBe('PM2.5 42.5 µg/m³')
  })
})

describe('hhmm (local HH:MM formatter)', () => {
  it('extracts HH:MM from ISO local strings', () => {
    expect(hhmm('2026-11-29T14:05')).toBe('14:05')
    expect(hhmm('2026-11-29T09:00')).toBe('09:00')
  })

  it('returns an empty string for short inputs instead of throwing', () => {
    expect(hhmm('')).toBe('')
    expect(hhmm('short')).toBe('')
  })
})
