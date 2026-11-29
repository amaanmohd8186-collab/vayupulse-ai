// Low-emission daily routines for VayuPulse AI.
// 7 personas x 4 time blocks. Actions carry min/max AQI thresholds so the
// plan scales with the LIVE AQI in the user's city.

export interface RoutineAction {
  id: string
  en: string
  hi: string
  whyEn: string
  whyHi: string
  // Action appears when live AQI >= minAqi (if set) and <= maxAqi (if set).
  minAqi?: number
  maxAqi?: number
}

export type BlockId = 'morning' | 'noon' | 'evening' | 'night'

export interface TimeBlock {
  id: BlockId
  labelEn: string
  labelHi: string
  timeEn: string
  timeHi: string
  actions: RoutineAction[]
}

export interface Persona {
  id: string
  icon: string // lucide icon key, resolved in the component
  labelEn: string
  labelHi: string
  blocks: TimeBlock[]
}

export const PERSONAS: Persona[] = [
  {
    id: 'family-kids',
    icon: 'Baby',
    labelEn: 'Family with young children',
    labelHi: 'छोटे बच्चों वाला परिवार',
    blocks: [
      {
        id: 'morning',
        labelEn: 'Morning',
        labelHi: 'सुबह',
        timeEn: '5-10 AM',
        timeHi: 'सुबह 5-10',
        actions: [
          {
            id: 'fk-m1',
            en: 'Cancel outdoor play; indoor games instead',
            hi: 'बाहर का खेल रद्द - बच्चों के लिए इनडोर गेम्स लाएँ',
            whyEn: 'Winter mornings are the daily pollution peak - inversion keeps smoke at breathing height for children.',
            whyHi: 'सर्दियों की सुबह दिन का सबसे ख़राब समय है - इनवर्ज़न धुएँ को बच्चों की साँस की ऊँचाई पर ही रखता है।',
          },
          {
            id: 'fk-m2',
            en: 'N95 mask on kids for the school run',
            hi: 'स्कूल जाते-आते समय बच्चों को N95 मास्क',
            whyEn: 'Roadside air during the commute can be far worse than the city average.',
            whyHi: 'सड़क किनारे की हवा शहर के औसत से कहीं ज़्यादा ख़राब हो सकती है।',
            minAqi: 201,
          },
          {
            id: 'fk-m3',
            en: 'No pram walks on main roads; shift the walk to noon',
            hi: 'मुख्य सड़कों पर बच्चे की गाड़ी (प्राम) लेकर टहलना नहीं; टहलना दोपहर में शिफ्ट करें',
            whyEn: 'A pram sits right in the vehicle exhaust zone - about 60-70 cm above the road.',
            whyHi: 'बच्चों की गाड़ी ठीक उसी ऊँचाई पर रहती है जहाँ गाड़ियों की निकासी जमा रहती है - सड़क से मुश्किल से डेढ़-दो फ़ीट ऊपर।',
          },
          {
            id: 'fk-m4',
            en: 'Feed kids a vitamin-rich breakfast (fruits, jaggery water)',
            hi: 'सुबह के नाश्ते में फल और गुड़ वाला पानी दें',
            whyEn: 'Good hydration and nutrition support the airway defence that smog suppresses.',
            whyHi: 'पौष्टिक नाश्ता और पानी वह रक्षा-क्षमता बनाए रखते हैं जिसे धुंध कमज़ोर करती है।',
          },
        ],
      },
      {
        id: 'noon',
        labelEn: 'Noon',
        labelHi: 'दोपहर',
        timeEn: '12-4 PM',
        timeHi: 'दोपहर 12-4',
        actions: [
          {
            id: 'fk-n1',
            en: 'Open windows for 15-20 minutes for an air exchange',
            hi: '15-20 मिनट खिड़कियाँ खोलकर घर की हवा बदलें',
            whyEn: 'Early afternoon has the day\'s lowest PM2.5 - the safest slot to refresh indoor air.',
            whyHi: 'दोपहर की शुरुआत में PM2.5 दिन भर में सबसे कम होता है - हवा बदलने के लिए सबसे सुरक्षित समय।',
            maxAqi: 300,
          },
          {
            id: 'fk-n2',
            en: 'Doctor visits, sabzi shopping, park time - all in this window',
            hi: 'डॉक्टर, सब्ज़ी, पार्क - सारे बाहर के काम इसी समय में',
            whyEn: 'One outing at the day\'s cleanest hour beats three outings at bad hours.',
            whyHi: 'सबसे साफ़ समय का एक बार बाहर निकलना, ख़राब समय में तीन बार निकलने से बेहतर है।',
          },
          {
            id: 'fk-n3',
            en: 'Sun-dry winter bedding and stuffed toys',
            hi: 'रज़ाई-गद्दे और खिलौने धूप में सुखाएँ',
            whyEn: 'Noon sun and the best air of the day keep dust and dampness off bedding.',
            whyHi: 'दोपहर की धूप और साफ़ हवा बिस्तर की नमी और धूल दोनों दूर रखती है।',
          },
        ],
      },
      {
        id: 'evening',
        labelEn: 'Evening',
        labelHi: 'शाम',
        timeEn: '5-10 PM',
        timeHi: 'शाम 5-10',
        actions: [
          {
            id: 'fk-e1',
            en: 'Shut all windows by 5 PM sharp',
            hi: '5 बजे तक सारी खिड़कियाँ बंद कर दें',
            whyEn: 'The evening smog peak builds with traffic and the falling temperature.',
            whyHi: 'शाम का स्मॉग पीक ट्रैफ़िक और गिरते तापमान के साथ बनना शुरू हो जाता है।',
          },
          {
            id: 'fk-e2',
            en: 'No balcony or terrace time for kids after dark',
            hi: 'शाम के बाद बच्चों को बालकनी या छत पर न भेजें',
            whyEn: 'Evening inversion pushes the smog layer right down to rooftop height.',
            whyHi: 'शाम का इनवर्ज़न धुंध की परत छत की ऊँचाई तक नीचे उतार देता है।',
            minAqi: 201,
          },
          {
            id: 'fk-e3',
            en: 'Cook with the exhaust fan ON and keep it on 10 more minutes',
            hi: 'खाना बनाते समय एग्ज़ॉस्ट चालू रखें और बाद में 10 मिनट और चलाएँ',
            whyEn: 'Cooking without exhaust can spike indoor PM2.5 several times over.',
            whyHi: 'बिना एग्ज़ॉस्ट के पकाने पर घर के अंदर PM2.5 कई गुना बढ़ जाता है।',
          },
          {
            id: 'fk-e4',
            en: 'Warm-water bath for kids before bed',
            hi: 'सोने से पहले बच्चों को गुनगुने पानी से नहलाएँ',
            whyEn: 'Washing off the day\'s dust reduces what children breathe in overnight bedding.',
            whyHi: 'दिन भर की धूल धो देने से रात भर बिस्तर में साँस में जाने वाली धूल घटती है।',
          },
        ],
      },
      {
        id: 'night',
        labelEn: 'Night',
        labelHi: 'रात',
        timeEn: '10 PM onwards',
        timeHi: 'रात 10 बजे से',
        actions: [
          {
            id: 'fk-t1',
            en: 'Kids\' bedroom: door shut, purifier or DIY box fan ON',
            hi: 'बच्चों के कमरे का दरवाज़ा बंद, प्योरिफ़ायर या DIY बॉक्स फ़ैन चालू',
            whyEn: 'Children breathe 8+ hours in that one room - clean sleep is the biggest single win.',
            whyHi: 'बच्चे उसी एक कमरे में 8 घंटे से ज़्यादा साँस लेते हैं - साफ़ नींद सबसे बड़ा फ़ायदा है।',
            minAqi: 201,
          },
          {
            id: 'fk-t2',
            en: 'Damp-wipe toys and the floor where kids crawl',
            hi: 'जहाँ बच्चे रेंगते हैं वहाँ खिलौने और फ़र्श गीले कपड़े से पोंछें',
            whyEn: 'Damp wiping halves re-suspended dust compared with dry sweeping.',
            whyHi: 'सूखी झाड़ू की तुलना में गीला पोंछा उड़ने वाली धूल लगभग आधी कर देता है।',
            minAqi: 301,
          },
          {
            id: 'fk-t3',
            en: 'Keep inhaler + spacer at the bedside if any wheeze history',
            hi: 'साँस की कोई तकलीफ़ का इतिहास हो तो इनहेलर + स्पेसर बिस्तर के पास रखें',
            whyEn: 'Night-time is when smog-triggered wheezing most often strikes children.',
            whyHi: 'धुंध से होने वाली साँस की दिक्कत रात में ही सबसे ज़्यादा बढ़ती है।',
          },
        ],
      },
    ],
  },
  {
    id: 'school-student',
    icon: 'GraduationCap',
    labelEn: 'School-going student',
    labelHi: 'स्कूल जाने वाले बच्चे',
    blocks: [
      {
        id: 'morning',
        labelEn: 'Morning',
        labelHi: 'सुबह',
        timeEn: '5-10 AM',
        timeHi: 'सुबह 5-10',
        actions: [
          {
            id: 'ss-m1',
            en: 'Leave a little later - avoid the 7-9 AM traffic fumes',
            hi: 'थोड़ा लेट निकलें - सुबह 7-9 के ट्रैफ़िक वाले धुएँ से बचें',
            whyEn: 'Peak traffic + morning inversion is the worst air a child breathes all day.',
            whyHi: 'सुबह का इनवर्ज़न + चरम ट्रैफ़िक - दिन भर की सबसे ख़राब हवा इसी समय होती है।',
          },
          {
            id: 'ss-m2',
            en: 'Mask on for the bus / auto ride',
            hi: 'बस या ऑटो के सफ़र में मास्क पहनें',
            whyEn: 'In-cabin air in autos and open buses tracks roadside exhaust closely.',
            whyHi: 'ऑटो और खुली बस के अंदर की हवा सड़क की निकासी जैसी ही होती है।',
            minAqi: 151,
          },
          {
            id: 'ss-m3',
            en: 'Carry a full water bottle',
            hi: 'पूरा पानी की बोतल साथ रखें',
            whyEn: 'Hydration keeps airway mucus thin so it clears particles better.',
            whyHi: 'पानी से श्वासनली का बलगम पतला रहता है और कण बाहर निकल पाते हैं।',
          },
        ],
      },
      {
        id: 'noon',
        labelEn: 'Noon',
        labelHi: 'दोपहर',
        timeEn: '12-4 PM',
        timeHi: 'दोपहर 12-4',
        actions: [
          {
            id: 'ss-n1',
            en: 'Ask the school to move PT/sports to the noon slot',
            hi: 'स्कूल से कहें कि पीटी/खेल दोपहर के स्लॉट में कराएँ',
            whyEn: 'The same run is far safer at the day\'s cleanest hour.',
            whyHi: 'वही दौड़ दिन के सबसे साफ़ समय में कहीं सुरक्षित हो जाती है।',
          },
          {
            id: 'ss-n2',
            en: 'Lunch indoors, away from dusty playground edges',
            hi: 'खाना अंदर खाएँ, खेल के मैदान की धूल से दूर',
            whyEn: 'Dry, trampled school grounds re-suspend dust with every gust.',
            whyHi: 'सूखे मैदानों की धूल हर हवा के झोके पर फिर उड़ने लगती है।',
            minAqi: 201,
          },
          {
            id: 'ss-n3',
            en: 'Walk or cycle to school only if AQI is under 200',
            hi: 'AQI 200 से कम हो तभी पैदल या साइकिल से स्कूल जाएँ',
            whyEn: 'Exertion multiplies inhaled dose - save it for cleaner hours.',
            whyHi: 'मेहनत करने पर साँस तेज़ चलती है और अंदर जाने वाली गंदगी कई गुना बढ़ जाती है।',
          },
        ],
      },
      {
        id: 'evening',
        labelEn: 'Evening',
        labelHi: 'शाम',
        timeEn: '5-10 PM',
        timeHi: 'शाम 5-10',
        actions: [
          {
            id: 'ss-e1',
            en: 'Tuition and coaching: ask for online classes on bad days',
            hi: 'ट्यूशन/कोचिंग बुरे दिनों में ऑनलाइन कराएँ',
            whyEn: 'Evening coaching means crossing the second smog peak of the day.',
            whyHi: 'शाम की कोचिंग का मतलब दिन के दूसरे स्मॉग पीक में बाहर निकलना।',
            minAqi: 301,
          },
          {
            id: 'ss-e2',
            en: 'Finish homework by 9 PM and sleep 8+ hours',
            hi: '9 बजे तक होमवर्क निपटाएँ और 8+ घंटे सोएँ',
            whyEn: 'Sleep restores the immune defence that smog erodes.',
            whyHi: 'नींद वह रोग-प्रतिरोधक ताकत वापस भरती है जिसे धुंध कम करती है।',
          },
        ],
      },
      {
        id: 'night',
        labelEn: 'Night',
        labelHi: 'रात',
        timeEn: '10 PM onwards',
        timeHi: 'रात 10 बजे से',
        actions: [
          {
            id: 'ss-t1',
            en: 'Sleep in a sealed room with purifier/DIY box on low',
            hi: 'सील कमरे में सोएँ, प्योरिफ़ायर या DIY बॉक्स लो पर चालू',
            whyEn: 'A filtered bedroom cuts 8 hours of a growing child\'s exposure.',
            whyHi: 'फ़िल्टर वाला बेडरूम बढ़ते बच्चे के 8 घंटे का एक्सपोज़र काट देता है।',
            minAqi: 201,
          },
          {
            id: 'ss-t2',
            en: 'Pack tomorrow\'s mask and inhaler in the school bag',
            hi: 'कल का मास्क और इनहेलर आज ही बस्ते में रख दें',
            whyEn: 'The forgotten mask protects no one.',
            whyHi: 'जो मास्क घर पर रह जाए, वह किसी की रक्षा नहीं करता।',
          },
        ],
      },
    ],
  },
  {
    id: 'office-commuter',
    icon: 'Briefcase',
    labelEn: 'Office commuter',
    labelHi: 'ऑफिस कर्मचारी',
    blocks: [
      {
        id: 'morning',
        labelEn: 'Morning',
        labelHi: 'सुबह',
        timeEn: '5-10 AM',
        timeHi: 'सुबह 5-10',
        actions: [
          {
            id: 'oc-m1',
            en: 'Metro or bus instead of the 2-wheeler',
            hi: 'दुपहिया वाहन छोड़कर मेट्रो या बस से जाएँ',
            whyEn: 'A scooter rider inhales roughly 2.6 times the ambient PM2.5 dose.',
            whyHi: 'स्कूटर चलाने वाला औसत PM2.5 की लगभग 2.6 गुना मात्रा अंदर लेता है।',
          },
          {
            id: 'oc-m2',
            en: 'N95 if the 2-wheeler is unavoidable',
            hi: 'मजबूरी में दुपहिया चलाना हो तो N95 पहनें',
            whyEn: 'A well-fitted N95 blocks at least 95% of particles at ride height.',
            whyHi: 'अच्छी तरह फिट N95 सवारी की ऊँचाई पर कम से कम 95% कण रोक देता है।',
            minAqi: 201,
          },
          {
            id: 'oc-m3',
            en: 'Skip the roadside chai break - step inside',
            hi: 'सड़क किनारे चाय नहीं - अंदर बैठकर पिएँ',
            whyEn: 'Standing at a stall for 10 minutes is 10 minutes of raw exhaust.',
            whyHi: 'ठेले के पास खड़े होकर 10 मिनट यानी सीधी निकासी में 10 मिनट।',
            minAqi: 301,
          },
        ],
      },
      {
        id: 'noon',
        labelEn: 'Noon',
        labelHi: 'दोपहर',
        timeEn: '12-4 PM',
        timeHi: 'दोपहर 12-4',
        actions: [
          {
            id: 'oc-n1',
            en: 'Bank, haircut, errands - batch them into this window',
            hi: 'बैंक, हेयरकट, बाहर के सारे काम इसी समय एक साथ निपटाएँ',
            whyEn: 'The cleanest hour of the day is the cheapest time to be outdoors.',
            whyHi: 'दिन का सबसे साफ़ समय बाहर के कामों के लिए सबसे सस्ता समय है।',
          },
          {
            id: 'oc-n2',
            en: 'Request WFH when AQI is Very Poor or worse',
            hi: 'AQI बहुत ख़राब होने पर WFH माँगें',
            whyEn: 'One skipped commute removes 1-2 hours of peak roadside exposure.',
            whyHi: 'एक दिन का कम्यूट हटाना यानी 1-2 घंटे की सड़क वाली गंदगी से छुटकारा।',
            minAqi: 301,
          },
          {
            id: 'oc-n3',
            en: 'Lunchtime walk on the cleaner side of the campus',
            hi: 'दोपहर की सैर कैंपस के साफ़ हिस्से में करें',
            whyEn: 'Even 20 minutes of walking away from traffic lifts mood without the dose.',
            whyHi: 'ट्रैफ़िक से दूर 20 मिनट की दोपहर की सैर एक्सपोज़र बढ़ाए बिना मूड बनाती है।',
            maxAqi: 300,
          },
        ],
      },
      {
        id: 'evening',
        labelEn: 'Evening',
        labelHi: 'शाम',
        timeEn: '5-10 PM',
        timeHi: 'शाम 5-10',
        actions: [
          {
            id: 'oc-e1',
            en: 'Leave before 6 or after 8 - dodge the peak traffic',
            hi: '6 से पहले या 8 के बाद निकलें - पीक ट्रैफ़िक से बचें',
            whyEn: 'Fewer jams means less time breathing other people\'s exhaust.',
            whyHi: 'जाम कम यानी दूसरों की निकासी में साँस लेने का समय कम।',
          },
          {
            id: 'oc-e2',
            en: 'Home workout or office gym instead of an outdoor run',
            hi: 'बाहर दौड़ने की जगह घर या ऑफिस जिम में कसरत करें',
            whyEn: 'Heavy breathing outdoors multiplies the dose several-fold.',
            whyHi: 'बाहर भारी साँस लेने पर अंदर जाने वाली गंदगी कई गुना बढ़ जाती है।',
            minAqi: 201,
          },
          {
            id: 'oc-e3',
            en: 'Car AC on recirculate with a clean filter',
            hi: 'कार की AC रीसर्कुलेट मोड में, फ़िल्टर साफ़',
            whyEn: 'Recirculate cuts in-cabin PM2.5 by more than half versus open windows.',
            whyHi: 'खुली खिड़की की तुलना में रीसर्कुलेट कार के अंदर PM2.5 आधे से भी कम कर देता है।',
          },
        ],
      },
      {
        id: 'night',
        labelEn: 'Night',
        labelHi: 'रात',
        timeEn: '10 PM onwards',
        timeHi: 'रात 10 बजे से',
        actions: [
          {
            id: 'oc-t1',
            en: 'Seal the bedroom; run purifier/DIY box fan',
            hi: 'बेडरूम सील करें; प्योरिफ़ायर या DIY बॉक्स फ़ैन चलाएँ',
            whyEn: 'You will spend a third of your day in that one room - make it the cleanest.',
            whyHi: 'दिन का एक तिहाई हिस्सा उसी कमरे में जाता है - उसे सबसे साफ़ बनाइए।',
          },
          {
            id: 'oc-t2',
            en: 'Shower and change before sitting on the bed',
            hi: 'बिस्तर पर बैठने से पहले नहाएँ और कपड़े बदलें',
            whyEn: 'The day\'s road dust rides home on clothes and hair.',
            whyHi: 'दिन भर की सड़क की धूल कपड़ों और बालों पर लौट आती है।',
          },
        ],
      },
    ],
  },
  {
    id: 'outdoor-worker',
    icon: 'HardHat',
    labelEn: 'Outdoor worker (construction, delivery, rickshaw)',
    labelHi: 'खुले में काम करने वाले (निर्माण, डिलीवरी, रिक्शा)',
    blocks: [
      {
        id: 'morning',
        labelEn: 'Morning',
        labelHi: 'सुबह',
        timeEn: '5-10 AM',
        timeHi: 'सुबह 5-10',
        actions: [
          {
            id: 'ow-m1',
            en: 'N95 mask mandatory for the whole shift',
            hi: 'पूरी शिफ्ट में N95 मास्क अनिवार्य',
            whyEn: 'At Very Poor and above, a shift without a mask is a shift of raw exposure.',
            whyHi: 'बहुत ख़राब हवा में बिना मास्क की शिफ्ट यानी सीधी गंदगी अंदर लेना।',
            minAqi: 201,
          },
          {
            id: 'ow-m2',
            en: 'Ask the supervisor to start after 10 AM when possible',
            hi: 'सुपरवाइज़र से कहें - हो सके तो 10 बजे के बाद काम शुरू कराएँ',
            whyEn: 'The morning inversion lifts only after the sun warms the ground.',
            whyHi: 'सुबह का इनवर्ज़न धूप के ज़मीन गर्म करने पर ही हटता है।',
            minAqi: 301,
          },
          {
            id: 'ow-m3',
            en: 'Wet the surface before sweeping, drilling or cutting',
            hi: 'झाड़ू, ड्रिल या कटिंग से पहले सतह गीली करें',
            whyEn: 'Wet methods stop dust from ever becoming airborne.',
            whyHi: 'गीला काम करने से धूल उड़ती ही नहीं।',
          },
        ],
      },
      {
        id: 'noon',
        labelEn: 'Noon',
        labelHi: 'दोपहर',
        timeEn: '12-4 PM',
        timeHi: 'दोपहर 12-4',
        actions: [
          {
            id: 'ow-n1',
            en: '20-minute indoor break every 2 hours',
            hi: 'हर 2 घंटे में 20 मिनट का इनडोर ब्रेक',
            whyEn: 'Giving the airways a rest lowers the day\'s cumulative dose.',
            whyHi: 'साँस को आराम देने से दिन भर की कुल मात्रा घटती है।',
            minAqi: 301,
          },
          {
            id: 'ow-n2',
            en: 'Water + ORS within reach all day',
            hi: 'पानी और ORS पूरे दिन पास रखें',
            whyEn: 'Smog plus physical work dehydrates and thickens airway mucus.',
            whyHi: 'धुंध + मेहनत शरीर सूखने देती है और बलगम गाढ़ा करती है।',
          },
          {
            id: 'ow-n3',
            en: 'Eat lunch away from the road and idling engines',
            hi: 'खाना सड़क और खड़ी गाड़ियों से दूर खाएँ',
            whyEn: 'Idling engines create a wall of exhaust at exactly eating height.',
            whyHi: 'खड़ी चालू गाड़ियाँ खाने की ऊँचाई पर ही धुएँ की दीवार बनाती हैं।',
          },
        ],
      },
      {
        id: 'evening',
        labelEn: 'Evening',
        labelHi: 'शाम',
        timeEn: '5-10 PM',
        timeHi: 'शाम 5-10',
        actions: [
          {
            id: 'ow-e1',
            en: 'Demand dust masks and eye protection from the contractor',
            hi: 'ठेकेदार से धूल मास्क और आँखों की सुरक्षा माँगें',
            whyEn: 'Safety gear is the employer\'s legal duty, not a favour.',
            whyHi: 'सुरक्षा उपकरण मालिक का कानूनी दायित्व है, एहसान नहीं।',
            minAqi: 201,
          },
          {
            id: 'ow-e2',
            en: 'Watch for symptoms: burning eyes, breathlessness, chest tightness',
            hi: 'लक्षणों पर नज़र: आँखों में जलन, साँस फूलना, सीने में जकड़न',
            whyEn: 'Recognising early symptoms prevents them becoming emergencies.',
            whyHi: 'लक्षण जल्दी पकड़ना ही आपात स्थिति से बचाता है।',
          },
          {
            id: 'ow-e3',
            en: 'Report burning eyes or wheeze - take a break, don\'t push through',
            hi: 'जलन या साँस की दिक्कत पर ब्रेक लें, टालते नहीं',
            whyEn: 'Pushing through symptoms multiplies the damage.',
            whyHi: 'लक्षणों को दबाकर काम करना नुकसान कई गुना कर देता है।',
          },
        ],
      },
      {
        id: 'night',
        labelEn: 'Night',
        labelHi: 'रात',
        timeEn: '10 PM onwards',
        timeHi: 'रात 10 बजे से',
        actions: [
          {
            id: 'ow-t1',
            en: 'Shower and wash work clothes before hugging the kids',
            hi: 'बच्चों को गले लगाने से पहले नहाएँ और काम के कपड़े धोएँ',
            whyEn: 'Take-home dust exposes the whole family, not just the worker.',
            whyHi: 'काम की धूल घर आकर पूरे परिवार को प्रभावित करती है।',
          },
          {
            id: 'ow-t2',
            en: 'Sleep in a sealed room with a fan+filter box if possible',
            hi: 'हो सके तो सील कमरे में फ़ैन+फ़िल्टर बॉक्स के साथ सोएँ',
            whyEn: 'Recovery breathing clean air for 7-8 hours is the body\'s best repair time.',
            whyHi: 'साफ़ हवा में 7-8 घंटे की नींद शरीर की सबसे अच्छी मरम्मत का समय है।',
            minAqi: 301,
          },
        ],
      },
    ],
  },
  {
    id: 'senior',
    icon: 'Users',
    labelEn: 'Senior citizen',
    labelHi: 'बुज़ुर्ग',
    blocks: [
      {
        id: 'morning',
        labelEn: 'Morning',
        labelHi: 'सुबह',
        timeEn: '5-10 AM',
        timeHi: 'सुबह 5-10',
        actions: [
          {
            id: 'sr-m1',
            en: 'No morning walk - shift it to 12-3 PM and keep it short',
            hi: 'सुबह की सैर बंद - उसे दोपहर 12-3 की छोटी सैर में बदलें',
            whyEn: 'Cold air plus smog constricts airways and raises blood pressure.',
            whyHi: 'ठंडी हवा और धुंध मिलकर श्वासनली सिकुड़ती है और ब्लड प्रेशर बढ़ाती है।',
          },
          {
            id: 'sr-m2',
            en: 'BP and sugar medicines strictly on time',
            hi: 'BP और शुगर की दवाइयाँ समय पर लें',
            whyEn: 'Smog thickens blood and stresses the heart - medicines are the counterweight.',
            whyHi: 'धुंध खून गाढ़ा करती और दिल पर बोझ डालती है - दवाइयाँ उसी का प्रतिकार हैं।',
          },
          {
            id: 'sr-m3',
            en: 'Mask on for temple and market trips',
            hi: 'मंदिर या बाज़ार जाने पर मास्क लगाएँ',
            whyEn: 'Crowded markets concentrate both traffic and cooking smoke.',
            whyHi: 'भीड़ वाले बाज़ारों में निकासी और खाने का धुआँ दोनों जमा रहते हैं।',
            minAqi: 201,
          },
        ],
      },
      {
        id: 'noon',
        labelEn: 'Noon',
        labelHi: 'दोपहर',
        timeEn: '12-4 PM',
        timeHi: 'दोपहर 12-4',
        actions: [
          {
            id: 'sr-n1',
            en: 'Doctor, bank, sabzi - every outing in this window',
            hi: 'डॉक्टर, बैंक, सब्ज़ी - सारे काम इसी समय में',
            whyEn: 'The warmest, cleanest hours are the safest hours for elders.',
            whyHi: 'सबसे गर्म और सबसे साफ़ घंटे बुज़ुर्गों के लिए सबसे सुरक्षित हैं।',
          },
          {
            id: 'sr-n2',
            en: 'Chair yoga, pranayama and stretching indoors',
            hi: 'कुर्सी योग, प्राणायाम और स्ट्रेचिंग घर के अंदर',
            whyEn: 'Movement keeps lungs clear without outdoor air.',
            whyHi: 'हलचल फेफड़े साफ़ रखती है, बाहर की हवा के बिना।',
            minAqi: 201,
          },
        ],
      },
      {
        id: 'evening',
        labelEn: 'Evening',
        labelHi: 'शाम',
        timeEn: '5-10 PM',
        timeHi: 'शाम 5-10',
        actions: [
          {
            id: 'sr-e1',
            en: 'Be indoors before 5 PM',
            hi: '5 बजे से पहले घर के अंदर',
            whyEn: 'The evening inversion brings the smog layer down to street level.',
            whyHi: 'शाम का इनवर्ज़न धुंध को सड़क के स्तर तक उतार लाता है।',
          },
          {
            id: 'sr-e2',
            en: 'Avoid smoky evening bazaars and Diwali crowd areas',
            hi: 'धुएँ वाले शाम के बाज़ारों और भीड़ वाली जगहों से बचें',
            whyEn: 'Elderly lungs clear particles slower - every hour of smoke matters.',
            whyHi: 'बुज़ुर्गों के फेफड़े कण धीरे निकालते हैं - धुएँ का हर घंटा गिनती में है।',
            minAqi: 301,
          },
        ],
      },
      {
        id: 'night',
        labelEn: 'Night',
        labelHi: 'रात',
        timeEn: '10 PM onwards',
        timeHi: 'रात 10 बजे से',
        actions: [
          {
            id: 'sr-t1',
            en: 'Sleep in a sealed bedroom, purifier near the bed',
            hi: 'सील बेडरूम में सोएँ, प्योरिफ़ायर बिस्तर के पास',
            whyEn: 'Clean overnight air lowers morning BP spikes and wheeze.',
            whyHi: 'साफ़ रात की हवा सुबह का BP स्पाइक और साँस की दिक्कत घटाती है।',
            minAqi: 201,
          },
          {
            id: 'sr-t2',
            en: 'Medicines + emergency numbers by the bedside',
            hi: 'दवाइयाँ और इमरजेंसी नंबर बिस्तर के पास रखें',
            whyEn: 'In smog episodes, minutes decide outcomes for the heart.',
            whyHi: 'धुंध के दौरान दिल के मामलों में मिनटों से फ़ैसला होता है।',
          },
        ],
      },
    ],
  },
  {
    id: 'asthma-heart',
    icon: 'HeartPulse',
    labelEn: 'Asthma / heart patient',
    labelHi: 'अस्थमा / दिल के मरीज़',
    blocks: [
      {
        id: 'morning',
        labelEn: 'Morning',
        labelHi: 'सुबह',
        timeEn: '5-10 AM',
        timeHi: 'सुबह 5-10',
        actions: [
          {
            id: 'ah-m1',
            en: 'Take the prescribed preventer inhaler before stepping out',
            hi: 'बाहर निकलने से पहले डॉक्टर की लिखी प्रिवेंटर दवा लें',
            whyEn: 'Pre-treatment protects airways before the worst air arrives.',
            whyHi: 'पहले से दवा लेना श्वासनली को सबसे ख़राब हवा से पहले ही सुरक्षित करता है।',
          },
          {
            id: 'ah-m2',
            en: 'Zero outdoor activity, even the balcony is smoky',
            hi: 'बाहर की कोई गतिविधि नहीं - बालकनी भी धुएँ वाली होती है',
            whyEn: 'At Severe levels, even brief exposure can trigger an attack.',
            whyHi: 'गंभीर स्तर पर थोड़ी देर का एक्सपोज़र भी अटैक ला सकता है।',
            minAqi: 301,
          },
          {
            id: 'ah-m3',
            en: 'Weekly check: inhaler expiry, dose counter, spacer',
            hi: 'हफ़्ते में एक बार जाँच: इनहेलर एक्सपायरी, डोज़ काउंटर, स्पेसर',
            whyEn: 'An empty or expired inhaler is the most common winter failure.',
            whyHi: 'सबसे आम गलती - ख़त्म या एक्सपायर हुआ इनहेलर।',
          },
        ],
      },
      {
        id: 'noon',
        labelEn: 'Noon',
        labelHi: 'दोपहर',
        timeEn: '12-4 PM',
        timeHi: 'दोपहर 12-4',
        actions: [
          {
            id: 'ah-n1',
            en: 'Essential outings only, in this window, with an N95',
            hi: 'सिर्फ़ ज़रूरी काम, इसी समय में, N95 के साथ',
            whyEn: 'Combining the cleanest air with the best mask is the lowest-risk option left.',
            whyHi: 'सबसे साफ़ हवा + सबसे अच्छा मास्क = बचा हुआ सबसे कम जोखिम वाला रास्ता।',
          },
          {
            id: 'ah-n2',
            en: 'Keep a daily symptom diary (cough, reliever use, peak flow)',
            hi: 'रोज़ का लक्षण डायरी रखें (खाँसी, रिलीवर की बार-बार ज़रूरत, पीक फ़्लो)',
            whyEn: 'A rising trend is your earliest warning - act on it.',
            whyHi: 'बढ़ता रुझान सबसे पहली चेतावनी है - उस पर काम करें।',
          },
        ],
      },
      {
        id: 'evening',
        labelEn: 'Evening',
        labelHi: 'शाम',
        timeEn: '5-10 PM',
        timeHi: 'शाम 5-10',
        actions: [
          {
            id: 'ah-e1',
            en: 'No incense, dhoop or mosquito coils at home',
            hi: 'घर में अगरबत्ती, धूप या मच्छर कॉइल नहीं',
            whyEn: 'Indoor smoke on top of smog doubles the airway burden.',
            whyHi: 'धुंध के ऊपर घर का धुआँ श्वासनली का बोझ दोगुना कर देता है।',
          },
          {
            id: 'ah-e2',
            en: 'Reliever puffs more than usual? Call the doctor today',
            hi: 'रिलीवर की ज़रूरत बढ़ गई? आज ही डॉक्टर को बताएँ',
            whyEn: 'Rising reliever use means the underlying inflammation is worsening.',
            whyHi: 'रिलीवर बार-बार चाहिए यानी अंदर की सूजन बढ़ रही है।',
          },
        ],
      },
      {
        id: 'night',
        labelEn: 'Night',
        labelHi: 'रात',
        timeEn: '10 PM onwards',
        timeHi: 'रात 10 बजे से',
        actions: [
          {
            id: 'ah-t1',
            en: 'Sleep with the head raised 30 degrees if night cough',
            hi: 'रात में खाँसी हो तो सिर 30 डिग्री ऊँचा रखकर सोएँ',
            whyEn: 'Elevation reduces post-nasal drip and night-time airway irritation.',
            whyHi: 'सिर ऊँचा रखने से गले का रिसाव और रात की जलन घटती है।',
          },
          {
            id: 'ah-t2',
            en: 'Purifier + sealed room for sleeping',
            hi: 'सोने के लिए प्योरिफ़ायर + सील कमरा',
            whyEn: 'Clean bedroom air measurably reduces night-time asthma symptoms.',
            whyHi: 'साफ़ बेडरूम हवा से रात के अस्थमा लक्षण साफ़ घटते हैं।',
            minAqi: 201,
          },
        ],
      },
    ],
  },
  {
    id: 'pregnant',
    icon: 'Sprout',
    labelEn: 'Pregnant women',
    labelHi: 'गर्भवती महिलाएँ',
    blocks: [
      {
        id: 'morning',
        labelEn: 'Morning',
        labelHi: 'सुबह',
        timeEn: '5-10 AM',
        timeHi: 'सुबह 5-10',
        actions: [
          {
            id: 'pr-m1',
            en: 'Hand over outdoor chores to family - completely',
            hi: 'बाहर के सारे काम परिवार को सौंप दें - पूरी तरह',
            whyEn: 'In the last trimester the mother breathes for two, deeper and faster.',
            whyHi: 'आख़िरी महीनों में माँ दो के लिए, गहरी और तेज़ साँस लेती है।',
          },
          {
            id: 'pr-m2',
            en: 'Prenatal checkup appointments in the noon window',
            hi: 'प्रेग्नेंसी चेकअप के अपॉइंटमेंट दोपहर वाले समय में रखें',
            whyEn: 'Travel in the cleanest hours cuts the dose for both mother and baby.',
            whyHi: 'सबसे साफ़ समय में यात्रा माँ और शिशु दोनों की मात्रा घटाती है।',
          },
        ],
      },
      {
        id: 'noon',
        labelEn: 'Noon',
        labelHi: 'दोपहर',
        timeEn: '12-4 PM',
        timeHi: 'दोपहर 12-4',
        actions: [
          {
            id: 'pr-n1',
            en: '15-20 minutes of light indoor walking',
            hi: '15-20 मिनट घर के अंदर हल्की सैर',
            whyEn: 'Circulation and mood support without outdoor exposure.',
            whyHi: 'खून का बहाव और मूड बना रहता है, बाहर की हवा के बिना।',
          },
          {
            id: 'pr-n2',
            en: 'Iron and folic acid on time, plus plenty of fluids',
            hi: 'आयरन और फ़ोलिक एसिड समय पर, साथ में भरपूर पानी',
            whyEn: 'Smog raises oxidative stress - prescribed nutrition is the counterweight.',
            whyHi: 'धुंध ऑक्सीडेटिव तनाव बढ़ाती है - डॉक्टर की दी दवाएँ उसका प्रतिकार हैं।',
          },
        ],
      },
      {
        id: 'evening',
        labelEn: 'Evening',
        labelHi: 'शाम',
        timeEn: '5-10 PM',
        timeHi: 'शाम 5-10',
        actions: [
          {
            id: 'pr-e1',
            en: 'No kitchen smoke - ask family to cook with exhaust on',
            hi: 'रसोई का धुआँ नहीं - परिवार से कहें एग्ज़ॉस्ट चालू रखकर पकाएँ',
            whyEn: 'The kitchen can briefly be the most polluted room in the house.',
            whyHi: 'कुछ देर के लिए रसोई घर का सबसे प्रदूषित कमरा बन जाती है।',
          },
          {
            id: 'pr-e2',
            en: 'Rest and hydration through the evening peak',
            hi: 'शाम के पीक में आराम और पानी',
            whyEn: 'Rest keeps both heartbeats - mother\'s and baby\'s - unstressed.',
            whyHi: 'आराम से माँ और शिशु दोनों की धड़कनें बिना बोझ के चलती हैं।',
          },
        ],
      },
      {
        id: 'night',
        labelEn: 'Night',
        labelHi: 'रात',
        timeEn: '10 PM onwards',
        timeHi: 'रात 10 बजे से',
        actions: [
          {
            id: 'pr-t1',
            en: 'Sleep in the cleanest, sealed room - you breathe for two',
            hi: 'सबसे साफ़, सील कमरे में सोएँ - आप दो के लिए साँस लेती हैं',
            whyEn: 'Night exposure of 8 hours is a third of the baby\'s environment.',
            whyHi: '8 घंटे की रात शिशु के माहौल का एक बड़ा हिस्सा है।',
            minAqi: 201,
          },
          {
            id: 'pr-t2',
            en: 'Save hospital and ambulance numbers on speed dial',
            hi: 'अस्पताल और एंबुलेंस के नंबर स्पीड डायल पर सेव करें',
            whyEn: 'In pregnancy, any breathing distress should be checked immediately.',
            whyHi: 'गर्भावस्था में साँस की कोई भी दिक्कत तुरंत जाँचनी चाहिए।',
          },
        ],
      },
    ],
  },
]

