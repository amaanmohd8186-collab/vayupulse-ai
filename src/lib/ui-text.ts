// Bilingual UI text for the ultra-3D VayuPulse AI interface.
// Hindi default. Usage: const T = uiText[lang]; T.nav.home

export interface UiText {
  nav: { home: string; forecast: string; health: string; city: string; tools: string }
  header: {
    tagline: string
    live: string
    locate: string
    locating: string
    denied: string
    searchPlaceholder: string
    noResults: string
    searchTitle: string
    useMyLocation: string
    detected: string
    updated: string
    autoRefresh: string
  }
  common: {
    loading: string
    loadingWeather: string
    error: string
    errorBody: string
    retry: string
    noData: string
    close: string
    back: string
    why: string
    min: string
    hrs: string
    now: string
    liveData: string
    dataSource: string
    sourceNote: string
    estimateNote: string
  }
  dashboard: {
    greetingMorning: string
    greetingNoon: string
    greetingEvening: string
    greetingNight: string
    aqiOf: string
    cpcbScale: string
    usAqi: string
    dominant: string
    vsYesterday: string
    deltaWorse: string
    deltaBetter: string
    deltaSame: string
    grapStage: string
    emergencyTitle: string
    emergencyCta: string
    pollutantsTitle: string
    whoSafe: string
    cpcbLimit: string
    pollutantsNote: string
    raceTitle: string
    raceNote: string
    chartTitle: string
    chartPast: string
    chartNext: string
    actNowTitle: string
    meaning: string
    healthImpact: string
    bestWindowNow: string
    bestWindowNone: string
    weatherTitle: string
    viewFull: string
    stationNote: string
  }
  weather: {
    feelsLike: string
    humidity: string
    wind: string
    calm: string
    breeze: string
    strong: string
    sunrise: string
    sunset: string
    inversion: string
    inversionMeter: string
    invHigh: string
    invMed: string
    invLow: string
    invHighNote: string
    invMedNote: string
    invLowNote: string
    forecastTitle: string
    forecastSub: string
    mixing: string
    forecast: string
    min: string
    max: string
  }
  forecast: {
    title: string
    subtitle: string
    next24: string
    next72: string
    past24: string
    dailyTitle: string
    dailySub: string
    windowTitle: string
    windowSub: string
    windowBest: string
    windowAvg: string
    noWindow: string
    trendUp: string
    trendDown: string
    trendFlat: string
    peak: string
    low: string
  }
  health: {
    title: string
    subtitle: string
    saansScore: string
    saansSub: string
    members: string
    addMember: string
    name: string
    age: string
    conditions: string
    lifestyle: string
    addBtn: string
    remove: string
    emptyTitle: string
    emptyBody: string
    adviceFor: string
    familyAdvice: string
    conditionLabels: Record<string, string>
    scoreSafe: string
    scoreCaution: string
    scoreRisk: string
    scoreDanger: string
    scoreNote: string
    symptoms: string
    symptomTitle: string
    symptomSub: string
    logToday: string
    cough: string
    breath: string
    eyes: string
    throat: string
    none: string
    correlationTitle: string
    correlationBody: string
    correlationHigh: string
    correlationLow: string
    days: string
    clearLog: string
  }
  city: {
    title: string
    subtitle: string
    leaderboard: string
    cleanest: string
    mostPolluted: string
    myCity: string
    updated: string
    search: string
    yourCity: string
    travelAdvice: string
    travelGood: string
    travelCaution: string
    travelBad: string
    pm25: string
    airNow: string
  }
  audio: {
    listen: string
    stop: string
    pause: string
    resume: string
    speaking: string
    notSupported: string
    aiVoice: string
    listenPage: string
  }
  globe: {
    title: string
    subtitle: string
    drag: string
    tapCity: string
    liveNodes: string
    setCity: string
  }
  tools: {
    title: string
    subtitle: string
    open: string
    playbookT: string
    playbookD: string
    routineT: string
    routineD: string
    indoorT: string
    indoorD: string
    impactT: string
    impactD: string
    communityT: string
    communityD: string
    chatT: string
    chatD: string
    voiceT: string
    voiceD: string
    compareT: string
    compareD: string
    radarT: string
    radarD: string
    travelT: string
    travelD: string
    breathT: string
    breathD: string
    alarmT: string
    alarmD: string
    bharatT: string
    bharatD: string
    historyT: string
    historyD: string
    newTag: string
    liveBadge: string
  }
  bharat: {
    subtitle: string
    statesView: string
    districtsView: string
    loadingMap: string
    loadingAqi: string
    tapState: string
    backIndia: string
    legendTitle: string
    cleanest: string
    worst: string
    districtCount: string
    districtOf: string
    searchPlaceholder: string
    searchHint: string
    setMyCity: string
    setMyCityDone: string
    pm25Now: string
    aqiHere: string
    noResults: string
    listenLabel: string
    updated: string
  }
  history: {
    subtitle: string
    loading: string
    days60: string
    cleanestDay: string
    worstDay: string
    avgAqi: string
    trendBetter: string
    trendWorse: string
    trendFlat: string
    vsFirstHalf: string
    goodDays: string
    badDays: string
    of60: string
    healthTitle: string
    healthGood: string
    healthMixed: string
    healthBad: string
    listenLabel: string
  }
  voice: {
    title: string
    subtitle: string
    play: string
    stop: string
    speed: string
    sectionsLabel: string
    secNow: string
    secHealth: string
    secWeather: string
    secWindow: string
    secActions: string
    secOutlook: string
    voiceNote: string
    voiceMissing: string
  }
  compare: {
    title: string
    subtitle: string
    pick: string
    best: string
    worst: string
    vsMine: string
    cleaner: string
    dirtier: string
    same: string
    clear: string
    pm25Now: string
    selected: string
  }
  radar: {
    title: string
    subtitle: string
    uvTitle: string
    uvLow: string
    uvModerate: string
    uvHigh: string
    uvVeryHigh: string
    uvExtreme: string
    uvAdviceHigh: string
    uvAdviceLow: string
    dustTitle: string
    dustLow: string
    dustMed: string
    dustHigh: string
    dustAdvice: string
    aodTitle: string
    aodSub: string
    aodThin: string
    aodThick: string
    chartTitle: string
    chartSub: string
  }
  travel: {
    title: string
    subtitle: string
    activity: string
    commute: string
    walk: string
    workout: string
    cycle: string
    kids: string
    errand: string
    bestSlot: string
    noSlot: string
    hourlyTitle: string
    hourlySub: string
    maskAdvice: string
    weatherNote: string
    go: string
    forSlot: string
  }
  breath: {
    title: string
    subtitle: string
    choose: string
    box: string
    anulom: string
    relax78: string
    inhale: string
    holdIn: string
    exhale: string
    holdOut: string
    rounds: string
    start: string
    pauseBtn: string
    reset: string
    voiceGuide: string
    aqiNote: string
    done: string
  }
  alarm: {
    title: string
    subtitle: string
    threshold: string
    statusSafe: string
    statusWarn: string
    statusAlarm: string
    nowVsLine: string
    crossUp: string
    crossDown: string
    noCross: string
    actionTitle: string
  }
  playbook: {
    schoolTitle: string
    schoolSub: string
    kitTitle: string
    kitSub: string
    resourcesTitle: string
    resourcesSub: string
    openLink: string
  }
  routine: {
    personaTitle: string
    personaSub: string
    swapsTitle: string
    swapsSub: string
    aqiNow: string
    actionsLive: string
  }
  indoor: {
    hacksTitle: string
    hacksSub: string
    cadrTitle: string
    cadrSub: string
    roomArea: string
    needCadr: string
    purifierNote: string
    impactHigh: string
    impactMed: string
    impactLow: string
  }
  impact: {
    cigTitle: string
    cigSub: string
    hoursOut: string
    pm25Now: string
    result: string
    cigs: string
    cig: string
    cigNote: string
    doseTitle: string
    doseSub: string
    mode: string
    mask: string
    minutes: string
    calcBtn: string
    inhaled: string
    ofDailyWho: string
    modeLabels: Record<string, string>
    maskLabels: Record<string, string>
    chooseTitle: string
    cigsEquals: string
  }
  community: {
    title: string
    subtitle: string
    playT: string
    playSub: string
    reportTitle: string
    reportSub: string
    reportBtn: string
    reported: string
    thanks: string
  }
  chat: {
    title: string
    subtitle: string
    placeholder: string
    send: string
    thinking: string
    disclaimer: string
    welcome: string
  }
}

