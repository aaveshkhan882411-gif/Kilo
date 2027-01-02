"use client"

import { useEffect, useState } from "react"
import { AnimatePresence, motion } from "framer-motion"

const SESSION_KEY = "revpilot_logo_intro_seen_v12"
const INTRO_DURATION_MS = 7800

const METABALL_ORBS = [
  { x: -165, y: -115, size: 118, color: "#0EA5E9", delay: 0.0 },
  { x: 160, y: -125, size: 126, color: "#10B981", delay: 0.06 },
  { x: -195, y: 85, size: 112, color: "#34D399", delay: 0.09 },
  { x: 190, y: 95, size: 124, color: "#38BDF8", delay: 0.12 },
  { x: 0, y: -175, size: 108, color: "#FDE047", delay: 0.04 },
  { x: 0, y: 165, size: 116, color: "#0284C7", delay: 0.14 },
  { x: -95, y: 10, size: 96, color: "#FBBF24", delay: 0.02 },
  { x: 100, y: -10, size: 96, color: "#34D399", delay: 0.05 },
]

const COMPARE_BEATS = [
  {
    otherLabel: "Other AI Companies",
    otherText: "Only 1 Basic Chatbot",
    headline: "20 AI Agents",
    accent: "Working Together",
  },
  {
    otherLabel: "Traditional Agencies",
    otherText: "$1,500+ / mo · Slow Setup",
    headline: "1 Workspace",
    accent: "Starting at $79.20 / mo",
  },
  {
    otherLabel: "Manual Busywork",
    otherText: "Missed Leads & Dead Follow-Ups",
    headline: "Gmail · Scan",
    accent: "Voice · CRM · WhatsApp",
  },
  {
    otherLabel: "Zero Risk Start",
    otherText: "Hidden Walls Before Value",
    headline: "No-Login Scan",
    accent: "7-Day Refund Guarantee",
  },
]

/**
 * RevPilot v12 Reel-Inspired Liquid Metaball Opening Animation (60fps GPU, zero purple!):
 * - Phase 0 (0.0–0.85s): Matte Obsidian screen with 1 glowing Liquid-Gold dot pulsing at center.
 * - Phase 1 (0.85–1.85s): Dot morphs into a crisp rotating 4-lobe clover preloader.
 * - Phase 2 (1.85–2.95s): Gooey SVG metaball wave blooms outward in Cyan, Emerald & Gold.
 * - Phase 3 (2.95–7.8s): 3D holographic ²⁰R emblem pops in with ink-stroke RevPilot wordmark
 *   + clean frosted glass comparison showcase box.
 * - Replay anytime at: https://revpilothq.pages.dev/?intro=1
 */
