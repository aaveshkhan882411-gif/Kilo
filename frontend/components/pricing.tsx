"use client"

import { useState } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import { Check, Crown, Flame, ShieldCheck, Sparkles, Tag, Zap } from "lucide-react"

const PLANS = [
  {
    id: "standard",
    name: "Standard",
    monthly: 1999,
    promoMonthly: 1599,
    annual: 25000,
    agents: 4,
    trial: "7-Day Free Trial",
    features: [
      "4 AI Agents",
      "CRM & Lead Scoring",
      "Gmail OAuth (500–2k/day free)",
      "Basic Support",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    monthly: 2999,
    promoMonthly: 2399,
    annual: 35000,
    agents: 7,
    popular: true,
    trial: "7-Day Free Trial",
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
    monthly: 3999,
    promoMonthly: 3199,
    annual: 45000,
    agents: 13,
    trial: "5-Day Pilot",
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
    monthly: 5999,
    promoMonthly: 4799,
    annual: 59999,
    agents: 20,
    trial: "5-Day Pilot",
    features: [
      "All 20 AI Agents",
      "Voice + Full Autonomy",
      "White-Label Option",
      "Dedicated Infrastructure",
    ],
  },
]

const SMALL_DETAILS = [
  { label: "Launch Sale", value: "20% Off First 2 Months", note: "Applies automatically in USD" },
  { label: "Membership Club", value: "$150/mo · $700/6mo · $1,000/yr", note: "Templates, playbooks & early drops" },
  { label: "Checkout Options", value: "PayPal & Razorpay (USD)", note: "No INR / currency conversion surprises" },
  { label: "Extra Setup / White-Label", value: "Custom Quote", note: "Included in Autonomous tier" },
]

export function Pricing() {
  const [cycle, setCycle] = useState<"promo" | "monthly" | "annual">("promo")

  return (
    <section id="pricing" className="relative z-10 px-5 py-20 scroll-mt-20 bg-white/70 backdrop-blur-[2px] border-t border-[#EDE9FE]">
      <div className="max-w-5xl mx-auto">
        {/* Limited-Time Sale Banner */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          className="mb-8 rounded-2xl banner-shimmer p-4 sm:px-6 text-white flex flex-col sm:flex-row items-center justify-between gap-3 shadow-[0_14px_38px_rgba(109,40,217,0.32)]"
        >
          <div className="flex items-center gap-2.5 text-sm font-semibold">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 shrink-0 agent-orb-icon">
              <Flame className="w-4 h-4 text-amber-300 crown-float" />
            </span>
            <span>
              Limited-Time Launch Sale: <span className="text-amber-200 font-bold">20% OFF</span> first 2 months — save $800 to $2,400 USD.
            </span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/15 border border-white/25 px-3 py-1 text-[11px] font-bold uppercase tracking-wide shrink-0">
            <Tag className="w-3 h-3" />
            USD Only
          </span>
        </motion.div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6D28D9] mb-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Monthly · Promo · Annual Pricing (USD)
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#1E0A5E]">
              Simple, transparent pricing.
            </h2>
          </div>

          <div className="inline-flex flex-wrap rounded-full bg-[#F5F3FF] border border-[#DDD6FE] p-1 gap-1 w-fit">
            <button
              type="button"
              onClick={() => setCycle("promo")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                cycle === "promo" ? "bg-[#0A0A0A] text-white shadow-sm" : "text-[#4B5563] hover:text-[#1E0A5E]"
              }`}
            >
              20% Off Promo
            </button>
            <button
              type="button"
              onClick={() => setCycle("monthly")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                cycle === "monthly" ? "bg-[#0A0A0A] text-white shadow-sm" : "text-[#4B5563] hover:text-[#1E0A5E]"
              }`}
            >
              Regular Monthly
            </button>
            <button
              type="button"
              onClick={() => setCycle("annual")}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                cycle === "annual" ? "bg-[#0A0A0A] text-white shadow-sm" : "text-[#4B5563] hover:text-[#1E0A5E]"
              }`}
            >
              Annual USD
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {PLANS.map((plan) => {
            const savingsTwoMo = (plan.monthly - plan.promoMonthly) * 2
            const perAgent =
              cycle === "promo"
                ? Math.round(plan.promoMonthly / plan.agents)
                : cycle === "monthly"
                ? Math.round(plan.monthly / plan.agents)
                : Math.round(plan.annual / 12 / plan.agents)

            const isDark = plan.id === "premium" || plan.id === "autonomous"
            const cardTheme =
              plan.id === "standard"
                ? "bg-gradient-to-br from-[#FFFFFF] via-[#F3E8FF] to-[#E0E7FF] text-[#120726] border-[#A855F7]/40 shadow-[0_14px_36px_rgba(124,58,237,0.16)] hover:border-[#7C3AED]"
                : plan.id === "premium"
                ? "bg-gradient-to-br from-[#3B0764] via-[#6D28D9] to-[#A21CAF] text-white border-amber-300/75 shadow-[0_24px_60px_rgba(109,40,217,0.42)] ring-2 ring-amber-300/35"
                : plan.id === "enterprise"
                ? "bg-gradient-to-br from-[#EEF2FF] via-[#F8E8FF] to-[#FFFFFF] text-[#120726] shadow-[0_14px_36px_rgba(99,102,241,0.18)]"
                : "bg-gradient-to-br from-[#0B0617] via-[#1E0A5E] to-[#4C1D95] text-white border-amber-300/55 shadow-[0_22px_58px_rgba(15,3,40,0.5)] hover:border-amber-300"

            const priceClass =
              plan.id === "premium"
                ? "bg-gradient-to-r from-[#FFFFFF] via-[#FEF08A] to-[#FDE68A] bg-clip-text text-transparent"
                : plan.id === "autonomous"
                ? "bg-gradient-to-r from-[#FDE68A] via-[#F5D0FE] to-[#FFFFFF] bg-clip-text text-transparent"
                : plan.id === "enterprise"
                ? "bg-gradient-to-r from-[#4338CA] to-[#9333EA] bg-clip-text text-transparent"
                : "bg-gradient-to-r from-[#5B21B6] to-[#C026D3] bg-clip-text text-transparent"

            const btnTheme =
              plan.id === "premium"
                ? "bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 text-[#1E0A5E] hover:brightness-105 shadow-[0_10px_28px_rgba(251,191,36,0.38)]"
                : plan.id === "autonomous"
                ? "bg-gradient-to-r from-[#F59E0B] via-[#A855F7] to-[#EC4899] text-white hover:opacity-95 shadow-[0_10px_28px_rgba(217,70,239,0.35)]"
                : plan.id === "enterprise"
                ? "bg-gradient-to-r from-[#4F46E5] to-[#9333EA] text-white hover:opacity-95 shadow-md"
                : "bg-gradient-to-r from-[#6D28D9] to-[#C026D3] text-white hover:opacity-95 shadow-md"

            return (
              <div
                key={plan.id}
                className={`transition duration-200 hover:-translate-y-2 ${
                  isDark ? "cine-laser-gold" : "cine-laser-violet"
                }`}
              >
              <div
                className={`h-full rounded-[24px] p-6 flex flex-col ${cardTheme}`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h3 className="text-[17px] font-extrabold tracking-tight truncate">{plan.name}</h3>
                  {plan.popular ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-amber-300 text-[#1E0A5E] shadow-sm whitespace-nowrap shrink-0">
                      <Crown className="w-2.5 h-2.5 crown-float" />
                      Popular
                    </span>
                  ) : (
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
                        isDark
                          ? "bg-amber-300/20 text-amber-200 border border-amber-300/40"
                          : "bg-purple-600/10 text-[#6D28D9] border border-purple-300/50"
                      }`}
                    >
                      {plan.trial}
                    </span>
                  )}
                </div>

                {cycle === "promo" && (
                  <>
                    <div className="text-3xl font-extrabold flex items-baseline gap-0.5">
                      <span className={priceClass}>${plan.promoMonthly.toLocaleString("en-US")}</span>
                      <span className={`text-sm font-medium ${isDark ? "text-purple-100/80" : "text-gray-600"}`}>/mo</span>
                    </div>
                    <p className={`text-xs mt-1 ${isDark ? "text-amber-100/90" : "text-[#4C1D95]"}`}>
                      <span className="line-through opacity-70">${plan.monthly.toLocaleString("en-US")}</span>{" "}
                      · Save <strong className={isDark ? "text-amber-300" : "text-emerald-600"}>${savingsTwoMo.toLocaleString("en-US")}</strong> (2 mo)
                    </p>
                  </>
                )}

                {cycle === "monthly" && (
                  <>
                    <div className="text-3xl font-extrabold flex items-baseline gap-0.5">
                      <span className={priceClass}>${plan.monthly.toLocaleString("en-US")}</span>
                      <span className={`text-sm font-medium ${isDark ? "text-purple-100/80" : "text-gray-600"}`}>/mo</span>
                    </div>
                    <p className={`text-xs mt-1 ${isDark ? "text-amber-100/90" : "text-[#4C1D95]"}`}>
                      Promo: ${plan.promoMonthly.toLocaleString("en-US")}/mo for first 2 months
                    </p>
                  </>
                )}

                {cycle === "annual" && (
                  <>
                    <div className="text-3xl font-extrabold flex items-baseline gap-0.5">
                      <span className={priceClass}>${plan.annual.toLocaleString("en-US")}</span>
                      <span className={`text-sm font-medium ${isDark ? "text-purple-100/80" : "text-gray-600"}`}>/yr</span>
                    </div>
                    <p className={`text-xs mt-1 ${isDark ? "text-amber-100/90" : "text-[#4C1D95]"}`}>
                      Billed annually in USD · Priority lock-in
                    </p>
                  </>
                )}

                <div
                  className={`mt-3 inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold whitespace-nowrap ${
                    isDark
                      ? "bg-white/15 text-amber-100 border border-white/15"
                      : "bg-white/90 border border-purple-200 text-[#5B21B6]"
                  }`}
                >
                  <Zap className={`w-2.5 h-2.5 shrink-0 ${isDark ? "text-amber-300" : "text-[#7C3AED]"}`} />
                  ~${perAgent}/agent · ${plan.annual.toLocaleString("en-US")}/yr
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
                  href={`/signup?plan=${plan.id}&cycle=${cycle === "annual" ? "annual" : "monthly"}`}
                  className={`btn-sheen w-full py-2.5 rounded-full text-xs font-bold text-center transition ${btnTheme}`}
                >
                  Try {plan.name} ({plan.agents} Agents)
                </Link>
              </div>
              </div>
            )
          })}
        </div>

        {/* 4 FREE Bonuses Included in Every Plan */}
        <div className="mt-7 rounded-2xl bg-gradient-to-br from-[#F5F3FF] via-white to-[#FAF5FF] border border-[#DDD6FE] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6D28D9]">
                <Sparkles className="w-3.5 h-3.5" />
                Included Free With Every Plan
              </div>
              <h3 className="text-lg font-bold text-[#1E0A5E] mt-0.5">
                4 Bonus Growth Tools — $0 Extra API Cost
              </h3>
            </div>
            <span className="rounded-full bg-[#1E0A5E] text-white px-3 py-1 text-[10px] font-bold uppercase tracking-wide">
              No Shared Limits
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {[
              { title: "Auto Proposal PDF", desc: "Instant branded USD PDF + Gmail delivery" },
              { title: "WhatsApp + Payment Link", desc: "1-click wa.me + PayPal/Razorpay USD link" },
              { title: "Daily Morning Brief", desc: "Live leads, deals & tasks to your Gmail" },
              { title: "Browser Voice + BYO Phone", desc: "Unlimited web voice; optional own SIM key" },
            ].map((b) => (
              <div key={b.title} className="cine-card-agent rounded-xl p-3.5 shadow-sm">
                <span className="agent-signal-rail" aria-hidden="true" />
                <div className="font-bold text-[#1E0A5E] flex items-center gap-1.5 pt-0.5">
                  <Check className="w-3.5 h-3.5 text-[#6D28D9] shrink-0" />
                  <span>{b.title}</span>
                </div>
                <p className="text-[11px] text-[#6B7280] mt-1">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* GrowthAI Membership Club */}
        <div className="mt-7 cine-laser-violet">
        <div className="rounded-[24px] bg-gradient-to-r from-[#FAF5FF] via-white to-[#F5D0FE]/40 p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6D28D9]">
              <Crown className="w-3.5 h-3.5 crown-float" />
              Optional Add-On
            </div>
            <h3 className="text-lg font-bold text-[#1E0A5E]">GrowthAI Membership Club</h3>
            <p className="text-xs text-[#6B7280]">
              AI templates, winning playbooks, voice prompts & early features —{" "}
              <span className="font-semibold text-[#1E0A5E]">$150/mo · $700/6 mo · $1,000/yr (USD)</span>
            </p>
          </div>
          <Link
            href="/signup?plan=membership"
            className="btn-sheen px-6 py-2.5 rounded-full bg-gradient-to-r from-[#1E0A5E] to-[#6D28D9] text-white text-xs font-semibold hover:opacity-95 transition shrink-0 shadow-lg"
          >
            Join Club →
          </Link>
        </div>
        </div>

        {/* Complete small-print pricing & add-on summary grid */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SMALL_DETAILS.map((item) => (
            <div
              key={item.label}
              className="rounded-xl bg-white border border-purple-100 p-3.5 text-left"
            >
              <div className="text-[10px] font-bold uppercase tracking-wider text-purple-600">{item.label}</div>
              <div className="text-xs font-bold text-[#1E0A5E] mt-1">{item.value}</div>
              <div className="text-[11px] text-[#6B7280] mt-0.5">{item.note}</div>
            </div>
          ))}
        </div>

        <p className="mt-5 text-center text-[11px] text-[#6B7280] inline-flex w-full items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#6D28D9]" />
          <span>
            All plans billed strictly in USD ($). Cancel anytime. Your Gmail OAuth & browser chat privacy stay 100% under your control.
          </span>
        </p>
      </div>
    </section>
  )
}
