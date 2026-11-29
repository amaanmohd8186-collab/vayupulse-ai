'use client'

// VayuPulse AI — 3D India AQI Globe.
// A real 3D-projected rotating globe (canvas): dotted graticule sphere,
// India landmass rendered as a teal dot cloud, 38 live city nodes glowing
// in their CPCB AQI colour with pulse rings, great-circle arcs from your
// city, drag-to-rotate with inertia + auto-spin, tap a city to select it.

import { useEffect, useRef } from 'react'
import { getAqiCategory } from '@/lib/aqi'
import { CITIES } from '@/lib/cities'
import type { CityAqi } from '@/lib/types'

/* Stylised India outline [lon, lat], clockwise from Kashmir. */
const INDIA_POLY: [number, number][] = [
  [76.9, 36.7], [78.5, 35.0], [79.5, 33.2], [78.6, 32.2], [79.9, 30.9],
  [81.1, 30.2], [82.7, 29.4], [84.3, 28.7], [86.2, 28.2], [88.1, 27.9],
  [89.0, 27.1], [89.8, 26.4], [88.5, 26.1], [88.7, 25.3], [90.2, 25.1],
  [91.7, 25.1], [92.4, 24.7], [92.1, 23.7], [91.3, 23.3], [91.6, 22.7],
  [92.6, 21.9], [93.5, 21.0], [94.6, 20.9], [95.4, 21.3], [96.8, 21.9],
  [97.5, 24.1], [96.0, 25.4], [94.6, 27.1], [93.7, 28.5], [92.2, 27.6],
  [90.4, 27.1], [89.7, 26.9], [88.0, 27.9], [86.9, 27.4], [85.2, 26.8],
  [83.6, 26.6], [82.1, 25.6], [80.6, 24.6], [79.9, 23.8], [80.1, 22.7],
  [81.2, 22.2], [82.3, 21.6], [83.3, 20.7], [84.1, 19.9], [84.9, 19.3],
  [86.9, 21.5], [87.9, 22.1], [88.3, 21.7], [88.1, 20.8], [87.1, 19.6],
  [86.4, 20.1], [85.5, 19.9], [84.9, 19.0], [83.3, 17.9], [81.6, 16.4],
  [80.3, 15.9], [80.1, 15.0], [79.9, 14.3], [79.8, 13.4], [79.9, 12.6],
  [79.3, 11.9], [78.9, 11.3], [78.2, 9.6], [77.5, 8.1], [77.0, 8.3],
  [76.3, 9.5], [75.8, 11.2], [74.9, 12.8], [74.4, 14.3], [73.9, 15.5],
  [73.4, 16.1], [72.9, 16.9], [72.8, 18.5], [72.6, 19.9], [72.7, 20.7],
  [71.8, 20.7], [70.6, 20.9], [69.0, 22.2], [70.2, 22.6], [71.1, 22.8],
  [72.3, 23.6], [73.5, 24.6], [74.0, 25.7], [74.4, 26.9], [74.3, 28.0],
  [73.9, 29.4], [74.6, 31.0], [75.3, 32.3], [74.1, 34.1], [73.9, 35.9],
]

function pointInPoly(lon: number, lat: number, poly: [number, number][]): boolean {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    const intersect = yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi
    if (intersect) inside = !inside
  }
  return inside
}

/* Pre-computed dot sets (lat, lon) */
const INDIA_DOTS: [number, number][] = (() => {
  const dots: [number, number][] = []
  for (let lat = 7.5; lat <= 37; lat += 0.75) {
    for (let lon = 68; lon <= 97.5; lon += 0.75) {
      if (pointInPoly(lon, lat, INDIA_POLY)) dots.push([lat, lon])
    }
  }
  return dots
})()

const GRID_DOTS: [number, number][] = (() => {
  const dots: [number, number][] = []
  for (let lat = -75; lat <= 75; lat += 15) {
    for (let lon = 0; lon < 360; lon += 4) dots.push([lat, lon])
  }
  for (let lon = 0; lon < 360; lon += 15) {
    for (let lat = -75; lat <= 75; lat += 4) dots.push([lat, lon])
  }
  return dots
})()

const CENTER_LON = 79 // keep India facing the viewer

