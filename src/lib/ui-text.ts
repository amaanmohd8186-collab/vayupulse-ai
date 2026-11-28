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

export const uiText: Record<'hi' | 'en', UiText> = { hi: {} as UiText, en }
