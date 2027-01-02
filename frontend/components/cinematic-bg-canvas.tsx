"use client"

import { Bot, Cpu, TrendingUp, Zap } from "lucide-react"

/**
 * Ultra-lightweight GPU-composited background FX (zero heavy blur() repaints on mobile!):
 * - Crisp static radial-gradient aurora washes (zero GPU blur cost)
 * - Neural circuit SVG traces & floating AI margin nodes on desktop only
 */
export function CinematicBgCanvas() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* Zero-cost radial-gradient aurora washes replacing laggy blur-[110px] filters */}
      <div
        className="absolute top-[2%] -left-24 h-[480px] w-[480px] rounded-full opacity-55"
        style={{ background: "radial-gradient(circle, rgba(14,165,233,0.18) 0%, transparent 70%)" }}
      />
      <div
        className="absolute top-[28%] -right-24 h-[520px] w-[520px] rounded-full opacity-55"
        style={{ background: "radial-gradient(circle, rgba(16,185,129,0.16) 0%, transparent 70%)" }}
      />
      <div
        className="absolute top-[60%] -left-20 h-[500px] w-[500px] rounded-full opacity-50"
        style={{ background: "radial-gradient(circle, rgba(8,145,178,0.15) 0%, transparent 70%)" }}
      />
      <div
        className="absolute bottom-[6%] right-[-80px] h-[480px] w-[480px] rounded-full opacity-50"
        style={{ background: "radial-gradient(circle, rgba(245,158,11,0.14) 0%, transparent 70%)" }}
      />

      {/* Neural circuit SVG traces (desktop only so mobile scrolls at locked 60fps) */}
      <svg
        className="hidden md:block absolute inset-0 w-full h-full opacity-40"
        viewBox="0 0 1440 2200"
        preserveAspectRatio="none"
        fill="none"
      >
        <path d="M-20 260 L340 260 L480 420 L960 420 L1140 240 L1460 240" stroke="#38BDF8" strokeOpacity="0.22" strokeWidth="1.5" />
        <path d="M-20 260 L340 260 L480 420 L960 420 L1140 240 L1460 240" stroke="#0284C7" strokeWidth="2.5" className="packet-path" />
        <path d="M1460 920 L1080 920 L880 1120 L420 1120 L220 960 L-20 960" stroke="#34D399" strokeOpacity="0.22" strokeWidth="1.5" />
        <path d="M1460 920 L1080 920 L880 1120 L420 1120 L220 960 L-20 960" stroke="#10B981" strokeWidth="2.5" className="packet-path" style={{ animationDelay: "1.2s" }} />
        <path d="M-20 1580 L380 1580 L580 1420 L980 1420 L1180 1660 L1460 1660" stroke="#38BDF8" strokeOpacity="0.2" strokeWidth="1.5" />
        <path d="M-20 1580 L380 1580 L580 1420 L980 1420 L1180 1660 L1460 1660" stroke="#0891B2" strokeWidth="2.5" className="packet-path" style={{ animationDelay: "2.1s" }} />
      </svg>

      {/* Lightweight desktop margin nodes */}
      <div className="robot-float hidden xl:flex flex-col items-center gap-1 absolute top-[9%] left-6 opacity-50">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0284C7] to-[#0EA5E9] text-white shadow-lg">
          <Bot className="w-6 h-6" />
        </span>
        <span className="text-[9px] font-bold uppercase tracking-widest text-[#0369A1]">Agent 01</span>
      </div>
      <div className="robot-float hidden xl:flex flex-col items-center gap-1 absolute top-[22%] right-7 opacity-50" style={{ animationDelay: "1.1s" }}>
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#047857] to-[#10B981] text-white shadow-lg">
          <Cpu className="w-6 h-6" />
        </span>
        <span className="text-[9px] font-bold uppercase tracking-widest text-[#047857]">AI Core</span>
      </div>
      <div className="robot-float hidden xl:flex flex-col items-center gap-1 absolute top-[52%] left-7 opacity-50" style={{ animationDelay: "0.6s" }}>
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#061426] via-[#0284C7] to-[#10B981] text-white shadow-lg">
          <Zap className="w-5 h-5" />
        </span>
        <span className="text-[9px] font-bold uppercase tracking-widest text-[#0369A1]">Autopilot</span>
      </div>
      <div className="hidden xl:flex items-end gap-1.5 h-20 absolute top-[62%] right-8 opacity-50">
        {[35, 52, 68, 58, 84, 100].map((h, i) => (
          <span
            key={i}
            className="growth-bar w-2.5 rounded-t-md bg-gradient-to-t from-[#0284C7] via-[#10B981] to-[#FDE047]"
            style={{ height: `${h}%`, animationDelay: `${i * 0.22}s` }}
          />
        ))}
        <TrendingUp className="w-5 h-5 text-[#0284C7] mb-14 ml-1" />
      </div>
    </div>
  )
}
