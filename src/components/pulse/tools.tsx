'use client'

// VayuPulse AI — Tools hub: all 12 tools in themed 3D groups. Tool views
// live in tool-*.tsx files; the hub only owns navigation + live badges.

import { motion } from 'framer-motion'
import {
  ArrowUpRight,
  CalendarCheck,
  CalendarDays,
  Compass,
  FlaskConical,
  Headphones,
  Home,
  Map as MapIcon,
  MessagesSquare,
  Radar as RadarIcon,
  Scale,
  ShieldAlert,
  Siren,
  Users,
  Wind,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { UiText } from '@/lib/ui-text'
import type { AqiData, CityAqi } from '@/lib/types'
import { TiltCard } from './fx'
import { PlaybookTool } from './tool-playbook'
import { RoutineTool } from './tool-routine'
import { IndoorTool } from './tool-indoor'
import { ImpactTool } from './tool-impact'
import { CommunityTool } from './tool-community'
import { ChatTool } from './tool-chat'
import { VoiceTool } from './tool-voice'
import { CompareTool } from './tool-compare'
import { RadarTool } from './tool-radar'
import { TravelTool } from './tool-travel'
import { BreathTool } from './tool-breath'
import { AlarmTool } from './tool-alarm'
import { BharatMapTool } from './tool-bharat'
import { HistoryTool } from './tool-history'

export type ToolKey =
  | 'playbook'
  | 'routine'
  | 'indoor'
  | 'impact'
  | 'community'
  | 'chat'
  | 'voice'
  | 'compare'
  | 'radar'
  | 'travel'
  | 'breath'
  | 'alarm'
  | 'bharat'
  | 'history'

export interface ToolDef {
  key: ToolKey
  icon: LucideIcon
  title: (T: UiText) => string
  desc: (T: UiText) => string
  hue: string
  isNew?: boolean
  group: 0 | 1 | 2 | 3
}

export const TOOL_DEFS: ToolDef[] = [
  {
    key: 'bharat',
    icon: MapIcon,
    title: (T) => T.tools.bharatT,
    desc: (T) => T.tools.bharatD,
    hue: '#f43f5e',
    isNew: true,
    group: 1,
  },
  {
    key: 'voice',
    icon: Headphones,
    title: (T) => T.tools.voiceT,
    desc: (T) => T.tools.voiceD,
    hue: '#2dd4bf',
    isNew: true,
    group: 0,
  },
  {
    key: 'breath',
    icon: Wind,
    title: (T) => T.tools.breathT,
    desc: (T) => T.tools.breathD,
    hue: '#38bdf8',
    isNew: true,
    group: 0,
  },
  {
    key: 'playbook',
    icon: ShieldAlert,
    title: (T) => T.tools.playbookT,
    desc: (T) => T.tools.playbookD,
    hue: '#ef4444',
    group: 1,
  },
  {
    key: 'alarm',
    icon: Siren,
    title: (T) => T.tools.alarmT,
    desc: (T) => T.tools.alarmD,
    hue: '#f59e0b',
    isNew: true,
    group: 1,
  },
  {
    key: 'radar',
    icon: RadarIcon,
    title: (T) => T.tools.radarT,
    desc: (T) => T.tools.radarD,
    hue: '#f97316',
    isNew: true,
    group: 1,
  },
  {
    key: 'compare',
    icon: Scale,
    title: (T) => T.tools.compareT,
    desc: (T) => T.tools.compareD,
    hue: '#eab308',
    isNew: true,
    group: 1,
  },
  {
    key: 'travel',
    icon: Compass,
    title: (T) => T.tools.travelT,
    desc: (T) => T.tools.travelD,
    hue: '#22c55e',
    isNew: true,
    group: 2,
  },
  {
    key: 'history',
    icon: CalendarDays,
    title: (T) => T.tools.historyT,
    desc: (T) => T.tools.historyD,
    hue: '#14b8a6',
    isNew: true,
    group: 2,
  },
  {
    key: 'routine',
    icon: CalendarCheck,
    title: (T) => T.tools.routineT,
    desc: (T) => T.tools.routineD,
    hue: '#a3e635',
    group: 2,
  },
  {
    key: 'indoor',
    icon: Home,
    title: (T) => T.tools.indoorT,
    desc: (T) => T.tools.indoorD,
    hue: '#a855f7',
    group: 2,
  },
  {
    key: 'impact',
    icon: FlaskConical,
    title: (T) => T.tools.impactT,
    desc: (T) => T.tools.impactD,
    hue: '#fb923c',
    group: 2,
  },
  {
    key: 'chat',
    icon: MessagesSquare,
    title: (T) => T.tools.chatT,
    desc: (T) => T.tools.chatD,
    hue: '#22c55e',
    group: 3,
  },
  {
    key: 'community',
    icon: Users,
    title: (T) => T.tools.communityT,
    desc: (T) => T.tools.communityD,
    hue: '#38bdf8',
    group: 3,
  },
]

const GROUP_KICKERS: Record<0 | 1 | 2 | 3, { icon: typeof Wind; hi: string; en: string }> = {
  0: { icon: Headphones, hi: 'AI आवाज़ · बिना पढ़े', en: 'AI VOICE · LISTEN, NO READING' },
  1: { icon: Siren, hi: 'लाइव ख़तरा', en: 'LIVE DANGER' },
  2: { icon: Compass, hi: 'योजना और जानकारी', en: 'PLAN & LEARN' },
  3: { icon: MessagesSquare, hi: 'जुड़ें', en: 'CONNECT' },
}

export function ToolsHub({
  T,
  lang,
  onOpen,
}: {
  T: UiText
  lang: 'hi' | 'en'
  onOpen: (key: ToolKey) => void
}) {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-teal-300/90">
          <ArrowUpRight className="h-3.5 w-3.5" />
          {T.tools.liveBadge}
        </div>
        <h2 className="mt-1 text-xl font-black leading-tight text-slate-100 sm:text-2xl">
          {T.tools.title}
        </h2>
        <p className="mt-1 text-xs text-slate-400">{T.tools.subtitle}</p>
      </div>

      {([0, 1, 2, 3] as const).map((group) => {
        const tools = TOOL_DEFS.filter((t) => t.group === group)
        const kicker = GROUP_KICKERS[group]
        return (
          <section key={group}>
            <div className="mb-2.5 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">
              <kicker.icon className="h-3.5 w-3.5 text-teal-400/80" />
              {lang === 'hi' ? kicker.hi : kicker.en}
              <span className="glass-chip ml-1 px-1.5 py-0.5 text-[9px] text-slate-400">{tools.length}</span>
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {tools.map((tool, i) => (
                <motion.div
                  key={tool.key}
                  initial={{ opacity: 0, y: 26, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: i * 0.06, type: 'spring', stiffness: 130, damping: 16 }}
                >
                  <TiltCard maxDeg={8} className="h-full">
                    <button
                      onClick={() => onOpen(tool.key)}
                      className="glass-card group relative flex h-full w-full items-start gap-3.5 p-4 text-left"
                      style={{ boxShadow: `0 18px 40px -20px ${tool.hue}55, inset 0 1px 0 rgba(255,255,255,0.09)` }}
                    >
                      {tool.isNew && (
                        <span
                          className="holo-tag absolute right-3 top-3 rounded-full px-2 py-0.5 text-[8.5px] font-black uppercase tracking-widest text-[#03211d]"
                        >
                          {T.tools.newTag}
                        </span>
                      )}
                      <span
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105"
                        style={{
                          background: `radial-gradient(circle at 32% 28%, ${tool.hue}44, rgba(6,14,26,0.9))`,
                          border: `1px solid ${tool.hue}66`,
                          boxShadow: `0 0 18px -6px ${tool.hue}88, inset 0 1px 0 rgba(255,255,255,0.15)`,
                        }}
                      >
                        <tool.icon className="h-5 w-5" style={{ color: tool.hue }} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-sm font-black text-slate-100">{tool.title(T)}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-500 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-teal-300" />
                        </span>
                        <span className="mt-1 block text-[11.5px] font-medium leading-snug text-slate-400">
                          {tool.desc(T)}
                        </span>
                      </span>
                    </button>
                  </TiltCard>
                </motion.div>
              ))}
            </div>
          </section>
        )
      })}

      <p className="px-2 pb-2 text-center text-[10px] leading-relaxed text-slate-500">
        {T.common.sourceNote}
      </p>
    </div>
  )
}

