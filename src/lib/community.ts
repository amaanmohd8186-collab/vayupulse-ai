// Community tab content for VayuPulse AI (school plans, emergency kit, playbook).

export interface SchoolAction {
  aqiThreshold: number
  titleEn: string
  titleHi: string
  itemsEn: string[]
  itemsHi: string[]
}

export const SCHOOL_ACTIONS: SchoolAction[] = [
  {
    aqiThreshold: 200,
    titleEn: 'Above AQI 200',
    titleHi: 'AQI 200 से ऊपर',
    itemsEn: [
      'Move outdoor PT and sports periods indoors',
      'Morning assembly indoors',
      'Shift PE to the noon slot when air is cleaner',
    ],
    itemsHi: [
      'आउटडोर पीटी और खेल की अवधि अंदर शिफ्ट करें',
      'सुबह की असेंबली अंदर करें',
      'पीटी को दोपहर के साफ़ समय में रखें',
    ],
  },
  {
    aqiThreshold: 300,
    titleEn: 'Above AQI 300',
    titleHi: 'AQI 300 से ऊपर',
    itemsEn: [
      'Masks for commuting children',
      'Watch children with asthma closely; keep inhalers at the desk',
      'Extra hydration breaks and indoor activity rooms',
    ],
    itemsHi: [
      'आने-जाने वाले बच्चों के लिए मास्क',
      'अस्थमा वाले बच्चों पर ख़ास नज़र; इनहेलर मेज़ पर ही रहे',
      'बीच-बीच में पानी पीने के ब्रेक और इनडोर एक्टिविटी रूम',
    ],
  },
  {
    aqiThreshold: 400,
    titleEn: 'Above AQI 400 (GRAP III/IV)',
    titleHi: 'AQI 400 से ऊपर (GRAP III/IV)',
    itemsEn: [
      'Hybrid / online classes become likely - schools may close',
      'Prepare books and notes for study-at-home NOW; do not wait for the circular',
      'Plan for online submission of homework and tests',
    ],
    itemsHi: [
      'हाइब्रिड/ऑनलाइन कक्षाएँ संभव - स्कूल बंद हो सकते हैं',
      'घर पर पढ़ाई की किताबें-नोट्स अभी से तैयार करें; सर्कुलर का इंतज़ार न करें',
      'होमवर्क और टेस्ट ऑनलाइन जमा करने की तैयारी रखें',
    ],
  },
]

export interface EmergencyItem {
  id: string
  en: string
  hi: string
  noteEn: string
  noteHi: string
}

