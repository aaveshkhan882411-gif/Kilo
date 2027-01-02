"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import {
  ArrowRight,
  ChevronDown,
  Globe,
  HardDrive,
  Lock,
  Mail,
  Mic,
  ScanSearch,
  Smartphone,
  Sparkles,
  TrendingUp,
  Workflow,
} from "lucide-react"

const PIPELINE = [
  {
    step: "01",
    title: "Speak or Type",
    desc: "Tell RevPilot your business goal using voice or text in English or 9 other global languages.",
    icon: Mic,
    badge: "Voice + Chat",
  },
  {
    step: "02",
    title: "Scan Website & Plan",
    desc: "Our analyzer checks your live site for growth bottlenecks, missing conversions, and quick wins.",
    icon: ScanSearch,
    badge: "Live Audit",
  },
  {
    step: "03",
    title: "Run Agents Automatically",
    desc: "Up to 20 AI agents execute tasks, follow up on leads, and send emails from your own Gmail.",
    icon: Workflow,
    badge: "12 Core Tools",
  },
  {
    step: "04",
    title: "Book Meetings & Track Deals",
    desc: "Every booked call, pipeline stage, and sales win updates automatically inside your dashboard.",
    icon: TrendingUp,
    badge: "USD Revenue",
  },
]

const STACK_PILLARS = [
  { icon: Mail, title: "Your Own Gmail", note: "Connects via OAuth & follows Gmail's safe limits" },
  { icon: Lock, title: "Owner Security Center", note: "HTTP-only cookies, session revoke & audit logs" },
  { icon: HardDrive, title: "Browser Chat Privacy", note: "IndexedDB stores chat history on your device" },
  { icon: Smartphone, title: "Installable PWA App", note: "Runs like a native app on phone & desktop" },
  { icon: Globe, title: "10 Global Languages", note: "EN default, AR (RTL), FR-CA, RU, ES, DE, ZH, HI, PT, JA" },
  { icon: Sparkles, title: "Zero Vendor Lock-in", note: "Bring your own WhatsApp & Voice keys anytime" },
]

const FAQS = [
  {
    q: "Can I sign in with Google in 1 click?",
    a: "Yes. Click Continue with Google on Sign In or Sign Up — it creates your workspace and connects your Gmail for outreach automatically.",
  },
  {
    q: "How do email sending limits work with many users?",
    a: "Every customer connects their own Gmail via OAuth, so sending stays within your own account's normal Gmail limits and never shares quota with other users.",
  },
  {
    q: "What currency is billing in?",
    a: "Every plan and Membership Club tier is billed strictly in USD ($), via PayPal (USD) checkout — card checkout coming soon.",
  },
  {
    q: "Can I install RevPilot on my phone like an app?",
    a: "Yes. RevPilot is a full installable PWA — add it to your Android, iPhone, or Chrome desktop home screen directly from your browser.",
  },
]

