"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ApiError,
  AUTH_CHANGE_EVENT,
  authApi,
  getCachedUser,
  UserProfile,
} from "@/lib/api"
import { motion } from "framer-motion"
import { Building2, Check, Crown, Flame, ShieldCheck, Sparkles, Store, Tag, Zap } from "lucide-react"

interface PricingPlan {
  id: string
  name: string
  segment: "small" | "big"
  monthly: number
  promoMonthly: number
  annual: number
  agents: number
  popular?: boolean
  trial: string
  scopeNote: string
  features: string[]
}

const SMALL_PLANS: PricingPlan[] = [
  {
    id: "micro",
    name: "Mini Starter",
    segment: "small",
    monthly: 99,
    promoMonthly: 79.2,
    annual: 999,
    agents: 1,
    trial: "7-Day Refund",
    scopeNote: "Short Access · Solo Shops",
    features: [
      "1 AI Agent (Lead / Reply)",
      "Basic CRM (up to 250 leads)",
      "Gmail Auto-Message",
      "Email Support",
    ],
  },
  {
    id: "small",
    name: "Small Biz",
    segment: "small",
    monthly: 299,
    promoMonthly: 239.2,
    annual: 2999,
    agents: 2,
    popular: true,
    trial: "7-Day Refund",
    scopeNote: "Short Access · Clinics & Local",
    features: [
      "2 AI Agents (Sales + Email)",
      "CRM (up to 1,000 leads)",
      "Auto-Message & Payment Date Reminders",
      "1-Click WhatsApp Links",
    ],
  },
  {
    id: "growth_sb",
    name: "Growth Lite",
    segment: "small",
    monthly: 599,
    promoMonthly: 479.2,
    annual: 5999,
    agents: 3,
    trial: "7-Day Refund",
    scopeNote: "Short Access · Growing Teams",
    features: [
      "3 AI Agents (Sales + Email + Follow-Up)",
      "Website Scan + Auto Proposal PDF",
      "Payment Reminders + WhatsApp Links",
      "Standard Support",
    ],
  },
]