export function LogoIntroSplash() {
  const [visible, setVisible] = useState(false)
  const [phase, setPhase] = useState<"dot" | "clover" | "wipe" | "reveal">("dot")
  const [beatIndex, setBeatIndex] = useState(-1)

  useEffect(() => {
    if (typeof window === "undefined") return
    try {
      const forceReplay = new URLSearchParams(window.location.search).get("intro") === "1"
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      if (reduced && !forceReplay) return
      if (!forceReplay && window.sessionStorage.getItem(SESSION_KEY) === "1") return
      window.sessionStorage.setItem(SESSION_KEY, "1")
    } catch {
      return
    }

    setVisible(true)
    setPhase("dot")
    setBeatIndex(-1)

    const tClover = window.setTimeout(() => setPhase("clover"), 700)
    const tWipe = window.setTimeout(() => setPhase("wipe"), 1650)
    const tReveal = window.setTimeout(() => {
      setPhase("reveal")
      setBeatIndex(0)
    }, 2700)
    const tB1 = window.setTimeout(() => setBeatIndex(1), 4000)
    const tB2 = window.setTimeout(() => setBeatIndex(2), 5250)
    const tB3 = window.setTimeout(() => setBeatIndex(3), 6500)
    const tEnd = window.setTimeout(() => setVisible(false), INTRO_DURATION_MS)

    return () => {
      window.clearTimeout(tClover)
      window.clearTimeout(tWipe)
      window.clearTimeout(tReveal)
      window.clearTimeout(tB1)
      window.clearTimeout(tB2)
      window.clearTimeout(tB3)
      window.clearTimeout(tEnd)
    }
  }, [])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="revpilot-v12-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-[#030812] px-5"
          aria-label="RevPilot 20R Opening Animation"
        >
          {/* SVG Gooey Metaball Filter */}
          <svg className="absolute h-0 w-0" aria-hidden="true">
            <defs>
              <filter id="rp-gooey">
                <feGaussianBlur in="SourceGraphic" stdDeviation="16" result="blur" />
                <feColorMatrix
                  in="blur"
                  mode="matrix"
                  values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -10"
                  result="goo"
                />
                <feComposite in="SourceGraphic" in2="goo" operator="atop" />
              </filter>
            </defs>
          </svg>

          {/* Moving Obsidian-Sapphire-Emerald ambient aura */}
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div
              className="absolute -top-32 -left-24 h-[520px] w-[520px] rounded-full opacity-55 blur-3xl"
              style={{
                background: "radial-gradient(circle, rgba(14,165,233,0.45) 0%, transparent 70%)",
              }}
            />
            <div
              className="absolute -bottom-32 -right-24 h-[560px] w-[560px] rounded-full opacity-50 blur-3xl"
              style={{
                background: "radial-gradient(circle, rgba(16,185,129,0.42) 0%, transparent 70%)",
              }}
            />
          </div>

          {/* Crisp Skip Button */}
          <button
            type="button"
            onClick={() => setVisible(false)}
            className="absolute right-5 top-5 z-50 rounded-full border border-cyan-200/25 bg-white/10 px-4 py-1.5 text-xs font-semibold text-cyan-50 backdrop-blur-md hover:bg-white/20 transition"
          >
            Skip →
          </button>

          {/* Phase 0: Single Glowing Liquid-Gold Dot */}
          <AnimatePresence>
            {phase === "dot" && (
              <motion.div
                key="intro-dot"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0.4, 1.35, 1.05], opacity: 1 }}
                exit={{ scale: 2.2, opacity: 0 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-20 h-9 w-9 rounded-full bg-gradient-to-br from-[#FEF08A] via-[#FACC15] to-[#F59E0B] shadow-[0_0_55px_rgba(250,204,21,0.95),0_0_110px_rgba(14,165,233,0.55)]"
              />
            )}
          </AnimatePresence>

          {/* Phase 1: Morphing 4-Lobe Rotating Clover Preloader */}
          <AnimatePresence>
            {phase === "clover" && (
              <motion.div
                key="intro-clover"
                initial={{ scale: 0.35, rotate: -90, opacity: 0 }}
                animate={{ scale: [0.35, 1.15, 1.0], rotate: 180, opacity: 1 }}
                exit={{ scale: 3.2, rotate: 320, opacity: 0 }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-20 h-28 w-28"
              >
                {[
                  { cls: "top-0 left-1/2 -translate-x-1/2", bg: "from-[#FEF08A] to-[#F59E0B]" },
                  { cls: "bottom-0 left-1/2 -translate-x-1/2", bg: "from-[#38BDF8] to-[#0284C7]" },
                  { cls: "left-0 top-1/2 -translate-y-1/2", bg: "from-[#34D399] to-[#047857]" },
                  { cls: "right-0 top-1/2 -translate-y-1/2", bg: "from-[#E0F2FE] to-[#0EA5E9]" },
                ].map((lobe, i) => (
                  <span
                    key={i}
                    className={`absolute h-14 w-14 rounded-full bg-gradient-to-br ${lobe.bg} ${lobe.cls} shadow-[0_0_32px_rgba(56,189,248,0.65)]`}
                  />
                ))}
                <span className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#030812] ring-2 ring-amber-200/80" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Phase 2: Liquid Metaball Gooey Fusion Wipe */}
          <AnimatePresence>
            {phase === "wipe" && (
              <motion.div
                key="intro-metaball"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
                style={{ filter: "url(#rp-gooey)" }}
              >
                {/* Central Expanding Gold-Cyan Core */}
                <motion.div
                  initial={{ scale: 0.3 }}
                  animate={{ scale: [0.3, 2.8, 12] }}
                  transition={{ duration: 1.05, ease: [0.65, 0, 0.35, 1] }}
                  className="h-32 w-32 rounded-full bg-gradient-to-tr from-[#FACC15] via-[#34D399] to-[#0EA5E9]"
                />
                {METABALL_ORBS.map((orb, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ x: 0, y: 0, scale: 0.25 }}
                    animate={{
                      x: [0, orb.x, orb.x * 3.8],
                      y: [0, orb.y, orb.y * 3.8],
                      scale: [0.25, 1.3, 0.85],
                    }}
                    transition={{
                      duration: 1.0,
                      delay: orb.delay,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="absolute rounded-full"
                    style={{
                      width: orb.size,
                      height: orb.size,
                      backgroundColor: orb.color,
                    }}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Phase 3: 3D Holographic ²⁰R Emblem Pop + Ink-Stroke Wordmark + Kinetic Showcase Box */}
          <AnimatePresence>
            {phase === "reveal" && (
              <motion.div
                key="intro-reveal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
                className="relative z-20 flex w-full max-w-2xl flex-col items-center gap-6 text-center"
              >
                {/* 3D Pop Emblem */}
                <motion.div
                  initial={{ scale: 0.45, rotateY: -38, rotateX: 16, y: 24 }}
                  animate={{ scale: 1, rotateY: 0, rotateX: 0, y: 0 }}
                  transition={{ type: "spring", stiffness: 210, damping: 16 }}
                  style={{ perspective: 900 }}
                  className="relative"
                >
                  <div className="absolute -inset-4 rounded-[34%] bg-gradient-to-tr from-[#0EA5E9]/45 via-[#10B981]/35 to-[#FACC15]/40 blur-2xl" />
                  <img
                    src="/revpilot-logo.jpg?v=11"
                    alt="RevPilot 20R AI Agents Emblem"
                    className="relative h-28 w-28 sm:h-36 sm:w-36 rounded-[24%] object-cover ring-2 ring-cyan-200/45 shadow-[0_24px_75px_rgba(14,165,233,0.48)]"
                  />
                </motion.div>

                {/* Wordmark + animated brush-stroke underline */}
                <div className="relative">
                  <motion.div
                    initial={{ y: 18, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.45, delay: 0.12 }}
                    className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white"
                  >
                    Rev
                    <span className="bg-gradient-to-r from-[#38BDF8] via-[#34D399] to-[#FDE047] bg-clip-text text-transparent">
                      Pilot
                    </span>
                  </motion.div>
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.55, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="mx-auto mt-2 h-1.5 w-44 origin-left rounded-full bg-gradient-to-r from-[#0EA5E9] via-[#10B981] to-[#FACC15] shadow-[0_0_20px_rgba(52,211,153,0.7)]"
                  />
                </div>

                {/* Spacious Glass Comparison Showcase Box */}
                <motion.div
                  initial={{ y: 26, opacity: 0, scale: 0.95 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  transition={{ duration: 0.48, delay: 0.22 }}
                  className="relative w-full overflow-hidden rounded-3xl border border-cyan-200/30 bg-slate-950/90 px-6 py-7 sm:px-10 sm:py-9 backdrop-blur-xl shadow-[0_28px_90px_rgba(14,165,233,0.32),inset_0_1px_0_rgba(255,255,255,0.22)]"
                >
                  <AnimatePresence mode="wait">
                    {beatIndex >= 0 && COMPARE_BEATS[beatIndex] && (
                      <motion.div
                        key={beatIndex}
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -14 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="space-y-2.5"
                      >
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-[11px] font-semibold text-slate-100">
                          <span className="line-through text-slate-300">{COMPARE_BEATS[beatIndex].otherLabel}:</span>
                          <span className="text-white">{COMPARE_BEATS[beatIndex].otherText}</span>
                        </div>
                        <div className="text-3xl sm:text-5xl font-black tracking-tight text-white drop-shadow-sm">
                          {COMPARE_BEATS[beatIndex].headline}
                        </div>
                        <div className="text-lg sm:text-2xl font-bold bg-gradient-to-r from-[#7DD3FC] via-[#6EE7B7] to-[#FDE047] bg-clip-text text-transparent">
                          {COMPARE_BEATS[beatIndex].accent}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
