"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "framer-motion"
import { ArrowRight, Check, Globe, Mic, Play, Sparkles, Volume2, VolumeX } from "lucide-react"
import { FLAGSHIP_THEMES, FlagshipTheme, FlagshipThemeId } from "@/lib/flagshipThemes"
import { VoiceCommandAgent } from "@/components/voice-command-agent"
import { playStudioVoice, stopStudioVoice } from "@/lib/studioVoice"

type PanelTab = "scan" | "voice"

// Positioned strictly in open spotlight space around the centerpiece globe (never overlaps text/badges)
const PARTICLE_SLOTS = [
  { left: "30%", top: "14%", size: 46, rot: -22, delay: 0 },
  { left: "67%", top: "16%", size: 40, rot: 28, delay: 0.7 },
  { left: "31%", top: "76%", size: 48, rot: 14, delay: 1.3 },
  { left: "68%", top: "74%", size: 44, rot: -30, delay: 0.4 },
  { left: "48%", top: "10%", size: 22, rot: 45, delay: 1.8 },
  { left: "58%", top: "82%", size: 26, rot: -16, delay: 1.0 },
]

function AmbientParticles({ theme }: { theme: FlagshipTheme }) {
  const isLight = theme.mode === "light"
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-[4]" aria-hidden="true">
      {PARTICLE_SLOTS.map((p, i) => (
        <motion.div
          key={`${theme.id}-${i}`}
          initial={{ opacity: 0, scale: 0.55, y: 14 }}
          animate={{
            opacity: isLight ? 0.85 : 0.82,
            scale: 1,
            y: [0, i % 2 === 0 ? -15 : 13, 0],
            rotate: [p.rot, p.rot + (i % 2 === 0 ? 18 : -18), p.rot],
          }}
          exit={{ opacity: 0, scale: 0.45 }}
          transition={{
            opacity: { duration: 0.45 },
            scale: { duration: 0.5 },
            y: { duration: 5.4 + i * 0.65, repeat: Infinity, ease: "easeInOut", delay: p.delay },
            rotate: { duration: 9 + i * 1.1, repeat: Infinity, ease: "easeInOut", delay: p.delay },
          }}
          className="absolute hidden sm:flex items-center justify-center"
          style={{ left: p.left, top: p.top, width: `${p.size}px`, height: `${p.size}px` }}
        >
          {theme.particleKind === "royal" && (
            <span
              className="block w-[74%] h-[90%]"
              style={{
                background:
                  i % 2 === 0
                    ? "linear-gradient(145deg, #4C1D95 0%, #1E0A5E 58%, #9333EA 100%)"
                    : "linear-gradient(145deg, #3B0764 0%, #120526 58%, #FACC15 100%)",
                border: `1px solid ${i % 2 === 0 ? "rgba(192,132,252,0.75)" : "rgba(250,204,21,0.65)"}`,
                clipPath: "polygon(50% 0%, 96% 36%, 68% 100%, 10% 78%)",
                boxShadow:
                  i % 2 === 0
                    ? "0 16px 34px rgba(147,51,234,0.42)"
                    : "0 16px 34px rgba(250,204,21,0.28)",
              }}
            />
          )}
          {theme.particleKind === "torus" && (
            <span
              className="block w-full h-full rounded-full"
              style={{
                border: `${Math.max(5, Math.round(p.size * 0.22))}px solid ${theme.accent}`,
                boxShadow: `0 0 28px ${theme.accent}66, inset 0 0 10px rgba(0,0,0,0.45)`,
                transform: "perspective(200px) rotateX(48deg) rotateY(16deg)",
              }}
            />
          )}
          {theme.particleKind === "embers" && (
            <span
              className="block w-full h-full rounded-full"
              style={{
                background: `radial-gradient(circle at 32% 30%, #FFD5A8 0%, ${theme.accent} 48%, #4C0D00 100%)`,
                boxShadow: `0 0 34px ${theme.accent}77`,
              }}
            />
          )}
          {theme.particleKind === "crystals" && (
            <span
              className="block w-[78%] h-[78%]"
              style={{
                background:
                  "linear-gradient(135deg, rgba(255,255,255,0.92) 0%, rgba(165,204,240,0.65) 55%, rgba(110,152,196,0.4) 100%)",
                border: "1px solid rgba(255,255,255,0.85)",
                clipPath: "polygon(50% 0%, 92% 30%, 75% 100%, 20% 92%, 4% 38%)",
                boxShadow: "0 14px 28px rgba(30,64,104,0.18)",
              }}
            />
          )}
          {theme.particleKind === "petals" && (
            <span
              className="block w-[84%] h-[58%]"
              style={{
                background: "linear-gradient(135deg, #FFF5F7 0%, #F2BBC9 55%, #C97A90 100%)",
                borderRadius: "80% 18% 80% 18%",
                boxShadow: "0 10px 24px rgba(157,63,89,0.20)",
              }}
            />
          )}
          {theme.particleKind === "shards" && (
            <span
              className="block w-[72%] h-[92%]"
              style={{
                background: "linear-gradient(145deg, #1F1F23 0%, #09090B 62%, #443714 100%)",
                border: `1px solid ${theme.accent}88`,
                clipPath: "polygon(50% 0%, 96% 36%, 68% 100%, 10% 78%)",
                boxShadow: `0 18px 32px rgba(0,0,0,0.65), 0 0 18px ${theme.accent}33`,
              }}
            />
          )}
        </motion.div>
      ))}
    </div>
  )
}

