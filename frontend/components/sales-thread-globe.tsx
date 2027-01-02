"use client"

import { useEffect, useRef } from "react"
import {
  BarChart3,
  Calendar,
  Crown,
  Database,
  Mail,
  MessageSquare,
  Mic,
  Target,
  Workflow,
  Zap,
} from "lucide-react"

const INNER_RING = [
  { label: "AI Voice", icon: Mic, angle: 0 },
  { label: "AI Email", icon: Mail, angle: 90 },
  { label: "AI Sales", icon: Zap, angle: 180 },
  { label: "AI CRM", icon: Database, angle: 270 },
]

const OUTER_RING = [
  { label: "AI CEO", icon: Crown, angle: 20 },
  { label: "Leads", icon: Target, angle: 80 },
  { label: "WhatsApp", icon: MessageSquare, angle: 140 },
  { label: "Calendar", icon: Calendar, angle: 200 },
  { label: "Workflow", icon: Workflow, angle: 260 },
  { label: "Analytics", icon: BarChart3, angle: 320 },
]

const SALES_PINS = [
  { x: 38, y: 42, region: "USA", delay: "0s" },
  { x: 54, y: 34, region: "UK", delay: "0.4s" },
  { x: 68, y: 46, region: "UAE", delay: "0.8s" },
  { x: 78, y: 50, region: "India", delay: "1.1s" },
  { x: 92, y: 40, region: "Japan", delay: "1.5s" },
  { x: 46, y: 70, region: "Brazil", delay: "0.6s" },
  { x: 94, y: 72, region: "Australia", delay: "1.8s" },
]

interface ThreadSpec {
  agentIndex: number
  isOuter: boolean
  isSalesRed: boolean
  earthAngle: number
  earthRadiusFrac: number
  curveOffset: number
  phase: number
  speed: number
  width: number
  alpha: number
}

