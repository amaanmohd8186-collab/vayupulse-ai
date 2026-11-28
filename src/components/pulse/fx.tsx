'use client'

// VayuPulse AI — signature FX layer: aurora background with live particle
// field (canvas), 3D tilt cards with glare, LIVE badge, animated counters.

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { motion, useMotionValue, useSpring, type MotionValue } from 'framer-motion'
import { cn } from '@/lib/utils'

/* ------------------------------------------------------------------ */
/* Aurora background: animated nebula blobs + AQI-tinted particle field */
/* ------------------------------------------------------------------ */

interface AuroraBackgroundProps {
  accent?: string // AQI category color
}

function ParticleField({ accent }: { accent: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const accentRef = useRef(accent)

  useEffect(() => {
    accentRef.current = accent
  }, [accent])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    let w = 0
    let h = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    interface P {
      x: number
      y: number
      r: number
      vx: number
      vy: number
      a: number
      hueShift: number
    }
    let particles: P[] = []

    const resize = () => {
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.min(90, Math.floor((w * h) / 16000))
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.6 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 0.14,
        vy: -0.06 - Math.random() * 0.22,
        a: 0.12 + Math.random() * 0.4,
        hueShift: Math.random(),
      }))
    }

    const hexToRgb = (hex: string): [number, number, number] => {
      const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
      return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [45, 212, 191]
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      const [r0, g0, b0] = hexToRgb(accentRef.current)
      for (const p of particles) {
        p.x += p.vx
        p.y += p.vy
        if (p.y < -8) {
          p.y = h + 6
          p.x = Math.random() * w
        }
        if (p.x < -8) p.x = w + 6
        if (p.x > w + 8) p.x = -6
        const glow = p.hueShift > 0.6
        const cr = glow ? r0 : Math.round(r0 * 0.55 + 110 * 0.45)
        const cg = glow ? g0 : Math.round(g0 * 0.55 + 170 * 0.45)
        const cb = glow ? b0 : Math.round(b0 * 0.55 + 255 * 0.45)
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${p.a})`
        ctx.shadowColor = `rgba(${cr}, ${cg}, ${cb}, 0.8)`
        ctx.shadowBlur = 6 + p.r * 3
        ctx.fill()
        ctx.shadowBlur = 0
      }
      raf = requestAnimationFrame(draw)
    }

    resize()
    window.addEventListener('resize', resize)
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
}

export function AuroraBackground({ accent = '#2dd4bf' }: AuroraBackgroundProps) {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {/* Deep space base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 90% at 50% -20%, #0a1526 0%, #060a14 46%, #04070d 100%)',
        }}
      />
      {/* Aurora nebulae */}
      <div
        className="aurora-blob"
        style={
          {
            top: '-18%',
            left: '-12%',
            width: '56vw',
            height: '56vw',
            background: `radial-gradient(circle, ${accent}26 0%, transparent 68%)`,
            animationDuration: '34s',
          } as CSSProperties
        }
      />
      <div
        className="aurora-blob"
        style={
          {
            top: '12%',
            right: '-18%',
            width: '50vw',
            height: '50vw',
            background: 'radial-gradient(circle, rgba(96, 130, 255, 0.13) 0%, transparent 70%)',
            animationDuration: '42s',
            animationDelay: '-9s',
          } as CSSProperties
        }
      />
      <div
        className="aurora-blob"
        style={
          {
            bottom: '-22%',
            left: '16%',
            width: '46vw',
            height: '46vw',
            background: `radial-gradient(circle, ${accent}1d 0%, transparent 70%)`,
            animationDuration: '38s',
            animationDelay: '-17s',
          } as CSSProperties
        }
      />
      {/* Perspective floor grid + particles */}
      <div className="star-field" />
      <div className="perspective-grid" />
      <ParticleField accent={accent} />
      {/* Vignette */}
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(120% 100% at 50% 50%, transparent 55%, rgba(2, 4, 9, 0.7) 100%)' }}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* TiltCard: pointer-tracked 3D tilt + moving glare                   */
/* ------------------------------------------------------------------ */

interface TiltCardProps {
  children: ReactNode
  className?: string
  maxDeg?: number
  glare?: boolean
  style?: CSSProperties
}

export function TiltCard({ children, className, maxDeg = 7, glare = true, style }: TiltCardProps) {
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const gx = useMotionValue(50)
  const gy = useMotionValue(50)
  const srx = useSpring(rx, { stiffness: 260, damping: 24 })
  const sry = useSpring(ry, { stiffness: 260, damping: 24 })
  const sgx = useSpring(gx, { stiffness: 400, damping: 40 })
  const sgy = useSpring(gy, { stiffness: 400, damping: 40 })

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    ry.set((px - 0.5) * 2 * maxDeg)
    rx.set(-(py - 0.5) * 2 * maxDeg)
    gx.set(px * 100)
    gy.set(py * 100)
  }
  const onPointerLeave = () => {
    rx.set(0)
    ry.set(0)
    gx.set(50)
    gy.set(50)
  }

  return (
    <div className="tilt-scene" style={style}>
      <motion.div
        className={cn('tilt-inner relative', className)}
        style={{ rotateX: srx as MotionValue<number>, rotateY: sry as MotionValue<number> }}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        whileTap={{ scale: 0.985 }}
      >
        {children}
        {glare && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
            style={{
              background: 'radial-gradient(420px circle at var(--gx) var(--gy), rgba(255,255,255,0.09), transparent 65%)',
              // @ts-expect-error MotionValues render as CSS values
              '--gx': sgx,
              '--gy': sgy,
            }}
          />
        )}
      </motion.div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* LiveBadge: pulsing LIVE indicator with clock                        */
/* ------------------------------------------------------------------ */

export function LiveBadge({ label, time, className }: { label: string; time?: string; className?: string }) {
  return (
    <span className={cn('glass-chip inline-flex items-center gap-2 px-2.5 py-1 text-[11px] font-semibold', className)}>
      <span className="ping-dot relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
      <span className="tracking-wider text-emerald-300">{label}</span>
      {time && <span className="text-slate-400 tabular-nums">{time}</span>}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* Counter: spring-animated number                                     */
/* ------------------------------------------------------------------ */

export function Counter({
  value,
  className,
  duration = 1.4,
}: {
  value: number
  className?: string
  duration?: number
}) {
  const spring = useSpring(0, { stiffness: 55, damping: 18, duration: duration * 1000 })
  useEffect(() => {
    spring.set(value)
  }, [value, spring])
  const display = useMotionValue(0)
  useEffect(() => {
    const unsub = spring.on('change', (v) => display.set(Math.round(v)))
    return unsub
  }, [spring, display])
  return <motion.span className={cn('tabular-nums', className)}>{display}</motion.span>
}

/* ------------------------------------------------------------------ */
/* Section heading with neon kicker                                    */
/* ------------------------------------------------------------------ */

export function SectionHeading({
  kicker,
  title,
  sub,
  icon,
  action,
}: {
  kicker: string
  title: string
  sub?: string
  icon?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div className="min-w-0">
        <div className="mb-0.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-teal-300/90">
          {icon}
          {kicker}
        </div>
        <h2 className="truncate text-lg font-bold text-slate-100 sm:text-xl">{title}</h2>
        {sub && <p className="mt-0.5 line-clamp-2 text-xs text-slate-400">{sub}</p>}
      </div>
      {action}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Skeleton block with shimmer                                         */
/* ------------------------------------------------------------------ */

export function ShimmerBlock({ className }: { className?: string }) {
  return <div className={cn('shimmer rounded-2xl bg-white/[0.05]', className)} />
}