/* Renders the active tool's content (inside the overlay) */
export function ToolContent({
  tool,
  data,
  cities,
  lang,
  T,
  cityLabel,
}: {
  tool: ToolKey
  data: AqiData | undefined
  cities: CityAqi[] | undefined
  lang: 'hi' | 'en'
  T: UiText
  cityLabel: string
}) {
  switch (tool) {
    case 'playbook':
      return <PlaybookTool data={data} lang={lang} T={T} />
    case 'routine':
      return <RoutineTool data={data} lang={lang} T={T} />
    case 'indoor':
      return <IndoorTool lang={lang} T={T} />
    case 'impact':
      return <ImpactTool data={data} lang={lang} T={T} />
    case 'community':
      return <CommunityTool lang={lang} T={T} cityLabel={cityLabel} />
    case 'chat':
      return <ChatTool data={data} lang={lang} T={T} cityLabel={cityLabel} />
    case 'voice':
      return <VoiceTool data={data} cities={cities} lang={lang} T={T} cityLabel={cityLabel} />
    case 'compare':
      return <CompareTool cities={cities} lang={lang} T={T} />
    case 'radar':
      return <RadarTool data={data} lang={lang} T={T} />
    case 'travel':
      return <TravelTool data={data} lang={lang} T={T} />
    case 'breath':
      return <BreathTool data={data} lang={lang} T={T} />
    case 'alarm':
      return <AlarmTool data={data} lang={lang} T={T} />
    case 'bharat':
      return <BharatMapTool lang={lang} T={T} cityLabel={cityLabel} />
    case 'history':
      return <HistoryTool lang={lang} T={T} cityLabel={cityLabel} />
    default:
      return null
  }
}
