// Bharat Map data layer: compact India states + districts geometry (simplified
// GeoJSON served from /public), Hindi state names, SVG projection helpers.

export interface IndiaFeature {
  p: {
    n: string // feature name (state or district)
    s?: string // parent state name (districts only)
    c: [number, number] // [lat, lon] sampling centroid
  }
  g: {
    t: 'M' // always multi-ring format
    r: number[][][] // outer rings (lon, lat pairs), ring → points
  }
}

export interface IndiaGeo {
  f: IndiaFeature[]
}

export const STATE_NAMES_HI: Record<string, string> = {
  'Andaman and Nicobar': 'अंडमान और निकोबार',
  'Andhra Pradesh': 'आंध्र प्रदेश',
  'Arunachal Pradesh': 'अरुणाचल प्रदेश',
  Assam: 'असम',
  Bihar: 'बिहार',
  Chandigarh: 'चंडीगढ़',
  Chhattisgarh: 'छत्तीसगढ़',
  'Dadra and Nagar Haveli': 'दादरा और नगर हवेली',
  'Daman and Diu': 'दमन और दीव',
  Delhi: 'दिल्ली',
  Goa: 'गोवा',
  Gujarat: 'गुजरात',
  Haryana: 'हरियाणा',
  'Himachal Pradesh': 'हिमाचल प्रदेश',
  'Jammu and Kashmir': 'जम्मू और कश्मीर',
  Jharkhand: 'झारखंड',
  Karnataka: 'कर्नाटक',
  Kerala: 'केरल',
  Lakshadweep: 'लक्षद्वीप',
  'Madhya Pradesh': 'मध्य प्रदेश',
  Maharashtra: 'महाराष्ट्र',
  Manipur: 'मणिपुर',
  Meghalaya: 'मेघालय',
  Mizoram: 'मिज़ोरम',
  Nagaland: 'नागालैंड',
  Odisha: 'ओडिशा',
  Orissa: 'ओडिशा',
  Puducherry: 'पुदुचेरी',
  Punjab: 'पंजाब',
  Rajasthan: 'राजस्थान',
  Sikkim: 'सिक्किम',
  'Tamil Nadu': 'तमिलनाडु',
  Telangana: 'तेलंगाना',
  Tripura: 'त्रिपुरा',
  'Uttar Pradesh': 'उत्तर प्रदेश',
  Uttarakhand: 'उत्तराखंड',
  Uttaranchal: 'उत्तराखंड',
  'West Bengal': 'पश्चिम बंगाल',
}

export function stateNameHi(name: string): string {
  return STATE_NAMES_HI[name] ?? name
}

/* ------------------------------------------------------------------ */
/* Equirectangular SVG projection tuned for the India bounding box     */
/* ------------------------------------------------------------------ */

export const MAP_W = 800
export const MAP_H = 980

// India roughly spans lon 67.5–97.5, lat 6.5–37.5.
const LON0 = 67.0
const LAT0 = 37.6
const LON_SPAN = 31.6
const LAT_SPAN = 32.0
// cos(≈22.5° mean latitude) stretch correction so India does not look wide.
const LON_SQUEEZE = 0.925

export function project(lon: number, lat: number): { x: number; y: number } {
  const x = ((lon - LON0) / LON_SPAN) * MAP_W * LON_SQUEEZE + MAP_W * (1 - LON_SQUEEZE) * 0.5
  const y = ((LAT0 - lat) / LAT_SPAN) * MAP_H
  return { x, y }
}

export function ringToPath(ring: number[][]): string {
  if (ring.length < 3) return ''
  let d = ''
  for (let i = 0; i < ring.length; i++) {
    const { x, y } = project(ring[i][0], ring[i][1])
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`
  }
  return d + 'Z'
}

export function featurePath(f: IndiaFeature): string {
  return f.g.r.map(ringToPath).filter(Boolean).join(' ')
}

export interface BBox {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

export function featureBBox(f: IndiaFeature): BBox {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const ring of f.g.r) {
    for (const [lon, lat] of ring) {
      const { x, y } = project(lon, lat)
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
    }
  }
  return { minX, minY, maxX, maxY }
}

/* ------------------------------------------------------------------ */
/* GeoJSON loading (module-level promise cache, lazy)                 */
/* ------------------------------------------------------------------ */

let statesPromise: Promise<IndiaFeature[]> | null = null
let districtsPromise: Promise<IndiaFeature[]> | null = null

async function fetchGeo(name: string): Promise<IndiaFeature[]> {
  const res = await fetch(`/${name}.geojson`)
  if (!res.ok) throw new Error(`Failed to load ${name} map data (${res.status})`)
  const data = (await res.json()) as IndiaGeo
  return data.f
}

export function loadStates(): Promise<IndiaFeature[]> {
  if (!statesPromise) {
    statesPromise = fetchGeo('india-states').catch((err: unknown) => {
      statesPromise = null // allow retry
      throw err
    })
  }
  return statesPromise
}

export function loadDistricts(): Promise<IndiaFeature[]> {
  if (!districtsPromise) {
    // district geometry is served in 3 chunks to keep each fetch light
    districtsPromise = Promise.all([1, 2, 3].map((i) => fetchGeo(`india-districts-${i}`)))
      .then((parts) => parts.flat())
      .catch((err: unknown) => {
        districtsPromise = null
        throw err
      })
  }
  return districtsPromise
}

/* Display-name fixes: the 2011-era source uses old state names. */
export const STATE_NAME_FIX: Record<string, string> = {
  Orissa: 'Odisha',
  Uttaranchal: 'Uttarakhand',
}

export function displayStateName(name: string): string {
  return STATE_NAME_FIX[name] ?? name
}
