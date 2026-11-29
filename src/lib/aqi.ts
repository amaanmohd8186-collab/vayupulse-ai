// CPCB (India) National Air Quality Index library for VayuPulse AI
// Breakpoint methodology: CPCB National AQI (2014), linear interpolation between breakpoints.
// AQI = max of pollutant sub-indices, 0-500.

export interface PollutantReadings {
  pm25?: number | null // ug/m3
  pm10?: number | null // ug/m3
  no2?: number | null // ug/m3
  so2?: number | null // ug/m3
  co?: number | null // mg/m3
  o3?: number | null // ug/m3
  usAqi?: number | null
}

export type PollutantKey = 'pm25' | 'pm10' | 'no2' | 'so2' | 'co' | 'o3'

type Breakpoint = [cLow: number, cHigh: number, iLow: number, iHigh: number]

const BP: Record<PollutantKey, Breakpoint[]> = {
  pm25: [
    [0, 30, 0, 50],
    [30, 60, 51, 100],
    [60, 90, 101, 200],
    [90, 120, 201, 300],
    [120, 250, 301, 400],
    [250, 1000, 401, 500],
  ],
  pm10: [
    [0, 50, 0, 50],
    [50, 100, 51, 100],
    [100, 250, 101, 200],
    [250, 350, 201, 300],
    [350, 430, 301, 400],
    [430, 1000, 401, 500],
  ],
  no2: [
    [0, 40, 0, 50],
    [40, 80, 51, 100],
    [80, 180, 101, 200],
    [180, 280, 201, 300],
    [280, 400, 301, 400],
    [400, 1200, 401, 500],
  ],
  so2: [
    [0, 40, 0, 50],
    [40, 80, 51, 100],
    [80, 380, 101, 200],
    [380, 800, 201, 300],
    [800, 1600, 301, 400],
    [1600, 2400, 401, 500],
  ],
  co: [
    [0, 1, 0, 50],
    [1, 2, 51, 100],
    [2, 10, 101, 200],
    [10, 17, 201, 300],
    [17, 34, 301, 400],
    [34, 60, 401, 500],
  ],
  o3: [
    [0, 50, 0, 50],
    [50, 100, 51, 100],
    [100, 168, 101, 200],
    [168, 208, 201, 300],
    [208, 748, 301, 400],
    [748, 1200, 401, 500],
  ],
}

export function subIndex(key: PollutantKey, c: number | null | undefined): number | null {
  if (c === null || c === undefined || Number.isNaN(c)) return null
  const table = BP[key]
  if (c < 0) c = 0
  for (const [cLow, cHigh, iLow, iHigh] of table) {
    if (c <= cHigh || cHigh === table[table.length - 1][1]) {
      const clamped = Math.min(Math.max(c, cLow), cHigh)
      const i = ((iHigh - iLow) / (cHigh - cLow)) * (clamped - cLow) + iLow
      return Math.min(500, Math.max(0, Math.round(i)))
    }
  }
  return null
}

export interface CpcbAqiResult {
  aqi: number | null
  dominant: PollutantKey | null
  subIndices: Partial<Record<PollutantKey, number>>
}

export function computeCpcbAqi(readings: PollutantReadings): CpcbAqiResult {
  const pairs: [PollutantKey, number | null | undefined][] = [
    ['pm25', readings.pm25],
    ['pm10', readings.pm10],
    ['no2', readings.no2],
    ['so2', readings.so2],
    ['o3', readings.o3],
    ['co', readings.co],
  ]
  const subIndices: Partial<Record<PollutantKey, number>> = {}
  let aqi: number | null = null
  let dominant: PollutantKey | null = null
  for (const [key, value] of pairs) {
    const si = subIndex(key, value)
    if (si !== null) {
      subIndices[key] = si
      if (aqi === null || si > aqi) {
        aqi = si
        dominant = key
      }
    }
  }
  return { aqi, dominant, subIndices }
}