export const HOME_EMERGENCY_CHECKLIST: EmergencyItem[] = [
  {
    id: 'em-n95',
    en: 'N95 stock for the whole family (one per member)',
    hi: 'पूरे परिवार का N95 स्टॉक (हर सदस्य के लिए एक)',
    noteEn: 'Severe episodes can last a week - buy before the emergency, not during it.',
    noteHi: 'गंभीर दौर एक हफ़्ता चल सकता है - आपात से पहले खरीदें, उसके दौरान नहीं।',
  },
  {
    id: 'em-inhaler',
    en: 'Inhaler + spacer check, with expiry dates',
    hi: 'इनहेलर + स्पेसर की जाँच, एक्सपायरी के साथ',
    noteEn: 'Most winter emergencies begin with an empty or expired inhaler.',
    noteHi: 'सर्दी की ज़्यादातर आपात स्थितियाँ ख़त्म या एक्सपायर इनहेलर से शुरू होती हैं।',
  },
  {
    id: 'em-ors',
    en: 'ORS packets and drinking water stock',
    hi: 'ORS पैकेट और पीने के पानी का भंडार',
    noteEn: 'Smog plus dehydration thickens mucus and worsens breathing.',
    noteHi: 'धुंध + पानी की कमी बलगम गाढ़ा करके साँस और भारी कर देती है।',
  },
  {
    id: 'em-torch',
    en: 'Torch and battery backup',
    hi: 'टॉर्च और बैटरी बैकअप',
    noteEn: 'Winter smog often comes with fog-linked power cuts and road chaos.',
    noteHi: 'सर्दी की धुंध अक्सर कोहरे वाली बिजली कटौती और सड़क अफ़रा-तफ़री साथ लाती है।',
  },
  {
    id: 'em-numbers',
    en: 'Printed doctor / hospital numbers on the fridge',
    hi: 'डॉक्टर/अस्पताल के नंबर प्रिंट करके फ़्रिज पर',
    noteEn: 'Phones die; paper does not. Include ambulance and family contacts.',
    noteHi: 'फ़ोन बंद हो जाते हैं, काग़ज़ नहीं। एंबुलेंस और परिवार के नंबर भी लिखें।',
  },
  {
    id: 'em-purifier',
    en: 'Purifier or DIY box fan set up in the bedroom',
    hi: 'बेडरूम में प्योरिफ़ायर या DIY बॉक्स फ़ैन लगा होना',
    noteEn: 'Emergencies hit hardest at night - clean sleep is your recovery window.',
    noteHi: 'आपात स्थिति रात को सबसे भारी पड़ती है - साफ़ नींद ही रिकवरी का समय है।',
  },
  {
    id: 'em-towels',
    en: 'Damp towels ready for door gaps',
    hi: 'दरवाज़ों के गैप के लिए गीले तौलिये तैयार',
    noteEn: 'Sealing the bedroom door bottom is a 30-second action during a bad night.',
    noteHi: 'बुरी रात में बेडरूम के दरवाज़े की नीचे की सील आधा मिनट का काम है।',
  },
  {
    id: 'em-contact',
    en: 'Emergency contact list the children also know',
    hi: 'इमरजेंसी कॉन्टैक्ट लिस्ट जिसे बच्चे भी जानते हों',
    noteEn: 'Kids should be able to call for help even if adults are unwell.',
    noteHi: 'बड़े बीमार हों तो भी बच्चे मदद बुला सकें - इतनी तैयारी ज़रूरी है।',
  },
]

export interface PlaybookCard {
  id: string
  icon: string
  titleEn: string
  titleHi: string
  descEn: string
  descHi: string
  noteEn: string
  noteHi: string
}

