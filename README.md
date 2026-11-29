# VayuPulse AI 🌬️

**भारत का #1 AI शहरी हवा की गुणवत्ता साथी — "Har Saans Ki Raksha"**
India's AI-powered urban air-quality guardian: live CPCB-standard AQI, a full
interactive India map (state ➜ district ➜ village drill-down), a 3D AQI globe,
AI voice briefings in Hindi & English, and 15+ smart tools.

## ✨ Highlights

- **Bharat AQI Map** — the whole of India rendered from real GeoJSON: all 35
  states/UTs coloured by live AQI, tap any state to zoom into its districts
  (594 districts), search any town or village for point-level live AQI.
- **3D India AQI Globe** — canvas globe with live city nodes glowing in their
  AQI colour, drag-to-rotate and auto-sway.
- **AI Voice Saathi** — one-tap Hindi/English spoken briefing (Web Speech API),
  plus an interactive AI chat.
- **24/7 live data** — Open-Meteo Air Quality API (hourly pollutants + 72 h
  forecast) and Open-Meteo Weather, auto-refreshed; a LIVE badge always shows
  the last update time. No fake data, ever.
- **15+ tools** — Saans Score, indoor-air simulator, health impact, city
  compare, travel advisor, pollution radar, breathing coach, GRAP stage,
  smoke-to-cigarettes, alarm, history log, daily routine, community and more.
- **Bilingual** — Hindi by default, English toggle, across every screen.

## 🛠 Tech stack

Next.js (App Router) · TypeScript · Tailwind CSS · shadcn/ui ·
Framer Motion · Recharts · Zustand · TanStack Query · Prisma (SQLite) ·
z-ai-web-dev-sdk

## 🚀 Getting started

```bash
# 1. install dependencies
bun install        # or: npm install

# 2. environment (SQLite database file)
cp .env.example .env

# 3. set up the local database
bun run db:push    # creates the SQLite db from prisma/schema.prisma

# 4. start dev server
bun run dev        # http://localhost:3000
```

Production build:

```bash
bun run build
bun run start
```

## 🗺 Map data

`public/india-states.geojson` + `public/india-districts-{1,2,3}.geojson`
hold the simplified state/district geometry in a compact custom format
(parsed by `src/lib/india-map.ts`). They were generated with
`scripts/build_india_geo.py` from GADM level-1/level-2 India boundaries and
simplified (Douglas–Peucker) for fast loading.

## 🔌 API routes

| Route | Purpose |
| --- | --- |
| `/api/aqi` | Live AQI + pollutants + 72 h forecast + weather for a point |
| `/api/cities-aqi` | Live AQI for the 38 monitored cities |
| `/api/map-aqi` | Batch AQI sampling for map centroids |
| `/api/geocode` | Town/village search (Open-Meteo geocoding) |
| `/api/history` | Personal exposure history log |
| `/api/chat` | AI Saathi chat |
| `/api/profiles` | Saved profiles (Prisma/SQLite) |

## 📊 AQI scale (CPCB)

Good 0–50 · Satisfactory 51–100 · Moderate 101–200 · Poor 201–300 ·
Very Poor 301–400 · Severe 401–500

---

Data: [Open-Meteo](https://open-meteo.com/) (Air Quality + Weather APIs).
Made with ❤️ for every breath in India.
