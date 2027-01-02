"use client"

import { useEffect, useRef, useState } from "react"

interface AgentNode {
  label: string
  angle: number
  radius: number
  color: string
  speed: number
}

interface PulsePacket {
  from: number
  to: number
  progress: number
  speed: number
  color: string
}

const NODE_DEFS: AgentNode[] = [
  { label: "AI CEO", angle: 0.0, radius: 0.22, color: "#00f5ff", speed: 0.14 },
  { label: "Lead Intel", angle: 0.72, radius: 0.34, color: "#8b5cf6", speed: -0.11 },
  { label: "AI Sales", angle: 1.45, radius: 0.39, color: "#ec4899", speed: 0.09 },
  { label: "WhatsApp", angle: 2.15, radius: 0.31, color: "#10b981", speed: -0.13 },
  { label: "AI Email", angle: 2.85, radius: 0.42, color: "#3b82f6", speed: 0.1 },
  { label: "Calendar", angle: 3.55, radius: 0.29, color: "#00f5ff", speed: -0.12 },
  { label: "AI CRM", angle: 4.25, radius: 0.38, color: "#a855f7", speed: 0.08 },
  { label: "Workflow", angle: 4.95, radius: 0.33, color: "#f472b6", speed: -0.1 },
  { label: "Analytics", angle: 5.65, radius: 0.41, color: "#34d399", speed: 0.12 },
]

const CHATTER_EVENTS = [
  { from: "AI Lead Intel", to: "AI Sales", msg: "High-intent lead scored 96/100", color: "text-cyan-300" },
  { from: "AI Sales", to: "AI Email", msg: "Sending personalized USD pitch", color: "text-purple-300" },
  { from: "AI WhatsApp", to: "AI Calendar", msg: "Demo booked for tomorrow 11:00", color: "text-emerald-300" },
  { from: "AI Workflow", to: "AI CRM", msg: "Updated pipeline: +$1,999 deal", color: "text-pink-300" },
  { from: "AI CEO", to: "Orchestrator", msg: "All 20 agents synchronized", color: "text-cyan-200" },
]

const STAGES = [
  { id: "01", title: "DISCOVER", subtitle: "Scanning websites & capturing leads", glow: "rgba(0,245,255,0.22)" },
  { id: "02", title: "REASON", subtitle: "20 agents collaborating live", glow: "rgba(139,92,246,0.26)" },
  { id: "03", title: "EXECUTE", subtitle: "CRM, Email, WhatsApp & Calendar", glow: "rgba(236,72,153,0.22)" },
  { id: "04", title: "SCALE", subtitle: "Verified outcomes & revenue growth", glow: "rgba(16,185,129,0.22)" },
]

