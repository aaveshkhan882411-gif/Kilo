"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { CheckCircle2, Crown, ShieldCheck, Sparkles } from "lucide-react"
import { Navigation } from "@/components/navigation"
import { ApiError, authApi, dashboardApi, PlanInfo, UserProfile } from "@/lib/api"
import { useI18n } from "@/lib/i18n"

export default function BillingPage() {
  const { t } = useI18n()
  const [user, setUser] = useState<UserProfile | null>(null)
  const [checkingUser, setCheckingUser] = useState(true)
  const [plans, setPlans] = useState<PlanInfo[]>([])
  const [cycle, setCycle] = useState<"monthly" | "annual">("monthly")
  const [feedback, setFeedback] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busyPlan, setBusyPlan] = useState<string | null>(null)

  useEffect(() => {
    authApi
      .me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setCheckingUser(false))

    dashboardApi
      .plans()
      .then(setPlans)
      .catch(() => setError("Could not load live plans from backend API."))
  }, [])

  const isOwner = user?.role === "owner" || user?.role === "superadmin"

  async function handleCheckout(planId: string, provider: "paypal" | "razorpay") {
    setFeedback(null)
    setError(null)
    setBusyPlan(`${planId}-${provider}`)
    try {
      if (provider === "paypal") {
        const res = await dashboardApi.createPayPalOrder(planId, cycle)
        if (res.approve_url) {
          window.location.href = res.approve_url
          return
        }
        setFeedback(`PayPal USD order created: ${res.order_id}`)
      } else {
        const res = await dashboardApi.createRazorpayOrder(planId, cycle)
        setFeedback(
          `Razorpay USD order created: ${res.order_id} ($${(res.amount_cents / 100).toFixed(2)} USD)`
        )
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Please sign in first to start USD checkout.")
      } else {
        setError(
          err instanceof ApiError
            ? err.message
            : "Payment provider is not configured yet."
        )
      }
    } finally {
      setBusyPlan(null)
    }
  }

  return (
    <main className="min-h-screen bg-obsidian text-white">
      <Navigation />
      <div className="max-w-7xl mx-auto px-6 pt-28 pb-16 space-y-8">
        {!checkingUser && isOwner ? (
          <section className="cine-laser-gold">
            <div className="rounded-[24px] bg-gradient-to-br from-[#230B4E] via-[#14062E] to-[#080214] p-8 sm:p-10 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-300/20 border border-amber-300/50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-amber-200">
                    <Crown className="w-3.5 h-3.5" />
                    Owner Account • No Payment Needed
                  </span>
                  <h1 className="text-3xl sm:text-4xl font-extrabold mt-3">
                    100% Free Lifetime Access — $0 Forever
                  </h1>
                  <p className="text-sm text-purple-100/80 mt-2 max-w-2xl">
                    Since you are the platform owner ({user?.email}), pricing &amp; checkout are hidden for your account. Every AI agent, bonus tool, voice engine &amp; self-audit tool is already unlocked for free.
                  </p>
                </div>
                <div className="rounded-2xl bg-white/10 border border-white/15 px-6 py-4 text-center">
                  <div className="text-xs uppercase tracking-wider text-amber-200">Owner Plan</div>
                  <div className="text-4xl font-extrabold text-white mt-0.5">$0</div>
                  <div className="text-[11px] text-purple-200">Lifetime Unlocked</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                {[
                  "All 20 / 20 Autonomous AI Agents",
                  "Live Global Sales Thread Globe",
                  "Self-Audit + GrowthAI Auto-Scan",
                  "21 Studio Neural Voices (Edge TTS · $0)",
                  "4 Bonus Tools (PDF, WhatsApp, Brief, Voice)",
                  "Your Own Gmail OAuth (500–2k/day free)",
                ].map((feat) => (
                  <div
                    key={feat}
                    className="rounded-xl bg-white/5 border border-white/10 px-4 py-3 flex items-center gap-2.5 text-purple-50"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/dashboard"
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 text-[#1E0A5E] text-sm font-bold hover:brightness-105 transition"
                >
                  Open Owner Dashboard &amp; Self-Audit →
                </Link>
                <Link
                  href="/settings"
                  className="px-5 py-2.5 rounded-full bg-white/10 border border-white/20 text-white text-sm font-semibold hover:bg-white/20 transition"
                >
                  Open Free Owner Settings
                </Link>
                <Link
                  href="/analyze"
                  className="px-5 py-2.5 rounded-full bg-purple-600/30 border border-purple-300/35 text-purple-100 text-sm font-semibold hover:bg-purple-600/45 transition"
                >
                  Scan Any Website
                </Link>
              </div>

              <p className="text-xs text-purple-200/70 inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Regular customers still see the standard USD plans ($1,599–$4,799/mo promo &amp; annual USD) when they sign in.
              </p>
            </div>
          </section>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-4xl font-bold">{t.billingTitle}</h1>
                <p className="text-gray-400 text-sm mt-2">
                  Every plan is billed strictly in USD ($). Connect PayPal or Razorpay keys anytime in Settings or your backend .env file.
                </p>
              </div>
              <div className="glass inline-flex rounded-xl p-1 gap-1">
                <button
                  type="button"
                  onClick={() => setCycle("monthly")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    cycle === "monthly" ? "bg-purple-600 text-white" : "text-gray-300"
                  }`}
                >
                  {t.monthly}
                </button>
                <button
                  type="button"
                  onClick={() => setCycle("annual")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    cycle === "annual" ? "bg-purple-600 text-white" : "text-gray-300"
                  }`}
                >
                  {t.annual}
                </button>
              </div>
            </div>

            {feedback && (
              <div className="rounded-xl border border-green-500/40 bg-green-500/10 p-4 text-sm text-green-200">
                {feedback}
              </div>
            )}
            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200 flex items-center justify-between gap-4">
                <span>{error}</span>
                <Link href="/login" className="text-purple-200 font-semibold hover:underline shrink-0">
                  Sign In →
                </Link>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {plans.map((plan) => {
                const amount = cycle === "monthly" ? plan.price_monthly : plan.price_annual
                return (
                  <div key={plan.id} className="glass rounded-2xl p-6 flex flex-col gap-4 border border-purple-400/25">
                    <div>
                      <div className="text-xs uppercase tracking-wider text-purple-300 inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        {plan.trial_days}-day trial • USD
                      </div>
                      <h2 className="text-2xl font-bold mt-1">{plan.name}</h2>
                      <div className="text-3xl font-bold mt-2">
                        $
                        {(cycle === "monthly"
                          ? Math.round(amount * 0.8)
                          : amount
                        ).toLocaleString("en-US")}
                        <span className="text-sm text-gray-400">
                          {" "}USD / {cycle === "monthly" ? "mo" : "yr"}
                        </span>
                      </div>
                      {cycle === "monthly" ? (
                        <p className="text-xs text-purple-200 mt-1">
                          20% off first 2 mo • then ${plan.price_monthly.toLocaleString("en-US")}/mo • or ${plan.price_annual.toLocaleString("en-US")}/yr
                        </p>
                      ) : (
                        <p className="text-xs text-gray-400 mt-1">
                          Annual USD billing (Monthly: ${plan.price_monthly.toLocaleString("en-US")}/mo)
                        </p>
                      )}
                      <p className="text-xs text-gray-400 mt-1">
                        Up to {plan.agent_limit} AI agents
                      </p>
                    </div>

                    <ul className="space-y-2 flex-1 text-sm text-gray-300">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <span className="text-emerald-400">✓</span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={busyPlan !== null}
                        onClick={() => handleCheckout(plan.id, "paypal")}
                        className="py-2.5 rounded-lg bg-gradient-to-r from-[#6D28D9] to-[#9333EA] text-white text-xs font-semibold hover:opacity-90 transition disabled:opacity-50"
                      >
                        PayPal (USD)
                      </button>
                      <button
                        type="button"
                        disabled={busyPlan !== null}
                        onClick={() => handleCheckout(plan.id, "razorpay")}
                        className="py-2.5 rounded-lg bg-purple-500/20 border border-purple-400/40 text-purple-100 text-xs font-semibold hover:bg-purple-500/30 transition disabled:opacity-50"
                      >
                        Razorpay (USD)
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </main>
  )
}