export function FlagshipStage({
  activeId,
  onSelectTheme,
}: {
  activeId: FlagshipThemeId
  onSelectTheme: (id: FlagshipThemeId) => void
}) {
  const theme = FLAGSHIP_THEMES.find((t) => t.id === activeId) || FLAGSHIP_THEMES[0]
  const isLight = theme.mode === "light"

  const router = useRouter()
  const [panelTab, setPanelTab] = useState<PanelTab>("scan")
  const [scanUrl, setScanUrl] = useState("")
  const [speaking, setSpeaking] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)

  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const springX = useSpring(mx, { stiffness: 120, damping: 20 })
  const springY = useSpring(my, { stiffness: 120, damping: 20 })
  const rotateY = useTransform(springX, [-0.5, 0.5], [-12, 12])
  const rotateX = useTransform(springY, [-0.5, 0.5], [10, -10])
  const shiftX = useTransform(springX, [-0.5, 0.5], [-14, 14])
  const shiftY = useTransform(springY, [-0.5, 0.5], [-10, 10])

  const handlePointerMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!stageRef.current) return
      const r = stageRef.current.getBoundingClientRect()
      mx.set((e.clientX - r.left) / r.width - 0.5)
      my.set((e.clientY - r.top) / r.height - 0.5)
    },
    [mx, my]
  )

  const handlePointerLeave = useCallback(() => {
    mx.set(0)
    my.set(0)
  }, [mx, my])

  useEffect(() => {
    FLAGSHIP_THEMES.forEach((item) => {
      const img = new window.Image()
      img.src = item.globeImage
    })
    return () => {
      stopStudioVoice()
    }
  }, [])

  function toggleVoiceBrief() {
    if (speaking) {
      stopStudioVoice()
      setSpeaking(false)
      return
    }
    setSpeaking(true)
    void playStudioVoice({
      text: "Welcome to RevPilot. Twenty autonomous AI agents connect to your Gmail, scan any website in seconds, reply by voice in ten languages, and help close global revenue — starting at seventy-nine dollars twenty cents per month.",
      lang: "en",
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    })
  }

  return (
    <section
      ref={stageRef}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      className="relative w-full min-h-[calc(100svh-72px)] flex flex-col justify-between overflow-hidden px-4 sm:px-8 pt-4 pb-8 sm:pb-10 transition-colors duration-700"
      style={{
        backgroundColor: theme.bgBase,
        color: isLight ? "#1E0A5E" : "#FFFFFF",
      }}
    >
      {/* Dynamic breathing royal radial studio spotlight */}
      <motion.div
        key={`glow-${theme.id}`}
        initial={{ opacity: 0.4, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="spotlight-breathe pointer-events-none absolute inset-0 z-[1]"
        style={{ background: theme.bgGlow }}
        aria-hidden="true"
      />

      {/* Atmospheric vignette */}
      <div
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          background: isLight
            ? "radial-gradient(ellipse at center, transparent 48%, rgba(30,10,94,0.08) 100%)"
            : "radial-gradient(ellipse at center, transparent 40%, rgba(4,2,10,0.62) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Floating 3D perimeter objects matching each theme */}
      <AnimatePresence mode="wait">
        <AmbientParticles key={`particles-${theme.id}`} theme={theme} />
      </AnimatePresence>

      {/* Giant Edge-to-Edge Layered Watermark Wordmark BEHIND the 3D Globe */}
      <div
        className="pointer-events-none absolute inset-0 z-[3] flex items-start pt-[148px] sm:items-center sm:pt-0 justify-center overflow-hidden select-none"
        aria-hidden="true"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={`wm-${theme.id}`}
            initial={{ opacity: 0, scale: 1.07, letterSpacing: "0.24em" }}
            animate={{ opacity: 1, scale: 1, letterSpacing: "0.14em" }}
            exit={{ opacity: 0, scale: 0.94, letterSpacing: "0.08em" }}
            transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
            className="font-display watermark-drift font-black uppercase leading-none whitespace-nowrap"
            style={{
              fontSize: "clamp(4rem, 16.5vw, 15.5rem)",
              color: theme.watermarkColor,
            }}
          >
            {theme.watermark}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Main 3-column flagship stage */}
      <div className="relative z-10 max-w-7xl w-full mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-4 items-center my-auto pt-4 pb-6">
        {/* LEFT EDITORIAL INFO BLOCK */}
        <div className="lg:col-span-3 order-2 lg:order-1 text-center lg:text-left space-y-4 px-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`info-${theme.id}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-3"
            >
              <span
                className="font-mono-tech inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]"
                style={{
                  backgroundColor: theme.accentSoft,
                  color: theme.accentText,
                  border: `1px solid ${theme.accent}55`,
                }}
              >
                <Sparkles className="w-3 h-3" style={{ color: theme.id === "royal" ? "#FACC15" : theme.accent }} />
                {theme.eyebrow}
              </span>

              <h1
                className="font-display font-black uppercase leading-[1.03]"
                style={{ fontSize: "clamp(1.85rem, 3.1vw, 2.85rem)", letterSpacing: "-0.03em" }}
              >
                {theme.title}
              </h1>

              <p
                className="text-sm leading-relaxed max-w-xs mx-auto lg:mx-0"
                style={{ color: isLight ? "#334155" : "rgba(233,213,255,0.86)" }}
              >
                {theme.subtitle}
              </p>

              <p
                className="font-mono-tech text-[10.5px] font-medium uppercase tracking-[0.10em]"
                style={{ color: isLight ? "#475569" : "rgba(216,180,254,0.72)" }}
              >
                {theme.specLine}
              </p>

              <div
                className="h-px w-full max-w-[220px] mx-auto lg:mx-0"
                style={{ backgroundColor: isLight ? "rgba(30,10,94,0.14)" : "rgba(255,255,255,0.16)" }}
              />

              <div className="flex flex-col items-center lg:items-start">
                <span className="font-display text-3xl sm:text-[2.2rem] font-extrabold tracking-tight tabular-nums leading-none">
                  {theme.price}
                </span>
                <span
                  className="font-mono-tech text-[10.5px] font-medium mt-1.5"
                  style={{ color: isLight ? "#475569" : "rgba(216,180,254,0.78)" }}
                >
                  {theme.priceNote}
                </span>
              </div>

              <div className="pt-1 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <a
                  href="#demo-video"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold hover:opacity-80 transition"
                  style={{ color: theme.id === "royal" ? "#FDE047" : theme.accentText }}
                >
                  <Play className="w-3.5 h-3.5" style={{ color: theme.id === "royal" ? "#FACC15" : theme.accent }} />
                  <span>Watch 24s Demo</span>
                </a>
                <button
                  type="button"
                  onClick={toggleVoiceBrief}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition"
                  style={{
                    backgroundColor: isLight ? "rgba(30,10,94,0.06)" : "rgba(255,255,255,0.08)",
                    border: `1px solid ${isLight ? "rgba(30,10,94,0.14)" : "rgba(192,132,252,0.28)"}`,
                    color: isLight ? "#1E0A5E" : "#F3E8FF",
                  }}
                >
                  {speaking ? (
                    <VolumeX className="w-3.5 h-3.5" style={{ color: theme.accent }} />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" style={{ color: theme.accent }} />
                  )}
                  <span>{speaking ? "Stop Voice" : "Hear Intro"}</span>
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* CENTER PHOTOREALISTIC 3D STUDIO GLOBE */}
        <div
          className="lg:col-span-6 order-1 lg:order-2 flex items-center justify-center relative"
          style={{ perspective: "1200px" }}
        >
          {/* Dual counter-rotating 3D orbital halo rings */}
          <div
            className="orbital-ring-a pointer-events-none absolute w-[82%] max-w-[490px] aspect-square rounded-full"
            style={{
              border: `1px dashed ${theme.id === "royal" ? "rgba(250,204,21,0.45)" : `${theme.accent}52`}`,
              boxShadow: `0 0 75px ${theme.accent}2B`,
            }}
            aria-hidden="true"
          />
          <div
            className="orbital-ring-b pointer-events-none absolute w-[94%] max-w-[560px] aspect-square rounded-full"
            style={{
              border: `1px solid ${theme.accent}38`,
            }}
            aria-hidden="true"
          />

          <motion.div
            style={{ rotateX, rotateY, x: shiftX, y: shiftY }}
            className="relative w-[270px] sm:w-[375px] lg:w-[445px] xl:w-[480px] aspect-square flex items-center justify-center"
          >
            <div className="globe-levitate relative w-full h-full flex items-center justify-center">
              <AnimatePresence initial={false}>
                <motion.img
                  key={`globe-${theme.id}`}
                  src={theme.globeImage}
                  alt={`RevPilot ${theme.name} 3D AI sales globe`}
                  initial={{ opacity: 0, scale: 0.9, rotate: -4 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 1.06, rotate: 4 }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 w-full h-full object-contain select-none pointer-events-none"
                  style={{
                    filter: isLight
                      ? "drop-shadow(0 32px 48px rgba(30,10,94,0.18))"
                      : `drop-shadow(0 34px 62px rgba(0,0,0,0.78)) drop-shadow(0 0 48px ${theme.accent}42)`,
                  }}
                />
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* RIGHT COMPACT GLASS COMMAND DOCK */}
        <div className="lg:col-span-3 order-3 w-full max-w-md lg:max-w-none mx-auto">
          <div
            className="rounded-3xl p-4 sm:p-5 backdrop-blur-2xl shadow-2xl space-y-4 transition-colors duration-500"
            style={{
              backgroundColor: isLight ? "rgba(255,255,255,0.76)" : "rgba(18,8,38,0.62)",
              border: `1px solid ${isLight ? "rgba(30,10,94,0.12)" : "rgba(192,132,252,0.28)"}`,
              boxShadow: isLight
                ? "0 20px 50px rgba(30,10,94,0.10)"
                : "0 24px 64px rgba(0,0,0,0.60), 0 0 36px rgba(147,51,234,0.18)",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.18em]"
                style={{ color: isLight ? "#334155" : "rgba(233,213,255,0.84)" }}
              >
                Command Dock
              </span>
              <span
                className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: theme.accentSoft,
                  color: theme.accentText,
                }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full animate-pulse"
                  style={{ backgroundColor: theme.id === "royal" ? "#FACC15" : theme.accent }}
                />
                Live
              </span>
            </div>

            <div
              className="grid grid-cols-2 gap-1 p-1 rounded-2xl"
              style={{
                backgroundColor: isLight ? "rgba(30,10,94,0.06)" : "rgba(0,0,0,0.36)",
              }}
            >
              {(
                [
                  { id: "scan", label: "Site Scan" },
                  { id: "voice", label: "Ask AI" },
                ] as const
              ).map((tab) => {
                const active = panelTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPanelTab(tab.id)}
                    className="flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition"
                    style={{
                      backgroundColor: active
                        ? isLight
                          ? "#1E0A5E"
                          : "#FFFFFF"
                        : "transparent",
                      color: active
                        ? isLight
                          ? "#FFFFFF"
                          : "#1E0A5E"
                        : isLight
                        ? "#334155"
                        : "rgba(233,213,255,0.75)",
                    }}
                  >
                    {tab.id === "voice" && <Mic className="w-3.5 h-3.5" />}
                    <span>{tab.label}</span>
                  </button>
                )
              })}
            </div>

            {panelTab === "scan" && (
              <div className="space-y-3">
                <ul className="space-y-1.5 text-xs">
                  {theme.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2"
                      style={{ color: isLight ? "#1E293B" : "rgba(243,232,255,0.92)" }}
                    >
                      <Check
                        className="w-3.5 h-3.5 shrink-0"
                        style={{ color: theme.id === "royal" ? "#FACC15" : theme.accent }}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    const raw = scanUrl.trim()
                    if (!raw) {
                      router.push(theme.ctaHref)
                      return
                    }
                    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
                    router.push(`/analyze?url=${encodeURIComponent(normalized)}`)
                  }}
                  className="space-y-2 pt-0.5"
                >
                  <div
                    className="flex items-center gap-2 rounded-xl px-3 py-2 border transition"
                    style={{
                      backgroundColor: isLight ? "rgba(255,255,255,0.85)" : "rgba(0,0,0,0.34)",
                      borderColor: isLight ? "rgba(30,10,94,0.16)" : `${theme.accent}45`,
                    }}
                  >
                    <Globe
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: isLight ? "#475569" : theme.accentText }}
                    />
                    <input
                      type="text"
                      inputMode="url"
                      value={scanUrl}
                      onChange={(e) => setScanUrl(e.target.value)}
                      placeholder="yourwebsite.com (optional)"
                      aria-label="Website URL to scan free"
                      className="w-full bg-transparent text-xs outline-none placeholder:opacity-60"
                      style={{ color: isLight ? "#0F172A" : "#FFFFFF" }}
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn-sheen w-full inline-flex items-center justify-center gap-2 rounded-2xl py-2.5 px-4 text-xs sm:text-sm font-bold transition hover:brightness-110 shadow-lg"
                    style={{
                      background:
                        theme.id === "royal"
                          ? "linear-gradient(90deg, #6D28D9 0%, #9333EA 52%, #C026D3 100%)"
                          : theme.accent,
                      color:
                        theme.id === "royal" || isLight
                          ? "#FFFFFF"
                          : "#09090B",
                    }}
                  >
                    <span>{scanUrl.trim() ? "Run Live Site Scan →" : theme.ctaLabel}</span>
                  </button>
                </form>

                <div className="flex items-center justify-between text-[11px] pt-0.5">
                  <Link
                    href="/#one-prompt"
                    className="font-semibold hover:underline"
                    style={{ color: isLight ? "#334155" : "rgba(233,213,255,0.82)" }}
                  >
                    1-Prompt Builder
                  </Link>
                  <Link
                    href="/#pricing"
                    className="inline-flex items-center gap-1 font-semibold hover:underline"
                    style={{ color: theme.id === "royal" ? "#FDE047" : theme.accentText }}
                  >
                    <span>All Plans</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            )}

            {panelTab === "voice" && (
              <div
                className="rounded-2xl p-2.5"
                style={{
                  backgroundColor: isLight ? "rgba(255,255,255,0.9)" : "rgba(0,0,0,0.34)",
                  border: `1px solid ${isLight ? "rgba(30,10,94,0.10)" : "rgba(192,132,252,0.22)"}`,
                }}
              >
                <VoiceCommandAgent compact dark={!isLight} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* BOTTOM SIGNATURE 6-GLOBE CIRCULAR SWATCH DOCK */}
      <div className="relative z-20 flex flex-col items-center gap-2.5 pt-2">
        <div
          className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-2.5 py-2 backdrop-blur-xl transition-colors duration-500"
          style={{
            backgroundColor: isLight ? "rgba(255,255,255,0.72)" : "rgba(18,8,38,0.68)",
            border: `1px solid ${isLight ? "rgba(30,10,94,0.12)" : "rgba(192,132,252,0.26)"}`,
            boxShadow: isLight
              ? "0 12px 32px rgba(30,10,94,0.10)"
              : "0 14px 40px rgba(0,0,0,0.58)",
          }}
          role="tablist"
          aria-label="Choose RevPilot flagship theme"
        >
          {FLAGSHIP_THEMES.map((item) => {
            const active = item.id === theme.id
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Switch to ${item.name} theme`}
                title={item.name}
                onClick={() => onSelectTheme(item.id)}
                className={`relative h-9 w-9 sm:h-10 sm:w-10 rounded-full p-0.5 transition-all duration-300 ${
                  active ? "scale-110" : "opacity-75 hover:opacity-100 hover:scale-105"
                }`}
                style={{
                  background: active
                    ? `linear-gradient(135deg, ${item.accent}, ${item.id === "royal" ? "#FACC15" : item.mode === "light" ? "#FFFFFF" : "#18181B"})`
                    : "transparent",
                  boxShadow: active ? `0 0 20px ${item.accent}AA` : "none",
                }}
              >
                <span
                  className="flex h-full w-full items-center justify-center rounded-full overflow-hidden"
                  style={{ backgroundColor: item.bgBase }}
                >
                  <img
                    src={item.thumbImage}
                    alt={item.name}
                    className="h-[88%] w-[88%] object-contain"
                  />
                </span>
              </button>
            )
          })}
        </div>

        <p
          className="font-mono-tech text-[10px] sm:text-[10.5px] font-medium uppercase tracking-[0.2em]"
          style={{ color: isLight ? "rgba(30,10,94,0.65)" : "rgba(233,213,255,0.68)" }}
        >
          {theme.name} · Tap any globe to switch theme
        </p>
      </div>
    </section>
  )
}
