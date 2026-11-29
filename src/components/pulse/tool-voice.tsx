'use client'

// VayuPulse AI — Tool: AI Voice Briefing.
// Composes the full daily air + weather report from live data and reads it
// aloud (Hindi/English) with an animated waveform player, speed control and
// a transcript of what will be heard.

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Headphones, ListChecks, Mic, Pause, Play, Square } from 'lucide-react'
import { getAqiCategory, POLLUTANT_LABELS } from '@/lib/aqi'
import type { AqiData, CityAqi } from '@/lib/types'
import type { UiText } from '@/lib/ui-text'
import { useSpeech } from '@/hooks/use-speech'
import { VoiceWave } from './audio'

function greetingWord(T: UiText): string {
  const h = new Date().getHours()
  if (h < 5) return T.dashboard.greetingNight
  if (h < 12) return T.dashboard.greetingMorning
  if (h < 17) return T.dashboard.greetingNoon
  if (h < 21) return T.dashboard.greetingEvening
  return T.dashboard.greetingNight
}

export function buildBriefing(
  data: AqiData,
  cities: CityAqi[] | undefined,
  cityLabel: string,
  lang: 'hi' | 'en',
  T: UiText,
): string[] {
  const cat = getAqiCategory(data.current.aqi)
  const dom = data.current.dominant !== null ? POLLUTANT_LABELS[data.current.dominant] : null
  const w = data.current.weather
  const sections: string[] = []

  /* 1 — Now */
  sections.push(
    lang === 'hi'
      ? `${greetingWord(T)}! ${cityLabel} में अभी एयर क्वालिटी इंडेक्स ${data.current.aqi} है — यानी ${cat.labelHi}. ${lang === 'hi' ? cat.meaningHi : ''}`
      : `${greetingWord(T)}! The air quality index in ${cityLabel} right now is ${data.current.aqi} — that is ${cat.labelEn}. ${cat.meaningEn}`,
  )

  /* 2 — Health */
  sections.push(
    lang === 'hi'
      ? `सेहत पर असर: ${cat.healthHi}${dom ? ` मुख्य प्रदूषक है ${dom.hi}.` : ''}`
      : `Health impact: ${cat.healthEn}${dom ? ` The dominant pollutant is ${dom.en}.` : ''}`,
  )

  /* 3 — Weather fusion */
  if (w.temp !== null || w.humidity !== null || w.windSpeed !== null) {
    const parts: string[] = []
    if (w.temp !== null) parts.push(lang === 'hi' ? `तापमान ${Math.round(w.temp)} डिग्री` : `temperature ${Math.round(w.temp)} degrees`)
    if (w.feelsLike !== null) parts.push(lang === 'hi' ? `महसूस ${Math.round(w.feelsLike)} डिग्री` : `feels like ${Math.round(w.feelsLike)}`)
    if (w.humidity !== null) parts.push(lang === 'hi' ? `नमी ${Math.round(w.humidity)} फ़ीसदी` : `humidity ${Math.round(w.humidity)} percent`)
    if (w.windSpeed !== null) parts.push(lang === 'hi' ? `हवा ${Math.round(w.windSpeed)} किलोमीटर प्रति घंटा` : `wind ${Math.round(w.windSpeed)} kilometres per hour`)
    sections.push(
      lang === 'hi'
        ? `मौसम: ${parts.join(', ')}. ठहरी हवा और ठंड मिलने पर स्मॉग नीचे फँसता है.`
        : `Weather: ${parts.join(', ')}. Calm winds with cold air trap smog near the ground.`,
    )
  }

  /* 4 — Safest window */
  const best = data.ventilation[0]
  if (best) {
    const s = best.start.slice(11, 16)
    const e = best.end.slice(11, 16)
    sections.push(
      lang === 'hi'
        ? `आज खिड़की खोलने और बाहर काम का सबसे सुरक्षित समय है ${s} से ${e} बजे तक, औसत पीएम दो दशमलव पाँच लगभग ${Math.round(best.avgPm25)}.`
        : `The safest window today is between ${s} and ${e}, with an average PM2.5 of about ${Math.round(best.avgPm25)}.`,
    )
  }

  /* 5 — Actions */
  const actions = (lang === 'hi' ? cat.actionsHi : cat.actionsEn).slice(0, 3)
  if (actions.length > 0) {
    sections.push(
      (lang === 'hi' ? 'आज करें: ' : 'Do today: ') +
        actions.map((a, i) => `${i + 1}. ${a}`).join(' '),
    )
  }

  /* 6 — Outlook */
  const today = data.daily[0]
  const tomorrow = data.daily[1]
  const y = data.yesterdayAqi
  let outlook = ''
  if (tomorrow) {
    const tCat = getAqiCategory(tomorrow.maxAqi)
    outlook +=
      lang === 'hi'
        ? `कल का अनुमान: पीक एक्यूआई लगभग ${tomorrow.maxAqi}, यानी ${tCat.labelHi}.`
        : `Tomorrow's outlook: peak AQI around ${tomorrow.maxAqi}, which is ${tCat.labelEn}.`
  } else if (today) {
    outlook +=
      lang === 'hi'
        ? `आज का पीक एक्यूआई लगभग ${today.maxAqi} रह सकता है.`
        : `Today's peak AQI could reach about ${today.maxAqi}.`
  }
  if (y !== null) {
    const d = data.current.aqi - y
    if (Math.abs(d) > 12) {
      outlook +=
        lang === 'hi'
          ? ` कल के मुकाबले हवा ${d > 0 ? 'ख़राब' : 'बेहतर'} है.`
          : ` Compared to yesterday the air is ${d > 0 ? 'worse' : 'better'}.`
    }
  }
  if (outlook) sections.push(outlook)

  /* 7 — City ranking bonus */
  if (cities && cities.length > 0) {
    const withAqi = cities.filter((c) => c.aqi !== null).sort((a, b) => (a.aqi ?? 0) - (b.aqi ?? 0))
    if (withAqi.length >= 3) {
      const top3 = withAqi.slice(0, 3)
      sections.push(
        lang === 'hi'
          ? `भारत में अभी सबसे साफ़ हवा: ${top3.map((c, i) => `${i + 1}. ${c.nameHi}, एक्यूआई ${c.aqi}`).join('; ')}.`
          : `Cleanest air in India right now: ${top3.map((c, i) => `${i + 1}. ${c.nameEn}, AQI ${c.aqi}`).join('; ')}.`,
      )
    }
  }

  return sections
}