const en: UiText = {
  nav: { home: 'Home', forecast: 'Forecast', health: 'Health', city: 'City', tools: 'Tools' },
  header: {
    tagline: 'Har Saans Ki Raksha',
    live: 'LIVE',
    locate: 'Locate me',
    locating: 'Locating...',
    denied: 'Location unavailable. Pick a city instead.',
    searchPlaceholder: 'Search 38+ Indian cities...',
    noResults: 'No matching city',
    searchTitle: 'Choose your city',
    useMyLocation: 'Use my location',
    detected: 'Detected',
    updated: 'Updated',
    autoRefresh: 'Auto-refresh 10 min',
  },
  common: {
    loading: 'Fetching live air data...',
    loadingWeather: 'Syncing weather...',
    error: 'Live data unavailable',
    errorBody: 'Could not reach the air quality network. Nothing is faked here — only real data shown.',
    retry: 'Retry',
    noData: 'No data',
    close: 'Close',
    back: 'Back',
    why: 'Why?',
    min: 'min',
    hrs: 'hrs',
    now: 'Now',
    liveData: 'Live data',
    dataSource: 'Open-Meteo CAMS · CPCB AQI scale',
    sourceNote: 'Every value on this screen comes from live APIs. Nothing is demo data.',
    estimateNote: 'Estimate based on live AQI',
  },
  dashboard: {
    greetingMorning: 'Good morning',
    greetingNoon: 'Good afternoon',
    greetingEvening: 'Good evening',
    greetingNight: 'Good night',
    aqiOf: 'Air quality in',
    cpcbScale: 'CPCB National AQI · 0–500',
    usAqi: 'US AQI',
    dominant: 'Dominant pollutant',
    vsYesterday: 'vs yesterday',
    deltaWorse: 'worse than yesterday',
    deltaBetter: 'better than yesterday',
    deltaSame: 'same as yesterday',
    grapStage: 'GRAP stage',
    emergencyTitle: 'SMOG EMERGENCY',
    emergencyCta: 'Open survival playbook',
    pollutantsTitle: 'Live pollutant levels',
    whoSafe: 'WHO 24h',
    cpcbLimit: 'CPCB 24h',
    pollutantsNote: 'Bars compare live value against WHO and CPCB 24-hour limits.',
    raceTitle: 'Metro AQI race',
    raceNote: 'Live CPCB AQI across metros — auto-refreshes every 10 minutes.',
    chartTitle: 'Air quality timeline',
    chartPast: 'Past 24h',
    chartNext: 'Next 24h',
    actNowTitle: 'Act now',
    meaning: 'What it means',
    healthImpact: 'Health impact',
    bestWindowNow: 'Safest window today',
    bestWindowNone: 'No clearly safe outdoor window today — keep it short.',
    weatherTitle: 'Weather fusion',
    viewFull: 'View full',
    stationNote: 'Model data for your coordinates · real-time',
  },
  weather: {
    feelsLike: 'Feels like',
    humidity: 'Humidity',
    wind: 'Wind',
    calm: 'Calm',
    breeze: 'Light breeze',
    strong: 'Strong wind',
    sunrise: 'Sunrise',
    sunset: 'Sunset',
    inversion: 'Smog trap risk',
    inversionMeter: 'Winter inversion meter',
    invHigh: 'HIGH — smog trapped',
    invMed: 'MODERATE',
    invLow: 'LOW — air mixing',
    invHighNote: 'Calm winds + low temperature: a lid of warm air traps pollution near the ground. Avoid outdoors in the morning.',
    invMedNote: 'Some trapping expected. Outdoor activity is best between late morning and mid-afternoon.',
    invLowNote: 'Good mixing — pollution is dispersing. Safer to be outside.',
    forecastTitle: '5-day weather forecast',
    forecastSub: 'Real forecast from Open-Meteo, paired with AQI outlook',
    mixing: 'mixing',
    forecast: 'Forecast',
    min: 'Min',
    max: 'Max',
  },
  forecast: {
    title: 'Air forecast',
    subtitle: 'Real 72-hour model forecast for your exact location',
    next24: 'Next 24h',
    next72: 'Next 72h',
    past24: 'Past 24h',
    dailyTitle: '5-day outlook',
    dailySub: 'Daily peak AQI and average PM2.5 — live model data',
    windowTitle: 'Safest windows',
    windowSub: 'Computed from live hourly PM2.5 forecast',
    windowBest: 'Best hour',
    windowAvg: 'Avg PM2.5',
    noWindow: 'No clearly safe window — keep outdoor time minimal.',
    trendUp: 'Air is worsening later today',
    trendDown: 'Air is improving later today',
    trendFlat: 'Air stays about the same',
    peak: 'Peak',
    low: 'Lowest',
  },
  health: {
    title: 'My health risk',
    subtitle: 'Personal Saans Score from live AQI + your family profile',
    saansScore: 'Saans Score',
    saansSub: '0 = extreme risk · 100 = safe breaths',
    members: 'Family members',
    addMember: 'Add member',
    name: 'Name',
    age: 'Age',
    conditions: 'Conditions',
    lifestyle: 'Lifestyle',
    addBtn: 'Add',
    remove: 'Remove',
    emptyTitle: 'No members yet',
    emptyBody: 'Add your family to get a personal risk score for each person, updated live with the AQI.',
    adviceFor: 'Advice for',
    familyAdvice: 'Household advice',
    conditionLabels: {
      asthma: 'Asthma',
      heart: 'Heart disease',
      copd: 'COPD',
      diabetes: 'Diabetes',
      pregnancy: 'Pregnant',
      kids: 'Child (<13)',
      elder: 'Senior (60+)',
      smoker: 'Smoker',
      outdoor: 'Outdoor job',
      cyclist: 'Cycles / runs outdoors',
    },
    scoreSafe: 'Safe',
    scoreCaution: 'Caution',
    scoreRisk: 'At risk',
    scoreDanger: 'High danger',
    scoreNote: 'Saans Score blends the live AQI with each member’s vulnerability weights. It is an exposure guide, not a medical diagnosis.',
    symptoms: 'Symptom log',
    symptomTitle: 'Track how you feel',
    symptomSub: 'Log daily symptoms — we correlate them with real AQI history.',
    logToday: 'Log',
    cough: 'Cough',
    breath: 'Breathlessness',
    eyes: 'Eye irritation',
    throat: 'Throat irritation',
    none: 'No symptoms',
    correlationTitle: 'Symptom × AQI pattern',
    correlationBody: 'Your logged symptoms against that day’s real AQI',
    correlationHigh: 'Your symptoms clearly track the air — on high-AQI days you log more.',
    correlationLow: 'No strong AQI pattern found yet. Keep logging daily.',
    days: 'days',
    clearLog: 'Clear log',
  },
  city: {
    title: 'City pulse',
    subtitle: 'Live CPCB AQI across 38 Indian cities — real data',
    leaderboard: 'Live leaderboard',
    cleanest: 'Cleanest air right now',
    mostPolluted: 'Most polluted right now',
    myCity: 'My city',
    updated: 'Updated',
    search: 'Filter cities',
    yourCity: 'your city',
    travelAdvice: 'Travel advice',
    travelGood: 'Air is fine — travel normally.',
    travelCaution: 'Sensitive groups should limit prolonged outdoor time.',
    travelBad: 'Avoid non-essential travel outdoors; carry an N95.',
    pm25: 'PM2.5',
    airNow: 'Air now',
  },
  audio: {
    listen: 'Listen',
    stop: 'Stop',
    pause: 'Pause',
    resume: 'Resume',
    speaking: 'Speaking...',
    notSupported: 'Voice is not supported in this browser. Try Chrome or Edge.',
    aiVoice: 'AI VOICE',
    listenPage: 'Listen to this',
  },
  globe: {
    title: 'India AQI Globe 3D',
    subtitle: '38 cities, live on a spinning 3D globe',
    drag: 'Drag to rotate',
    tapCity: 'Tap a glowing dot to switch city',
    liveNodes: 'live city nodes',
    setCity: 'Set as my city',
  },
  tools: {
    title: 'All tools',
    subtitle: 'Everything your family needs to survive smog season',
    open: 'Open',
    playbookT: 'Smog Emergency Playbook',
    playbookD: 'School decisions, home emergency kit, official links',
    routineT: 'Low-Emission Routine',
    routineD: 'Time-blocked daily plan that scales with live AQI',
    indoorT: 'Indoor Air Lab',
    indoorD: 'Room hacks, DIY purifier, CADR calculator',
    impactT: 'Impact Translator',
    impactD: 'Cigarette equivalence + personal dose calculator',
    communityT: 'Community Pulse',
    communityD: 'Neighbourhood playbook + report local sources',
    chatT: 'Ask VayuPulse',
    chatD: 'AI assistant that knows your city’s live AQI',
    voiceT: 'AI Voice Briefing',
    voiceD: 'The full air report, read aloud — no reading needed',
    compareT: 'City Compare',
    compareD: 'Live side-by-side AQI of up to 4 cities',
    radarT: 'Dust & UV Radar',
    radarD: 'Live dust, UV index and haze thickness',
    travelT: 'Outing Planner',
    travelD: 'Safest hours for commute, walks and workouts',
    breathT: 'Breath Coach',
    breathD: 'Voice-guided pranayama for smog days',
    alarmT: 'AQI Alert Guard',
    alarmD: 'Set your danger line — hour-wise warnings',
    bharatT: 'Bharat AQI Map',
    bharatD: 'All of India — every state, every district, any village',
    historyT: 'Smog Calendar',
    historyD: '60 days of real AQI history for your city',
    newTag: 'NEW',
    liveBadge: '14 tools · 1 app',
  },
  voice: {
    title: 'AI voice briefing',
    subtitle: 'Your full air + weather report, spoken aloud',
    play: 'Play briefing',
    stop: 'Stop',
    speed: 'Speed',
    sectionsLabel: 'What you will hear',
    secNow: 'Current AQI',
    secHealth: 'Health impact',
    secWeather: 'Weather fusion',
    secWindow: 'Safest window',
    secActions: 'Actions for today',
    secOutlook: 'Outlook',
    voiceNote: 'Reads in Hindi or English with your device’s AI voice — no typing, no reading.',
    voiceMissing: 'No speech voice found on this device yet. Try Chrome or Edge for Hindi voice.',
  },
  compare: {
    title: 'City compare',
    subtitle: 'Live CPCB AQI, side by side',
    pick: 'Pick cities (max 4)',
    best: 'Cleanest of selection',
    worst: 'Most polluted',
    vsMine: 'vs my city',
    cleaner: 'cleaner',
    dirtier: 'worse',
    same: 'same',
    clear: 'Clear all',
    pm25Now: 'PM2.5 now',
    selected: 'selected',
  },
  radar: {
    title: 'Dust & UV radar',
    subtitle: 'Live dust, UV index and haze thickness from the CAMS model',
    uvTitle: 'UV index',
    uvLow: 'Low',
    uvModerate: 'Moderate',
    uvHigh: 'High',
    uvVeryHigh: 'Very high',
    uvExtreme: 'Extreme',
    uvAdviceHigh: 'UV is strong between 11 AM and 3 PM — sunscreen, sleeves, shade.',
    uvAdviceLow: 'UV is mild — safe to be outdoors without sun protection.',
    dustTitle: 'Dust',
    dustLow: 'Low dust',
    dustMed: 'Noticeable dust',
    dustHigh: 'Heavy dust',
    dustAdvice: 'Dust + smog together hit the throat hard — sip warm water and wear a snug N95 outdoors.',
    aodTitle: 'Haze thickness (AOD)',
    aodSub: 'Aerosol optical depth — how thick the smog layer above you is',
    aodThin: 'Thin',
    aodThick: 'Very thick',
    chartTitle: 'Next 24h radar',
    chartSub: 'Live model: dust vs UV by the hour',
  },
  travel: {
    title: 'Outing planner',
    subtitle: 'Live hourly air + weather — pick the safest slot',
    activity: 'What is the plan?',
    commute: 'Office commute',
    walk: 'Walk / stroll',
    workout: 'Run / workout',
    cycle: 'Cycling',
    kids: 'Kids outdoor',
    errand: 'Market / errands',
    bestSlot: 'Best slot today',
    noSlot: 'No good slot today — keep outdoor time essential-only.',
    hourlyTitle: 'Next 24h traffic light',
    hourlySub: 'Green = go · Amber = short only · Red = avoid',
    maskAdvice: 'Mask advice',
    weatherNote: 'Weather check',
    go: 'Go at',
    forSlot: 'for this plan',
  },
  breath: {
    title: 'Breath coach',
    subtitle: 'Voice-guided breathing for smog days',
    choose: 'Technique',
    box: 'Box breathing',
    anulom: 'Anulom-Vilom',
    relax78: '4-7-8 relax',
    inhale: 'Breathe in',
    holdIn: 'Hold',
    exhale: 'Breathe out',
    holdOut: 'Rest',
    rounds: 'Rounds',
    start: 'Start',
    pauseBtn: 'Pause',
    reset: 'Reset',
    voiceGuide: 'Voice guidance',
    aqiNote: 'On high-AQI days practise indoors with the purifier on; nose breathing filters better than mouth breathing.',
    done: 'Session complete — well breathed!',
  },
  alarm: {
    title: 'AQI alert guard',
    subtitle: 'Your personal danger line — live watch on the forecast',
    threshold: 'Alert me when AQI crosses',
    statusSafe: 'All clear',
    statusWarn: 'Near the line',
    statusAlarm: 'ALARM — crossed your line',
    nowVsLine: 'Now vs your line',
    crossUp: 'Rises past your line',
    crossDown: 'Falls back below your line',
    noCross: 'Next 72h stays on the safe side of your line.',
    actionTitle: 'When it rings',
  },
  playbook: {
    schoolTitle: 'School go / no-go',
    schoolSub: 'Live AQI based decisions for kids',
    kitTitle: 'Home emergency kit',
    kitSub: 'Be ready before the severe smog week',
    resourcesTitle: 'Official resources',
    resourcesSub: 'Real-time dashboards and official channels',
    openLink: 'Open',
  },
  routine: {
    personaTitle: 'Pick your household',
    personaSub: 'The plan adapts to the live AQI in your city',
    swapsTitle: 'Low-emission swaps',
    swapsSub: 'Small changes that cut your contribution',
    aqiNow: 'Live AQI',
    actionsLive: 'Actions for current AQI',
  },
  indoor: {
    hacksTitle: 'Science-backed fixes',
    hacksSub: 'Ranked by real impact on indoor PM2.5',
    cadrTitle: 'Purifier sizing calculator',
    cadrSub: 'How much CADR your room actually needs',
    roomArea: 'Room area (sq ft)',
    needCadr: 'Recommended CADR',
    purifierNote: 'Rule of thumb: CADR ≈ 2/3 of room area in sq ft (AHAM guidance).',
    impactHigh: 'High impact',
    impactMed: 'Medium',
    impactLow: 'Low',
  },
  impact: {
    cigTitle: 'Cigarette translator',
    cigSub: 'What your outdoor time really equals',
    hoursOut: 'Hours outdoors',
    pm25Now: 'Live PM2.5',
    result: 'Equals',
    cigs: 'cigarettes',
    cig: 'cigarette',
    cigNote: 'Method: 1 cigarette/day ≈ 22 µg/m³ PM2.5 (Berkeley Earth equivalence).',
    doseTitle: 'Personal dose calculator',
    doseSub: 'Your inhaled PM2.5 for a commute or workout',
    mode: 'Travel mode',
    mask: 'Mask',
    minutes: 'Minutes',
    calcBtn: 'Calculate dose',
    inhaled: 'PM2.5 inhaled',
    ofDailyWho: 'of WHO 24h guideline',
    modeLabels: {
      walk: 'Walk',
      cycle: 'Cycle',
      scooter: 'Scooter',
      carOpen: 'Car (windows open)',
      carAc: 'Car (AC, windows up)',
      bus: 'Bus',
      metro: 'Metro',
    },
    maskLabels: { none: 'No mask', surgical: 'Surgical mask', n95: 'N95 / FFP2' },
    chooseTitle: 'Biggest lever for you',
    cigsEquals: '≈',
  },
  community: {
    title: 'Community playbook',
    subtitle: 'What your neighbourhood can do together',
    playT: 'Neighbourhood playbook',
    playSub: 'Collective actions with real impact',
    reportTitle: 'Report a local source',
    reportSub: 'Garbage burning, dust, uncovered trucks — log it',
    reportBtn: 'Report source',
    reported: 'Reported. Thanks!',
    thanks: 'Thank you',
  },
  chat: {
    title: 'Ask VayuPulse',
    subtitle: 'AI assistant with your live air context',
    placeholder: 'Ask about masks, purifiers, AQI...',
    send: 'Send',
    thinking: 'Thinking...',
    disclaimer: 'AI guidance — for emergencies call 112. Not a doctor.',
    welcome: 'Namaste! I can see your city’s live air data. Ask me anything — masks, purifiers, ventilation timing, school decisions.',
  },
  bharat: {
    subtitle: 'Every state, every district — live CPCB AQI',
    statesView: 'States',
    districtsView: 'Districts',
    loadingMap: 'Drawing India...',
    loadingAqi: 'Sampling live air...',
    tapState: 'Tap a state to zoom into its districts',
    backIndia: 'Back to India',
    legendTitle: 'CPCB AQI scale',
    cleanest: 'Cleanest state',
    worst: 'Most polluted',
    districtCount: 'districts',
    districtOf: 'district of',
    searchPlaceholder: 'Search any town or village...',
    searchHint: 'Village-level AQI from the CAMS satellite model — search any place in India',
    setMyCity: 'Make my city',
    setMyCityDone: 'Saved as your city',
    pm25Now: 'PM2.5 now',
    aqiHere: 'AQI here',
    noResults: 'No place found',
    listenLabel: 'Listen to this report',
    updated: 'Updated',
  },
  history: {
    subtitle: '60 days of real AQI, day by day',
    loading: 'Loading 60 days of history...',
    days60: 'Last 60 days',
    cleanestDay: 'Cleanest day',
    worstDay: 'Worst day',
    avgAqi: 'Average AQI',
    trendBetter: 'improving',
    trendWorse: 'worsening',
    trendFlat: 'steady',
    vsFirstHalf: 'vs first 30 days',
    goodDays: 'Good-air days',
    badDays: 'Poor+ days',
    of60: 'of 60',
    healthTitle: 'What this means',
    healthGood: 'Mostly clean days this month — keep the routine going.',
    healthMixed: 'Mixed month — watch the red days and mask up on them.',
    healthBad: 'A hard smog month — strictly limit outdoor time and run a purifier.',
    listenLabel: 'Listen to this summary',
  },
}

