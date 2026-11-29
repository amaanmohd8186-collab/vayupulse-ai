// Impact Lab formulas and evidence data for VayuPulse AI.
// All models are transparent and simplified - shown to the user in the UI.

// Reference adult resting breathing rate (m3/min). Used across calculators.
export const BREATHING_M3_PER_MIN = 0.015

export type CommuteMode = 'walk' | 'cycle' | 'scooter' | 'carOpen' | 'carAc' | 'bus' | 'metro'

export interface ModeFactor {
  key: CommuteMode
  factor: number
}

// Mode factors: roadside air is 1.2-1.6x ambient and breathing rate rises
// with exertion (published exposure studies, see UI note).
export const MODE_FACTORS: Record<CommuteMode, number> = {
  walk: 1.6,
  cycle: 2.2,
  scooter: 2.6,
  carOpen: 1.5,
  carAc: 0.5,
  bus: 0.6,
  metro: 0.45,
}

export const COMMUTE_MODES: CommuteMode[] = ['walk', 'cycle', 'scooter', 'carOpen', 'carAc', 'bus', 'metro']

export type MaskChoice = 'none' | 'surgical' | 'n95'

// Mask exposure multipliers: N95 >=95% filtration (CDC); surgical ~60% exposure
// reduction when well-fitted; none = 1.
export const MASK_FACTORS: Record<MaskChoice, number> = {
  none: 1,
  surgical: 0.4,
  n95: 0.05,
}

// Inhaled PM2.5 dose in micrograms over the commute.
export function commuteDose(pm25: number, mode: CommuteMode, mask: MaskChoice, minutes: number): number {
  return pm25 * MODE_FACTORS[mode] * MASK_FACTORS[mask] * minutes * BREATHING_M3_PER_MIN
}

// ---------- Mask evidence (static card) ----------

export interface MaskEvidence {
  key: string
  labelEn: string
  labelHi: string
  pct: number // percentage shown on the bar (0-100)
  noteEn: string
  noteHi: string
}

export const MASK_EVIDENCE: MaskEvidence[] = [
  {
    key: 'n95',
    labelEn: 'N95 / KN95',
    labelHi: 'N95 / KN95',
    pct: 95,
    noteEn: 'Filters at least 95% of airborne particles (CDC/NIOSH standard)',
    noteHi: 'हवा में तैरते कम से कम 95% कण रोकता है (CDC/NIOSH मानक)',
  },
  {
    key: 'surgical',
    labelEn: 'Surgical (well fitted)',
    labelHi: 'सर्जिकल (अच्छी फिट)',
    pct: 68,
    noteEn: 'About 60-76% exposure reduction when well fitted',
    noteHi: 'अच्छी तरह फिट होने पर लगभग 60-76% एक्सपोज़र कम',
  },
  {
    key: 'cloth',
    labelEn: 'Multi-layer cloth',
    labelHi: 'कई परत वाला कपड़े का',
    pct: 40,
    noteEn: 'About 20-60% depending on layers and fit',
    noteHi: 'परतों और फिट के हिसाब से लगभग 20-60%',
  },
  {
    key: 'scarf',
    labelEn: 'Scarf / single layer',
    labelHi: 'स्कार्फ़ / एक परत',
    pct: 15,
    noteEn: 'Under 20% - not enough on smog days',
    noteHi: '20% से भी कम - स्मॉग वाले दिन में काफ़ी नहीं',
  },
]

export const MASK_FIT_TIPS: { en: string; hi: string }[] = [
  {
    en: 'Press the metal nose-clip down so no fog gathers on glasses',
    hi: 'नाक का मेटल क्लिप दबाकर बैठाएँ ताकि चश्मे पर भाप न जमे',
  },
  {
    en: 'No gaps at the sides - air should pass through the mask, not around it',
    hi: 'किनारों पर कोई गैप न रहे - हवा मास्क के आस-पास से नहीं, अंदर से गुज़रे',
  },
  {
    en: 'A beard breaks the seal - a beard and an N95 do not work together',
    hi: 'दाढ़ी सील तोड़ती है - दाढ़ी और N95 साथ काम नहीं करते',
  },
  {
    en: 'Replace an N95 when damp or damaged; kept dry, one lasts about 8-10 wears',
    hi: 'N95 गीला या क्षतिग्रस्त होने पर बदलें; सूखा रखने पर एक लगभग 8-10 बार चलता है',
  },
  {
    en: 'Children need properly sized kids\' N95 masks, not folded adult ones',
    hi: 'बच्चों के लिए बच्चों के साइज़ का N95 लें, बड़ों वाला मोड़कर नहीं',
  },
]