export const POLLUTANT_LABELS: Record<PollutantKey, { en: string; hi: string; descEn: string; descHi: string }> = {
  pm25: {
    en: 'PM2.5',
    hi: 'पीएम2.5',
    descEn: 'Fine particles 30x thinner than a hair; reach deep into lungs and blood',
    descHi: 'बाल से 30 गुना पतले कण; फेफड़ों और खून तक पहुँचते हैं',
  },
  pm10: {
    en: 'PM10',
    hi: 'पीएम10',
    descEn: 'Coarse dust; irritates eyes, nose and throat',
    descHi: 'मोटी धूल; आँख, नाक और गले में जलन',
  },
  no2: {
    en: 'NO2',
    hi: 'नो2',
    descEn: 'Traffic exhaust; inflames airways, worsens asthma',
    descHi: 'वाहनों का धुआँ; श्वासनली में सूजन, अस्थमा बढ़ाता है',
  },
  so2: {
    en: 'SO2',
    hi: 'एसओ2',
    descEn: 'Industry/fuel burning; triggers bronchospasm',
    descHi: 'उद्योग/ईंधन जलाने से; श्वासनली सिकुड़न',
  },
  co: {
    en: 'CO',
    hi: 'सीओ',
    descEn: 'Odourless gas; reduces oxygen in blood',
    descHi: 'गंधहीन गैस; खून में ऑक्सीजन घटाती है',
  },
  o3: {
    en: 'O3',
    hi: 'ओ3',
    descEn: 'Ground-level ozone; chest tightness, cough',
    descHi: 'ज़मीनी ओज़ोन; सीने में जकड़न, खाँसी',
  },
}

export type CategoryKey = 'good' | 'satisfactory' | 'moderate' | 'poor' | 'very-poor' | 'severe'

export interface AqiCategory {
  key: CategoryKey
  min: number
  max: number
  labelEn: string
  labelHi: string
  color: string
  textOn: string
  meaningEn: string
  meaningHi: string
  healthEn: string
  healthHi: string
  actionsEn: string[]
  actionsHi: string[]
}

