import { describe, it, expect } from 'vitest'
import {
  project,
  ringToPath,
  featurePath,
  featureBBox,
  stateNameHi,
  displayStateName,
  STATE_NAME_FIX,
  MAP_W,
  MAP_H,
  type IndiaFeature,
} from '../india-map'

const triangle = [
  [77.0, 28.0],
  [77.5, 28.0],
  [77.5, 28.5],
]

function feature(rings: number[][][]): IndiaFeature {
  return { p: 'TEST', n: 'Test State', g: { r: rings } } as unknown as IndiaFeature
}

describe('project (equirectangular India projection)', () => {
  it('maps India\'s bounding box inside the SVG canvas', () => {
    // Roughly: Kutch (west), Arunachal (east), Kashmir (north), Kanyakumari (south)
    const kutch = project(68.5, 23.7)
    const arunachal = project(96.0, 28.2)
    const kashmir = project(74.5, 35.5)
    const kanyakumari = project(77.5, 8.1)
    for (const p of [kutch, arunachal, kashmir, kanyakumari]) {
      expect(p.x).toBeGreaterThanOrEqual(-20)
      expect(p.x).toBeLessThanOrEqual(MAP_W + 20)
      expect(p.y).toBeGreaterThanOrEqual(-20)
      expect(p.y).toBeLessThanOrEqual(MAP_H + 20)
    }
    expect(arunachal.x).toBeGreaterThan(kutch.x) // east to the right
    expect(kashmir.y).toBeLessThan(kanyakumari.y) // north on top
  })

  it('keeps Delhi near the middle of the map', () => {
    const { x, y } = project(77.209, 28.6139)
    expect(x).toBeGreaterThan(MAP_W * 0.3)
    expect(x).toBeLessThan(MAP_W * 0.7)
    expect(y).toBeGreaterThan(MAP_H * 0.2)
    expect(y).toBeLessThan(MAP_H * 0.5)
  })

  it('is deterministic - same lon/lat always maps to the same pixel', () => {
    expect(project(77.2, 28.6)).toEqual(project(77.2, 28.6))
  })
})

describe('ringToPath / featurePath (SVG path builders)', () => {
  it('builds a closed SVG path from a coordinate ring', () => {
    const d = ringToPath(triangle)
    expect(d.startsWith('M')).toBe(true)
    expect(d.endsWith('Z')).toBe(true)
    expect(d.match(/L/g)?.length).toBe(2)
  })

  it('returns an empty path for degenerate rings (<3 points)', () => {
    expect(ringToPath([])).toBe('')
    expect(ringToPath([[77, 28]])).toBe('')
    expect(ringToPath([[77, 28], [78, 29]])).toBe('')
  })

  it('joins all rings of a feature into one path string', () => {
    const d = featurePath(feature([triangle, [...triangle].reverse()]))
    expect((d.match(/M/g) ?? []).length).toBe(2)
  })

  it('skips degenerate rings when joining', () => {
    const d = featurePath(feature([triangle, [[77, 28]]]))
    expect((d.match(/M/g) ?? []).length).toBe(1)
  })
})

describe('featureBBox', () => {
  it('computes the projected bounding box of a feature', () => {
    const bb = featureBBox(feature([triangle]))
    expect(bb.minX).toBeLessThanOrEqual(bb.maxX)
    expect(bb.minY).toBeLessThanOrEqual(bb.maxY)
    expect(bb.maxX).toBeGreaterThan(0)
    expect(bb.maxY).toBeGreaterThan(0)
  })

  it('scales with the geometry', () => {
    const small = featureBBox(feature([triangle]))
    const big = featureBBox(feature([triangle.map(([lon, lat]) => [lon + 10, lat - 10])]))
    expect(big.maxX - big.minX).toBeCloseTo(small.maxX - small.minX, 0)
    expect(big.maxY - big.minY).toBeCloseTo(small.maxY - small.minY, 0)
  })
})

describe('state names', () => {
  it('maps every state to its Hindi name', () => {
    expect(stateNameHi('Delhi')).toBe('दिल्ली')
    expect(stateNameHi('Maharashtra')).toBe('महाराष्ट्र')
    expect(stateNameHi('Tamil Nadu')).toBe('तमिलनाडु')
  })

  it('passes unknown names through unchanged', () => {
    expect(stateNameHi('Atlantis')).toBe('Atlantis')
  })

  it('renames legacy 2011-era state names for display', () => {
    expect(displayStateName('Orissa')).toBe('Odisha')
    expect(displayStateName('Uttaranchal')).toBe('Uttarakhand')
    expect(displayStateName('Kerala')).toBe('Kerala')
    expect(Object.keys(STATE_NAME_FIX)).toContain('Orissa')
  })
})