// ---------- Purifier calculator ----------

// AHAM rule of thumb: CADR (cfm) = room area (sq ft) x 2/3 for 8-ft ceilings,
// ~5 air changes per hour (smoke conditions).
export function requiredCadr(roomAreaSqFt: number): number {
  return Math.max(30, Math.round(roomAreaSqFt * 0.67))
}

// ---------- Exposure budget ----------

// Infiltration factors: fraction of outdoor PM2.5 present in each micro-environment.
export const INFILTRATION = {
  homeUnfiltered: 0.7, // Delhi infiltration study (naturally ventilated homes)
  purifiedRoom: 0.3, // sealed room + purifier / DIY box
  outdoors: 1.2, // roadside proximity
}

export interface ExposureBudgetInput {
  pm25: number
  homeUnfilteredHours: number
  purifiedHours: number
  commuteMinutes: number
  commuteMode: CommuteMode
  outdoorMinutes: number
}

export interface ExposureSegment {
  key: 'home' | 'purified' | 'commute' | 'outdoor'
  dose: number // micrograms
}

export function exposureBudget(input: ExposureBudgetInput): { segments: ExposureSegment[]; total: number } {
  const { pm25 } = input
  const home = pm25 * INFILTRATION.homeUnfiltered * input.homeUnfilteredHours * 60 * BREATHING_M3_PER_MIN
  const purified = pm25 * INFILTRATION.purifiedRoom * input.purifiedHours * 60 * BREATHING_M3_PER_MIN
  const commute =
    pm25 * MODE_FACTORS[input.commuteMode] * input.commuteMinutes * BREATHING_M3_PER_MIN
  const outdoor = pm25 * INFILTRATION.outdoors * input.outdoorMinutes * BREATHING_M3_PER_MIN
  const segments = [
    { key: 'home' as const, dose: home },
    { key: 'purified' as const, dose: purified },
    { key: 'commute' as const, dose: commute },
    { key: 'outdoor' as const, dose: outdoor },
  ]
  const total = segments.reduce((s, x) => s + x.dose, 0)
  return { segments, total }
}

// Clean-air baseline: WHO annual guideline 5 µg/m³ for a full day.
export const WHO_PM25_ANNUAL_GUIDELINE = 5
export function cleanDayDose(): number {
  return WHO_PM25_ANNUAL_GUIDELINE * 24 * 60 * BREATHING_M3_PER_MIN
}

export interface LeverOption {
  key: 'purified' | 'n95' | 'outdoor' | 'wfh'
  reductionPct: number
}

// The biggest single change the user can make, computed live.
export function biggestLever(input: ExposureBudgetInput, mask: MaskChoice): LeverOption | null {
  const { total } = exposureBudget(input)
  if (total <= 0) return null

  const sleepHours = Math.min(8, Math.max(0, input.homeUnfilteredHours))
  // 1) Purify the sleeping room (move up to 8 unfiltered hours into purified)
  const withPurifiedSleep = exposureBudget({
    ...input,
    homeUnfilteredHours: Math.max(0, input.homeUnfilteredHours - sleepHours),
    purifiedHours: input.purifiedHours + sleepHours,
  })
  const leverPurified = ((total - withPurifiedSleep.total) / total) * 100

  // 2) N95 on the commute (commute dose scales linearly with mask factor)
  const maskScale = MASK_FACTORS.n95 / MASK_FACTORS[mask]
  const withN95 = exposureBudget({ ...input, commuteMinutes: input.commuteMinutes * maskScale })
  const leverN95 = ((total - withN95.total) / total) * 100

  // 3) Halve outdoor time
  const withHalfOutdoor = exposureBudget({ ...input, outdoorMinutes: input.outdoorMinutes / 2 })
  const leverOutdoor = ((total - withHalfOutdoor.total) / total) * 100

  // 4) Remove the commute entirely (WFH)
  const withWfh = exposureBudget({ ...input, commuteMinutes: 0 })
  const leverWfh = ((total - withWfh.total) / total) * 100

  const options: LeverOption[] = [
    { key: 'purified', reductionPct: Math.max(0, leverPurified) },
    { key: 'n95', reductionPct: Math.max(0, leverN95) },
    { key: 'outdoor', reductionPct: Math.max(0, leverOutdoor) },
    { key: 'wfh', reductionPct: Math.max(0, leverWfh) },
  ].filter((o) => Number.isFinite(o.reductionPct) && o.reductionPct > 0.5)

  if (options.length === 0) return null
  return options.reduce((best, o) => (o.reductionPct > best.reductionPct ? o : best))
}