export const AQI_CATEGORIES: AqiCategory[] = [
  {
    key: 'good',
    min: 0,
    max: 50,
    labelEn: 'Good',
    labelHi: 'अच्छा',
    color: '#16a34a',
    textOn: '#ffffff',
    meaningEn: 'Air is clean and safe for everyone.',
    meaningHi: 'हवा साफ़ है, सबके लिए सुरक्षित।',
    healthEn: 'No health risk. Ideal for outdoor activity.',
    healthHi: 'कोई स्वास्थ्य ख़तरा नहीं। बाहरी गतिविधि के लिए आदर्श।',
    actionsEn: [
      'Enjoy outdoor walks, exercise and cycling',
      'Open windows for fresh air',
      'A good day for drying laundry outdoors',
    ],
    actionsHi: [
      'टहलें, व्यायाम और साइकिलिंग का सही दिन',
      'ताज़ा हवा के लिए खिड़कियाँ खोलें',
      'कपड़े बाहर सुखाने का अच्छा दिन',
    ],
  },
  {
    key: 'satisfactory',
    min: 51,
    max: 100,
    labelEn: 'Satisfactory',
    labelHi: 'संतोषजनक',
    color: '#a3c614',
    textOn: '#1a2e05',
    meaningEn: 'Minor discomfort possible for very sensitive people.',
    meaningHi: 'बहुत संवेदनशील लोगों को हल्की परेशानी हो सकती है।',
    healthEn: 'Slight breathing discomfort for asthma, heart or lung patients.',
    healthHi: 'अस्थमा/दिल/फेफड़ों के मरीज़ों को हल्की साँस की परेशानी।',
    actionsEn: [
      'Sensitive people can carry an N95 on busy roads',
      'Keep outdoor exercise away from traffic junctions',
      'Normal activities are fine for most people',
    ],
    actionsHi: [
      'संवेदनशील लोग व्यस्त सड़कों पर N95 रखें',
      'व्यायाम ट्रैफ़िक जंक्शन से दूर करें',
      'ज़्यादातर लोगों के लिए सामान्य गतिविधियाँ ठीक हैं',
    ],
  },
  {
    key: 'moderate',
    min: 101,
    max: 200,
    labelEn: 'Moderate',
    labelHi: 'मध्यम',
    color: '#e5c100',
    textOn: '#3a3000',
    meaningEn: 'Air is noticeably polluted.',
    meaningHi: 'हवा में साफ़ प्रदूषण महसूस होगा।',
    healthEn: 'Breathing discomfort for lung/heart patients, children and elderly on prolonged exposure.',
    healthHi: 'फेफड़ों/दिल के मरीज़ों, बच्चों और बुज़ुर्गों को लंबे समय तक साँस में दिक्कत हो सकती है।',
    actionsEn: [
      'Shift morning runs to afternoon when air mixes better',
      'Asthma patients: keep inhaler accessible',
      'Run kitchen exhaust while cooking',
    ],
    actionsHi: [
      'सुबह की दौड़ दोपहर में शिफ्ट करें, हवा बेहतर मिलती है',
      'अस्थमा मरीज़: इनहेलर साथ रखें',
      'खाना बनाते समय रसोई का एग्ज़ॉस्ट चालू रखें',
    ],
  },
  {
    key: 'poor',
    min: 201,
    max: 300,
    labelEn: 'Poor',
    labelHi: 'ख़राब',
    color: '#f97316',
    textOn: '#ffffff',
    meaningEn: 'Smog is clearly affecting daily life.',
    meaningHi: 'धुंध रोज़मर्रा पर असर डाल रही है।',
    healthEn: 'Breathing discomfort for most people on prolonged exposure.',
    healthHi: 'लंबे समय रहने पर ज़्यादातर लोगों को साँस में दिक्कत।',
    actionsEn: [
      'Wear a well-fitted N95 outdoors',
      'Children and elderly: limit outdoor time to essentials',
      'Ventilate home only 12-4 PM, keep windows shut after',
      'Avoid outdoor sports; choose indoor games',
    ],
    actionsHi: [
      'बाहर अच्छी तरह फिट होने वाला N95 पहनें',
      'बच्चे और बुज़ुर्ग: बाहर की गतिविधि ज़रूरी काम तक सीमित करें',
      'घर की हवा सिर्फ़ 12-4 बजे बदलें, बाद में खिड़कियाँ बंद रखें',
      'खुले में खेल टालें; इनडोर गेम्स चुनें',
    ],
  },
  {
    key: 'very-poor',
    min: 301,
    max: 400,
    labelEn: 'Very Poor',
    labelHi: 'बहुत ख़राब',
    color: '#dc2626',
    textOn: '#ffffff',
    meaningEn: 'Severe smog - health emergency territory.',
    meaningHi: 'गंभीर धुंध - स्वास्थ्य आपात स्थिति की सीमा।',
    healthEn: 'Respiratory illness on prolonged exposure for everyone.',
    healthHi: 'लंबे समय रहने पर सबको साँस की बीमारी हो सकती है।',
    actionsEn: [
      'N95 mask mandatory for any outdoor time',
      'Everyone: avoid morning/evening outdoor activity',
      'Keep one clean room with a purifier or DIY box filter',
      'Children: indoor assembly, no outdoor PT',
      'Consider WFH; batch errands into one trip',
    ],
    actionsHi: [
      'बाहर निकलने पर N95 मास्क अनिवार्य',
      'सुबह/शाम की बाहरी गतिविधि सबके लिए टालें',
      'प्योरिफ़ायर या DIY बॉक्स फ़िल्टर वाला एक क्लीन रूम बनाएँ',
      'बच्चों की असेंबली अंदर, आउटडोर पीटी नहीं',
      'WFH पर विचार करें; सारे काम एक ही ट्रिप में निपटाएँ',
    ],
  },
  {
    key: 'severe',
    min: 401,
    max: 500,
    labelEn: 'Severe',
    labelHi: 'गंभीर',
    color: '#7f1d1d',
    textOn: '#ffffff',
    meaningEn: 'Health emergency - affects even healthy people.',
    meaningHi: 'स्वास्थ्य आपात स्थिति - सेहतमंद लोगों पर भी असर।',
    healthEn: 'Serious health impact even for healthy people. GRAP Stage IV likely.',
    healthHi: 'सेहतमंद लोगों के लिए भी गंभीर असर। GRAP स्टेज IV की संभावना।',
    actionsEn: [
      'Stay indoors: children, elderly, pregnant women, patients',
      'N95 mask compulsory if you must go out',
      'Seal windows with weather tape; damp towel at door gaps',
      'Watch for warning signs: persistent cough, wheeze, chest pain - see a doctor',
      'Schools may shift online - check circulars',
    ],
    actionsHi: [
      'बच्चे, बुज़ुर्ग, गर्भवती महिलाएँ और मरीज़ घर के अंदर रहें',
      'बाहर ज़रूरी हो तो N95 मास्क लाज़मी',
      'खिड़कियों पर वेदर टेप; दरवाज़े के गैप पर गीला तौलिया',
      'चेतावनी संकेत पर नज़र: लगातार खाँसी, साँस फूलना, सीने में दर्द - डॉक्टर से मिलें',
      'स्कूल ऑनलाइन हो सकते हैं - सर्कुलर देखें',
    ],
  },
]