export const COMMUNITY_PLAYBOOK: PlaybookCard[] = [
  {
    id: 'pb-burning',
    icon: 'Ban',
    titleEn: 'Report open burning',
    titleHi: 'खुले में जलाने की शिकायत करें',
    descEn: 'See leaves, trash or tyre fires? Photograph and report on your civic app or helpline.',
    descHi: 'पत्ते, कचरा या टायर जलते दिखे? फ़ोटो खींचकर नगर निगम ऐप या हेल्पलाइन पर शिकायत करें।',
    noteEn: 'One burning pile can push a whole lane\'s air into the Severe zone.',
    noteHi: 'जलता एक ढेर पूरी गली की हवा गंभीर स्तर तक धकेल सकता है।',
  },
  {
    id: 'pb-carpool',
    icon: 'Car',
    titleEn: 'Start a carpool / WFH day',
    titleHi: 'कारपूल / WFH दिन शुरू करें',
    descEn: 'Propose one weekly carpool or WFH day in your office or RWA during smog peaks.',
    descHi: 'स्मॉग के पीक सीज़न में ऑफिस या RWA में हफ़्ते का एक कारपूल या WFH दिन शुरू करें।',
    noteEn: 'Each skipped commute removes 1-2 hours of engine exhaust per person.',
    noteHi: 'बचा हर कम्यूट प्रति व्यक्ति 1-2 घंटे की इंजन निकासी हटाता है।',
  },
  {
    id: 'pb-whatsapp',
    icon: 'MessageCircle',
    titleEn: 'WhatsApp alert group',
    titleHi: 'WhatsApp अलर्ट ग्रुप',
    descEn: 'One group for the mohalla: daily AQI, school closures, mask stock, doctor notices.',
    descHi: 'मोहल्ले का एक ग्रुप: रोज़ की AQI, स्कूल बंद होना, मास्क का स्टॉक, डॉक्टर सूचना।',
    noteEn: 'The first to know is the first to act - alerts beat announcements.',
    noteHi: 'जो पहले जानता है वही पहले करता है - अलर्ट ऐलान से तेज़ होते हैं।',
  },
  {
    id: 'pb-purifier-bank',
    icon: 'HeartHandshake',
    titleEn: 'Purifier bank for Anganwadi and schools',
    titleHi: 'आंगनबाड़ी और स्कूलों के लिए प्योरिफ़ायर बैंक',
    descEn: 'Collect donations and build DIY box-fan purifiers for the local Anganwadi or classroom.',
    descHi: 'चंदा जुटाकर स्थानीय आंगनबाड़ी या क्लासरूम के लिए DIY बॉक्स-फ़ैन प्योरिफ़ायर बनाएँ।',
    noteEn: 'A ₹3,000 DIY box protects 30 children at a time - the highest-impact donation in smog season.',
    noteHi: '₹3,000 का DIY बॉक्स एक साथ 30 बच्चों की रक्षा करता है - स्मॉग सीज़न का सबसे असरदार दान।',
  },
  {
    id: 'pb-crackers',
    icon: 'Sparkles',
    titleEn: 'No-cracker festive events',
    titleHi: 'बिना पटाखों के त्योहार',
    descEn: 'Organise community lights, food and music instead of crackers in the festive season.',
    descHi: 'त्योहारों में पटाखों की जगह सामूहिक रोशनी, खाना और संगीत का आयोजन करें।',
    noteEn: 'Crackers have repeatedly pushed AQI from Poor into Severe in a single night.',
    noteHi: 'पटाखों ने एक ही रात में AQI को ख़राब से गंभीर तक पहुँचाया है।',
  },
  {
    id: 'pb-green',
    icon: 'TreePine',
    titleEn: 'Green hedge + water the dust',
    titleHi: 'हरी झाड़ी + धूल पर पानी',
    descEn: 'Plant a hedge along the boundary wall as a dust barrier; water dusty stretches on holidays.',
    descHi: 'बाउंड्री दीवार पर हरी झाड़ी लगाएँ जो धूल की बाड़ बने; छुट्टियों में धूल भरी जगहों पर पानी डालें।',
    noteEn: 'Hedges trap coarse dust; wet ground does not blow into anyone\'s lungs.',
    noteHi: 'झाड़ियाँ मोटी धूल रोकती हैं; गीली ज़मीन किसी के फेफड़ों तक नहीं उड़ती।',
  },
]

export interface OfficialResource {
  name: string
  url: string
  descEn: string
  descHi: string
}

export const OFFICIAL_RESOURCES: OfficialResource[] = [
  {
    name: 'CAQM',
    url: 'https://caqm.nic.in',
    descEn: 'Commission for Air Quality Management - GRAP orders',
    descHi: 'वायु गुणवत्ता प्रबंधन आयोग - GRAP आदेश',
  },
  {
    name: 'CPCB',
    url: 'https://cpcb.nic.in',
    descEn: 'Central Pollution Control Board',
    descHi: 'केंद्रीय प्रदूषण नियंत्रण बोर्ड',
  },
  {
    name: 'SAMEER',
    url: 'https://sameer.cpcb.gov.in',
    descEn: 'Live AQI across India (web + app)',
    descHi: 'पूरे भारत की लाइव AQI (वेब + ऐप)',
  },
  {
    name: 'SAFAR',
    url: 'https://safar.tropmet.gov.in',
    descEn: 'Air quality forecast for metro cities',
    descHi: 'मेट्रो शहरों के लिए वायु पूर्वानुमान',
  },
]