function deterministicRand(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

export interface SalesThreadGlobeProps {
  /** "showcase" = 420+ demo threads on landing page; "live" = grows dynamically from tenant CRM/sales */
  mode?: "showcase" | "live"
  totalLeads?: number
  totalDeals?: number
  totalRevenue?: number
  activeWorkflows?: number
  isOwner?: boolean
  compact?: boolean
}

export function SalesThreadGlobe({
  mode = "showcase",
  totalLeads = 0,
  totalDeals = 0,
  totalRevenue = 0,
  activeWorkflows = 0,
  isOwner = false,
  compact = false,
}: SalesThreadGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  // Compute how many threads are plugged into the Earth right now
  const liveSalesThreads =
    mode === "showcase"
      ? 220 // rich glowing crimson-red sales wires in demo
      : Math.min(260, totalDeals * 18 + Math.floor(totalRevenue / 250) + (totalLeads > 0 ? Math.min(80, totalLeads * 6) : 0))

  const liveNeuralThreads =
    mode === "showcase"
      ? 260 // dense violet/gold neural data wires in demo
      : Math.min(260, 20 + activeWorkflows * 16 + totalLeads * 4)

  const totalThreads = liveSalesThreads + liveNeuralThreads

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const isMobileViewport = typeof window !== "undefined" && window.innerWidth < 640
    const neuralCap = isMobileViewport ? Math.min(liveNeuralThreads, 90) : liveNeuralThreads
    const salesCap = isMobileViewport ? Math.min(liveSalesThreads, 90) : liveSalesThreads

    const rand = deterministicRand(mode === "showcase" ? 202607 : 881179 + totalThreads)
    const threads: ThreadSpec[] = []

    // Build ultra-fine fiber-optic neural threads connecting ALL 10 orbiting agents to Earth
    for (let i = 0; i < neuralCap; i++) {
      const isOuter = i % 10 >= 4
      const agentIndex = isOuter ? i % OUTER_RING.length : i % INNER_RING.length
      threads.push({
        agentIndex,
        isOuter,
        isSalesRed: false,
        earthAngle: rand() * Math.PI * 2,
        earthRadiusFrac: 0.35 + rand() * 0.58,
        curveOffset: (rand() - 0.5) * 95,
        phase: rand(),
        speed: 0.002 + rand() * 0.0045,
        width: 0.55 + rand() * 0.65,
        alpha: 0.14 + rand() * 0.28,
      })
    }

    // Build glowing RED sales-capture threads plugging global deals straight into each AI Agent
    for (let i = 0; i < salesCap; i++) {
      const isOuter = i % 5 !== 0
      const agentIndex = isOuter ? i % OUTER_RING.length : i % INNER_RING.length
      threads.push({
        agentIndex,
        isOuter,
        isSalesRed: true,
        earthAngle: rand() * Math.PI * 2,
        earthRadiusFrac: 0.28 + rand() * 0.66,
        curveOffset: (rand() - 0.5) * 110,
        phase: rand(),
        speed: 0.0032 + rand() * 0.006,
        width: 0.65 + rand() * 0.85,
        alpha: 0.22 + rand() * 0.42,
      })
    }

    let rafId = 0
    let isVisible = true
    const start = performance.now()
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches

    function draw(now: number) {
      if (!canvas || !ctx || !isVisible) return
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, isMobileViewport ? 1.25 : 1.75)
      const w = Math.max(100, rect.width)
      const h = Math.max(100, rect.height)
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)

      const cx = w / 2
      const cy = h / 2
      const outerR = Math.min(w, h) * 0.475
      const innerR = Math.min(w, h) * 0.295
      const globeR = Math.min(w, h) * 0.16
      const elapsedSec = prefersReduced ? 0 : (now - start) / 1000

      // Match silky-smooth CSS wheel-orbit (18s CW) and wheel-orbit-reverse (24s CCW)
      const innerSpin = (elapsedSec / 18) * Math.PI * 2
      const outerSpin = -(elapsedSec / 24) * Math.PI * 2

      // Precompute live agent node coordinates
      const innerPts = INNER_RING.map((item) => {
        const a = (item.angle * Math.PI) / 180 + innerSpin
        return { x: cx + Math.cos(a) * innerR, y: cy + Math.sin(a) * innerR }
      })
      const outerPts = OUTER_RING.map((item) => {
        const a = (item.angle * Math.PI) / 180 + outerSpin
        return { x: cx + Math.cos(a) * outerR, y: cy + Math.sin(a) * outerR }
      })

      ctx.lineCap = "round"

      for (let i = 0; i < threads.length; i++) {
        const th = threads[i]
        const target = th.isOuter ? outerPts[th.agentIndex] : innerPts[th.agentIndex]
        const ea = th.earthAngle + elapsedSec * 0.22
        const ex = cx + Math.cos(ea) * globeR * th.earthRadiusFrac
        const ey = cy + Math.sin(ea) * globeR * th.earthRadiusFrac

        const mx = (ex + target.x) * 0.5
        const my = (ey + target.y) * 0.5
        const dx = target.x - ex
        const dy = target.y - ey
        const len = Math.hypot(dx, dy) || 1
        const nx = -dy / len
        const ny = dx / len
        const cpx = mx + nx * th.curveOffset * (w / 520)
        const cpy = my + ny * th.curveOffset * (w / 520)

        ctx.beginPath()
        ctx.moveTo(ex, ey)
        ctx.quadraticCurveTo(cpx, cpy, target.x, target.y)
        if (th.isSalesRed) {
          ctx.strokeStyle = `rgba(255, 36, 80, ${th.alpha.toFixed(3)})`
        } else {
          ctx.strokeStyle =
            i % 4 === 0
              ? `rgba(217, 119, 6, ${(th.alpha * 1.15).toFixed(3)})`
              : `rgba(124, 58, 237, ${(th.alpha * 1.25).toFixed(3)})`
        }
        ctx.lineWidth = th.width
        ctx.stroke()

        // Traveling glowing packet spark on every 3rd thread for crisp faster 60fps streams
        if (!prefersReduced && i % 3 === 0) {
          const t = (th.phase + elapsedSec * th.speed * 150) % 1
          const mt = 1 - t
          const sx = mt * mt * ex + 2 * mt * t * cpx + t * t * target.x
          const sy = mt * mt * ey + 2 * mt * t * cpy + t * t * target.y
          ctx.beginPath()
          ctx.arc(sx, sy, th.isSalesRed ? 2.3 : 1.6, 0, Math.PI * 2)
          ctx.fillStyle = th.isSalesRed ? "#FF6B8A" : "#FEF08A"
          ctx.fill()
        }
      }

      // Draw tiny glowing "plug socket" dots where threads attach to Earth
      for (let i = 0; i < Math.min(threads.length, 90); i += 2) {
        const th = threads[i]
        const ea = th.earthAngle + elapsedSec * 0.22
        const ex = cx + Math.cos(ea) * globeR * th.earthRadiusFrac
        const ey = cy + Math.sin(ea) * globeR * th.earthRadiusFrac
        ctx.beginPath()
        ctx.arc(ex, ey, th.isSalesRed ? 1.8 : 1.2, 0, Math.PI * 2)
        ctx.fillStyle = th.isSalesRed ? "rgba(255, 70, 110, 0.92)" : "rgba(254, 240, 138, 0.85)"
        ctx.fill()
      }

      if (!prefersReduced && isVisible) {
        rafId = requestAnimationFrame(draw)
      }
    }

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const vis = Boolean(entries[0]?.isIntersecting)
              if (vis && !isVisible) {
                isVisible = true
                rafId = requestAnimationFrame(draw)
              } else if (!vis && isVisible) {
                isVisible = false
                cancelAnimationFrame(rafId)
              }
            },
            { rootMargin: "120px" }
          )
        : null
    observer?.observe(canvas)

    rafId = requestAnimationFrame(draw)
    return () => {
      isVisible = false
      cancelAnimationFrame(rafId)
      observer?.disconnect()
    }
  }, [mode, liveNeuralThreads, liveSalesThreads, totalThreads])

  const sizeCls = compact
    ? "h-[310px] w-[310px] sm:h-[400px] sm:w-[400px]"
    : "h-[344px] w-[344px] sm:h-[540px] sm:w-[540px]"

  const outerRingCls = compact
    ? "h-[246px] w-[246px] sm:h-[380px] sm:w-[380px]"
    : "h-[272px] w-[272px] sm:h-[513px] sm:w-[513px]"

  const innerRingCls = compact
    ? "h-[164px] w-[164px] sm:h-[236px] sm:w-[236px]"
    : "h-[182px] w-[182px] sm:h-[318px] sm:w-[318px]"

  const globeCls = compact
    ? "h-24 w-24 sm:h-32 sm:w-32"
    : "h-28 w-28 sm:h-44 sm:w-44"

  return (
    <div className="flex flex-col items-center overflow-hidden px-2">
      <div className={`relative mx-auto flex ${sizeCls} items-center justify-center`}>
        {/* Ambient violet + crimson sales + gold halo (zero-lag radial gradient) */}
        <div
          className="pointer-events-none absolute inset-6 rounded-full opacity-75"
          style={{ background: "radial-gradient(circle, rgba(124,58,237,0.34) 0%, rgba(255,42,85,0.16) 45%, transparent 72%)" }}
          aria-hidden="true"
        />

        {/* Dual expanding golden/crimson sonar shockwaves */}
        <div className="globe-sonar-wave h-44 w-44 sm:h-56 sm:w-56" aria-hidden="true" />
        <div
          className="globe-sonar-wave h-44 w-44 sm:h-56 sm:w-56"
          style={{ animationDelay: "1.5s", borderColor: "rgba(255, 42, 85, 0.55)" }}
          aria-hidden="true"
        />

        {/* 60fps HTML5 Canvas: 400+ glowing purple/gold neural wires & RED sales threads */}
        <canvas
          ref={canvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full z-10"
          aria-hidden="true"
        />

        {/* Outer orbiting AI Agent ring */}
        <div className={`wheel-orbit-reverse absolute z-20 ${outerRingCls} rounded-full border border-dashed border-rose-400/35`}>
          {OUTER_RING.map((item) => {
            const Icon = item.icon
            const rad = (item.angle * Math.PI) / 180
            const x = Math.cos(rad) * 50 + 50
            const y = Math.sin(rad) * 50 + 50
            return (
              <div
                key={item.label}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                <div className="wheel-node-upright-reverse inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-white border border-rose-300/80 px-2 sm:px-3 py-1 sm:py-1.5 text-[9.5px] sm:text-[11px] font-bold text-[#1E0A5E] shadow-[0_10px_28px_rgba(255,42,85,0.28)] whitespace-nowrap">
                  <Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#6D28D9]" />
                  <span>{item.label}</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF2A55] shadow-[0_0_8px_#FF2A55]" />
                </div>
              </div>
            )
          })}
        </div>

        {/* Inner orbiting AI Agent ring */}
        <div className={`wheel-orbit absolute z-20 ${innerRingCls} rounded-full border border-purple-400/40`}>
          {INNER_RING.map((item) => {
            const Icon = item.icon
            const rad = (item.angle * Math.PI) / 180
            const x = Math.cos(rad) * 50 + 50
            const y = Math.sin(rad) * 50 + 50
            return (
              <div
                key={item.label}
                className="absolute -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                <div className="wheel-node-upright inline-flex items-center gap-1 rounded-full bg-[#120726] border border-amber-300/65 px-2 sm:px-2.5 py-1 text-[9px] sm:text-[10px] font-semibold text-white shadow-[0_8px_24px_rgba(250,204,21,0.28)] whitespace-nowrap">
                  <Icon className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-300" />
                  <span>{item.label}</span>
                </div>
              </div>
            )
          })}
        </div>

        {/* Center Rotating 3D World Globe */}
        <div className={`relative z-20 flex ${globeCls} flex-col items-center justify-center`}>
          <div className="relative h-full w-full overflow-hidden rounded-full bg-[radial-gradient(circle_at_35%_30%,#581C87_0%,#1E0A5E_52%,#070211_100%)] border-2 border-rose-400/70 shadow-[0_0_55px_rgba(124,58,237,0.7),0_0_32px_rgba(255,42,85,0.42),inset_0_0_28px_rgba(192,132,252,0.45)]">
            <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full opacity-35" aria-hidden="true">
              <ellipse cx="60" cy="60" rx="56" ry="20" fill="none" stroke="#E9D5FF" strokeWidth="0.7" />
              <ellipse cx="60" cy="60" rx="56" ry="40" fill="none" stroke="#E9D5FF" strokeWidth="0.6" />
              <ellipse cx="60" cy="60" rx="22" ry="56" fill="none" stroke="#FF6B8A" strokeWidth="0.65" />
              <ellipse cx="60" cy="60" rx="42" ry="56" fill="none" stroke="#E9D5FF" strokeWidth="0.6" />
              <line x1="4" y1="60" x2="116" y2="60" stroke="#FDE047" strokeWidth="0.7" />
              <line x1="60" y1="4" x2="60" y2="116" stroke="#E9D5FF" strokeWidth="0.6" />
            </svg>

            <div className="globe-drift absolute inset-y-0 left-0 flex w-[200%] items-center">
              {[0, 1].map((copy) => (
                <svg key={copy} viewBox="0 0 120 120" className="h-full w-1/2 shrink-0" aria-hidden="true">
                  <path d="M14 34c5-5 14-6 18-2 3 4 1 9-3 12-4 3-3 7 0 11 4 4 9 7 8 13-1 6-5 14-8 20-2 3-5 1-6-3-1-6-2-13-6-18-3-4-7-8-6-14 0-7 0-14 3-19z" fill="#C084FC" fillOpacity="0.68" />
                  <path d="M48 26c6-3 14-2 18 3 3 3 1 8-2 10 4 4 8 10 6 17-2 7-3 15-8 20-4 3-8 1-8-4 0-6-4-11-6-17-2-6-5-11-3-17 1-5 0-9 3-12z" fill="#E879F9" fillOpacity="0.62" />
                  <path d="M72 28c10-4 24-2 30 6 4 6 2 14-4 17-5 2-9 6-12 10-3 3-6 2-7-2-1-4-5-6-8-9-4-3-4-10-2-15 1-3 2-5 3-7z" fill="#A855F7" fillOpacity="0.7" />
                  <path d="M90 70c6-2 14 0 15 6 1 5-4 10-10 9-5 0-9-5-8-10 0-3 2-4 3-5z" fill="#FF6B8A" fillOpacity="0.6" />
                  {SALES_PINS.map((pin) => (
                    <g key={`${copy}-${pin.region}`}>
                      <circle cx={pin.x} cy={pin.y} r="3.4" fill="#FF2A55" fillOpacity="0.7" className="gold-pin-ring" style={{ animationDelay: pin.delay }} />
                      <circle cx={pin.x} cy={pin.y} r="2.1" fill="#FFE4E6" />
                    </g>
                  ))}
                </svg>
              ))}
            </div>
            <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_22%,rgba(255,255,255,0.45),transparent_42%)]" />
          </div>

          <span className="absolute -bottom-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#0B0617] border border-rose-400/75 px-3 py-1 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-rose-100 shadow-[0_8px_24px_rgba(255,42,85,0.38)] whitespace-nowrap">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF2A55]" />
            {mode === "showcase"
              ? `Demo / Simulated · ${totalThreads} Threads`
              : isOwner
              ? `Owner Live · ${totalThreads} Threads`
              : `${liveSalesThreads} Sales · ${totalThreads} Live`}
          </span>
        </div>
      </div>

      {/* Clear legend so users immediately understand the red sales threads vs neural threads */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-[11px]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-rose-500">
          <span className="h-0.5 w-5 rounded-full bg-[#FF2A55] shadow-[0_0_8px_#FF2A55]" />
          {mode === "showcase"
            ? `Simulated Demo: Sales Threads (${liveSalesThreads} Demo)`
            : `Red Threads: Your Live Sales & Leads (${liveSalesThreads})`}
        </span>
        <span className="inline-flex items-center gap-1.5 font-semibold text-purple-500">
          <span className="h-0.5 w-5 rounded-full bg-purple-400" />
          {mode === "showcase" ? `Simulated Neural Wiring (${liveNeuralThreads} Demo)` : `Neural Wiring (${liveNeuralThreads})`}
        </span>
      </div>
    </div>
  )
}