export function getAqiCategory(aqi: number | null | undefined): AqiCategory {
  if (aqi === null || aqi === undefined || Number.isNaN(aqi)) return AQI_CATEGORIES[2]
  const clamped = Math.min(500, Math.max(0, aqi))
  for (const cat of AQI_CATEGORIES) {
    if (clamped <= cat.max) return cat
  }
  return AQI_CATEGORIES[AQI_CATEGORIES.length - 1]
}

export function pm25Category(pm25: number | null | undefined): AqiCategory {
  return getAqiCategory(subIndex('pm25', pm25))
}

export interface GrapStage {
  stage: 0 | 1 | 2 | 3 | 4
  nameEn: string
  nameHi: string
  rangeEn: string
  restrictionsEn: string[]
  restrictionsHi: string[]
}

export const GRAP_STAGES: GrapStage[] = [
  {
    stage: 1,
    nameEn: 'GRAP Stage I - Poor',
    nameHi: 'GRAP स्टेज I - ख़राब',
    rangeEn: 'AQI 201-300',
    restrictionsEn: [
      'Strict dust control at all construction sites',
      'Mechanical sweeping and water sprinkling on roads',
      'Enforcement of PUC certificates for vehicles',
      'Ban on open burning of waste and leaves',
      'Restrictions on coal/wood tandoors and DG sets',
    ],
    restrictionsHi: [
      'निर्माण स्थलों पर सख़्त धूल नियंत्रण',
      'सड़कों पर मैकेनिकल स्वीपिंग और पानी का छिड़काव',
      'वाहनों के PUC प्रमाणपत्र का सख़्त अनुपालन',
      'कचरा और पत्तियाँ जलाने पर रोक',
      'कोयला/लकड़ी के टैंडूर और DG सेट पर पाबंदी',
    ],
  },
  {
    stage: 2,
    nameEn: 'GRAP Stage II - Very Poor',
    nameHi: 'GRAP स्टेज II - बहुत ख़राब',
    rangeEn: 'AQI 301-400',
    restrictionsEn: [
      'All Stage-I actions continue',
      'Daily road cleaning and escalated water sprinkling',
      'Higher parking fees to discourage private vehicles',
      'DG sets restricted to essential services only',
      'Brick kilns must run on approved cleaner technology',
    ],
    restrictionsHi: [
      'स्टेज-I के सारे नियम जारी',
      'रोज़ सड़क सफ़ाई और बढ़ा हुआ पानी का छिड़काव',
      'निजी वाहनों पर रोकने के लिए पार्किंग शुल्क बढ़ाया गया',
      'DG सेट सिर्फ़ ज़रूरी सेवाओं के लिए',
      'ईंट भट्ठों पर मंज़ूर साफ़ तकनीक अनिवार्य',
    ],
  },
  {
    stage: 3,
    nameEn: 'GRAP Stage III - Severe',
    nameHi: 'GRAP स्टेज III - गंभीर',
    rangeEn: 'AQI 401-450',
    restrictionsEn: [
      'All Stage-II actions continue',
      'Ban on non-essential construction and demolition',
      'Public construction projects halted',
      'BS-III petrol / BS-IV diesel vehicles may be restricted in Delhi',
      'Stone crushers and hot-mix plants closed',
      'Hybrid/online classes may begin for senior classes',
    ],
    restrictionsHi: [
      'स्टेज-II के सारे नियम जारी',
      'ग़ैर-ज़रूरी निर्माण और ध्वस्तीकरण पर रोक',
      'सरकारी निर्माण परियोजनाएँ रुकीं',
      'दिल्ली में BS-III पेट्रोल / BS-IV डीज़ल वाहनों पर पाबंदी हो सकती है',
      'स्टोन क्रशर और हॉट-मिक्स प्लांट बंद',
      'बड़ी कक्षाओं में हाइब्रिड/ऑनलाइन पढ़ाई शुरू हो सकती है',
    ],
  },
  {
    stage: 4,
    nameEn: 'GRAP Stage IV - Severe+',
    nameHi: 'GRAP स्टेज IV - गंभीर+',
    rangeEn: 'AQI above 450',
    restrictionsEn: [
      'All Stage-III actions continue',
      'Entry of non-essential trucks into Delhi restricted',
      'All public construction stopped',
      'Offices advised to run at 50% capacity; WFH encouraged',
      'States may close schools / shift classes online',
      'Emergency measures decided by CAQM and state governments',
    ],
    restrictionsHi: [
      'स्टेज-III के सारे नियम जारी',
      'ग़ैर-ज़रूरी ट्रकों की दिल्ली प्रवेश पर पाबंदी',
      'सारा सरकारी निर्माण कार्य रुका',
      'दफ़्तरों में 50% क्षमता; WFM/WFH की सलाह',
      'राज्य सरकारें स्कूल बंद कर/ऑनलाइन कर सकती हैं',
      'CAQM और राज्य सरकारें आपात कदम उठा सकती हैं',
    ],
  },
]

