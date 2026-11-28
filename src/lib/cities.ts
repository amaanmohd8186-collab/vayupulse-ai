// Curated list of Indian cities for VayuPulse AI, grouped by region.
// Winter smog belt (NCR + Indo-Gangetic plain) listed first.

export interface City {
  id: string
  nameEn: string
  nameHi: string
  lat: number
  lon: number
  regionEn: string
  regionHi: string
}

export const CITIES: City[] = [
  // National Capital Region (winter smog epicentre)
  { id: 'delhi', nameEn: 'Delhi', nameHi: 'दिल्ली', lat: 28.6139, lon: 77.209, regionEn: 'NCR', regionHi: 'राजधानी क्षेत्र' },
  { id: 'gurugram', nameEn: 'Gurugram', nameHi: 'गुरुग्राम', lat: 28.4595, lon: 77.0266, regionEn: 'NCR', regionHi: 'राजधानी क्षेत्र' },
  { id: 'noida', nameEn: 'Noida', nameHi: 'नोएडा', lat: 28.5355, lon: 77.391, regionEn: 'NCR', regionHi: 'राजधानी क्षेत्र' },
  { id: 'ghaziabad', nameEn: 'Ghaziabad', nameHi: 'गाज़ियाबाद', lat: 28.6692, lon: 77.4538, regionEn: 'NCR', regionHi: 'राजधानी क्षेत्र' },
  { id: 'faridabad', nameEn: 'Faridabad', nameHi: 'फ़रीदाबाद', lat: 28.4089, lon: 77.3178, regionEn: 'NCR', regionHi: 'राजधानी क्षेत्र' },
  { id: 'meerut', nameEn: 'Meerut', nameHi: 'मेरठ', lat: 28.9845, lon: 77.7064, regionEn: 'NCR', regionHi: 'राजधानी क्षेत्र' },
  { id: 'panipat', nameEn: 'Panipat', nameHi: 'पानीपत', lat: 29.3909, lon: 76.9635, regionEn: 'NCR', regionHi: 'राजधानी क्षेत्र' },
  { id: 'rohtak', nameEn: 'Rohtak', nameHi: 'रोहतक', lat: 28.8955, lon: 76.6066, regionEn: 'NCR', regionHi: 'राजधानी क्षेत्र' },

  // North India (Indo-Gangetic smog belt)
  { id: 'lucknow', nameEn: 'Lucknow', nameHi: 'लखनऊ', lat: 26.8467, lon: 80.9462, regionEn: 'North', regionHi: 'उत्तर भारत' },
  { id: 'kanpur', nameEn: 'Kanpur', nameHi: 'कानपुर', lat: 26.4499, lon: 80.3319, regionEn: 'North', regionHi: 'उत्तर भारत' },
  { id: 'varanasi', nameEn: 'Varanasi', nameHi: 'वाराणसी', lat: 25.3176, lon: 82.9739, regionEn: 'North', regionHi: 'उत्तर भारत' },
  { id: 'agra', nameEn: 'Agra', nameHi: 'आगरा', lat: 27.1767, lon: 78.0081, regionEn: 'North', regionHi: 'उत्तर भारत' },
  { id: 'jaipur', nameEn: 'Jaipur', nameHi: 'जयपुर', lat: 26.9124, lon: 75.7873, regionEn: 'North', regionHi: 'उत्तर भारत' },
  { id: 'jodhpur', nameEn: 'Jodhpur', nameHi: 'जोधपुर', lat: 26.2389, lon: 73.0243, regionEn: 'North', regionHi: 'उत्तर भारत' },
  { id: 'udaipur', nameEn: 'Udaipur', nameHi: 'उदयपुर', lat: 24.5854, lon: 73.7125, regionEn: 'North', regionHi: 'उत्तर भारत' },
  { id: 'amritsar', nameEn: 'Amritsar', nameHi: 'अमृतसर', lat: 31.634, lon: 74.8723, regionEn: 'North', regionHi: 'उत्तर भारत' },
  { id: 'ludhiana', nameEn: 'Ludhiana', nameHi: 'लुधियाना', lat: 30.901, lon: 75.8573, regionEn: 'North', regionHi: 'उत्तर भारत' },
  { id: 'jalandhar', nameEn: 'Jalandhar', nameHi: 'जालंधर', lat: 31.326, lon: 75.5762, regionEn: 'North', regionHi: 'उत्तर भारत' },
  { id: 'chandigarh', nameEn: 'Chandigarh', nameHi: 'चंडीगढ़', lat: 30.7333, lon: 76.7794, regionEn: 'North', regionHi: 'उत्तर भारत' },
  { id: 'dehradun', nameEn: 'Dehradun', nameHi: 'देहरादून', lat: 30.3165, lon: 78.0322, regionEn: 'North', regionHi: 'उत्तर भारत' },
  { id: 'srinagar', nameEn: 'Srinagar', nameHi: 'श्रीनगर', lat: 34.0837, lon: 74.7973, regionEn: 'North', regionHi: 'उत्तर भारत' },
  { id: 'patna', nameEn: 'Patna', nameHi: 'पटना', lat: 25.5941, lon: 85.1376, regionEn: 'East', regionHi: 'पूर्वी भारत' },
  { id: 'muzaffarpur', nameEn: 'Muzaffarpur', nameHi: 'मुज़फ़्फ़रपुर', lat: 26.1197, lon: 85.391, regionEn: 'East', regionHi: 'पूर्वी भारत' },
  { id: 'gaya', nameEn: 'Gaya', nameHi: 'गया', lat: 24.7914, lon: 85.0002, regionEn: 'East', regionHi: 'पूर्वी भारत' },

  // East & Northeast
  { id: 'kolkata', nameEn: 'Kolkata', nameHi: 'कोलकाता', lat: 22.5726, lon: 88.3639, regionEn: 'East', regionHi: 'पूर्वी भारत' },
  { id: 'guwahati', nameEn: 'Guwahati', nameHi: 'गुवाहाटी', lat: 26.1445, lon: 91.7362, regionEn: 'East', regionHi: 'पूर्वी भारत' },
  { id: 'bhubaneswar', nameEn: 'Bhubaneswar', nameHi: 'भुवनेश्वर', lat: 20.2961, lon: 85.8245, regionEn: 'East', regionHi: 'पूर्वी भारत' },

  // West & Central
  { id: 'mumbai', nameEn: 'Mumbai', nameHi: 'मुंबई', lat: 19.076, lon: 72.8777, regionEn: 'West & Central', regionHi: 'पश्चिम एवं मध्य भारत' },
  { id: 'pune', nameEn: 'Pune', nameHi: 'पुणे', lat: 18.5204, lon: 73.8567, regionEn: 'West & Central', regionHi: 'पश्चिम एवं मध्य भारत' },
  { id: 'ahmedabad', nameEn: 'Ahmedabad', nameHi: 'अहमदाबाद', lat: 23.0225, lon: 72.5714, regionEn: 'West & Central', regionHi: 'पश्चिम एवं मध्य भारत' },
  { id: 'surat', nameEn: 'Surat', nameHi: 'सूरत', lat: 21.1702, lon: 72.8311, regionEn: 'West & Central', regionHi: 'पश्चिम एवं मध्य भारत' },
  { id: 'bhopal', nameEn: 'Bhopal', nameHi: 'भोपाल', lat: 23.2599, lon: 77.4126, regionEn: 'West & Central', regionHi: 'पश्चिम एवं मध्य भारत' },
  { id: 'indore', nameEn: 'Indore', nameHi: 'इंदौर', lat: 22.7196, lon: 75.8577, regionEn: 'West & Central', regionHi: 'पश्चिम एवं मध्य भारत' },
  { id: 'nagpur', nameEn: 'Nagpur', nameHi: 'नागपुर', lat: 21.1458, lon: 79.0882, regionEn: 'West & Central', regionHi: 'पश्चिम एवं मध्य भारत' },

  // South
  { id: 'bengaluru', nameEn: 'Bengaluru', nameHi: 'बेंगलुरु', lat: 12.9716, lon: 77.5946, regionEn: 'South', regionHi: 'दक्षिण भारत' },
  { id: 'chennai', nameEn: 'Chennai', nameHi: 'चेन्नई', lat: 13.0827, lon: 80.2707, regionEn: 'South', regionHi: 'दक्षिण भारत' },
  { id: 'hyderabad', nameEn: 'Hyderabad', nameHi: 'हैदराबाद', lat: 17.385, lon: 78.4867, regionEn: 'South', regionHi: 'दक्षिण भारत' },
  { id: 'visakhapatnam', nameEn: 'Visakhapatnam', nameHi: 'विशाखापत्तनम', lat: 17.6868, lon: 83.2185, regionEn: 'South', regionHi: 'दक्षिण भारत' },
  { id: 'kochi', nameEn: 'Kochi', nameHi: 'कोच्चि', lat: 9.9312, lon: 76.2673, regionEn: 'South', regionHi: 'दक्षिण भारत' },
]

export const DEFAULT_CITY_ID = 'delhi'

export function getCity(id: string | null | undefined): City {
  if (!id) return CITIES[0]
  const found = CITIES.find((c) => c.id === id)
  return found ?? CITIES[0]
}

export function nearestCity(lat: number, lon: number): City {
  let best = CITIES[0]
  let bestDist = Number.POSITIVE_INFINITY
  for (const c of CITIES) {
    const d = (c.lat - lat) ** 2 + (c.lon - lon) ** 2
    if (d < bestDist) {
      bestDist = d
      best = c
    }
  }
  return best
}
