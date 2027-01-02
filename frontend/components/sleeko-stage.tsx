"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion"
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Mail,
  Mic,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react"
import { GrowthLogo } from "@/components/growth-logo"
import { GoogleSignInButton } from "@/components/google-signin-button"
import { VoiceCommandAgent } from "@/components/voice-command-agent"
import { playStudioVoice, preloadStudioVoice, stopStudioVoice } from "@/lib/studioVoice"

type TabId = "intro" | "problem" | "use-case" | "cta"

const INTRO_VOICE_ID = "en-US-AriaNeural"

const TABS: Array<{ id: TabId; label: string }> = [
  { id: "intro", label: "Intro" },
  { id: "problem", label: "Problem" },
  { id: "use-case", label: "Use Case" },
  { id: "cta", label: "Call to Action" },
]

const VOICE_SCRIPT: Record<TabId, string> = {
  intro:
    "Welcome to RevPilot. Twenty autonomous AI agents talk by voice, send emails from your Gmail, score leads, and book meetings around the clock.",
  problem:
    "Agencies charge fifteen hundred dollars for a single bot. RevPilot gives you up to twenty real agents in one clean workspace with zero missed leads.",
  "use-case":
    "One prompt launches your entire sales team. Scan any website, trigger Gmail outreach, follow up on WhatsApp, and track live deals automatically.",
  cta:
    "Claim twenty percent off your first two months in U S dollars, sign in with Google in one click, and install RevPilot on mobile or desktop.",
}

const TICKS = Array.from({ length: 36 })

const STAR_NODES = [
  { left: "6%", top: "14%", delay: "0s", size: 3.5 },
  { left: "16%", top: "38%", delay: "0.7s", size: 4.5 },
  { left: "26%", top: "10%", delay: "1.3s", size: 3 },
  { left: "73%", top: "11%", delay: "0.4s", size: 4 },
  { left: "86%", top: "27%", delay: "1.1s", size: 4.5 },
  { left: "93%", top: "48%", delay: "1.9s", size: 3.5 },
  { left: "10%", top: "68%", delay: "1.5s", size: 3.5 },
  { left: "83%", top: "74%", delay: "0.3s", size: 3 },
]