export function getGrapStage(aqi: number | null | undefined): GrapStage | null {
  if (aqi === null || aqi === undefined || aqi < 201) return null
  if (aqi <= 300) return GRAP_STAGES[0]
  if (aqi <= 400) return GRAP_STAGES[1]
  if (aqi <= 450) return GRAP_STAGES[2]
  return GRAP_STAGES[3]
}

export interface HourlyPm {
  time: string // ISO local time from Open-Meteo
  pm25: number
}

export interface VentilationWindow {
  start: string
  end: string
  avgPm25: number
  bestHour: string
}

// Find afternoon windows (09:00-18:00) where PM2.5 stays at/below Moderate
// threshold (<= 90 ug/m3), so families know when it is safest to air the house.
// Windows never span midnight: a jump in the eligible list (e.g. 17:00 today
// -> 09:00 tomorrow) flushes the current run.
export function findVentilationWindows(hours: HourlyPm[]): VentilationWindow[] {
  const eligible = hours.filter((h) => {
    const hour = new Date(h.time).getHours()
    return hour >= 9 && hour <= 17 && h.pm25 !== null && h.pm25 !== undefined
  })
  const windows: VentilationWindow[] = []
  let current: HourlyPm[] = []
  const flush = () => {
    if (current.length > 0) {
      const avg = current.reduce((s, h) => s + h.pm25, 0) / current.length
      let best = current[0]
      for (const h of current) if (h.pm25 < best.pm25) best = h
      windows.push({
        start: current[0].time,
        end: current[current.length - 1].time,
        avgPm25: Math.round(avg),
        bestHour: best.time,
      })
    }
    current = []
  }
  for (let i = 0; i < eligible.length; i++) {
    const h = eligible[i]
    if (current.length > 0) {
      const prev = current[current.length - 1]
      const gapMs = new Date(h.time).getTime() - new Date(prev.time).getTime()
      const sameDay = h.time.slice(0, 10) === prev.time.slice(0, 10)
      // Only truly consecutive hours (1h apart, same calendar day) may join a window.
      if (!sameDay || Math.abs(gapMs - 3600000) > 60000) flush()
    }
    if (h.pm25 <= 90) current.push(h)
    else flush()
  }
  flush()
  return windows.sort((a, b) => a.avgPm25 - b.avgPm25).slice(0, 3)
}

// WHO 2021 Air Quality Guidelines: 24-hour PM2.5 = 15 ug/m3, annual = 5 ug/m3
export const WHO_PM25_24H = 15
export const WHO_PM25_ANNUAL = 5
export const INDIA_NAAQS_PM25_ANNUAL = 40

// Pick the best window that starts today; fall back to the earliest future
// window (labelled "tomorrow" by callers). Returns null when there is none.
export function pickVentilationWindow(
  windows: VentilationWindow[],
  nowLocalIso = '',
): { window: VentilationWindow; isToday: boolean } | null {
  if (windows.length === 0) return null
  const today = (nowLocalIso ?? '').slice(0, 10)
  const todays = windows.filter((w) => w.start.slice(0, 10) === today)
  if (todays.length > 0) return { window: todays[0], isToday: true }
  const future = [...windows].sort((a, b) => a.start.localeCompare(b.start))
  return { window: future[0], isToday: false }
}