function project(lat: number, lon: number, rotDeg: number): { x: number; y: number; z: number } {
  const lam = ((lon - CENTER_LON + rotDeg) * Math.PI) / 180
  const phi = (lat * Math.PI) / 180
  const cosPhi = Math.cos(phi)
  return { x: cosPhi * Math.sin(lam), y: Math.sin(phi), z: cosPhi * Math.cos(lam) }
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

function hexToRgb(hex: string): [number, number, number] {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [45, 212, 191]
}

export interface GlobeCity {
  id: string
  lat: number
  lon: number
  label: string
  aqi: number | null
}

export function AqiGlobe({
  cities,
  lang,
  myCityId,
  height = 320,
  onSelectCity,
}: {
  cities: CityAqi[] | undefined
  lang: 'hi' | 'en'
  myCityId: string
  height?: number
  onSelectCity?: (id: string) => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const citiesRef = useRef<GlobeCity[]>([])
  const visibleRef = useRef(true)
  const aqiByIdRef = useRef<Map<string, number | null>>(new Map())
  const selectedRef = useRef<string | null>(null)
  const onSelectRef = useRef<((id: string) => void) | undefined>(undefined)

  useEffect(() => {
    onSelectRef.current = onSelectCity
  }, [onSelectCity])

  // Keep live AQI data in a ref the render loop reads — no re-init needed.
  useEffect(() => {
    aqiByIdRef.current = new Map((cities ?? []).map((c) => [c.id, c.aqi]))
  }, [cities])

  useEffect(() => {
    citiesRef.current = CITIES.map((c) => ({
      id: c.id,
      lat: c.lat,
      lon: c.lon,
      label: lang === 'hi' ? c.nameHi : c.nameEn,
      aqi: aqiByIdRef.current.get(c.id) ?? null,
    }))
  }, [lang])

  useEffect(() => {
    selectedRef.current = myCityId
  }, [myCityId])

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Visibility: stop burning frames offscreen.
    const io = new IntersectionObserver((entries) => {
      visibleRef.current = entries[0]?.isIntersecting ?? true
    })
    io.observe(wrap)

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0
    let h = 0
    const resize = () => {
      w = wrap.clientWidth
      h = height
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    /* ---- Interaction state ---- */
    let baseRot = 12 // start slightly rotated so all of India is visible
    let vel = 0
    let dragging = false
    let lastX = 0
    let movedPx = 0
    let downX = 0
    let downY = 0
    let autoSpin = true
    let swayAmp = 1 // eased 0→1: gentle India-centred sway instead of a full spin

    const citiesScreen: { id: string; x: number; y: number }[] = []

    const onPointerDown = (e: PointerEvent) => {
      dragging = true
      autoSpin = false
      vel = 0
      lastX = e.clientX
      movedPx = 0
      downX = e.clientX
      downY = e.clientY
      canvas.setPointerCapture(e.pointerId)
    }
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return
      const dx = e.clientX - lastX
      lastX = e.clientX
      movedPx += Math.abs(dx)
      baseRot += dx * 0.32
      vel = dx * 0.32
    }
    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return
      dragging = false
      try {
        canvas.releasePointerCapture(e.pointerId)
      } catch {
        /* pointer already released */
      }
      // Tap (not drag) → nearest city within 22px
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY)
      if (dist < 6 && citiesScreen.length > 0) {
        const rect = canvas.getBoundingClientRect()
        const px = e.clientX - rect.left
        const py = e.clientY - rect.top
        let best: { id: string; d: number } | null = null
        for (const c of citiesScreen) {
          const d = Math.hypot(c.x - px, c.y - py)
          if (d < 26 && (!best || d < best.d)) best = { id: c.id, d }
        }
        if (best) {
          selectedRef.current = best.id
          onSelectRef.current?.(best.id)
        }
      }
      // Resume auto-spin after a rest
      setTimeout(() => {
        autoSpin = true
      }, 2600)
    }
    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointercancel', onPointerUp)

    /* ---- Glow sprites per AQI category ---- */
    const glowSprites = new Map<string, HTMLCanvasElement>()
    const glowFor = (color: string): HTMLCanvasElement => {
      let s = glowSprites.get(color)
      if (s) return s
      s = document.createElement('canvas')
      s.width = 64
      s.height = 64
      const g = s.getContext('2d')
      if (g) {
        const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30)
        grad.addColorStop(0, `rgba(255,255,255,0.95)`)
        grad.addColorStop(0.25, `rgba(${hexToRgb(color).join(',')},0.85)`)
        grad.addColorStop(1, `rgba(${hexToRgb(color).join(',')},0)`)
        g.fillStyle = grad
        g.fillRect(0, 0, 64, 64)
      }
      glowSprites.set(color, s)
      return s
    }

    let raf = 0
    const t0 = performance.now()

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw)
      if (!visibleRef.current || document.hidden) return
      const t = (now - t0) / 1000

      if (!dragging) {
        baseRot += vel
        vel *= 0.94
        if (Math.abs(vel) < 0.005) vel = 0
      }
      /* Sway rotation: India-centred gentle swing (never spins away) */
      const targetAmp = autoSpin && !dragging ? 1 : 0
      swayAmp += (targetAmp - swayAmp) * 0.02
      const rot = baseRot + Math.sin(t * 0.22) * 13 * swayAmp

      ctx.clearRect(0, 0, w, h)
      const cx = w / 2
      const cy = h / 2
      const R = Math.min(w, h) / 2 - 18

      /* Atmosphere glow */
      const atmo = ctx.createRadialGradient(cx, cy, R * 0.82, cx, cy, R * 1.22)
      atmo.addColorStop(0, 'rgba(45, 212, 191, 0.0)')
      atmo.addColorStop(0.62, 'rgba(45, 212, 191, 0.10)')
      atmo.addColorStop(1, 'rgba(45, 212, 191, 0.0)')
      ctx.fillStyle = atmo
      ctx.beginPath()
      ctx.arc(cx, cy, R * 1.25, 0, Math.PI * 2)
      ctx.fill()

      /* Sphere base */
      const base = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R)
      base.addColorStop(0, 'rgba(20, 32, 56, 0.95)')
      base.addColorStop(0.7, 'rgba(8, 14, 28, 0.95)')
      base.addColorStop(1, 'rgba(4, 8, 18, 0.98)')
      ctx.fillStyle = base
      ctx.beginPath()
      ctx.arc(cx, cy, R, 0, Math.PI * 2)
      ctx.fill()

      /* Limb ring */
      ctx.strokeStyle = 'rgba(120, 190, 220, 0.25)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(cx, cy, R, 0, Math.PI * 2)
      ctx.stroke()

      /* Grid dots */
      for (const [lat, lon] of GRID_DOTS) {
        const p = project(lat, lon, rot)
        if (p.z < -0.05) continue
        const alpha = 0.05 + 0.16 * smoothstep(-0.05, 0.35, p.z)
        ctx.fillStyle = `rgba(148, 190, 225, ${alpha.toFixed(3)})`
        const size = p.z > 0.25 ? 1.4 : 1
        ctx.fillRect(cx + p.x * R - size / 2, cy - p.y * R - size / 2, size, size)
      }

      /* India dot cloud */
      for (const [lat, lon] of INDIA_DOTS) {
        const p = project(lat, lon, rot)
        if (p.z < 0.02) continue
        const alpha = 0.18 + 0.5 * smoothstep(0.02, 0.5, p.z)
        ctx.fillStyle = `rgba(94, 234, 212, ${alpha.toFixed(3)})`
        const size = p.z > 0.3 ? 2 : 1.5
        ctx.fillRect(cx + p.x * R - size / 2, cy - p.y * R - size / 2, size, size)
      }

      /* Great-circle arcs from the selected city to the big metros */
      const selId = selectedRef.current ?? 'delhi'
      const hubs = ['mumbai', 'kolkata', 'chennai', 'bengaluru', 'hyderabad']
      const sel = CITIES.find((c) => c.id === selId) ?? CITIES[0]
      const aqiNow = aqiByIdRef.current.get(sel.id) ?? null
      const selColor = getAqiCategory(aqiNow).color
      for (const hubId of hubs) {
        if (hubId === sel.id) continue
        const hub = CITIES.find((c) => c.id === hubId)
        if (!hub) continue
        const hubAqi = aqiByIdRef.current.get(hub.id) ?? null
        const hubColor = getAqiCategory(hubAqi).color
        ctx.beginPath()
        ctx.strokeStyle = `rgba(${hexToRgb(selColor).join(',')}, ${0.14 + 0.1 * smoothstep(0.1, 0.6, Math.sin(t * 0.9 + hubId.length))})`
        ctx.lineWidth = 1.2
        let started = false
        for (let i = 0; i <= 20; i++) {
          const f = i / 20
          const lat = sel.lat + (hub.lat - sel.lat) * f
          const lon = sel.lon + (hub.lon - sel.lon) * f
          const lift = 1 + 0.16 * Math.sin(Math.PI * f)
          const p = project(lat, lon, rot)
          if (p.z < 0.05) {
            started = false
            continue
          }
          const x = cx + p.x * R * lift
          const y = cy - p.y * R * lift
          if (!started) {
            ctx.moveTo(x, y)
            started = true
          } else {
            ctx.lineTo(x, y)
          }
        }
        ctx.stroke()
        // hub-side spark
        const hp = project(hub.lat, hub.lon, rot)
        if (hp.z > 0.05) {
          ctx.fillStyle = `rgba(${hexToRgb(hubColor).join(',')},0.9)`
          ctx.beginPath()
          ctx.arc(cx + hp.x * R, cy - hp.y * R, 1.6, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      /* Live city nodes */
      citiesScreen.length = 0
      const pulse = (Math.sin(t * 2.4) + 1) / 2
      for (const c of citiesRef.current) {
        const p = project(c.lat, c.lon, rot)
        if (p.z < 0.06) continue
        const x = cx + p.x * R
        const y = cy - p.y * R
        citiesScreen.push({ id: c.id, x, y })
        const aqiVal = aqiByIdRef.current.get(c.id) ?? null
        const cat = getAqiCategory(aqiVal)
        const rgb = hexToRgb(cat.color)
        const isSel = c.id === selId
        const scale = 0.55 + 0.45 * smoothstep(0.06, 0.55, p.z)
        const radius = (isSel ? 4 : 2.6) * (0.8 + 0.5 * scale)

        // glow sprite
        const glowSize = radius * (isSel ? 10 : 6) * (0.85 + 0.3 * pulse)
        ctx.globalAlpha = (0.5 + 0.5 * smoothstep(0.06, 0.5, p.z)) * (isSel ? 1 : 0.8)
        ctx.drawImage(glowFor(cat.color), x - glowSize / 2, y - glowSize / 2, glowSize, glowSize)
        ctx.globalAlpha = 1

        // core dot
        ctx.fillStyle = `rgba(${rgb.join(',')},1)`
        ctx.beginPath()
        ctx.arc(x, y, radius, 0, Math.PI * 2)
        ctx.fill()

        // pulse ring (only for the selected city + high AQI cities)
        if (isSel || (aqiVal !== null && aqiVal >= 300)) {
          const ringR = radius + 3 + pulse * 9
          ctx.strokeStyle = `rgba(${rgb.join(',')},${(0.65 * (1 - pulse)).toFixed(3)})`
          ctx.lineWidth = 1.4
          ctx.beginPath()
          ctx.arc(x, y, ringR, 0, Math.PI * 2)
          ctx.stroke()
        }

        // label the selected city + biggest metros on the front side
        const labelWorthy =
          isSel || (['delhi', 'mumbai', 'kolkata', 'chennai'].includes(c.id) && p.z > 0.55)
        if (labelWorthy) {
          const label = aqiVal !== null ? `${c.label} ${aqiVal}` : c.label
          ctx.font = '700 10px system-ui, sans-serif'
          const tw = ctx.measureText(label).width
          const lx = Math.min(Math.max(x + 7, tw / 2 + 2), w - tw / 2 - 2)
          ctx.fillStyle = 'rgba(5, 9, 18, 0.72)'
          ctx.beginPath()
          ctx.roundRect(lx - tw / 2 - 4, y - 16, tw + 8, 14, 7)
          ctx.fill()
          ctx.strokeStyle = `rgba(${rgb.join(',')},0.45)`
          ctx.lineWidth = 1
          ctx.stroke()
          ctx.fillStyle = `rgba(235, 248, 255, 0.95)`
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(label, lx, y - 9)
          ctx.textAlign = 'left'
          ctx.textBaseline = 'alphabetic'
        }
      }

      /* Orbit ring + satellite (sci-fi garnish) */
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(t * 0.12)
      ctx.strokeStyle = 'rgba(148, 200, 235, 0.13)'
      ctx.lineWidth = 1
      ctx.setLineDash([4, 7])
      ctx.beginPath()
      ctx.ellipse(0, 0, R * 1.16, R * 0.34, 0.3, 0, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])
      const oa = t * 1.4
      const ox = Math.cos(oa) * R * 1.16
      const oy = Math.sin(oa) * R * 0.34
      const oRot = 0.3
      const sX = ox * Math.cos(oRot) - oy * Math.sin(oRot)
      const sY = ox * Math.sin(oRot) + oy * Math.cos(oRot)
      ctx.fillStyle = 'rgba(126, 240, 224, 0.95)'
      ctx.shadowColor = 'rgba(126, 240, 224, 0.9)'
      ctx.shadowBlur = 8
      ctx.beginPath()
      ctx.arc(sX, sY, 2.4, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.restore()
    }

    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointercancel', onPointerUp)
    }
  }, [height])

  return (
    <div ref={wrapRef} className="relative w-full select-none" style={{ height }}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
        aria-label="3D India AQI globe"
      />
    </div>
  )
}