export function CinematicStory() {
  return (
    <section className="below-fold-perf relative overflow-hidden bg-transparent px-5 py-16 sm:py-20 border-t border-purple-100/60">
      <div className="max-w-5xl mx-auto space-y-14 sm:space-y-20">
        {/* 4-Step Animated Cinematic Pipeline */}
        <div>
          <motion.div
            initial={{ opacity: 1, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.3 }}
            className="text-center max-w-2xl mx-auto mb-12"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#6D28D9] mb-3">
              <Sparkles className="w-3 h-3" />
              How RevPilot Works
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#1E0A5E] tracking-tight">
              From one voice prompt to autonomous revenue.
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative">
            {PIPELINE.map((item, idx) => {
              const Icon = item.icon
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 1, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.05 }}
                  transition={{ duration: 0.26, delay: idx * 0.04 }}
                  className="cine-card-agent agent-tile-wave rounded-2xl p-5 flex flex-col gap-3 relative overflow-hidden"
                  style={{ animationDelay: `${idx * 0.4}s` }}
                >
                  <span className="agent-signal-rail" style={{ animationDelay: `${idx * 0.5}s` }} aria-hidden="true" />
                  <div className="flex items-center justify-between pt-1">
                    <span className="agent-orb-icon inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#6D28D9] to-[#A855F7] text-white shadow-md">
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="text-xs font-bold tracking-widest text-purple-300">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white">{item.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed flex-1">{item.desc}</p>
                  <span className="inline-flex w-fit items-center rounded-full bg-cyan-500/15 border border-cyan-400/35 px-2.5 py-0.5 text-[10px] font-semibold text-cyan-200">
                    {item.badge}
                  </span>
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Real Playable Product Demo Video (HTTP 200/206 faststart MP4) */}
        <motion.div
          id="demo-video"
          initial={{ opacity: 1, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.3 }}
          className="scroll-mt-24 rounded-3xl bg-[#061426] border border-cyan-400/30 p-5 sm:p-7 text-white shadow-[0_24px_64px_rgba(3,8,18,0.35)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cyan-200 mb-1.5">
                Live Demo Walkthrough
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-white">
                See RevPilot Capture Global Leads in 24 Seconds
              </h3>
            </div>
            <span className="text-[11px] font-medium text-cyan-200/85">
              3D Earth Sales Demo · Self-hosted HD MP4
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
        </motion.div>

        {/* Live Animated Backend Cinematic ROI Band */}
        <motion.div
          initial={{ opacity: 1, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.34 }}
          className="backend-cine-bg rounded-3xl p-7 sm:p-10 text-white shadow-[0_28px_80px_rgba(46,16,101,0.38)]"
        >
          {/* Moving grid & scanline behind content */}
          <div className="backend-cine-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
          <div className="backend-scanline" aria-hidden="true" />
          <div className="aurora-orb-a pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#C084FC]/45 blur-[85px]" aria-hidden="true" />
          <div className="aurora-orb-b pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#7C3AED]/45 blur-[90px]" aria-hidden="true" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-purple-100 mb-3">
                Live Backend & Value Engine
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold leading-tight mb-3">
                Competitors sell 1 agent for $1,500/mo. RevPilot gives you 1–20 real agents.
              </h3>
              <p className="text-sm text-purple-100/90 mb-6">
                Lower cost per agent, real multi-tenant FastAPI + Neon Postgres + Redis backend, and your own Gmail OAuth sending built right in.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/signup"
                  className="btn-sheen inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#1E0A5E] hover:bg-purple-50 transition shadow-md"
                >
                  <span>Continue with Google</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/analyze"
                  className="rounded-full bg-white/10 border border-white/25 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/20 transition"
                >
                  Try Free Website Scan
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl bg-black/45 backdrop-blur-md border border-white/15 p-5">
                <div className="text-[11px] uppercase tracking-wider text-purple-200">Typical Agency</div>
                <div className="text-3xl font-bold mt-2 line-through opacity-75">$1,500</div>
                <div className="text-xs text-purple-200 mt-1">per single AI bot / month</div>
                <ul className="mt-4 space-y-1.5 text-xs text-purple-100/80">
                  <li>× Shared email limits</li>
                  <li>× No full workforce sync</li>
                  <li>× Extra setup retainers</li>
                </ul>
              </div>
              <div className="cine-laser-gold">
              <div className="h-full rounded-[24px] bg-white text-[#1E0A5E] p-5 shadow-xl">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#6D28D9]">RevPilot Autonomous</div>
                <div className="text-3xl font-bold mt-2">$239.96</div>
                <div className="text-xs text-[#6B7280] mt-1">per agent / mo ($4,799.20 ÷ 20, first 2 mo 20% off)</div>
                <ul className="mt-4 space-y-1.5 text-xs text-[#374151] font-medium">
                  <li>✓ Small Biz starts at $79.20/mo (1 agent)</li>
                  <li>✓ Own Gmail OAuth + Voice + CRM</li>
                  <li>✓ 20% off first 2 months · USD only</li>
                </ul>
              </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Built-In Security, Refund & Company Transparency Strip */}
        <div className="rounded-2xl bg-white border border-cyan-200/80 p-5 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs shadow-sm">
          <div className="space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#0284C7]">Architecture &amp; Security</div>
            <p className="font-bold text-[#061426]">Multi-Tenant Isolation + OAuth</p>
            <p className="text-[#475569] leading-relaxed">
              FastAPI + Neon Postgres (org-scoped queries) + Redis rate limits, HTTPS/TLS, HTTP-only cookies, and Gmail OAuth Limited Use (zero password storage).
            </p>
          </div>
          <div className="space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Refund &amp; Billing Policy</div>
            <p className="font-bold text-[#061426]">7-Day Refund · USD Only</p>
            <p className="text-[#475569] leading-relaxed">
              PayPal USD checkout, cancel anytime, no hidden API markups. Read full{" "}
              <Link href="/terms" className="underline text-[#0284C7] hover:text-[#061426]">Terms</Link>{" "}
              and{" "}
              <Link href="/privacy" className="underline text-[#0284C7] hover:text-[#061426]">Privacy Policy</Link>.
            </p>
          </div>
          <div className="space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#6D28D9]">Founder &amp; Support</div>
            <p className="font-bold text-[#061426]">Aavesh Khan · Independent Project</p>
            <p className="text-[#475569] leading-relaxed">
              Jodhpur, Rajasthan, India · Support:{" "}
              <a href="mailto:supportrevpilot@gmail.com" className="underline text-[#0284C7]">supportrevpilot@gmail.com</a>{" "}
              (24–48h IST) · Official X:{" "}
              <a href="https://x.com/RevPilot20" target="_blank" rel="noopener noreferrer" className="underline text-[#0284C7]">@RevPilot20</a>.
            </p>
          </div>
        </div>

        {/* Built-In Security & Included Stack Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {STACK_PILLARS.map((item, idx) => {
            const Icon = item.icon
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 1, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{ duration: 0.24, delay: idx * 0.025 }}
                className="cine-card-agent flex items-start gap-3 rounded-2xl p-4 shadow-sm"
              >
                <span className="agent-orb-icon inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 border border-cyan-400/30 text-cyan-300">
                  <Icon className="w-4 h-4" />
                </span>
                <div>
                  <h4 className="text-sm font-bold text-white">{item.title}</h4>
                  <p className="text-xs text-slate-300 mt-0.5">{item.note}</p>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Crisp Quick FAQ (fills missing buyer confidence piece) */}
        <div className="max-w-3xl mx-auto">
          <h3 className="text-center text-2xl font-bold text-[#1E0A5E] mb-6">
            Quick Answers
          </h3>
          <div className="space-y-2.5">
            {FAQS.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl bg-white border border-purple-100 px-5 py-4 shadow-sm"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-[#1E0A5E]">
                  <span>{item.q}</span>
                  <ChevronDown className="w-4 h-4 text-[#6D28D9] transition-transform group-open:rotate-180 shrink-0" />
                </summary>
                <p className="mt-2.5 text-xs text-[#6B7280] leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