export interface Swap {
  id: string
  en: string
  hi: string
  noteEn: string
  noteHi: string
  icon: string
}

export const LOW_EMISSION_SWAPS: Swap[] = [
  {
    id: 'swap-metro',
    en: 'Metro, bus or carpool instead of the solo car',
    hi: 'सोलो कार की जगह मेट्रो, बस या कारपूल',
    noteEn: 'One less car on the road removes its exhaust entirely, and buses move dozens of people per engine.',
    noteHi: 'सड़क से एक कार हटना यानी उसकी पूरी निकासी हटना - और एक बस एक ही इंजन से दर्जनों लोगों को चलाती है।',
    icon: 'TrainFront',
  },
  {
    id: 'swap-angithi',
    en: 'No wood or coal angithi - layered clothing + electric/blanket heating',
    hi: 'लकड़ी/कोयले का अंगीठी नहीं - गर्म कपड़ों की परतें + बिजली का हीटर या कंबल',
    noteEn: 'Burning biomass at home is among the biggest winter PM2.5 sources in NCR homes.',
    noteHi: 'घर में लकड़ी-कोयला जलाना NCR के घरों में सर्दी की PM2.5 का सबसे बड़ा ज़रिया है।',
    icon: 'Flame',
  },
  {
    id: 'swap-batch',
    en: 'Batch the week\'s errands into one trip',
    hi: 'हफ़्ते के सारे बाहर के काम एक ही ट्रिप में निपटाएँ',
    noteEn: 'A cold engine emits far more per kilometre than a warm one - fewer cold starts, less pollution.',
    noteHi: 'ठंडा इंजन गर्म इंजन से कई गुना ज़्यादा निकासी छोड़ता है - ठंडी शुरुआतें जितनी कम, प्रदूषण उतना कम।',
    icon: 'ListChecks',
  },
  {
    id: 'swap-wfh',
    en: 'WFH on Very Poor + days',
    hi: 'बहुत ख़राब हवा वाले दिनों में WFH करें',
    noteEn: 'Skipping the commute removes 1-2 hours of peak roadside breathing every such day.',
    noteHi: 'कम्यूट हटाना यानी ऐसे हर दिन 1-2 घंटे की सड़क वाली साँस बचाना।',
    icon: 'Home',
  },
  {
    id: 'swap-burning',
    en: 'Never burn leaves or trash - report open burning',
    hi: 'पत्ते या कचरा कभी न जलाएँ - खुले में जलाने की शिकायत करें',
    noteEn: 'One small leaf fire can push the whole lane\'s PM2.5 into the Severe zone; civic apps take burning complaints.',
    noteHi: 'पत्तों की एक छोटी आग पूरी गली की PM2.5 को गंभीर स्तर में धकेल सकती है; नगर निगम ऐप पर शिकायत होती है।',
    icon: 'Ban',
  },
  {
    id: 'swap-geyser',
    en: 'Electric geyser instead of fire-heated bath water',
    hi: 'आग से गर्म पानी की जगह इलेक्ट्रिक गीज़र',
    noteEn: 'Every bucket heated over wood adds a plume of smoke right at home breathing height.',
    noteHi: 'लकड़ी पर गर्म किया हर बाल्टी पानी घर की साँस की ऊँचाई पर ही धुआँ छोड़ता है।',
    icon: 'Droplets',
  },
  {
    id: 'swap-crackers',
    en: 'No crackers - celebrate with lights and sweets',
    hi: 'पटाखे नहीं - रोशनी और मिठाई से त्योहार करें',
    noteEn: 'Festive crackers have repeatedly pushed Delhi\'s AQI from Poor into Severe overnight.',
    noteHi: 'त्योहारों में पटाखों ने दिल्ली की AQI को रातोंरात ख़राब से गंभीर तक पहुँचा दिया है।',
    icon: 'Sparkles',
  },
  {
    id: 'swap-walk',
    en: 'Walk short distances - but only when AQI is under 200',
    hi: 'छोटी दूरी पैदल - लेकिन सिर्फ़ AQI 200 से कम होने पर',
    noteEn: 'On cleaner days, two feet are the only zero-tailpipe transport there is.',
    noteHi: 'साफ़ हवा वाले दिनों में पैर ही वह साधन है जिसकी निकासी शून्य है।',
    icon: 'Footprints',
  },
  {
    id: 'swap-puc',
    en: 'Keep the vehicle\'s PUC certificate valid',
    hi: 'गाड़ी का PUC प्रमाणपत्र हमेशा वैध रखें',
    noteEn: 'A badly tuned engine emits several times more per kilometre - PUC catches it early.',
    noteHi: 'बिगड़ा इंजन प्रति किलोमीटर कई गुना ज़्यादा निकासी छोड़ता है - PUC उसे जल्दी पकड़ता है।',
    icon: 'Wrench',
  },
  {
    id: 'swap-recirculate',
    en: 'Car AC on recirculate mode on smog days',
    hi: 'धुंध वाले दिन कार की AC रीसर्कुलेट मोड में',
    noteEn: 'Recirculating keeps the cabin filtering its own air instead of pulling in road smog.',
    noteHi: 'रीसर्कुलेट मोड कार को सड़क की धुंध खींचने की जगह अपनी ही हवा घुमाने देता है।',
    icon: 'Car',
  },
]

// Filter a block's actions for the live AQI (null AQI -> show everything).
export function actionsForAqi(actions: RoutineAction[], aqi: number | null): RoutineAction[] {
  if (aqi === null || aqi === undefined) return actions
  return actions.filter((a) => {
    if (a.minAqi !== undefined && aqi < a.minAqi) return false
    if (a.maxAqi !== undefined && aqi > a.maxAqi) return false
    return true
  })
}