const BIG_PLANS: PricingPlan[] = [
  {
    id: "standard",
    name: "Standard",
    segment: "big",
    monthly: 1999,
    promoMonthly: 1599.2,
    annual: 19990,
    agents: 4,
    trial: "7-Day Refund",
    scopeNote: "Full Access · Agencies",
    features: [
      "4 AI Agents",
      "CRM & Lead Scoring",
      "Gmail OAuth (uses Gmail's own limits)",
      "Basic Support",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    segment: "big",
    monthly: 2999,
    promoMonthly: 2399.2,
    annual: 29990,
    agents: 7,
    popular: true,
    trial: "7-Day Refund",
    scopeNote: "Full Access · Scaling Brands",
    features: [
      "7 AI Agents",
      "Gmail + WhatsApp + Calendar",
      "Automated Workflows",
      "Priority Support",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    segment: "big",
    monthly: 3999,
    promoMonthly: 3199.2,
    annual: 39990,
    agents: 13,
    trial: "7-Day Refund",
    scopeNote: "Full Access · Multi-Team",
    features: [
      "13 AI Agents",
      "Full Sales Workforce",
      "Custom Integrations",
      "Dedicated Support",
    ],
  },
  {
    id: "autonomous",
    name: "Autonomous",
    segment: "big",
    monthly: 5999,
    promoMonthly: 4799.2,
    annual: 59990,
    agents: 20,
    trial: "7-Day Refund",
    scopeNote: "Unlimited · White-Label",
    features: [
      "All 20 AI Agents",
      "Voice + Full Autonomy",
      "White-Label Option",
      "Dedicated Infrastructure",
    ],
  },
]

const SMALL_DETAILS = [
  { label: "Small Business Access", value: "$79.20–$479.20/mo (Promo)", note: "1–3 agents · focused short access" },
  { label: "Big Business Access", value: "$1,599.20–$4,799.20/mo (Promo)", note: "4–20 agents · full autonomy & voice" },
  { label: "Membership Club", value: "$150/mo · $700/6mo · $1,000/yr", note: "Templates, playbooks & early drops" },
  { label: "Checkout Options", value: "PayPal (USD)", note: "Card coming soon · 7-day refund" },
]

function PlanCard({
  plan,
  cycle,
  isSignedIn,
  isOwner,
}: {
  plan: PricingPlan
  cycle: "promo" | "monthly" | "annual"
  isSignedIn: boolean
  isOwner: boolean
}) {
  const savingsTwoMo = (plan.monthly - plan.promoMonthly) * 2
  const perAgent =
    cycle === "promo"
      ? Math.round(plan.promoMonthly / plan.agents)
      : cycle === "monthly"
      ? Math.round(plan.monthly / plan.agents)
      : Math.round(plan.annual / 12 / plan.agents)

  const isSmall = plan.segment === "small"
  const isDark = plan.id === "premium" || plan.id === "autonomous" || (isSmall && plan.popular)

  const cardTheme = isSmall
    ? plan.popular
      ? "bg-gradient-to-br from-[#064E3B] via-[#047857] to-[#0F766E] text-white border-emerald-300/70 shadow-[0_20px_48px_rgba(5,150,105,0.32)]"
      : "bg-gradient-to-br from-[#FFFFFF] via-[#ECFDF5] to-[#F0FDFA] text-[#064E3B] border-emerald-200 shadow-[0_12px_30px_rgba(16,185,129,0.12)]"
    : plan.id === "standard"
    ? "bg-gradient-to-br from-[#FFFFFF] via-[#F3E8FF] to-[#E0E7FF] text-[#120726] border-[#A855F7]/40 shadow-[0_14px_36px_rgba(124,58,237,0.16)]"
    : plan.id === "premium"
    ? "bg-gradient-to-br from-[#3B0764] via-[#6D28D9] to-[#A21CAF] text-white border-amber-300/75 shadow-[0_24px_60px_rgba(109,40,217,0.42)] ring-2 ring-amber-300/35"
    : plan.id === "enterprise"
    ? "bg-gradient-to-br from-[#EEF2FF] via-[#F8E8FF] to-[#FFFFFF] text-[#120726] shadow-[0_14px_36px_rgba(99,102,241,0.18)]"
    : "bg-gradient-to-br from-[#0B0617] via-[#1E0A5E] to-[#4C1D95] text-white border-amber-300/55 shadow-[0_22px_58px_rgba(15,3,40,0.5)]"

  const priceClass = isSmall
    ? plan.popular
      ? "bg-gradient-to-r from-[#FFFFFF] via-[#A7F3D0] to-[#FEF08A] bg-clip-text text-transparent"
      : "bg-gradient-to-r from-[#047857] to-[#0D9488] bg-clip-text text-transparent"
    : plan.id === "premium"
    ? "bg-gradient-to-r from-[#FFFFFF] via-[#FEF08A] to-[#FDE68A] bg-clip-text text-transparent"
    : plan.id === "autonomous"
    ? "bg-gradient-to-r from-[#FDE68A] via-[#F5D0FE] to-[#FFFFFF] bg-clip-text text-transparent"
    : plan.id === "enterprise"
    ? "bg-gradient-to-r from-[#4338CA] to-[#9333EA] bg-clip-text text-transparent"
    : "bg-gradient-to-r from-[#5B21B6] to-[#C026D3] bg-clip-text text-transparent"

  const btnTheme = isSmall
    ? plan.popular
      ? "bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-200 text-[#064E3B] hover:brightness-105 shadow-md"
      : "bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:brightness-105 shadow-md"
    : plan.id === "premium"
    ? "bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 text-[#1E0A5E] hover:brightness-105 shadow-[0_10px_28px_rgba(251,191,36,0.38)]"
    : plan.id === "autonomous"
    ? "bg-gradient-to-r from-[#F59E0B] via-[#A855F7] to-[#EC4899] text-white hover:opacity-95 shadow-[0_10px_28px_rgba(217,70,239,0.35)]"
    : plan.id === "enterprise"
    ? "bg-gradient-to-r from-[#4F46E5] to-[#9333EA] text-white hover:opacity-95 shadow-md"
    : "bg-gradient-to-r from-[#6D28D9] to-[#C026D3] text-white hover:opacity-95 shadow-md"

  const frameClass = isSmall
    ? plan.popular
      ? "cine-laser-emerald"
      : "rounded-[26px] p-[2px] bg-gradient-to-br from-emerald-300 via-teal-200 to-emerald-300"
    : isDark
    ? "cine-laser-gold"
    : "cine-laser-violet"

  return (
    <div className={`transition-transform duration-300 ease-out hover:-translate-y-1.5 ${frameClass}`}>
      <div className={`h-full rounded-[24px] p-6 flex flex-col border border-transparent ${cardTheme}`}>
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 mb-1.5">
          <h3 className="text-[17px] font-extrabold tracking-tight">{plan.name}</h3>
          {plan.popular ? (
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full shadow-sm whitespace-nowrap shrink-0 ${
                isSmall ? "bg-amber-300 text-[#064E3B]" : "bg-amber-300 text-[#1E0A5E]"
              }`}
            >
              <Crown className="w-2.5 h-2.5 crown-float" />
              Popular
            </span>
          ) : (
            <span
              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
                isDark
                  ? "bg-amber-300/20 text-amber-200 border border-amber-300/40"
                  : isSmall
                  ? "bg-emerald-600/10 text-emerald-800 border border-emerald-300"
                  : "bg-purple-600/10 text-[#6D28D9] border border-purple-300/50"
              }`}
            >
              {plan.trial}
            </span>
          )}
        </div>

        <p className={`text-[10px] font-semibold uppercase tracking-wider mb-3 ${isDark ? "text-amber-200/85" : isSmall ? "text-emerald-700" : "text-purple-700"}`}>
          {plan.scopeNote}
        </p>

        {cycle === "promo" && (
          <>
            <div className="text-3xl font-extrabold flex items-baseline gap-0.5">
              <span className={priceClass}>${plan.promoMonthly.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              <span className={`text-sm font-medium ${isDark ? "text-white/80" : "text-gray-600"}`}>/mo</span>
            </div>
            <p className={`text-xs mt-1 ${isDark ? "text-amber-100/90" : isSmall ? "text-emerald-900" : "text-[#4C1D95]"}`}>
              <span className="line-through opacity-70">${plan.monthly.toLocaleString("en-US")}</span>{" "}
              · Save <strong className={isDark ? "text-amber-300" : "text-emerald-600"}>${savingsTwoMo.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong> (2 mo)
            </p>
          </>
        )}

        {cycle === "monthly" && (
          <>
            <div className="text-3xl font-extrabold flex items-baseline gap-0.5">
              <span className={priceClass}>${plan.monthly.toLocaleString("en-US")}</span>
              <span className={`text-sm font-medium ${isDark ? "text-white/80" : "text-gray-600"}`}>/mo</span>
            </div>
            <p className={`text-xs mt-1 ${isDark ? "text-amber-100/90" : isSmall ? "text-emerald-900" : "text-[#4C1D95]"}`}>
              Promo: ${plan.promoMonthly.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/mo for first 2 months
            </p>
          </>
        )}

        {cycle === "annual" && (
          <>
            <div className="text-3xl font-extrabold flex items-baseline gap-0.5">
              <span className={priceClass}>${plan.annual.toLocaleString("en-US")}</span>
              <span className={`text-sm font-medium ${isDark ? "text-white/80" : "text-gray-600"}`}>/yr</span>
            </div>
            <p className={`text-xs mt-1 ${isDark ? "text-amber-100/90" : isSmall ? "text-emerald-900" : "text-[#4C1D95]"}`}>
              Billed annually in USD · Priority lock-in
            </p>
          </>
        )}

        <div
          className={`mt-3 inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
            isDark
              ? "bg-white/15 text-amber-100 border border-white/15"
              : isSmall
              ? "bg-white border border-emerald-200 text-emerald-800"
              : "bg-white/90 border border-purple-200 text-[#5B21B6]"
          }`}
        >
          <Zap className={`w-2.5 h-2.5 shrink-0 ${isDark ? "text-amber-300" : isSmall ? "text-emerald-600" : "text-[#7C3AED]"}`} />
          ~${perAgent}/agent · {plan.agents} {plan.agents === 1 ? "Agent" : "Agents"}
        </div>

        <ul className={`space-y-2.5 my-5 text-xs flex-1 ${isDark ? "text-purple-50" : "text-[#1F2937]"}`}>
          {plan.features.map((f) => (
            <li key={f} className="flex items-center gap-2">
              <Check className={`w-3.5 h-3.5 shrink-0 ${isDark ? "text-amber-300" : "text-emerald-600"}`} />
              <span>{f}</span>
            </li>
          ))}
        </ul>

        <Link
          href={
            isOwner
              ? "/dashboard"
              : isSignedIn
                ? `/billing?plan=${plan.id}&cycle=${cycle === "annual" ? "annual" : "monthly"}`
                : `/signup?plan=${plan.id}&cycle=${cycle === "annual" ? "annual" : "monthly"}`
          }
          className={`btn-sheen w-full py-2.5 rounded-full text-xs font-bold text-center transition ${btnTheme}`}
        >
          {isOwner
            ? "Included Free · Dashboard →"
            : isSignedIn
              ? `Go to Checkout (${plan.name}) →`
              : `Try ${plan.name} (${plan.agents} ${plan.agents === 1 ? "Agent" : "Agents"})`}
        </Link>
      </div>
    </div>
  )
}

export function Pricing() {
  const [cycle, setCycle] = useState<"promo" | "monthly" | "annual">("promo")
  const [segment, setSegment] = useState<"all" | "small" | "big">("small")
  const [isSignedIn, setIsSignedIn] = useState(false)
  const [isOwner, setIsOwner] = useState(false)

  useEffect(() => {
    let active = true
    const cached = getCachedUser()
    if (cached) {
      setIsSignedIn(true)
      setIsOwner(Boolean(cached.is_platform_owner))
    }

    const onAuthChange = (event: Event) => {
      if (!active) return
      const next = (event as CustomEvent<UserProfile | null>).detail ?? null
      setIsSignedIn(Boolean(next))
      setIsOwner(Boolean(next?.is_platform_owner))
    }
    window.addEventListener(AUTH_CHANGE_EVENT, onAuthChange)

    authApi
      .me()
      .then((me) => {
        if (!active) return
        setIsSignedIn(true)
        setIsOwner(Boolean(me?.is_platform_owner))
      })
      .catch((err) => {
        if (!active) return
        if (err instanceof ApiError && err.status === 401) {
          setIsSignedIn(false)
          setIsOwner(false)
        }
      })
    return () => {
      active = false
      window.removeEventListener(AUTH_CHANGE_EVENT, onAuthChange)
    }
  }, [])

  return (
    <section id="pricing" className="below-fold-perf relative z-10 px-5 py-20 scroll-mt-20 bg-white/80 border-t border-cyan-100">
      <div className="max-w-5xl mx-auto">
        {/* Limited-Time Sale Banner */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8 rounded-2xl banner-shimmer p-4 sm:px-6 text-white flex flex-col sm:flex-row items-center justify-between gap-3 shadow-[0_14px_38px_rgba(14,165,233,0.28)]"
        >
          <div className="flex items-center gap-2.5 text-sm font-semibold">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 shrink-0 agent-orb-icon">
              <Flame className="w-4 h-4 text-amber-300 crown-float" />
            </span>
            <span>
              Launch Sale: <span className="text-amber-200 font-bold">20% OFF</span> first 2 months — Small Business starts at <strong className="text-emerald-200">$79.20/mo</strong> (7-day refund guarantee)!
            </span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 border border-white/25 px-3 py-1 text-[11px] font-bold uppercase tracking-wide shrink-0">
            <Tag className="w-3 h-3" />
            USD Only
          </span>
        </motion.div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0284C7] mb-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#10B981]" />
              Small Business &amp; Big Business Plans (USD)
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#061426]">
              Simple pricing for every business size.
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            {/* Business Size Switcher */}
            <div className="inline-flex rounded-full bg-emerald-50 border border-emerald-200 p-1 gap-1">
              {[
                { id: "small", label: "Small Biz" },
                { id: "big", label: "Big Biz" },
                { id: "all", label: "All Plans" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSegment(tab.id as "all" | "small" | "big")}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                    segment === tab.id ? "bg-emerald-700 text-white shadow-sm" : "text-emerald-900 hover:bg-emerald-100"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Billing Cycle Switcher */}
            <div className="inline-flex flex-wrap rounded-full bg-[#F5F3FF] border border-[#DDD6FE] p-1 gap-1">
              {[
                { id: "promo", label: "20% Off" },
                { id: "monthly", label: "Monthly" },
                { id: "annual", label: "Annual" },
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCycle(c.id as "promo" | "monthly" | "annual")}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                    cycle === c.id ? "bg-[#0A0A0A] text-white shadow-sm" : "text-[#4B5563] hover:text-[#1E0A5E]"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* SMALL BUSINESS SECTION */}
        {(segment === "all" || segment === "small") && (
          <div className="mb-12">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="inline-flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Store className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-lg font-extrabold text-[#064E3B]">Small Business Pricing</h3>
                  <p className="text-xs text-[#4B5563]">Affordable short pricing &amp; focused AI access (1–3 agents) for solo shops, clinics &amp; local businesses.</p>
                </div>
              </div>
              <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[10px] font-bold uppercase text-emerald-800">
                {cycle === "promo"
                  ? "$79.20 – $479.20 / mo promo"
                  : cycle === "monthly"
                  ? "$99 – $599 / mo"
                  : "$999 – $5,999 / yr"}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {SMALL_PLANS.map((plan) => (
                <PlanCard key={plan.id} plan={plan} cycle={cycle} isSignedIn={isSignedIn} isOwner={isOwner} />
              ))}
            </div>
          </div>
        )}

        {/* BIG BUSINESS SECTION */}
        {(segment === "all" || segment === "big") && (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="inline-flex items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-purple-100 text-[#6D28D9]">
                  <Building2 className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-lg font-extrabold text-[#1E0A5E]">Big Business &amp; Enterprise Pricing</h3>
                  <p className="text-xs text-[#4B5563]">Full AI workforce (4–20 agents), voice automation, white-label &amp; dedicated infrastructure.</p>
                </div>
              </div>
              <span className="rounded-full bg-purple-50 border border-purple-200 px-3 py-1 text-[10px] font-bold uppercase text-[#5B21B6]">
                {cycle === "promo"
                  ? "$1,599.20 – $4,799.20 / mo promo"
                  : cycle === "monthly"
                  ? "$1,999 – $5,999 / mo"
                  : "$19,990 – $59,990 / yr"}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {BIG_PLANS.map((plan) => (
                <PlanCard key={plan.id} plan={plan} cycle={cycle} isSignedIn={isSignedIn} isOwner={isOwner} />
              ))}
            </div>
          </div>
        )}

        {/* 4 FREE Bonuses Included */}
        <div className="mt-10 rounded-2xl bg-gradient-to-br from-[#F5F3FF] via-white to-[#FAF5FF] border border-[#DDD6FE] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6D28D9]">
                <Sparkles className="w-3.5 h-3.5" />
                Included Free With Eligible Plans
              </div>
              <h3 className="text-lg font-bold text-[#1E0A5E] mt-0.5">
                4 Bonus Growth Tools — $0 Extra API Cost
              </h3>
            </div>
            <span className="rounded-full bg-[#1E0A5E] text-white px-3 py-1 text-[10px] font-bold uppercase tracking-wide">
              Auto-Message Included
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {[
              { title: "Auto-Message & Pay Dates", desc: "Gmail welcome replies & exact payment due reminders" },
              { title: "Auto Proposal PDF", desc: "Instant branded USD PDF + Gmail delivery" },
              { title: "WhatsApp + Payment Link", desc: "1-click wa.me + PayPal USD link" },
              { title: "Browser Voice + BYO Phone", desc: "Unlimited Studio Neural Voices ($0)" },
            ].map((b) => (
              <div key={b.title} className="cine-card-agent rounded-xl p-3.5 shadow-sm">
                <span className="agent-signal-rail" aria-hidden="true" />
                <div className="font-bold text-white flex items-center gap-1.5 pt-0.5">
                  <Check className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  <span>{b.title}</span>
                </div>
                <p className="text-[11px] text-slate-300 mt-1">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Optional Add-On: RevPilot Membership Club (collapsed to keep pricing focused) */}
        <details className="mt-7 group rounded-2xl bg-gradient-to-r from-[#FAF5FF] via-white to-[#F5D0FE]/30 border border-purple-200 p-4 sm:p-5">
          <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 text-sm font-bold text-[#1E0A5E]">
              <Crown className="w-4 h-4 text-[#6D28D9]" />
              <span>Optional Add-On: RevPilot Membership Club</span>
              <span className="text-[11px] font-semibold text-[#6D28D9]">($150/mo · $700/6mo · $1,000/yr)</span>
            </div>
            <span className="text-xs font-bold text-[#6D28D9] group-open:hidden">Show Details →</span>
            <span className="text-xs font-bold text-[#6D28D9] hidden group-open:inline">Hide ↑</span>
          </summary>
          <div className="mt-4 pt-4 border-t border-purple-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-[#4B5563] text-center sm:text-left">
              Templates, winning playbooks, voice prompts &amp; early feature drops — billed strictly in USD ($). Cancel anytime.
            </p>
            <Link
              href={isOwner ? "/dashboard" : isSignedIn ? "/billing?plan=membership" : "/signup?plan=membership"}
              className="btn-sheen px-6 py-2.5 rounded-full bg-gradient-to-r from-[#1E0A5E] to-[#6D28D9] text-white text-xs font-semibold hover:opacity-95 transition shrink-0 shadow-lg"
            >
              Join Club →
            </Link>
          </div>
        </details>

        {/* Summary grid */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SMALL_DETAILS.map((item) => (
            <div key={item.label} className="rounded-xl bg-white border border-purple-100 p-3.5 text-left">
              <div className="text-[10px] font-bold uppercase tracking-wider text-purple-600">{item.label}</div>
              <div className="text-xs font-bold text-[#1E0A5E] mt-1">{item.value}</div>
              <div className="text-[11px] text-[#6B7280] mt-0.5">{item.note}</div>
            </div>
          ))}
        </div>

        <p className="mt-5 text-center text-[11px] text-[#6B7280] inline-flex w-full items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#6D28D9]" />
          <span>
            All plans billed strictly in USD ($). Cancel anytime. Your Gmail OAuth &amp; browser chat privacy stay 100% under your control.
          </span>
        </p>
      </div>
    </section>
  )
}