export function VoiceTool({
  data,
  cities,
  lang,
  T,
  cityLabel,
}: {
  data: AqiData | undefined
  cities: CityAqi[] | undefined
  lang: 'hi' | 'en'
  T: UiText
  cityLabel: string
}) {
  const { supported, speaking, paused, voiceFound, speak, stop, pause, resume } = useSpeech()
  const [rate, setRate] = useState(0.98)

  const sections = useMemo(
    () => (data ? buildBriefing(data, cities, cityLabel, lang, T) : []),
    [data, cities, cityLabel, lang, T],
  )
  const fullText = useMemo(() => sections.join(' '), [sections])

  const sectionList = [
    { icon: Mic, label: T.voice.secNow },
    { icon: Headphones, label: T.voice.secHealth },
    { icon: Headphones, label: T.voice.secWeather },
    { icon: Headphones, label: T.voice.secWindow },
    { icon: ListChecks, label: T.voice.secActions },
    { icon: Headphones, label: T.voice.secOutlook },
  ].slice(0, sections.length)

  if (!data) return null
  const cat = getAqiCategory(data.current.aqi)

  const onPlay = () => {
    if (speaking && !paused) pause()
    else if (speaking && paused) resume()
    else speak(fullText, { lang, rate })
  }

  return (
    <div className="space-y-4">
      {/* Player card */}
      <div className="glass-card p-5" style={{ boxShadow: `0 24px 60px -28px ${cat.color}66, inset 0 1px 0 rgba(255,255,255,0.09)` }}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.22em] text-teal-300/90">
            <Headphones className="h-3.5 w-3.5" />
            {T.audio.aiVoice}
          </div>
          <span className="glass-chip px-2.5 py-1 text-[10px] font-bold text-slate-400">
            {lang === 'hi' ? 'हिंदी' : 'English'} · {cityLabel}
          </span>
        </div>

        <VoiceWave active={speaking && !paused} color={cat.color} />

        <motion.button
          onClick={onPlay}
          whileTap={{ scale: 0.96 }}
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full transition-transform active:scale-95"
          style={{
            background: `radial-gradient(circle at 32% 28%, ${cat.color}, ${cat.color}bb)`,
            boxShadow: `0 0 42px -6px ${cat.color}aa, inset 0 2px 0 rgba(255,255,255,0.35)`,
          }}
          aria-label={speaking && !paused ? T.audio.pause : T.voice.play}
        >
          {speaking && !paused ? (
            <Pause className="h-6 w-6 text-white" />
          ) : (
            <Play className="ml-1 h-6 w-6 text-white" fill="white" />
          )}
        </motion.button>

        <p className="mt-3 text-center text-sm font-black text-slate-100">
          {speaking ? (paused ? T.audio.resume : T.audio.speaking) : T.voice.play}
        </p>

        <div className="mt-3 flex items-center justify-center gap-3">
          {[
            { label: '0.85×', v: 0.85 },
            { label: '1×', v: 0.98 },
            { label: '1.15×', v: 1.15 },
          ].map((s) => (
            <button
              key={s.v}
              onClick={() => {
                setRate(s.v)
                if (speaking) speak(fullText, { lang, rate: s.v })
              }}
              className={`glass-chip px-3 py-1 text-[11px] font-bold transition-colors ${
                Math.abs(rate - s.v) < 0.03 ? 'text-teal-300' : 'text-slate-400 hover:text-slate-200'
              }`}
              aria-pressed={Math.abs(rate - s.v) < 0.03}
            >
              {s.label}
            </button>
          ))}
          {speaking && (
            <button
              onClick={stop}
              className="glass-chip inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold text-slate-300 transition-colors hover:text-red-300"
            >
              <Square className="h-3 w-3" /> {T.voice.stop}
            </button>
          )}
        </div>

        {!supported && (
          <p className="mt-3 rounded-xl bg-amber-400/10 px-3 py-2 text-center text-[11px] font-semibold text-amber-300">
            {T.audio.notSupported}
          </p>
        )}
        {supported && !voiceFound && (
          <p className="mt-3 rounded-xl bg-amber-400/10 px-3 py-2 text-center text-[11px] font-semibold text-amber-300">
            {T.voice.voiceMissing}
          </p>
        )}
      </div>

      {/* What you will hear */}
      <div className="glass-card p-4">
        <div className="mb-3 text-[10px] font-black uppercase tracking-[0.22em] text-teal-300/90">
          {T.voice.sectionsLabel}
        </div>
        <ol className="space-y-2">
          {sectionList.map((s, i) => (
            <motion.li
              key={s.label}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-start gap-2.5"
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-400/15 text-[10px] font-black text-teal-300">
                {i + 1}
              </span>
              <p className="text-[13px] font-medium leading-snug text-slate-200">
                {sections[i]}
              </p>
            </motion.li>
          ))}
        </ol>
      </div>

      <p className="px-2 text-center text-[10px] leading-relaxed text-slate-500">{T.voice.voiceNote}</p>
    </div>
  )
}