export function CinematicAIBg() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [scrollPct, setScrollPct] = useState(0)
  const [chatterIdx, setChatterIdx] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setChatterIdx((prev) => (prev + 1) % CHATTER_EVENTS.length)
    }, 3200)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      setScrollPct(Math.min(1, Math.max(0, window.scrollY / max)))
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let animId = 0
    let width = 0
    let height = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener("resize", resize)

    const stars = Array.from({ length: 70 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.6 + 0.4,
      a: Math.random() * 0.55 + 0.15,
    }))

    const packets: PulsePacket[] = Array.from({ length: 14 }, (_, i) => ({
      from: i % NODE_DEFS.length,
      to: (i + 2) % NODE_DEFS.length,
      progress: Math.random(),
      speed: 0.004 + Math.random() * 0.005,
      color: NODE_DEFS[i % NODE_DEFS.length].color,
    }))

    let t = 0
    const render = () => {
      const scrollRatio = Math.min(
        1,
        Math.max(0, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight))
      )

      ctx.clearRect(0, 0, width, height)

      // Ambient drifting stars
      for (const s of stars) {
        const py = ((s.y - scrollRatio * 0.18 + 1) % 1) * height
        ctx.fillStyle = `rgba(200, 230, 255, ${s.a})`
        ctx.beginPath()
        ctx.arc(s.x * width, py, s.r, 0, Math.PI * 2)
        ctx.fill()
      }

      // Dynamic camera center responding to scroll
      const cx = width * (0.5 + Math.sin(scrollRatio * Math.PI * 2) * 0.1)
      const cy = height * (0.48 + Math.cos(scrollRatio * Math.PI) * 0.08)
      const scale = Math.min(width, height) * (0.95 + scrollRatio * 0.25)

      // Compute orbiting agent positions
      const positions = NODE_DEFS.map((n, idx) => {
        const ang = n.angle + t * n.speed + scrollRatio * Math.PI * (idx % 2 === 0 ? 1.8 : -1.4)
        const rad = n.radius * scale * (1 + Math.sin(t * 0.6 + idx) * 0.06)
        return {
          x: cx + Math.cos(ang) * rad * 1.18,
          y: cy + Math.sin(ang) * rad * 0.78,
          label: n.label,
          color: n.color,
        }
      })

      // Glowing neural connections
      for (let i = 0; i < positions.length; i++) {
        for (let j = i + 1; j < positions.length; j++) {
          const a = positions[i]
          const b = positions[j]
          const dist = Math.hypot(a.x - b.x, a.y - b.y)
          if (dist < scale * 0.56) {
            const alpha = (1 - dist / (scale * 0.56)) * 0.26
            const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y)
            grad.addColorStop(0, `${a.color}${Math.round(alpha * 255).toString(16).padStart(2, "0")}`)
            grad.addColorStop(1, `${b.color}${Math.round(alpha * 255).toString(16).padStart(2, "0")}`)
            ctx.strokeStyle = grad
            ctx.lineWidth = 1.2
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.quadraticCurveTo(cx, cy, b.x, b.y)
            ctx.stroke()
          }
        }
      }

      // Live talking signal packets traveling between AI agents
      for (const p of packets) {
        if (!reducedMotion) {
          p.progress += p.speed
          if (p.progress >= 1) {
            p.progress = 0
            p.from = p.to
            p.to = (p.to + 1 + Math.floor(Math.random() * 4)) % positions.length
            p.color = NODE_DEFS[p.from].color
          }
        }
        const a = positions[p.from]
        const b = positions[p.to]
        const u = 1 - p.progress
        const px = u * u * a.x + 2 * u * p.progress * cx + p.progress * p.progress * b.x
        const py = u * u * a.y + 2 * u * p.progress * cy + p.progress * p.progress * b.y

        const glow = ctx.createRadialGradient(px, py, 0, px, py, 14)
        glow.addColorStop(0, p.color)
        glow.addColorStop(1, "rgba(0,0,0,0)")
        ctx.fillStyle = glow
        ctx.beginPath()
        ctx.arc(px, py, 14, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = "#ffffff"
        ctx.beginPath()
        ctx.arc(px, py, 2.4, 0, Math.PI * 2)
        ctx.fill()
      }

      // Draw central RevPilot core ring
      const coreR = 38 + Math.sin(t * 2) * 5
      const coreGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, coreR * 2.5)
      coreGrad.addColorStop(0, "rgba(0, 245, 255, 0.32)")
      coreGrad.addColorStop(0.5, "rgba(139, 92, 246, 0.14)")
      coreGrad.addColorStop(1, "rgba(0, 0, 0, 0)")
      ctx.fillStyle = coreGrad
      ctx.beginPath()
      ctx.arc(cx, cy, coreR * 2.5, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = "rgba(0, 245, 255, 0.35)"
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(cx, cy, coreR, 0, Math.PI * 2)
      ctx.stroke()

      // Draw labeled glowing agent nodes
      ctx.font = "600 10px system-ui, -apple-system, sans-serif"
      ctx.textAlign = "center"
      for (const node of positions) {
        const ng = ctx.createRadialGradient(node.x, node.y, 1, node.x, node.y, 24)
        ng.addColorStop(0, `${node.color}99`)
        ng.addColorStop(1, "rgba(0,0,0,0)")
        ctx.fillStyle = ng
        ctx.beginPath()
        ctx.arc(node.x, node.y, 24, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = node.color
        ctx.beginPath()
        ctx.arc(node.x, node.y, 4.5, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = "rgba(226, 232, 240, 0.72)"
        ctx.fillText(node.label, node.x, node.y - 11)
      }

      if (!reducedMotion) {
        t += 0.012
        animId = window.requestAnimationFrame(render)
      }
    }

    render()
    return () => {
      window.removeEventListener("resize", resize)
      window.cancelAnimationFrame(animId)
    }
  }, [])

  const stageIndex = Math.min(STAGES.length - 1, Math.floor(scrollPct * STAGES.length))
  const stage = STAGES[stageIndex]
  const chatter = CHATTER_EVENTS[chatterIdx]

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Dynamic scroll-shifting aurora backdrop */}
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(circle at ${20 + scrollPct * 60}% ${25 + Math.sin(scrollPct * Math.PI) * 35}%, ${stage.glow}, transparent 48%), radial-gradient(circle at ${82 - scrollPct * 55}% ${70 - scrollPct * 35}%, rgba(236,72,153,0.16), transparent 52%), #04040a`,
        }}
      />

      {/* Living 60fps AI Agent Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-85" />

      {/* Subtle cinematic vignette for crisp text readability */}
      <div
        className="absolute inset-0"
        style={{
          background: "radial-gradient(circle at center, transparent 15%, rgba(4,4,10,0.68) 100%)",
        }}
      />

      {/* Top neon scroll progress beam */}
      <div className="fixed top-0 left-0 right-0 h-[2px] z-50 bg-white/5">
        <div
          className="h-full transition-all duration-150"
          style={{
            width: `${Math.round(scrollPct * 100)}%`,
            background: "linear-gradient(90deg, #00f5ff, #8b5cf6, #ec4899, #10b981)",
          }}
        />
      </div>

      {/* Subtle floating live agent chatter HUD (desktop) */}
      <div className="hidden md:flex fixed bottom-5 left-5 z-40 glass rounded-2xl px-4 py-2.5 items-center gap-3 max-w-sm opacity-90">
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 pulse-dot shrink-0" />
        <div className="text-[11px] leading-tight">
          <div className="font-semibold text-white">
            {chatter.from} <span className="text-gray-400">→</span> {chatter.to}
          </div>
          <div className={chatter.color}>{chatter.msg}</div>
        </div>
      </div>

      {/* Subtle right-side scroll chapter indicator (desktop) */}
      <div className="hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-40 flex-col gap-3">
        {STAGES.map((s, idx) => (
          <div
            key={s.id}
            className={`text-right transition-all duration-300 ${
              idx === stageIndex ? "opacity-100 scale-105" : "opacity-35"
            }`}
          >
            <div className="text-[10px] font-bold tracking-widest text-cyan">{s.id} {s.title}</div>
            {idx === stageIndex && (
              <div className="text-[10px] text-gray-300 max-w-[140px]">{s.subtitle}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
