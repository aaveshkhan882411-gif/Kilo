"use client"

import { FormEvent, useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion"
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Crown,
  Database,
  Globe,
  Lock,
  Mail,
  Menu,
  MessageSquare,
  Mic,
  Play,
  ScanSearch,
  Settings2,
  Sparkles,
  Target,
  TrendingUp,
  X,
  Zap,
} from "lucide-react"
import { EagleIntroCut } from "@/components/eagle-intro-cut"
import { VoiceCommandAgent } from "@/components/voice-command-agent"
import {
  ApiError,
  AUTH_CHANGE_EVENT,
  authApi,
  dashboardApi,
  getCachedUser,
  UserProfile,
  WebsiteAnalysisResult,
} from "@/lib/api"

/* -------------------------------------------------------------------------- */
/*  DATA — Compact AI Agent Arc with Mini Emblem Badges (Classy Slate+Bronze) */
/* -------------------------------------------------------------------------- */
const ARC_AGENTS = [
  {
    id: "ai-lead-intelligence",
    code: "LI",
    name: "AI Lead Intel",
    role: "HUNTS & SCORES",
    desc: "Scans live websites & buyer signals, scoring every lead 0–100 automatically.",
    metric: "0–100",
    metricLabel: "Audit Score",
    accent: "#38BDF8",
    glow: "rgba(56,189,248,0.28)",
    icon: Target,
  },
  {
    id: "ai-sales",
    code: "SL",
    name: "AI Sales",
    role: "CLOSES FAST",
    desc: "Turns website gaps into tailored USD outreach pitches that book calls.",
    metric: "24/7",
    metricLabel: "Always Active",
    accent: "#2563EB",
    glow: "rgba(37,99,235,0.34)",
    icon: Zap,
  },
  {
    id: "ai-email",
    code: "EM",
    name: "AI Email",
    role: "GMAIL OAUTH",
    desc: "Sends safely from your own Gmail inbox — zero shared quotas, zero passwords.",
    metric: "100%",
    metricLabel: "Your Gmail",
    accent: "#60A5FA",
    glow: "rgba(96,165,250,0.28)",
    icon: Mail,
  },
  {
    id: "ai-voice",
    code: "VC",
    name: "AI Voice",
    role: "10 LANGUAGES",
    desc: "Neural studio voice intros and commands in English, Hindi, Arabic RTL & more.",
    metric: "21",
    metricLabel: "Neural Voices",
    accent: "#C8A27A",
    glow: "rgba(200,162,122,0.30)",
    icon: Mic,
  },
  {
    id: "ai-whatsapp",
    code: "WA",
    name: "AI WhatsApp",
    role: "INSTANT LINK",
    desc: "1-click WhatsApp outreach links and reminders for clinics, shops & stores.",
    metric: "<10s",
    metricLabel: "Draft Speed",
    accent: "#34D399",
    glow: "rgba(52,211,153,0.26)",
    icon: MessageSquare,
  },
  {
    id: "ai-crm",
    code: "CR",
    name: "AI CRM",
    role: "LIVE GRAPHS",
    desc: "Private contacts, pipeline stages, and revenue analytics inside your dashboard.",
    metric: "LIVE",
    metricLabel: "Workspace Sync",
    accent: "#93C5FD",
    glow: "rgba(147,197,253,0.28)",
    icon: Database,
  },
  {
    id: "ai-ceo",
    code: "CEO",
    name: "AI CEO",
    role: "FULL SUITE",
    desc: "Orchestrates all 20 specialized AI agents across strategy, sales & tracking.",
    metric: "20",
    metricLabel: "Synced Roles",
    accent: "#DFC097",
    glow: "rgba(223,192,151,0.34)",
    icon: Crown,
  },
]

const PLANS = [
  { id: "micro", seg: "small", name: "Mini Starter", agents: 1, monthly: 99, promo: 79.2, annual: 950, note: "Solo shops · 250 leads" },
  { id: "small", seg: "small", name: "Small Biz", agents: 2, monthly: 299, promo: 239.2, annual: 2870, note: "Clinics & local · 1,000 leads", popular: true },
  { id: "growth_sb", seg: "small", name: "Growth Lite", agents: 3, monthly: 599, promo: 479.2, annual: 5750, note: "Growing teams · Proposal PDF" },
  { id: "standard", seg: "big", name: "Standard", agents: 4, monthly: 1999, promo: 1599.2, annual: 19190, note: "Agencies · CRM & OAuth" },
  { id: "premium", seg: "big", name: "Premium", agents: 7, monthly: 2999, promo: 2399.2, annual: 28790, note: "Scaling brands · Priority", popular: true },
  { id: "enterprise", seg: "big", name: "Enterprise", agents: 13, monthly: 3999, promo: 3199.2, annual: 38390, note: "Multi-team · Custom ops" },
  { id: "autonomous", seg: "big", name: "Autonomous", agents: 20, monthly: 5999, promo: 4799.2, annual: 57590, note: "All 20 agents · Full suite" },
]

const FAQS = [
  {
    q: "What unlocks after signing in?",
    a: "Logged-in users unlock the private dashboard (/dashboard) with live lead & revenue graphs, CRM pipeline, Gmail OAuth drafting, AI chat, and security controls.",
  },
  {
    q: "Where is the AI Agent that scans & recommends plans?",
    a: "Right inside the Scanner section below — switch to the 'Ask AI Agent' tab to talk or type commands anytime, or use the floating Voice AI button.",
  },
  {
    q: "What should I configure in Settings first?",
    a: "Open /settings to connect your Gmail OAuth, choose your preferred language (10 languages incl. Hindi & Arabic RTL), pick a Studio Neural Voice, select your target niche, and review active login sessions.",
  },
  {
    q: "How does USD pricing & refund work?",
    a: "20% off your first 2 months (Small Biz $79.20–$479.20/mo, Big Biz $1,599.20–$4,799.20/mo) billed in USD via PayPal with a 7-day refund guarantee.",
  },
]