function OrbitingPhones() {
  const phones = [
    {
      cls: "phone-orbit-1 hidden lg:flex left-5 top-8",
      title: "AI Voice",
      metric: "21 Voices",
      sub: "Browser + BYO Phone",
      icon: Mic,
      accent: "from-[#0284C7] to-[#0EA5E9]",
    },
    {
      cls: "phone-orbit-2 hidden lg:flex right-5 top-10",
      title: "AI Email",
      metric: "Gmail OAuth",
      sub: "Your own account",
      icon: Mail,
      accent: "from-[#0891B2] to-[#10B981]",
    },
    {
      cls: "phone-orbit-3 hidden lg:flex left-7 bottom-16",
      title: "AI Sales",
      metric: "CRM + Follow-up",
      sub: "Demo preview",
      icon: TrendingUp,
      accent: "from-[#047857] to-[#34D399]",
    },
    {
      cls: "phone-orbit-4 hidden lg:flex right-7 bottom-16",
      title: "Analytics",
      metric: "USD Pipeline",
      sub: "Demo preview",
      icon: BarChart3,
      accent: "from-[#0369A1] to-[#F59E0B]",
    },
  ]

  return (
    <>
      <div className="orbit-ring hidden lg:block w-[460px] h-[460px]" aria-hidden="true" />
      <div
        className="orbit-ring hidden lg:block w-[660px] h-[660px]"
        style={{ animationDirection: "reverse", animationDuration: "22s" }}
        aria-hidden="true"
      />

      {phones.map((p) => {
        const Icon = p.icon
        return (
          <div
            key={p.title}
            className={`${p.cls} pointer-events-none absolute z-0 w-[138px] flex-col rounded-[22px] bg-[#061426] p-2 text-left text-white shadow-[0_24px_56px_rgba(3,8,18,0.48)] border border-cyan-300/35`}
            aria-hidden="true"
          >
            <div className="mx-auto mb-1.5 h-1 w-8 rounded-full bg-white/25" />
            <div className="rounded-[15px] bg-gradient-to-br from-white/15 to-white/5 p-2.5 space-y-2 border border-white/10">
              <div className="flex items-center justify-between">
                <span className={`inline-flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br ${p.accent}`}>
                  <Icon className="w-3.5 h-3.5 text-white" />
                </span>
                <span className="inline-flex h-1.5 w-6 rounded-full bg-emerald-400/70" />
              </div>
              <div>
                <div className="text-[10px] font-semibold text-cyan-200">{p.title}</div>
                <div className="text-xs font-bold text-white leading-tight mt-0.5">{p.metric}</div>
                <div className="text-[9px] text-cyan-100/75 mt-0.5">{p.sub}</div>
              </div>
              <div className="space-y-1 pt-1">
                <div className="h-1 w-full rounded-full bg-white/15 overflow-hidden">
                  <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-[#38BDF8] via-[#34D399] to-[#FDE047]" />
                </div>
                <div className="h-1 w-2/3 rounded-full bg-white/15" />
              </div>
            </div>
          </div>
        )
      })}
    </>
  )
}

export function SleekoStage() {
  const [activeTab, setActiveTab] = useState<TabId>("intro")
  const [autoPlay, setAutoPlay] = useState(true)
  const [muted, setMuted] = useState(false)
  const [narrating, setNarrating] = useState(false)
  const [wordIndex, setWordIndex] = useState(0)

  const narratingRef = useRef(false)
  const mutedRef = useRef(false)
  const startedOnceRef = useRef(false)
  const captionTimerRef = useRef<number | null>(null)
  const sectionRef = useRef<HTMLElement | null>(null)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  })
  const stageScale = useTransform(scrollYProgress, [0, 0.55, 1], [1, 0.985, 0.96])
  const stageY = useTransform(scrollYProgress, [0, 1], [0, -18])
  const auraParallaxY = useTransform(scrollYProgress, [0, 1], [0, 90])

  const captionText = VOICE_SCRIPT[activeTab]
  const captionWords = captionText.split(" ")

  const stopCaptionTimer = useCallback(() => {
    if (captionTimerRef.current !== null) {
      window.clearInterval(captionTimerRef.current)
      captionTimerRef.current = null
    }
  }, [])

  const startCaptionCycle = useCallback(
    (tabId: TabId) => {
      stopCaptionTimer()
      setWordIndex(0)
      const total = VOICE_SCRIPT[tabId].split(" ").length
      captionTimerRef.current = window.setInterval(() => {
        setWordIndex((prev) => (prev + 1 < total ? prev + 1 : prev))
      }, 270)
    },
    [stopCaptionTimer]
  )

  const stopNarration = useCallback(() => {
    narratingRef.current = false
    setNarrating(false)
    stopCaptionTimer()
    stopStudioVoice()
  }, [stopCaptionTimer])

  const speakChapter = useCallback(
    (tabId: TabId) => {
      setActiveTab(tabId)
      startCaptionCycle(tabId)
      if (mutedRef.current || typeof window === "undefined") {
        return
      }
      const idx = TABS.findIndex((t) => t.id === tabId)
      if (idx < TABS.length - 1 && startedOnceRef.current) {
        const nextId = TABS[idx + 1].id
        preloadStudioVoice(VOICE_SCRIPT[nextId], "en", INTRO_VOICE_ID)
      }
      const totalWords = VOICE_SCRIPT[tabId].split(" ").length
      void playStudioVoice({
        text: VOICE_SCRIPT[tabId],
        lang: "en",
        voice: INTRO_VOICE_ID,
        onStart: () => {
          startedOnceRef.current = true
          narratingRef.current = true
          setNarrating(true)
          stopCaptionTimer()
        },
        onProgress: (ratio) => {
          const nextIdx = Math.min(totalWords - 1, Math.floor(ratio * totalWords))
          setWordIndex(nextIdx)
        },
        onAutoplayBlocked: () => {
          startedOnceRef.current = false
          narratingRef.current = false
          setNarrating(false)
          startCaptionCycle(tabId)
        },
        onEnd: () => {
          if (!narratingRef.current || mutedRef.current) return
          const curIdx = TABS.findIndex((t) => t.id === tabId)
          if (curIdx < TABS.length - 1) {
            speakChapter(TABS[curIdx + 1].id)
          } else {
            narratingRef.current = false
            setNarrating(false)
          }
        },
      })
    },
    [startCaptionCycle, stopCaptionTimer]
  )

  // Always animate beautiful live captions on mount, preload English female Studio Voice,
  // and unlock playback cleanly on first tap/scroll/key for strict Chrome autoplay policy.
  useEffect(() => {
    startCaptionCycle("intro")
    preloadStudioVoice(VOICE_SCRIPT.intro, "en", INTRO_VOICE_ID)

    const tryAutoSpeak = () => {
      if (startedOnceRef.current || mutedRef.current) return
      startedOnceRef.current = true
      narratingRef.current = true
      setNarrating(true)
      speakChapter("intro")
    }

    const immediate = window.setTimeout(() => {
      if (mutedRef.current || startedOnceRef.current) return
      speakChapter("intro")
    }, 450)

    const onFirstGesture = () => {
      tryAutoSpeak()
      window.removeEventListener("pointerdown", onFirstGesture)
      window.removeEventListener("keydown", onFirstGesture)
      window.removeEventListener("touchstart", onFirstGesture)
    }
    window.addEventListener("pointerdown", onFirstGesture, { passive: true })
    window.addEventListener("keydown", onFirstGesture, { passive: true })
    window.addEventListener("touchstart", onFirstGesture, { passive: true })

    return () => {
      window.clearTimeout(immediate)
      window.removeEventListener("pointerdown", onFirstGesture)
      window.removeEventListener("keydown", onFirstGesture)
      window.removeEventListener("touchstart", onFirstGesture)
      stopNarration()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function toggleMute() {
    const next = !muted
    setMuted(next)
    mutedRef.current = next
    if (next) {
      stopStudioVoice()
      setNarrating(false)
      narratingRef.current = false
    } else {
      narratingRef.current = true
      setNarrating(true)
      speakChapter(activeTab)
    }
  }

  // Smooth chapter cycle when user hasn't locked a tab
  useEffect(() => {
    if (!autoPlay || narrating) return
    const timer = window.setInterval(() => {
      setActiveTab((prev) => {
        const idx = TABS.findIndex((t) => t.id === prev)
        const nextId = TABS[(idx + 1) % TABS.length].id
        startCaptionCycle(nextId)
        return nextId
      })
    }, 6400)
    return () => window.clearInterval(timer)
  }, [autoPlay, narrating, startCaptionCycle])

  useEffect(() => {
    return scrollYProgress.on("change", (latest) => {
      if (narratingRef.current) return
      if (latest > 0.14 && latest < 0.36) {
        setAutoPlay(false)
        setActiveTab("problem")
      } else if (latest >= 0.36 && latest < 0.58) {
        setAutoPlay(false)
        setActiveTab("use-case")
      } else if (latest >= 0.58 && latest < 0.85) {
        setAutoPlay(false)
        setActiveTab("cta")
      }
    })
  }, [scrollYProgress])

  function selectTab(id: TabId) {
    setAutoPlay(false)
    setActiveTab(id)
    startCaptionCycle(id)
    if (!mutedRef.current) {
      startedOnceRef.current = true
      narratingRef.current = true
      speakChapter(id)
    }
  }

  const activeIndex = TABS.findIndex((t) => t.id === activeTab)

  return (
    <section
      ref={sectionRef}
      className="relative px-4 sm:px-6 pt-3 pb-16 lg:min-h-[138vh]"
    >
      {/* Lively Lightweight Zero-Lag Background FX Layer (radial-gradient instead of heavy blur filters) */}
      <motion.div
        style={{ y: auraParallaxY }}
        className="pointer-events-none absolute inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute -top-24 -left-24 h-[560px] w-[560px] rounded-full opacity-80"
          style={{ background: "radial-gradient(circle, rgba(14,165,233,0.58) 0%, transparent 70%)" }}
        />
        <div
          className="absolute top-[10%] -right-28 h-[600px] w-[600px] rounded-full opacity-75"
          style={{ background: "radial-gradient(circle, rgba(16,185,129,0.52) 0%, transparent 70%)" }}
        />
        <div
          className="hidden sm:block absolute bottom-[4%] left-[18%] h-[420px] w-[620px] rounded-full opacity-50"
          style={{ background: "radial-gradient(ellipse, rgba(250,204,21,0.28) 0%, transparent 70%)" }}
        />

        <div className="hidden md:block cinematic-ray absolute top-8 left-0 h-[160%] w-44 bg-gradient-to-r from-transparent via-[#E9D5FF]/35 to-transparent" />
        <div className="hidden md:block cinematic-grid-floor absolute inset-x-0 top-10 h-[660px]" />

        {STAR_NODES.map((node, idx) => (
          <span
            key={idx}
            className="star-node absolute rounded-full bg-[#F5F3FF] shadow-[0_0_14px_rgba(233,213,255,0.95)]"
            style={{
              left: node.left,
              top: node.top,
              width: node.size,
              height: node.size,
              animationDelay: node.delay,
            }}
          />
        ))}
      </motion.div>

      <div className="lg:sticky lg:top-6 relative z-10 max-w-5xl mx-auto">
        {/* Top brand pill + sleek discreet Mute/Lang control (NO bulky Play button!) */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3.5 px-1">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 backdrop-blur-md px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#F3E8FF] shadow-[0_4px_20px_rgba(0,0,0,0.28)]">
            <GrowthLogo size={18} showText={false} />
            <span>RevPilot Interactive Showcase</span>
          </span>

          <div className="inline-flex items-center rounded-full bg-white/10 border border-white/20 backdrop-blur-md p-1 shadow-[0_4px_20px_rgba(0,0,0,0.28)]">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "Unmute auto narration" : "Mute auto narration"}
              title={muted ? "Unmute" : "Mute"}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-white hover:bg-white/25 transition"
            >
              {muted ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5" />
                  <span className="inline-flex items-end gap-[2px] h-3" aria-hidden="true">
                    {[0, 0.14, 0.28].map((delay, i) => (
                      <span
                        key={i}
                        className="eq-bar bg-cyan-200"
                        style={{ animationDelay: `${delay}s`, height: "10px" }}
                      />
                    ))}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Main Rounded Showcase Stage wrapped in heavy cinematic rotating laser outline */}
        <motion.div style={{ scale: stageScale, y: stageY }} className="cine-laser-stage">
          <div className="sleeko-stage overflow-hidden relative min-h-[490px] sm:min-h-[540px] flex flex-col bg-white rounded-[27px]">
          <AnimatePresence mode="wait">
            {activeTab === "intro" && (
              <motion.div
                key="intro"
                initial={{ opacity: 1, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="mesh-pastel flex-1 flex flex-col items-center justify-center px-5 sm:px-6 pt-8 sm:pt-10 pb-4 sm:pb-24 text-center relative overflow-hidden"
              >
                <OrbitingPhones />

                <div className="relative z-10 flex flex-col items-center max-w-2xl">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-cyan-300/80 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0284C7] mb-4 shadow-sm">
                    <Sparkles className="w-3.5 h-3.5 text-[#10B981]" />
                    <span>Autonomous AI Workforce</span>
                  </div>

                  <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-[#061426] leading-[1.06] mb-4">
                    Run Everything With{" "}
                    <span className="bg-gradient-to-r from-[#0284C7] via-[#10B981] to-[#F59E0B] bg-clip-text text-transparent">
                      RevPilot
                    </span>
                  </h1>

                  {/* HIGHLIGHTED Hero Audience + Single Clear Primary CTA */}
                  <p className="text-sm sm:text-[15px] font-semibold text-[#061426] max-w-xl mb-5 rounded-2xl bg-white/90 backdrop-blur-md border border-cyan-300/80 px-5 py-2.5 shadow-[0_10px_30px_rgba(14,165,233,0.16)] leading-relaxed">
                    Built for <span className="text-[#047857]">small businesses, clinics &amp; online stores</span> losing leads after hours —{" "}
                    <span className="text-[#0284C7]">scan your site</span>, reply via your own Gmail, and automate follow-ups.
                  </p>

                  <div className="mb-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Link
                      href="/analyze"
                      className="btn-sheen px-7 py-3 rounded-full bg-gradient-to-r from-[#0284C7] via-[#0EA5E9] to-[#10B981] text-white text-sm font-bold shadow-[0_12px_30px_rgba(14,165,233,0.35)] hover:brightness-105 transition"
                    >
                      Scan My Website Free →
                    </Link>
                    <a
                      href="#demo-video"
                      className="text-xs font-bold text-[#0369A1] hover:text-[#061426] underline underline-offset-4 transition"
                    >
                      Watch 46s Real Demo ↓
                    </a>
                  </div>

                  <div className="w-full max-w-xl rounded-2xl bg-white/90 backdrop-blur-md border border-cyan-200/80 shadow-[0_16px_48px_rgba(14,165,233,0.16)] p-2">
                    <VoiceCommandAgent />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] font-medium text-[#0369A1]">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-cyan-200 px-3 py-1">
                      <Mail className="w-3 h-3 text-[#0284C7]" />
                      Gmail OAuth Connected
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-emerald-200 px-3 py-1 text-[#065F46]">
                      <Zap className="w-3 h-3 text-[#10B981]" />
                      10 Global Languages
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 border border-cyan-200 px-3 py-1">
                      <ShieldCheck className="w-3 h-3 text-[#0284C7]" />
                      Google 1-Click Sign-In
                    </span>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "problem" && (
              <motion.div
                key="problem"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="wireframe-grid flex-1 flex flex-col items-center justify-center px-6 pt-10 pb-4 sm:pb-24 text-center relative"
              >
                <div className="text-4xl sm:text-6xl md:text-7xl font-bold text-[#061426] tracking-[0.22em] mb-6 select-none">
                  Simple
                </div>
                <p className="text-base sm:text-lg font-medium text-[#061426] max-w-xl mb-6">
                  Other agencies charge <span className="font-bold text-[#0284C7]">$1,500+/mo</span> for a single AI bot.
                  RevPilot gives you <span className="font-bold">1–20 real agents</span> starting at <span className="font-bold text-emerald-700">$79.20/mo</span> (20% off first 2 mo).
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl w-full text-left">
                  {[
                    { label: "Follow-ups", value: "Automated", note: "Drafts, reminders & CRM" },
                    { label: "Email Sending", value: "Your Gmail", note: "Respects Gmail safe limits" },
                    { label: "Setup Steps", value: "1 Prompt", note: "Continue with Google" },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl bg-white/95 border border-cyan-200 p-4 shadow-[0_10px_28px_rgba(14,165,233,0.1)]"
                    >
                      <div className="text-[11px] uppercase tracking-wider text-[#0284C7] font-semibold">{stat.label}</div>
                      <div className="text-xl font-bold text-[#061426] mt-1">{stat.value}</div>
                      <div className="text-xs text-[#6B7280]">{stat.note}</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === "use-case" && (
              <motion.div
                key="use-case"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="mesh-pastel flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 items-center px-6 sm:px-10 pt-10 pb-20"
              >
                <div className="text-left space-y-4">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-cyan-100 text-[#0369A1]">
                    <Sparkles className="w-3 h-3 text-[#10B981]" />
                    Live Split-Screen Workflow
                  </span>
                  <h2 className="text-3xl sm:text-4xl font-bold text-[#061426] leading-tight">
                    One prompt launches your whole sales team.
                  </h2>
                  <p className="text-sm text-[#4B5563] leading-relaxed">
                    Share your business goal &amp; website → AI Lead Intelligence scores every page → AI Email sends from your own Gmail → AI Calendar books the deal.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <Link
                      href="/dashboard"
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#0284C7] to-[#10B981] text-white text-xs font-semibold hover:brightness-105 transition"
                    >
                      <span>Open Live Dashboard</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href="/analyze"
                      className="px-5 py-2.5 rounded-full bg-white text-[#061426] border border-cyan-200 text-xs font-semibold hover:bg-cyan-50 transition"
                    >
                      Scan a Website
                    </Link>
                  </div>
                </div>

                <div className="float-slow rounded-3xl bg-white border border-cyan-200/80 shadow-[0_22px_58px_rgba(3,8,18,0.16)] p-5 max-w-sm mx-auto w-full text-left">
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-100">
                    <span className="text-sm font-bold text-[#111827]">Live Agent Run</span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full badge-shimmer text-[#065F46] border border-emerald-200/80">
                      <Zap className="w-3 h-3" />
                      Active
                    </span>
                  </div>
                  <div className="space-y-2.5 text-xs">
                    {[
                      { k: "AI Brain", v: "OpenRouter + Groq" },
                      { k: "Email Engine", v: "Gmail OAuth Ready" },
                      { k: "Agents Active", v: "20 / 20 Live", accent: true },
                      { k: "Launch Promo", v: "$79.20–$4,799.20/mo (2 mo)" },
                      { k: "4 Bonus Tools", v: "Included Free", accent: true },
                    ].map((row) => (
                      <div key={row.k} className="flex justify-between py-1 border-b border-gray-50 last:border-b-0">
                        <span className="text-gray-500">{row.k}</span>
                        <span className={`font-semibold inline-flex items-center gap-1 ${row.accent ? "text-[#0284C7]" : "text-[#111827]"}`}>
                          {row.accent && <CheckCircle2 className="w-3.5 h-3.5 text-[#10B981]" />}
                          {row.v}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-5">
                    <Link
                      href="/settings"
                      className="py-2 rounded-full bg-[#F3F4F6] text-[#111827] text-xs font-semibold text-center hover:bg-gray-200 transition"
                    >
                      Settings
                    </Link>
                    <Link
                      href="/billing"
                      className="py-2 rounded-full bg-gradient-to-r from-[#0284C7] to-[#10B981] text-white text-xs font-semibold text-center hover:brightness-105 transition"
                    >
                      Hire Team
                    </Link>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "cta" && (
              <motion.div
                key="cta"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: "easeOut" }}
                className="sky-cloud-stage flex-1 flex flex-col items-center justify-center px-6 pt-12 pb-20 text-center"
              >
                <div className="spin-slow mb-6 drop-shadow-[0_12px_28px_rgba(30,10,94,0.22)]">
                  <GrowthLogo size={84} showText={false} />
                </div>
                <h2 className="text-3xl sm:text-5xl font-bold text-[#061426] tracking-tight mb-3">
                  Ready to deploy RevPilot?
                </h2>
                <p className="text-sm sm:text-base text-[#1F2937] max-w-md mb-7">
                  20% off your first 2 months in USD. Continue with Google, launch 1–20 AI agents, and install on mobile or desktop.
                </p>
                <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 w-full max-w-lg">
                  <div className="w-full sm:w-auto min-w-[230px]">
                    <GoogleSignInButton plan="standard" label="Continue with Google" />
                  </div>
                  <Link
                    href="/login"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-6 py-3 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#10B981] text-white text-sm font-semibold shadow-lg hover:brightness-105 transition"
                  >
                    <span>Continue with Login</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/#pricing"
                    className="px-6 py-2.5 rounded-full bg-white/90 text-[#111827] text-xs font-semibold shadow-sm hover:bg-white transition"
                  >
                    See USD & Annual Pricing
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* BEAUTIFUL LIVE ANIMATED KARAOKE CAPTIONS BAR — sits cleanly below pills on mobile (zero overlap!) */}
          <div className="pointer-events-none relative px-3.5 pb-3.5 pt-2 sm:p-0 sm:absolute sm:inset-x-4 sm:bottom-3.5 z-20 flex justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28 }}
                className="max-w-3xl rounded-2xl bg-[#061426]/90 backdrop-blur-md border border-cyan-400/35 px-4 py-2 text-center shadow-[0_12px_36px_rgba(3,8,18,0.45)]"
              >
                <p className="text-xs sm:text-[13px] font-medium leading-snug tracking-wide">
                  {captionWords.map((word, idx) => (
                    <span
                      key={`${idx}-${word}`}
                      className={`inline-block mr-1 font-semibold transition-colors duration-150 ${
                        idx <= wordIndex
                          ? "caption-word-active"
                          : "text-cyan-100/80"
                      }`}
                    >
                      {word}
                    </span>
                  ))}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
          </div>
        </motion.div>

        {/* Exact 4 Bottom Progress Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-4 mt-4 sm:mt-5 pr-0">
          {TABS.map((tab) => {
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => selectTab(tab.id)}
                className={`relative overflow-hidden h-12 rounded-[12px] text-xs sm:text-sm font-semibold transition-all ${
                  active
                    ? "bg-[#061426] text-white shadow-[0_10px_28px_rgba(3,8,18,0.48)]"
                    : "bg-white text-[#061426] shadow-[0_6px_20px_rgba(14,165,233,0.14)] hover:bg-cyan-50"
                }`}
              >
                {active && <span className="tab-beam" aria-hidden="true" />}
                <span className="relative z-10">{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Vertical Tick Scrubber Bar */}
        <div className="flex items-center justify-between px-2 mt-4" aria-hidden="true">
          {TICKS.map((_, i) => {
            const progressLimit = Math.round(((activeIndex + 1) / TABS.length) * TICKS.length)
            const lit = i < progressLimit
            return (
              <span
                key={i}
                className={`w-[2px] rounded-full transition-colors duration-300 ${
                  lit ? "bg-[#0284C7]" : "bg-[#061426]/25"
                }`}
                style={{ height: i % 6 === 0 ? "13px" : "7px" }}
              />
            )
          })}
        </div>

        <p className="hidden lg:block text-center text-[11px] font-semibold tracking-[0.18em] uppercase text-[#061426]/80 mt-3">
          Scroll to preview each chapter ↓
        </p>
      </div>
    </section>
  )
}