const hi: UiText = {
  nav: { home: 'होम', forecast: 'पूर्वानुमान', health: 'सेहत', city: 'शहर', tools: 'टूल्स' },
  header: {
    tagline: 'हर साँस की रक्षा',
    live: 'लाइव',
    locate: 'मेरी लोकेशन',
    locating: 'खोज रहे हैं...',
    denied: 'लोकेशन नहीं मिली। शहर चुनें।',
    searchPlaceholder: '38+ भारतीय शहर खोजें...',
    noResults: 'कोई शहर नहीं मिला',
    searchTitle: 'अपना शहर चुनें',
    useMyLocation: 'मेरी लोकेशन use करें',
    detected: 'पता चला',
    updated: 'अपडेटेड',
    autoRefresh: 'हर 10 मिनट ऑटो-रिफ्रेश',
  },
  common: {
    loading: 'लाइव हवा का डेटा लाएँ...',
    loadingWeather: 'मौसम जुड़ रहा है...',
    error: 'लाइव डेटा उपलब्ध नहीं',
    errorBody: 'एयर क्वालिटी नेटवर्क से जुड़ नहीं पाए। यहाँ सिर्फ़ असली डेटा दिखता है — कोई डेमो नहीं।',
    retry: 'फिर कोशिश करें',
    noData: 'डेटा नहीं',
    close: 'बंद करें',
    back: 'वापस',
    why: 'क्यों?',
    min: 'मिनट',
    hrs: 'घंटे',
    now: 'अभी',
    liveData: 'लाइव डेटा',
    dataSource: 'Open-Meteo CAMS · CPCB AQI स्केल',
    sourceNote: 'स्क्रीन की हर संख्या लाइव API से आती है। कोई डेमो डेटा नहीं।',
    estimateNote: 'लाइव AQI पर आधारित अनुमान',
  },
  dashboard: {
    greetingMorning: 'सुप्रभात',
    greetingNoon: 'नमस्कार',
    greetingEvening: 'शुभ संध्या',
    greetingNight: 'शुभ रात्रि',
    aqiOf: 'हवा की गुणवत्ता',
    cpcbScale: 'CPCB राष्ट्रीय AQI · 0–500',
    usAqi: 'US AQI',
    dominant: 'मुख्य प्रदूषक',
    vsYesterday: 'कल के मुकाबले',
    deltaWorse: 'कल से ख़राब',
    deltaBetter: 'कल से बेहतर',
    deltaSame: 'कल जैसा ही',
    grapStage: 'GRAP स्टेज',
    emergencyTitle: 'स्मॉग इमरजेंसी',
    emergencyCta: 'सर्वाइवल प्लेबुक खोलें',
    pollutantsTitle: 'लाइव प्रदूषक स्तर',
    whoSafe: 'WHO 24घं',
    cpcbLimit: 'CPCB 24घं',
    pollutantsNote: 'बार लाइव वैल्यू को WHO और CPCB की 24-घंटे सीमा से तुलना करती है।',
    raceTitle: 'मेट्रो AQI रेस',
    raceNote: 'मेट्रो शहरों का लाइव CPCB AQI — हर 10 मिनट में अपडेट।',
    chartTitle: 'हवा की गुणवत्ता टाइमलाइन',
    chartPast: 'पिछले 24 घंटे',
    chartNext: 'अगले 24 घंटे',
    actNowTitle: 'अभी करें',
    meaning: 'इसका मतलब',
    healthImpact: 'सेहत पर असर',
    bestWindowNow: 'आज का सबसे सुरक्षित समय',
    bestWindowNone: 'आज बाहर जाने का कोई साफ़ समय नहीं — कम से कम रहें।',
    weatherTitle: 'मौसम + हवा',
    viewFull: 'पूरा देखें',
    stationNote: 'आपके को-ऑर्डिनेट्स का मॉडल डेटा · रीयल-टाइम',
  },
  weather: {
    feelsLike: 'महसूस होता है',
    humidity: 'नमी',
    wind: 'हवा',
    calm: 'ठहरी हुई',
    breeze: 'हल्की हवा',
    strong: 'तेज़ हवा',
    sunrise: 'सूर्योदय',
    sunset: 'सूर्यास्त',
    inversion: 'स्मॉग ट्रैप रिस्क',
    inversionMeter: 'विंटर इनवर्ज़न मीटर',
    invHigh: 'ज़्यादा — स्मॉग फँसा हुआ',
    invMed: 'मध्यम',
    invLow: 'कम — हवा मिल रही है',
    invHighNote: 'ठहरी हवा + ठंड: गर्म हवा की चादर प्रदूषण को ज़मीन पर फँसा देती है। सुबह बाहर न जाएँ।',
    invMedNote: 'कुछ फँसाव रहेगा। बाहर का काम दोपहर 12–3 बजे तक रखें।',
    invLowNote: 'हवा ऊपर-नीचे मिल रही है, प्रदूषण बिखर रहा है। बाहर जाना अपेक्षाकृत सुरक्षित।',
    forecastTitle: '5-दिन मौसम पूर्वानुमान',
    forecastSub: 'Open-Meteo का असली फ़ोरकास्ट, AQI आउटलुक के साथ',
    mixing: 'मिक्सिंग',
    forecast: 'फ़ोरकास्ट',
    min: 'न्यून',
    max: 'अधि',
  },
  forecast: {
    title: 'हवा पूर्वानुमान',
    subtitle: 'आपकी exact लोकेशन का असली 72-घंटे मॉडल फ़ोरकास्ट',
    next24: 'अगले 24 घंटे',
    next72: 'अगले 72 घंटे',
    past24: 'पिछले 24 घंटे',
    dailyTitle: '5-दिन आउटलुक',
    dailySub: 'रोज़ का peak AQI और औसत PM2.5 — लाइव मॉडल डेटा',
    windowTitle: 'सबसे सुरक्षित समय',
    windowSub: 'लाइव घंटेवार PM2.5 फ़ोरकास्ट से निकाला गया',
    windowBest: 'सबसे अच्छा समय',
    windowAvg: 'औसत PM2.5',
    noWindow: 'कोई साफ़ समय नहीं — बाहर कम से कम रहें।',
    trendUp: 'आज हवा और ख़राब होगी',
    trendDown: 'आज हवा सुधरेगी',
    trendFlat: 'हवा लगभग वैसी ही रहेगी',
    peak: 'पीक',
    low: 'सबसे कम',
  },
  health: {
    title: 'मेरा हेल्थ रिस्क',
    subtitle: 'लाइव AQI + परिवार प्रोफ़ाइल से बना निजी साँस स्कोर',
    saansScore: 'साँस स्कोर',
    saansSub: '0 = बहुत ख़तरा · 100 = सुरक्षित साँसें',
    members: 'परिवार के सदस्य',
    addMember: 'सदस्य जोड़ें',
    name: 'नाम',
    age: 'उम्र',
    conditions: 'बीमारियाँ',
    lifestyle: 'लाइफ़स्टाइल',
    addBtn: 'जोड़ें',
    remove: 'हटाएँ',
    emptyTitle: 'अभी कोई सदस्य नहीं',
    emptyBody: 'परिवार जोड़ें और हर सदस्य का निजी रिस्क स्कोर पाएँ — AQI के साथ लाइव अपडेट।',
    adviceFor: 'सलाह',
    familyAdvice: 'पूरे घर की सलाह',
    conditionLabels: {
      asthma: 'अस्थमा',
      heart: 'दिल की बीमारी',
      copd: 'COPD',
      diabetes: 'डायबिटीज़',
      pregnancy: 'प्रेग्नेंट',
      kids: 'बच्चा (<13)',
      elder: 'बुज़ुर्ग (60+)',
      smoker: 'धूम्रपान',
      outdoor: 'बाहर का काम',
      cyclist: 'साइकिल / दौड़ बाहर',
    },
    scoreSafe: 'सुरक्षित',
    scoreCaution: 'सावधानी',
    scoreRisk: 'जोखिम में',
    scoreDanger: 'बहुत ख़तरा',
    scoreNote: 'साँस स्कोर लाइव AQI और हर सदस्य की vulnerability weights को मिलाता है। यह गाइड है, इलाज नहीं।',
    symptoms: 'लक्षण डायरी',
    symptomTitle: 'अपनी हालत दर्ज करें',
    symptomSub: 'रोज़ लक्षण लिखें — हम उन्हें असली AQI इतिहास से जोड़ते हैं।',
    logToday: 'दर्ज करें',
    cough: 'खाँसी',
    breath: 'साँस फूलना',
    eyes: 'आँखों में जलन',
    throat: 'गले में खराश',
    none: 'कोई लक्षण नहीं',
    correlationTitle: 'लक्षण × AQI पैटर्न',
    correlationBody: 'आपके दर्ज लक्षण उस दिन के असली AQI के मुकाबले',
    correlationHigh: 'आपके लक्षण हवा से साफ़ जुड़ रहे हैं — ख़राब AQI वाले दिन ज़्यादा लक्षण।',
    correlationLow: 'अभी कोई साफ़ पैटर्न नहीं। रोज़ दर्ज करते रहें।',
    days: 'दिन',
    clearLog: 'डायरी मिटाएँ',
  },
  city: {
    title: 'सिटी पल्स',
    subtitle: '38 भारतीय शहरों का लाइव CPCB AQI — असली डेटा',
    leaderboard: 'लाइव लीडरबोर्ड',
    cleanest: 'अभी सबसे साफ़ हवा',
    mostPolluted: 'अभी सबसे ज़्यादा प्रदूषित',
    myCity: 'मेरा शहर',
    updated: 'अपडेटेड',
    search: 'शहर छाँटें',
    yourCity: 'आपका शहर',
    travelAdvice: 'यात्रा सलाह',
    travelGood: 'हवा ठीक है — सामान्य यात्रा करें।',
    travelCaution: 'संवेदनशील लोग लंबा बाहर का समय कम रखें।',
    travelBad: 'ज़रूरी न हो तो बाहर न जाएँ; N95 साथ रखें।',
    pm25: 'PM2.5',
    airNow: 'हवा अभी',
  },
  audio: {
    listen: 'सुनें',
    stop: 'रोकें',
    pause: 'ठहरें',
    resume: 'जारी रखें',
    speaking: 'बोल रहा है...',
    notSupported: 'इस ब्राउज़र में आवाज़ उपलब्ध नहीं है। Chrome या Edge आज़माएँ।',
    aiVoice: 'AI आवाज़',
    listenPage: 'इसे सुनें',
  },
  globe: {
    title: 'इंडिया AQI 3D ग्लोब',
    subtitle: 'घूमते 3D ग्लोब पर 38 शहरों का लाइव AQI',
    drag: 'घुमाने के लिए खींचें',
    tapCity: 'शहर बदलने के लिए चमकते बिंदु पर टैप करें',
    liveNodes: 'लाइव शहर',
    setCity: 'मेरा शहर बनाएँ',
  },
  tools: {
    title: 'सभी टूल्स',
    subtitle: 'स्मॉग सीज़न से लड़ने का पूरा असला',
    open: 'खोलें',
    playbookT: 'स्मॉग इमरजेंसी प्लेबुक',
    playbookD: 'स्कूल डिसीज़न, इमरजेंसी किट, ऑफ़िशियल लिंक',
    routineT: 'लो-एमिशन रूटीन',
    routineD: 'लाइव AQI के साथ बदलता रोज़ का प्लान',
    indoorT: 'इनडोर एयर लैब',
    indoorD: 'कमरे के फ़िक्स, DIY प्योरिफ़ायर, CADR कैलकुलेटर',
    impactT: 'इम्पैक्ट ट्रांसलेटर',
    impactD: 'सिगरेट बराबरी + निजी डोज़ कैलकुलेटर',
    communityT: 'कम्युनिटी पल्स',
    communityD: 'मोहल्ले की प्लेबुक + शिकायत दर्ज करें',
    chatT: 'वायुपल्स से पूछें',
    chatD: 'AI असिस्टेंट जो आपके शहर का AQI जानता है',
    voiceT: 'AI आवाज़ ब्रीफ़िंग',
    voiceD: 'पूरी हवा रिपोर्ट आवाज़ में — पढ़ने की ज़रूरत नहीं',
    compareT: 'शहर मुक़ाबला',
    compareD: '4 शहरों का लाइव AQI साथ-साथ',
    radarT: 'धूल और UV रडार',
    radarD: 'लाइव धूल, UV इंडेक्स और धुंध की मोटाई',
    travelT: 'बाहर जाने का प्लान',
    travelD: 'ऑफ़िस, टहलने और व्यायाम के सबसे सुरक्षित समय',
    breathT: 'साँस गुरु',
    breathD: 'धुंध के दिनों के लिए आवाज़ वाला प्राणायाम',
    alarmT: 'AQI अलर्ट गार्ड',
    alarmD: 'अपनी ख़तरे की लाइन तय करें — घंटेवार चेतावनी',
    bharatT: 'भारत AQI नक्शा',
    bharatD: 'पूरा भारत — हर राज्य, हर ज़िला, कोई भी गाँव',
    historyT: 'धुंध कैलेंडर',
    historyD: 'आपके शहर के 60 दिन का असली AQI इतिहास',
    newTag: 'नया',
    liveBadge: '14 टूल · 1 ऐप',
  },
  voice: {
    title: 'AI आवाज़ ब्रीफ़िंग',
    subtitle: 'आपकी पूरी हवा + मौसम रिपोर्ट, बोलकर',
    play: 'ब्रीफ़िंग सुनें',
    stop: 'रोकें',
    speed: 'गति',
    sectionsLabel: 'आप क्या सुनेंगे',
    secNow: 'अभी का AQI',
    secHealth: 'सेहत पर असर',
    secWeather: 'मौसम',
    secWindow: 'सबसे सुरक्षित समय',
    secActions: 'आज के काम',
    secOutlook: 'आगे का हाल',
    voiceNote: 'आपके डिवाइस की AI आवाज़ में हिंदी या English पढ़कर सुनाता है — न लिखना, न पढ़ना।',
    voiceMissing: 'इस डिवाइस पर अभी कोई बोलने वाली आवाज़ नहीं मिली। हिंदी आवाज़ के लिए Chrome या Edge आज़माएँ।',
  },
  compare: {
    title: 'शहर मुक़ाबला',
    subtitle: 'लाइव CPCB AQI, साथ-साथ',
    pick: 'शहर चुनें (अधिकतम 4)',
    best: 'चुने हुए में सबसे साफ़',
    worst: 'सबसे ज़्यादा प्रदूषित',
    vsMine: 'मेरे शहर से',
    cleaner: 'साफ़',
    dirtier: 'ख़राब',
    same: 'बराबर',
    clear: 'सब हटाएँ',
    pm25Now: 'PM2.5 अभी',
    selected: 'चुने गए',
  },
  radar: {
    title: 'धूल और UV रडार',
    subtitle: 'CAMS मॉडल से लाइव धूल, UV इंडेक्स और धुंध की मोटाई',
    uvTitle: 'UV इंडेक्स',
    uvLow: 'कम',
    uvModerate: 'मध्यम',
    uvHigh: 'ज़्यादा',
    uvVeryHigh: 'बहुत ज़्यादा',
    uvExtreme: 'अति तीव्र',
    uvAdviceHigh: '11 से 3 बजे तक UV तेज़ है — सनस्क्रीन, बाजू ढकें, छाँव में रहें।',
    uvAdviceLow: 'UV हल्का है — धूप से बचाव के बिना भी बाहर ठीक है।',
    dustTitle: 'धूल',
    dustLow: 'धूल कम',
    dustMed: 'धूल दिख रही है',
    dustHigh: 'भारी धूल',
    dustAdvice: 'धूल + स्मॉग साथ मिलकर गले पर चोट करते हैं — गुनगुना पानी पिएँ और कसकर N95 पहनें।',
    aodTitle: 'धुंध की मोटाई (AOD)',
    aodSub: 'आपके ऊपर स्मॉग की परत कितनी मोटी है',
    aodThin: 'पतली',
    aodThick: 'बहुत मोटी',
    chartTitle: 'अगले 24 घंटे रडार',
    chartSub: 'लाइव मॉडल: घंटेवार धूल बनाम UV',
  },
  travel: {
    title: 'बाहर जाने का प्लान',
    subtitle: 'लाइव घंटेवार हवा + मौसम — सबसे सुरक्षित समय चुनें',
    activity: 'क्या प्लान है?',
    commute: 'ऑफ़िस का सफ़र',
    walk: 'टहलना',
    workout: 'दौड़ / व्यायाम',
    cycle: 'साइकिलिंग',
    kids: 'बच्चों का खेल',
    errand: 'बाज़ार / काम',
    bestSlot: 'आज का सबसे अच्छा समय',
    noSlot: 'आज कोई अच्छा समय नहीं — बाहर सिर्फ़ ज़रूरी काम।',
    hourlyTitle: 'अगले 24 घंटे की ट्रैफ़िक लाइट',
    hourlySub: 'हरा = जाएँ · पीला = छोटा काम · लाल = टालें',
    maskAdvice: 'मास्क सलाह',
    weatherNote: 'मौसम चेक',
    go: 'जाएँ',
    forSlot: 'इस प्लान के लिए',
  },
  breath: {
    title: 'साँस गुरु',
    subtitle: 'धुंध के दिनों के लिए आवाज़ के साथ साँस अभ्यास',
    choose: 'तकनीक',
    box: 'बॉक्स ब्रीदिंग',
    anulom: 'अनुलोम-विलोम',
    relax78: '4-7-8 शांत',
    inhale: 'साँस लें',
    holdIn: 'रोकें',
    exhale: 'साँस छोड़ें',
    holdOut: 'विश्राम',
    rounds: 'राउंड',
    start: 'शुरू करें',
    pauseBtn: 'रोकें',
    reset: 'रीसेट',
    voiceGuide: 'आवाज़ मार्गदर्शन',
    aqiNote: 'AQI ज़्यादा हो तो अंदर प्योरिफ़ायर चालू रखकर करें; मुँह नहीं, नाक से साँस लेना बेहतर फ़िल्टर है।',
    done: 'सेशन पूरा — शाबाश!',
  },
  alarm: {
    title: 'AQI अलर्ट गार्ड',
    subtitle: 'आपकी निजी ख़तरे की लाइन — फ़ोरकास्ट पर लाइव नज़र',
    threshold: 'AQI जब यह पार करे तो बताएँ',
    statusSafe: 'सब ठीक',
    statusWarn: 'लाइन के पास',
    statusAlarm: 'अलर्ट — आपकी लाइन पार',
    nowVsLine: 'अभी बनाम आपकी लाइन',
    crossUp: 'आपकी लाइन पार करेगा',
    crossDown: 'आपकी लाइन से नीचे आएगा',
    noCross: 'अगले 72 घंटे आपकी लाइन के सुरक्षित पार रहेगा।',
    actionTitle: 'अलर्ट बजने पर',
  },
  playbook: {
    schoolTitle: 'स्कूल भेजें या नहीं',
    schoolSub: 'बच्चों के लिए लाइव AQI आधारित फ़ैसला',
    kitTitle: 'घर की इमरजेंसी किट',
    kitSub: 'ख़राब स्मॉग हफ़्ते से पहले तैयारी',
    resourcesTitle: 'ऑफ़िशियल रिसोर्स',
    resourcesSub: 'रीयल-टाइम डैशबोर्ड और आधिकारिक चैनल',
    openLink: 'खोलें',
  },
  routine: {
    personaTitle: 'अपना घर चुनें',
    personaSub: 'प्लान आपके शहर के लाइव AQI के हिसाब से बदलता है',
    swapsTitle: 'लो-एमिशन स्वैप',
    swapsSub: 'छोटे बदलाव, बड़ा असर',
    aqiNow: 'लाइव AQI',
    actionsLive: 'मौजूदा AQI के लिए करने के काम',
  },
  indoor: {
    hacksTitle: 'साइंस से पुख़्ता फ़िक्स',
    hacksSub: 'इनडोर PM2.5 पर असली असर के हिसाब से',
    cadrTitle: 'प्योरिफ़ायर साइज़िंग कैलकुलेटर',
    cadrSub: 'आपके कमरे को कितना CADR चाहिए',
    roomArea: 'कमरे का एरिया (वर्ग फ़ीट)',
    needCadr: 'ज़रूरी CADR',
    purifierNote: 'एक अनुमान: CADR ≈ कमरे का एरिया (वर्ग फ़ीट) × 2/3 (AHAM गाइडेंस)।',
    impactHigh: 'बड़ा असर',
    impactMed: 'मध्यम',
    impactLow: 'कम',
  },
  impact: {
    cigTitle: 'सिगरेट ट्रांसलेटर',
    cigSub: 'बाहर का समय असल में किस बराबर है',
    hoursOut: 'बाहर के घंटे',
    pm25Now: 'लाइव PM2.5',
    result: 'बराबर',
    cigs: 'सिगरेट',
    cig: 'सिगरेट',
    cigNote: 'तरीका: 1 सिगरेट/दिन ≈ 22 µg/m³ PM2.5 (Berkeley Earth equivalence)।',
    doseTitle: 'निजी डोज़ कैलकुलेटर',
    doseSub: 'आपकी सवारी/वर्कआउट में साँस में गया PM2.5',
    mode: 'सफ़र का तरीका',
    mask: 'मास्क',
    minutes: 'मिनट',
    calcBtn: 'डोज़ निकालें',
    inhaled: 'साँस में गया PM2.5',
    ofDailyWho: 'WHO 24घंटे गाइडलाइन का',
    modeLabels: {
      walk: 'पैदल',
      cycle: 'साइकिल',
      scooter: 'स्कूटर',
      carOpen: 'कार (खिड़की खुली)',
      carAc: 'कार (AC)',
      bus: 'बस',
      metro: 'मेट्रो',
    },
    maskLabels: { none: 'बिना मास्क', surgical: 'सर्जिकल मास्क', n95: 'N95 / FFP2' },
    chooseTitle: 'आपका सबसे बड़ा हथियार',
    cigsEquals: '≈',
  },
  community: {
    title: 'कम्युनिटी प्लेबुक',
    subtitle: 'मोहल्ला मिलकर क्या कर सकता है',
    playT: 'मोहल्ले की प्लेबुक',
    playSub: 'मिलकर किए जाने वाले काम — असली असर',
    reportTitle: 'शिकायत दर्ज करें',
    reportSub: 'कूड़ा जलाना, धूल, खुली ट्रक — लिखें',
    reportBtn: 'रिपोर्ट करें',
    reported: 'दर्ज हुई। शुक्रिया!',
    thanks: 'शुक्रिया',
  },
  chat: {
    title: 'वायुपल्स से पूछें',
    subtitle: 'AI असिस्टेंट — आपके शहर की लाइव हवा की जानकारी के साथ',
    placeholder: 'मास्क, प्योरिफ़ायर, AQI के बारे में पूछें...',
    send: 'भेजें',
    thinking: 'सोच रहे हैं...',
    disclaimer: 'AI सलाह — इमरजेंसी में 112 पर कॉल करें। यह डॉक्टर नहीं है।',
    welcome: 'नमस्ते! मैं आपके शहर की लाइव हवा देख सकता हूँ। कुछ भी पूछिए — मास्क, प्योरिफ़ायर, खिड़की कब खोलें, स्कूल का फ़ैसला।',
  },
  bharat: {
    subtitle: 'हर राज्य, हर ज़िला — लाइव CPCB AQI',
    statesView: 'राज्य',
    districtsView: 'ज़िले',
    loadingMap: 'भारत बन रहा है...',
    loadingAqi: 'लाइव हवा जाँची जा रही है...',
    tapState: 'राज्य पर टैप करें — उसके ज़िले देखें',
    backIndia: 'वापस पूरा भारत',
    legendTitle: 'CPCB AQI स्केल',
    cleanest: 'सबसे साफ़ राज्य',
    worst: 'सबसे प्रदूषित',
    districtCount: 'ज़िले',
    districtOf: 'ज़िला,',
    searchPlaceholder: 'कोई भी कस्बा या गाँव खोजें...',
    searchHint: 'CAMS सैटेलाइट मॉडल से गाँव-स्तर का AQI — भारत की कोई भी जगह खोजें',
    setMyCity: 'मेरा शहर बनाएँ',
    setMyCityDone: 'आपका शहर सेव हो गया',
    pm25Now: 'PM2.5 अभी',
    aqiHere: 'यहाँ AQI',
    noResults: 'कोई जगह नहीं मिली',
    listenLabel: 'यह रिपोर्ट सुनें',
    updated: 'अपडेटेड',
  },
  history: {
    subtitle: '60 दिन का असली AQI, दिन-बा-दिन',
    loading: '60 दिन का इतिहास आ रहा है...',
    days60: 'पिछले 60 दिन',
    cleanestDay: 'सबसे साफ़ दिन',
    worstDay: 'सबसे ख़राब दिन',
    avgAqi: 'औसत AQI',
    trendBetter: 'सुधार',
    trendWorse: 'बिगड़ रहा',
    trendFlat: 'स्थिर',
    vsFirstHalf: 'पहले 30 दिन से',
    goodDays: 'साफ़ हवा वाले दिन',
    badDays: 'ख़राब+ दिन',
    of60: 'में से 60',
    healthTitle: 'इसका मतलब',
    healthGood: 'इस महीने ज़्यादातर दिन साफ़ रहे — रूटीन जारी रखें।',
    healthMixed: 'मिला-जुला महीना — लाल दिनों पर मास्क ज़रूर।',
    healthBad: 'कठिन धुंध का महीना — बाहर का समय सख़्ती से घटाएँ, प्योरिफ़ायर चलाएँ।',
    listenLabel: 'यह सारांश सुनें',
  },
}

export const uiText: Record<'hi' | 'en', UiText> = { hi, en }