const DEMO_BARS = [42, 58, 52, 74, 69, 86, 94, 83, 91, 98]

export function EagleHuntHome() {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [arcIndex, setArcIndex] = useState(1)
  const [activeRail, setActiveRail] = useState<1 | 2 | 3>(1)
  const [commandMode, setCommandMode] = useState<"scan" | "agent">("scan")
  const [segment, setSegment] = useState<"small" | "big">("small")
  const [cycle, setCycle] = useState<"promo" | "monthly" | "annual">("promo")

  // Real Inline Scanner State
  const [scanUrl, setScanUrl] = useState("")
  const [scanLoading, setScanLoading] = useState(false)
  const [scanError, setScanError] = useState<string | null>(null)
  const [scanResult, setScanResult] = useState<WebsiteAnalysisResult | null>(null)
  const [copied, setCopied] = useState(false)

  // Smooth mouse-reactive 3D spring parallax for Hero Eagle
  const heroRef = useRef<HTMLDivElement | null>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 95, damping: 22 })
  const sy = useSpring(my, { stiffness: 95, damping: 22 })
  const eagleX = useTransform(sx, [-0.5, 0.5], [-14, 14])
  const eagleY = useTransform(sy, [-0.5, 0.5], [-9, 9])
  const eagleRot = useTransform(sx, [-0.5, 0.5], [-2, 2])
  const wordX = useTransform(sx, [-0.5, 0.5], [12, -12])

  const handleHeroMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!heroRef.current) return
      const r = heroRef.current.getBoundingClientRect()
      mx.set((e.clientX - r.left) / r.width - 0.5)
      my.set((e.clientY - r.top) / r.height - 0.5)
    },
    [mx, my]
  )

  useEffect(() => {
    let active = true
    const cached = getCachedUser()
    if (cached) setUser(cached)
    const onAuth = (ev: Event) => {
      if (!active) return
      setUser((ev as CustomEvent<UserProfile | null>).detail ?? null)
    }
    window.addEventListener(AUTH_CHANGE_EVENT, onAuth)
    authApi
      .me()
      .then((me) => {
        if (active) setUser(me)
      })
      .catch(() => {})
    return () => {
      active = false
      window.removeEventListener(AUTH_CHANGE_EVENT, onAuth)
    }
  }, [])

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY
      if (y < 950) setActiveRail(1)
      else if (y < 2100) setActiveRail(2)
      else setActiveRail(3)
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  async function handleLiveScan(e: FormEvent) {
    e.preventDefault()
    const raw = scanUrl.trim()
    if (!raw) return
    const target = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
    try {
      const u = new URL(target)
      if (u.protocol !== "http:" && u.protocol !== "https:") {
        setScanError("Please enter a valid http:// or https:// URL.")
        return
      }
    } catch {
      setScanError("Please enter a valid website URL (e.g. https://example.com).")
      return
    }
    setScanError(null)
    setScanResult(null)
    setScanLoading(true)
    try {
      const res = user
        ? await dashboardApi.analyzeWebsite(target)
        : await dashboardApi.analyzeWebsitePublic(target)
      setScanResult(res)
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        try {
          const teaser = await dashboardApi.analyzeWebsitePublic(target)
          setScanResult(teaser)
          return
        } catch (fallback) {
          setScanError(fallback instanceof ApiError ? fallback.message : "Live scan failed.")
          return
        }
      }
      setScanError(err instanceof ApiError ? err.message : "Live scan failed. Try again on revpilothq.pages.dev.")
    } finally {
      setScanLoading(false)
    }
  }

  const activeAgent = ARC_AGENTS[arcIndex]
  const visiblePlans = PLANS.filter((p) => p.seg === segment)

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#101B2C] text-white">
      {/* NEW Opening Storytelling Intro: Eagle rescues Your Customer before Another Brand burrow! */}
      <EagleIntroCut />

      {/* ================================================================= */}
      {/*  SECTION 1 — CLASSY SKY-BLUE + WHITE + WARM BRONZE EAGLE HERO      */}
      {/* ================================================================= */}
      <section
        ref={heroRef}
        onMouseMove={handleHeroMove}
        onMouseLeave={() => {
          mx.set(0)
          my.set(0)
        }}
        className="relative min-h-[100svh] flex flex-col justify-between overflow-hidden px-4 sm:px-8 lg:px-12 pb-14 lg:pb-16"
        style={{
          background:
            "radial-gradient(circle at 52% 38%, #EEF4F8 0%, #D2E2EE 34%, #AFC6D7 68%, #93ADC2 100%)",
        }}
      >
        {/* Minimal Classy Top Navbar */}
        <header className="relative z-40 max-w-7xl w-full mx-auto h-16 sm:h-20 flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2 shrink-0" aria-label="RevPilot Home">
            <span className="h-8 w-8 rounded-full bg-[#102030] text-[#E5C59A] flex items-center justify-center shadow-[0_6px_18px_rgba(16,32,48,0.22)]">
              <Zap className="w-4 h-4 fill-current" />
            </span>
            <span className="text-sm font-bold tracking-tight text-[#102030]">RevPilot</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium lowercase text-[#283D52]">
            <a href="#top" className="hover:text-[#2563EB] transition">home</a>
            <a href="#agents" className="hover:text-[#2563EB] transition">agents</a>
            <a href="#scanner" className="hover:text-[#2563EB] transition">scanner</a>
            <a href="#demo" className="hover:text-[#2563EB] transition">demo</a>
            <a href="#pricing" className="hover:text-[#2563EB] transition">pricing</a>
            <a href="#faq" className="hover:text-[#2563EB] transition">faq</a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={user ? "/dashboard" : "/login"}
              className="hidden sm:inline-flex items-center rounded-full bg-white/85 border border-white text-[#102030] px-4 py-2 text-xs font-bold shadow-sm hover:bg-white transition"
            >
              {user ? "Dashboard" : "Sign In"}
            </Link>
            <Link
              href={user ? "/settings" : "/signup"}
              className="hidden sm:inline-flex items-center rounded-full bg-[#102030] text-white px-5 py-2 text-xs font-bold shadow-md hover:bg-[#2563EB] transition"
            >
              {user ? "Settings" : "Get Started"}
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              className="md:hidden h-9 w-9 rounded-full bg-white/85 text-[#102030] flex items-center justify-center backdrop-blur-md border border-white"
            >
              {menuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="md:hidden absolute top-16 left-4 right-4 z-50 rounded-2xl bg-white/95 backdrop-blur-xl border border-white p-4 shadow-2xl flex flex-col gap-3 text-sm font-semibold text-[#102030]"
            >
              <a href="#agents" onClick={() => setMenuOpen(false)}>AI Agents Arc</a>
              <a href="#scanner" onClick={() => setMenuOpen(false)}>Scanner &amp; Live Agent</a>
              <a href="#demo" onClick={() => setMenuOpen(false)}>24s Demo Video</a>
              <a href="#pricing" onClick={() => setMenuOpen(false)}>Pricing (USD)</a>
              <a href="#faq" onClick={() => setMenuOpen(false)}>FAQ &amp; Settings Guide</a>
              <div className="flex gap-2 pt-2 border-t border-slate-200">
                <Link href="/login" className="flex-1 text-center rounded-full border border-slate-300 py-2 text-xs">Sign In</Link>
                <Link href={user ? "/dashboard" : "/signup"} className="flex-1 text-center rounded-full bg-[#102030] text-white py-2 text-xs">
                  {user ? "Dashboard" : "Get Started"}
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Giant Translucent Serif Wordmark behind Eagle */}
        <div
          id="top"
          className="pointer-events-none absolute inset-x-0 top-[14%] sm:top-[10%] lg:top-[8%] z-[2] flex justify-center overflow-hidden select-none"
          aria-hidden="true"
        >
          <motion.span
            style={{ x: wordX, fontSize: "clamp(2.85rem, 15vw, 14rem)" }}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif-editorial font-medium uppercase leading-none tracking-[0.03em] text-white/85 whitespace-nowrap"
          >
            REVPILOT
          </motion.span>
        </div>

        {/* Centerpiece Fierce Hunting Eagle + Coiled Snake */}
        <div className="relative z-[4] flex-1 flex items-center justify-center min-h-[265px] sm:min-h-[370px] lg:min-h-[420px] my-1">
          <motion.div
            initial={{ opacity: 0, x: 70, y: -28, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
            style={{ x: eagleX, y: eagleY, rotate: eagleRot }}
            className="relative w-full max-w-[350px] sm:max-w-[590px] lg:max-w-[730px] flex items-center justify-center"
          >
            <img
              src="/eagle/eagle-hunt-hero.webp"
              alt="Fierce cobalt-blue RevPilot eagle swooping mid-hunt catching a snake representing captured leads"
              className="eagle-hover w-full h-auto object-contain select-none pointer-events-none drop-shadow-[0_32px_50px_rgba(10,28,54,0.30)]"
            />

            {/* Crisp Label: YOUR REVPILOT */}
            <div className="absolute top-[10%] left-[4%] sm:left-[8%] rounded-full bg-white/85 backdrop-blur-md border border-white px-2.5 sm:px-3.5 py-1 shadow-[0_8px_24px_rgba(16,32,48,0.14)] inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB] animate-pulse" />
              <span className="font-mono-tech text-[9.5px] sm:text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#102030]">
                Your RevPilot
              </span>
            </div>

            {/* Crisp Smoked Bronze Label: YOUR CUSTOMERS */}
            <div
              style={{ backgroundColor: "rgba(16, 28, 44, 0.90)" }}
              className="absolute bottom-[4%] right-[4%] sm:right-[16%] rounded-full backdrop-blur-md border border-[#C8A27A]/60 px-2.5 sm:px-3.5 py-1 shadow-[0_10px_28px_rgba(8,20,38,0.34)] inline-flex items-center gap-1.5"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#C8A27A] animate-pulse" />
              <span className="font-mono-tech text-[9.5px] sm:text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#F5E1C8]">
                Your Customers
              </span>
            </div>
          </motion.div>
        </div>

        {/* Bottom Editorial Copy + 3 Classy Frosted Bento Cards */}
        <div className="relative z-20 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-end pt-2">
          <div className="lg:col-span-4 space-y-3 text-center lg:text-left">
            <h1 className="text-2xl sm:text-3xl font-light tracking-tight text-[#0F2133]">
              Precision &amp; <strong className="font-bold text-[#1D4ED8]">AI hunting</strong>
            </h1>
            <p className="text-xs sm:text-[13px] text-[#2B4054] leading-relaxed max-w-xs mx-auto lg:mx-0">
              Catch high-intent customers before another brand does — real website scanning, 20 synced AI agents, and live workspace graphs.
            </p>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1">
              <a
                href="#scanner"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#102030] text-white px-5 py-2.5 text-xs font-bold shadow-[0_10px_26px_rgba(16,32,48,0.28)] hover:bg-[#2563EB] transition"
              >
                <span>Scan Free</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <a
                href="#demo"
                className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#102030] px-5 py-2.5 text-xs font-bold shadow-[0_8px_20px_rgba(16,32,48,0.12)] hover:bg-[#C8A27A]/25 transition"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Watch Demo</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {/* Dark Smoked Slate-Bronze Card */}
            <div
              style={{ backgroundColor: "rgba(18, 30, 46, 0.88)" }}
              className="rounded-3xl backdrop-blur-xl border border-[#C8A27A]/35 p-5 text-white flex flex-col justify-between min-h-[144px] shadow-[0_16px_38px_rgba(10,24,42,0.26)]"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#C8A27A]/20 border border-[#C8A27A]/40 px-2.5 py-0.5 text-[10px] font-semibold text-[#F5DEC0]">
                  Gmail OAuth
                </span>
                <Lock className="w-4 h-4 text-[#DFC097]" />
              </div>
              <div className="pt-4">
                <p className="text-sm font-semibold leading-snug">AI ensures total protection</p>
                <p className="text-[11px] text-white/70 mt-1">Your own inbox · multi-tenant safe</p>
              </div>
            </div>

            {/* Bright White Frosted Card */}
            <a
              href="#scanner"
              className="group rounded-3xl bg-white/90 backdrop-blur-xl border border-white p-5 text-[#102030] flex flex-col justify-between min-h-[144px] shadow-[0_18px_44px_rgba(16,32,48,0.14)] hover:-translate-y-1 transition-transform"
            >
              <div className="flex items-center justify-between">
                <span className="h-9 w-9 rounded-full bg-gradient-to-br from-[#1D4ED8] to-[#38BDF8] text-white flex items-center justify-center shadow-[0_8px_20px_rgba(37,99,235,0.32)]">
                  <Bot className="w-4 h-4" />
                </span>
                <ArrowUpRight className="w-4 h-4 text-[#1D4ED8] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
              <div className="pt-3">
                <p className="text-sm font-bold leading-snug">Talk to Live AI Agent</p>
                <p className="text-[11px] text-[#4B6176] mt-1">Scans sites &amp; picks your best team</p>
              </div>
            </a>

            {/* Warm Ivory Translucent Stat Card */}
            <a
              href="#agents"
              style={{ backgroundColor: "rgba(255, 252, 247, 0.48)" }}
              className="group rounded-3xl backdrop-blur-xl border border-white/70 p-5 text-[#102030] flex flex-col justify-between min-h-[144px] shadow-[0_12px_32px_rgba(16,32,48,0.10)] hover:bg-white/65 transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#1E3347]">Active Fleet</span>
                <span className="h-7 w-7 rounded-full border border-white/80 bg-white/60 flex items-center justify-center">
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#102030]" />
                </span>
              </div>
              <div className="flex items-end justify-between gap-2 pt-3">
                <span className="font-serif-editorial text-5xl font-semibold leading-none tracking-tight text-[#0E2235]">
                  20
                </span>
                <span className="text-[10.5px] font-medium text-[#1E3347] text-right leading-tight max-w-[115px]">
                  Compact AI roles capturing leads
                </span>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* Fixed Right-Edge Step Rail (Classy Slate + Bronze) */}
      <div className="hidden lg:flex fixed right-5 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-3">
        {[
          { n: 1 as const, href: "#agents", label: "Agents Arc" },
          { n: 2 as const, href: "#scanner", label: "Scanner & AI Agent" },
          { n: 3 as const, href: "#pricing", label: "Pricing" },
        ].map((dot) => {
          const isAct = activeRail === dot.n
          return (
            <a
              key={dot.n}
              href={dot.href}
              title={dot.label}
              className={`h-8 w-8 rounded-full flex items-center justify-center font-mono-tech text-[10px] font-bold backdrop-blur-md transition-all ${
                isAct
                  ? "bg-[#2563EB] text-white border border-white/45 shadow-[0_0_18px_rgba(37,99,235,0.55)] scale-110"
                  : "bg-[#0F1A2A]/75 text-white/65 border border-white/20 hover:text-white"
              }`}
            >
              {dot.n}
            </a>
          )
        })}
      </div>

      {/* Smooth Sky-Blue -> Deep Classy Slate-Navy Bridge */}
      <div
        className="h-16 sm:h-24 w-full"
        style={{ background: "linear-gradient(180deg, #93ADC2 0%, #314860 52%, #111D2E 100%)" }}
        aria-hidden="true"
      />

      {/* ================================================================= */}
      {/*  SECTION 2 — COMPACT CLASSY 3D AGENT ARC WITH MINI EMBLEM LOGOS    */}
      {/* ================================================================= */}
      <section
        id="agents"
        className="relative overflow-hidden bg-gradient-to-b from-[#111D2E] via-[#15243A] to-[#0F1A2A] px-4 sm:px-8 pt-10 pb-20 sm:pb-24 scroll-mt-12"
      >
        {/* Dynamic Warm Bronze/Cobalt Floor Spotlight */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[360px] transition-all duration-700"
          style={{
            background: `radial-gradient(ellipse 65% 70% at 50% 82%, ${activeAgent.glow} 0%, transparent 72%)`,
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <span className="font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.22em] text-[#DFC097]">
                20 AI Agents · Compact Studio Arc
              </span>
              <h2 className="font-condensed-italic text-3xl sm:text-5xl font-black text-white tracking-tight leading-[0.95] mt-1">
                {activeAgent.name}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous agent"
                onClick={() => setArcIndex((i) => (i - 1 + ARC_AGENTS.length) % ARC_AGENTS.length)}
                className="h-9 w-9 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 flex items-center justify-center transition"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next agent"
                onClick={() => setArcIndex((i) => (i + 1) % ARC_AGENTS.length)}
                className="h-9 w-9 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 flex items-center justify-center transition"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Sleek Compact 3D Arc Stage */}
          <div className="relative h-[250px] sm:h-[275px] flex items-center justify-center" style={{ perspective: "1100px" }}>
            {/* Dual Subtle Champagne-Slate Pedestals */}
            <div
              className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 w-28 h-3.5 rounded-full bg-gradient-to-b from-slate-300/35 to-slate-900 border border-white/20"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 w-36 h-4 rounded-full bg-gradient-to-b from-slate-400/35 to-[#0B1420] border border-[#C8A27A]/35 transition-shadow duration-500"
              style={{ boxShadow: `0 0 32px ${activeAgent.glow}` }}
              aria-hidden="true"
            />

            {ARC_AGENTS.map((agent, i) => {
              let offset = i - arcIndex
              if (offset > ARC_AGENTS.length / 2) offset -= ARC_AGENTS.length
              if (offset < -ARC_AGENTS.length / 2) offset += ARC_AGENTS.length
              const abs = Math.abs(offset)
              if (abs > 3) return null
              const isCenter = offset === 0
              const Icon = agent.icon

              return (
                <motion.button
                  key={agent.id}
                  type="button"
                  onClick={() => setArcIndex(i)}
                  animate={{
                    x: offset * (abs === 1 ? 148 : abs === 2 ? 268 : 368),
                    z: -abs * 110,
                    rotateY: -offset * 20,
                    scale: isCenter ? 1 : abs === 1 ? 0.84 : abs === 2 ? 0.72 : 0.6,
                    opacity: isCenter ? 1 : abs === 1 ? 0.82 : abs === 2 ? 0.52 : 0.25,
                  }}
                  transition={{ type: "spring", stiffness: 150, damping: 24 }}
                  style={{
                    transformStyle: "preserve-3d",
                    zIndex: 20 - abs,
                    borderColor: isCenter ? `${agent.accent}CC` : "rgba(255,255,255,0.16)",
                    boxShadow: isCenter ? `0 22px 54px ${agent.glow}` : "0 12px 26px rgba(5,12,24,0.45)",
                  }}
                  className={`absolute w-[176px] sm:w-[196px] h-[188px] sm:h-[204px] rounded-[24px] border p-4 flex flex-col justify-between text-left overflow-hidden backdrop-blur-xl ${
                    abs >= 2 ? "hidden sm:flex" : "flex"
                  } bg-gradient-to-b from-[#1E314A] via-[#152438] to-[#0E1826]`}
                >
                  {isCenter && (
                    <div
                      className="laser-scan-beam pointer-events-none absolute left-0 right-0 top-5 h-[2px]"
                      style={{
                        background: `linear-gradient(90deg, transparent, ${agent.accent}, transparent)`,
                        boxShadow: `0 0 12px ${agent.accent}`,
                      }}
                      aria-hidden="true"
                    />
                  )}

                  {/* Compact Mini Emblem Logo Badge (`CEO`, `SL`, `LI`, `EM`, `VC`, `WA`, `CR`) */}
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 border"
                      style={{
                        backgroundColor: `${agent.accent}22`,
                        borderColor: `${agent.accent}70`,
                      }}
                    >
                      <Icon className="w-3.5 h-3.5" style={{ color: agent.accent }} />
                      <span className="font-mono-tech text-[9.5px] font-bold tracking-wider text-white">
                        {agent.code}
                      </span>
                    </div>
                    <span className="font-mono-tech text-[8.5px] font-semibold uppercase tracking-wider text-white/55">
                      Live
                    </span>
                  </div>

                  <div>
                    <div
                      className="font-condensed-italic text-3xl font-black leading-none"
                      style={{ color: isCenter ? agent.accent : "#FFFFFF" }}
                    >
                      {agent.metric}
                    </div>
                    <div className="text-[9.5px] font-mono-tech text-white/60 uppercase tracking-wider mt-0.5">
                      {agent.metricLabel}
                    </div>
                    <div className="text-xs font-bold text-white mt-1.5">{agent.name}</div>
                  </div>
                </motion.button>
              )
            })}
          </div>

          <div className="max-w-lg mx-auto text-center mt-6 space-y-3.5">
            <p className="text-sm text-slate-200 leading-relaxed">{activeAgent.desc}</p>
            <div className="flex items-center justify-center gap-2">
              {ARC_AGENTS.map((a, idx) => (
                <button
                  key={a.id}
                  type="button"
                  aria-label={`Select ${a.name}`}
                  onClick={() => setArcIndex(idx)}
                  className="h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width: idx === arcIndex ? "32px" : "10px",
                    backgroundColor: idx === arcIndex ? a.accent : "rgba(255,255,255,0.22)",
                  }}
                />
              ))}
            </div>
            <Link
              href={user ? "/dashboard" : "/signup?plan=small"}
              className="inline-flex items-center gap-2 rounded-full bg-white text-[#0F1A2A] px-5 py-2 text-xs font-bold hover:bg-[#DFC097] transition"
            >
              <span>{user ? "Open Live Workspace" : `Hire ${activeAgent.name}`}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/*  SECTION 3 — REAL SCANNER + LIVE AI AGENT + TELEMETRY GRAPHS       */}
      {/* ================================================================= */}
      <section
        id="scanner"
        className="relative overflow-hidden bg-[#0D1726] px-4 sm:px-8 py-20 border-t border-white/10 scroll-mt-12"
      >
        <div
          className="pointer-events-none absolute -top-24 right-0 w-[480px] h-[480px] rounded-full blur-[120px] opacity-25"
          style={{ background: "radial-gradient(circle, #C8A27A 0%, transparent 70%)" }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-0 left-0 w-[460px] h-[460px] rounded-full blur-[120px] opacity-25"
          style={{ background: "radial-gradient(circle, #2563EB 0%, transparent 70%)" }}
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Switchable Live Scanner OR Live Ask AI Agent */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono-tech inline-flex items-center gap-2 rounded-full bg-white/10 border border-[#C8A27A]/40 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F5DEC0]">
                <ScanSearch className="w-3.5 h-3.5 text-[#DFC097]" />
                Live Scanner &amp; AI Agent
              </span>

              <div className="inline-flex rounded-full bg-white/10 border border-white/15 p-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setCommandMode("scan")}
                  className={`px-3.5 py-1 rounded-full transition ${
                    commandMode === "scan" ? "bg-[#2563EB] text-white" : "text-white/70 hover:text-white"
                  }`}
                >
                  Scan Site
                </button>
                <button
                  type="button"
                  onClick={() => setCommandMode("agent")}
                  className={`px-3.5 py-1 rounded-full inline-flex items-center gap-1 transition ${
                    commandMode === "agent" ? "bg-[#C8A27A] text-[#0F1A2A]" : "text-white/70 hover:text-white"
                  }`}
                >
                  <Mic className="w-3 h-3" />
                  Ask AI Agent
                </button>
              </div>
            </div>

            <h2 className="font-condensed-italic text-3xl sm:text-5xl font-black text-white leading-[0.95]">
              {commandMode === "scan"
                ? "Scan any site. Catch every lost lead."
                : "Command your RevPilot AI Agent live."}
            </h2>

            {commandMode === "agent" ? (
              <div className="rounded-3xl bg-white/[0.06] border border-[#C8A27A]/35 p-4 backdrop-blur-xl">
                <VoiceCommandAgent dark />
              </div>
            ) : (
              <>
                <p className="text-sm text-slate-300 leading-relaxed max-w-lg">
                  Real read-only deep audit extracting CTAs, WhatsApp/email gaps, deterministic 0–100 score, and a ready-to-send outreach email draft.
                </p>

                <form
                  onSubmit={handleLiveScan}
                  className="flex flex-col sm:flex-row gap-2.5 p-1.5 rounded-2xl bg-white/[0.07] border border-white/20 backdrop-blur-xl"
                >
                  <div className="flex-1 flex items-center gap-2.5 px-3 py-2.5">
                    <Globe className="w-4 h-4 text-[#60A5FA] shrink-0" />
                    <input
                      type="text"
                      inputMode="url"
                      value={scanUrl}
                      onChange={(e) => setScanUrl(e.target.value)}
                      placeholder="https://yourwebsite.com"
                      aria-label="Website URL to scan"
                      className="w-full bg-transparent text-sm text-white placeholder:text-slate-400 outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={scanLoading}
                    className="rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] px-5 py-3 text-xs font-bold text-white uppercase tracking-wider transition disabled:opacity-60 shrink-0"
                  >
                    {scanLoading ? "Scanning..." : "Scan Now →"}
                  </button>
                </form>

                {scanError && (
                  <div className="rounded-2xl border border-amber-300/40 bg-amber-500/10 p-4 text-xs text-amber-100 flex items-center justify-between gap-3">
                    <span>{scanError}</span>
                    <Link href="/analyze" className="underline text-white shrink-0">Open /analyze →</Link>
                  </div>
                )}

                {scanResult && (
                  <div className="rounded-2xl border border-white/15 bg-white/[0.06] backdrop-blur-xl p-5 space-y-4 text-xs">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="text-[10px] font-mono-tech uppercase tracking-wider text-emerald-300">Live Scan Result</div>
                        <div className="text-base font-bold text-white mt-0.5">{scanResult.business_name || scanResult.url}</div>
                      </div>
                      {scanResult.deep_audit && (
                        <div className="rounded-xl bg-[#0B1420] border border-[#38BDF8]/50 px-3.5 py-2 text-center">
                          <span className="font-condensed-italic text-2xl font-black text-white">
                            {scanResult.deep_audit.overall_score}
                          </span>
                          <span className="text-white/60 text-[10px]"> /100</span>
                        </div>
                      )}
                    </div>

                    {scanResult.deep_audit?.draft_outreach_email && (
                      <div className="rounded-xl bg-[#0B1420]/70 border border-white/10 p-3.5 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-mono-tech text-[10px] uppercase text-[#60A5FA]">Draft Outreach Email</span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(scanResult.deep_audit?.draft_outreach_email || "")
                              setCopied(true)
                              setTimeout(() => setCopied(false), 1800)
                            }}
                            className="inline-flex items-center gap-1 text-[10px] font-bold text-white/80 hover:text-white"
                          >
                            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            {copied ? "Copied" : "Copy"}
                          </button>
                        </div>
                        <p className="text-slate-200 leading-relaxed whitespace-pre-wrap line-clamp-4">
                          {scanResult.deep_audit.draft_outreach_email}
                        </p>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-slate-300">CTAs found: <strong className="text-white">{scanResult.ctas.length}</strong> · Pages: <strong className="text-white">{scanResult.page_count}</strong></span>
                      <Link href={`/analyze?url=${encodeURIComponent(scanResult.url)}`} className="font-bold text-[#60A5FA] hover:underline">
                        Full Breakdown →
                      </Link>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* RIGHT: Classy Cobalt + Champagne Radar & Lead Velocity Graph */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-3xl border border-white/15 bg-gradient-to-br from-[#172840]/90 to-[#0F1A2A]/95 backdrop-blur-xl p-5 sm:p-6 space-y-5 shadow-[0_24px_56px_rgba(6,12,24,0.45)]">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#DFC097]">
                    {user ? "Workspace Telemetry" : "Demo Telemetry Preview"}
                  </span>
                  <h3 className="text-lg font-bold text-white mt-0.5 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[#60A5FA]" />
                    Lead Capture &amp; Scan Velocity
                  </h3>
                </div>
                <span className="rounded-full bg-[#2563EB]/25 border border-[#60A5FA]/40 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-[#BFDBFE]">
                  {user ? "Live" : "Demo"}
                </span>
              </div>

              {/* Compact Metrics Row */}
              <div className="grid grid-cols-3 gap-2.5 text-center">
                {[
                  { label: "Sample Score", val: "92/100" },
                  { label: "Avg Scan", val: "< 3s" },
                  { label: "Synced Agents", val: "20" },
                ].map((m) => (
                  <div key={m.label} className="rounded-xl bg-[#0B1420]/70 border border-white/10 py-2.5 px-2">
                    <div className="font-mono-tech text-sm sm:text-base font-bold text-white tabular-nums">{m.val}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{m.label}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                {/* Cobalt + Champagne Radar Sweep */}
                <div className="sm:col-span-4 flex items-center justify-center">
                  <div className="relative h-32 w-32 rounded-full border border-[#60A5FA]/40 bg-[#0A1320] flex items-center justify-center overflow-hidden">
                    <div className="absolute inset-4 rounded-full border border-white/15" />
                    <div className="absolute inset-9 rounded-full border border-white/15" />
                    <div
                      className="radar-spin absolute inset-0"
                      style={{
                        background:
                          "conic-gradient(from 0deg, transparent 0deg, transparent 285deg, rgba(56,189,248,0.42) 352deg, rgba(200,162,122,0.85) 360deg)",
                      }}
                    />
                    <span className="relative z-10 h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_12px_#fff]" />
                    <span className="absolute top-6 right-8 h-2 w-2 rounded-full bg-[#DFC097] animate-ping" />
                    <span className="absolute bottom-8 left-7 h-1.5 w-1.5 rounded-full bg-[#38BDF8] animate-pulse" />
                  </div>
                </div>

                {/* Exact-Height Animated Cobalt + Bronze Bar Graph */}
                <div className="sm:col-span-8 h-32 rounded-2xl bg-[#0A1320]/80 border border-white/10 p-3 flex items-end gap-1.5">
                  {DEMO_BARS.map((val, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ scaleY: 0.18 }}
                      whileInView={{ scaleY: 1 }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{ duration: 0.55, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
                      style={{
                        height: `${val}%`,
                        transformOrigin: "50% 100%",
                        background:
                          idx >= 7
                            ? "linear-gradient(180deg, #E5C59A 0%, #2563EB 100%)"
                            : "linear-gradient(180deg, #60A5FA 0%, rgba(37,99,235,0.38) 100%)",
                      }}
                      className="flex-1 rounded-t-md"
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10 text-xs">
                <span className="text-slate-300">
                  {user
                    ? "Your private graphs, CRM & AI chat are live."
                    : "Sign in to view your real graphs, CRM & AI chat."}
                </span>
                <Link
                  href={user ? "/dashboard" : "/login"}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#DFC097] text-[#0F1A2A] px-4 py-1.5 text-[11px] font-bold hover:bg-white transition shrink-0"
                >
                  {user ? "Open Dashboard" : "Sign In →"}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/*  SECTION 4 — 24s DEMO VIDEO (Requested Below Intro/Scanner!)       */}
      {/* ================================================================= */}
      <section id="demo" className="bg-[#111D2E] px-4 sm:px-8 py-16 border-t border-white/10 scroll-mt-12">
        <div className="max-w-5xl mx-auto rounded-3xl border border-[#C8A27A]/30 bg-gradient-to-br from-[#182942] to-[#0E1826] p-5 sm:p-7 shadow-[0_24px_60px_rgba(6,12,24,0.45)]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <span className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-[#DFC097]">
                Full Walkthrough Demo
              </span>
              <h2 className="font-condensed-italic text-2xl sm:text-4xl font-black text-white mt-0.5">
                Watch RevPilot Work in 24 Seconds
              </h2>
            </div>
            <span className="font-mono-tech text-[10.5px] text-slate-300 uppercase tracking-wider">
              HD MP4 · Narrated
            </span>
          </div>
          <div className="overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl">
            <video
              controls
              playsInline
              preload="metadata"
              poster="/demo/revpilot-demo-poster.jpg?v=13"
              className="w-full h-auto aspect-video block bg-black"
            >
              <source src="/demo/revpilot-demo.mp4?v=13" type="video/mp4" />
              Your browser does not support HTML5 video.
            </video>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/*  SECTION 5 — CLASSY SLATE + COBALT + CHAMPAGNE PRICING             */}
      {/* ================================================================= */}
      <section
        id="pricing"
        className="relative bg-[#0E1826] px-4 sm:px-8 py-20 border-t border-white/10 scroll-mt-12"
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="font-mono-tech text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#DFC097]">
                Launch Sale · 20% Off First 2 Months (USD)
              </span>
              <h2 className="font-condensed-italic text-4xl sm:text-5xl font-black text-white mt-1">
                Pick Your AI Fleet
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              <div className="inline-flex rounded-full bg-white/10 border border-white/15 p-1 text-xs font-bold">
                {(["small", "big"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSegment(s)}
                    className={`px-3.5 py-1.5 rounded-full transition ${
                      segment === s ? "bg-[#2563EB] text-white" : "text-white/70 hover:text-white"
                    }`}
                  >
                    {s === "small" ? "Small Biz" : "Big Biz"}
                  </button>
                ))}
              </div>
              <div className="inline-flex rounded-full bg-white/10 border border-white/15 p-1 text-xs font-bold">
                {(["promo", "monthly", "annual"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCycle(c)}
                    className={`px-3.5 py-1.5 rounded-full transition ${
                      cycle === c ? "bg-[#DFC097] text-[#0F1A2A]" : "text-white/70 hover:text-white"
                    }`}
                  >
                    {c === "promo" ? "20% Off" : c === "monthly" ? "Monthly" : "Annual"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className={`grid grid-cols-1 gap-4 ${visiblePlans.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2 lg:grid-cols-4"}`}>
            {visiblePlans.map((p) => {
              const displayPrice =
                cycle === "promo"
                  ? `$${p.promo.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                  : cycle === "monthly"
                    ? `$${p.monthly.toLocaleString("en-US")}`
                    : `$${p.annual.toLocaleString("en-US")}`
              const suffix = cycle === "annual" ? "/yr" : "/mo"

              return (
                <div
                  key={p.id}
                  className={`rounded-3xl border p-6 flex flex-col gap-4 transition ${
                    p.popular
                      ? "bg-gradient-to-b from-[#1E3557] to-[#111E31] border-[#DFC097]/75 shadow-[0_18px_48px_rgba(37,99,235,0.22)]"
                      : "bg-white/[0.05] border-white/15 hover:border-[#60A5FA]/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-white">{p.name}</h3>
                    {p.popular && (
                      <span className="rounded-full bg-[#DFC097] text-[#0F1A2A] text-[10px] font-bold uppercase px-2.5 py-0.5">
                        Popular
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="font-condensed-italic text-4xl font-black text-white tabular-nums">
                      {displayPrice}
                    </span>
                    <span className="text-xs text-slate-300">{suffix}</span>
                  </div>
                  <p className="text-xs text-slate-200">
                    {p.agents} AI {p.agents === 1 ? "Agent" : "Agents"} · {p.note}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {cycle === "promo" ? `Reg. $${p.monthly.toLocaleString("en-US")}/mo · 7-day refund` : "USD via PayPal · 7-day refund"}
                  </p>
                  <Link
                    href={user ? `/billing?plan=${p.id}` : `/signup?plan=${p.id}&cycle=${cycle === "annual" ? "annual" : "monthly"}`}
                    className={`mt-auto rounded-full py-2.5 text-center text-xs font-bold transition ${
                      p.popular
                        ? "bg-[#DFC097] text-[#0F1A2A] hover:bg-white"
                        : "bg-[#2563EB] text-white hover:bg-[#38BDF8] hover:text-[#0F1A2A]"
                    }`}
                  >
                    Get {p.name} →
                  </Link>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/*  SECTION 6 — FAQ & CLEAR SETTINGS SETUP GUIDE                      */}
      {/* ================================================================= */}
      <section
        id="faq"
        className="relative bg-gradient-to-b from-[#0E1826] via-[#132236] to-[#0E1826] px-4 sm:px-8 py-20 border-t border-white/10 scroll-mt-12"
      >
        <div className="max-w-4xl mx-auto">
          <h2 className="font-condensed-italic text-3xl sm:text-5xl font-black text-white text-center mb-10 tracking-tight">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {FAQS.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl border border-white/15 bg-white/[0.04] backdrop-blur-md px-5 py-4 open:border-[#DFC097]/55 transition"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm sm:text-base font-semibold text-white">
                  <span>{item.q}</span>
                  <ChevronDown className="w-4 h-4 text-[#DFC097] transition-transform group-open:rotate-180 shrink-0" />
                </summary>
                <p className="mt-3 text-xs sm:text-sm text-slate-300 leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/*  SECTION 7 — CRYSTAL-CLEAR "START WITH REVPILOT" CTA + SETTINGS    */}
      {/* ================================================================= */}
      <section className="bg-gradient-to-b from-[#0E1826] to-[#1A2A40] px-4 sm:px-8 pb-20 pt-8">
        <div className="max-w-4xl mx-auto rounded-3xl bg-white text-[#0F1A2A] p-7 sm:p-10 shadow-[0_28px_70px_rgba(6,12,24,0.45)] flex flex-col md:flex-row items-start md:items-center justify-between gap-7">
          <div className="space-y-3 max-w-lg">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-[#1D4ED8]">
              <Sparkles className="w-3 h-3" />
              Ready To Launch
            </span>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold leading-tight text-[#0F1A2A]">
              Claim your leads before another brand does.
            </h2>
            <ul className="space-y-1.5 text-xs sm:text-sm text-[#334155]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />
                Free website deep audit — no login needed
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />
                Logged-in workspace: live graphs, CRM &amp; AI chat
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0" />
                Your own Gmail OAuth, 10 languages &amp; Studio Voice
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-2.5 w-full md:w-auto shrink-0">
            <Link
              href={user ? "/dashboard" : "/signup"}
              className="rounded-full bg-[#0F1A2A] hover:bg-[#2563EB] text-white px-7 py-3 text-xs font-bold text-center uppercase tracking-wider transition shadow-md"
            >
              {user ? "Open Live Dashboard →" : "Create Free Account →"}
            </Link>
            <Link
              href="/login"
              className="rounded-full border border-slate-300 hover:border-[#0F1A2A] text-[#0F1A2A] px-7 py-2.5 text-xs font-bold text-center transition"
            >
              Sign In to Account
            </Link>
            <Link
              href="/settings"
              className="inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#475569] hover:text-[#1D4ED8] pt-1"
            >
              <Settings2 className="w-3.5 h-3.5" />
              Configure Gmail, Voice &amp; Language →
            </Link>
          </div>
        </div>
      </section>

      {/* Clean Minimal Footer */}
      <footer className="bg-[#0B1420] border-t border-white/10 px-5 pt-10 pb-24 text-[11px] text-slate-400">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-white font-semibold">
            <span className="h-5 w-5 rounded-full bg-[#2563EB] flex items-center justify-center">
              <Zap className="w-3 h-3 text-white fill-current" />
            </span>
            <span>© 2026 RevPilot · Built by Aavesh Khan (Jodhpur, India)</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy" className="hover:text-white">Privacy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
            <a href="mailto:supportrevpilot@gmail.com" className="hover:text-white">supportrevpilot@gmail.com</a>
            <a href="https://x.com/RevPilot20" target="_blank" rel="noopener noreferrer" className="hover:text-white">@RevPilot20</a>
          </div>
        </div>
      </footer>
    </main>
  )
}
