"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { CheckCircle2, Crown, ShieldCheck, Sparkles } from "lucide-react"
import { Navigation } from "@/components/navigation"
import { LoadingPanel } from "@/components/loading-panel"
import { ApiError, authApi, dashboardApi, PlanInfo, UserProfile } from "@/lib/api"
import { useI18n } from "@/lib/i18n"

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void
      on: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void
    }
  }
}

function loadRazorpayCheckout(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false)
  if (window.Razorpay) return Promise.resolve(true)
  return new Promise((resolve) => {
    const script = document.createElement("script")
    script.src = "https://checkout.razorpay.com/v1/checkout.js"
    script.async = true
    script.onload = () => resolve(Boolean(window.Razorpay))
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export default function BillingPage() {
  const { t } = useI18n()
  const [user, setUser] = useState<UserProfile | null>(null)
  const [checkingUser, setCheckingUser] = useState(true)
  const [plans, setPlans] = useState<PlanInfo[]>([])
  const [cycle, setCycle] = useState<"monthly" | "annual">("monthly")
  const [feedback, setFeedback] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busyPlan, setBusyPlan] = useState<string | null>(null)
  const [capturing, setCapturing] = useState(false)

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

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search)
      const ppState = params.get("paypal")
      const token = params.get("token")

      if (ppState === "cancel") {
        setError("PayPal checkout was canceled. No charge was made.")
        window.history.replaceState({}, "", "/billing")
      } else if (ppState === "return" && token) {
        setCapturing(true)
        dashboardApi
          .capturePayPalOrder(token)
          .then((res) => {
            setFeedback(
              `Payment confirmed! $${Number(res.amount).toFixed(2)} ${res.currency} captured (ID: ${res.capture_id}). Your plan is now active.`
            )
          })
          .catch((err) => {
            setError(
              err instanceof ApiError
                ? err.message
                : "Could not finalize PayPal capture. Please contact support."
            )
          })
          .finally(() => {
            setCapturing(false)
            window.history.replaceState({}, "", "/billing")
          })
      }
    }
  }, [])

  const isOwner = Boolean(user?.is_platform_owner)

  async function handleCheckout(planId: string, provider: "paypal" | "razorpay") {
    setFeedback(null)
    setError(null)
    setBusyPlan(`${planId}-${provider}`)
    try {
      if (provider === "paypal") {
        const res = await dashboardApi.createPayPalOrder(planId, cycle)
        const redirectUrl =
          res.approve_url ||
          res.links?.find(
            (l) => (l.rel === "approve" || l.rel === "payer-action") && l.href
          )?.href

        if (redirectUrl) {
          window.location.href = redirectUrl
          return
        }
        setError(
          `PayPal order ${res.order_id} was created, but PayPal did not return an approval link.`
        )
      } else {
        const res = await dashboardApi.createRazorpayOrder(planId, cycle)
        const loaded = await loadRazorpayCheckout()
        if (!loaded || !window.Razorpay) {
          setError("Could not load Razorpay checkout popup. Please retry or use PayPal.")
          return
        }

        const rzp = new window.Razorpay({
          key: res.key_id,
          amount: res.amount_cents,
          currency: res.currency || "USD",
          name: "RevPilot",
          description: `${planId.toUpperCase()} Plan (${cycle})`,
          order_id: res.order_id,
          prefill: {
            email: user?.email || "",
            name: user?.full_name || "",
          },
          theme: { color: "#0ea5e9" },
          handler: async (resp: Record<string, string>) => {
            try {
              const verified = await dashboardApi.verifyRazorpayPayment({
                razorpay_order_id: resp.razorpay_order_id,
                razorpay_payment_id: resp.razorpay_payment_id,
                razorpay_signature: resp.razorpay_signature,
              })
              if (verified.success) {
                setFeedback(
                  `Payment verified! Your ${verified.plan} plan is now active ($${(res.amount_cents / 100).toFixed(2)} USD).`
                )
              }
            } catch (verErr) {
              setError(
                verErr instanceof ApiError
                  ? verErr.message
                  : "Payment verification failed. Please contact support."
              )
            }
          },
        })

        rzp.on("payment.failed", (resp) => {
          setError(resp?.error?.description || "Razorpay payment failed or was canceled.")
        })
        rzp.open()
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
      <Navigation tone="dark" />
      <div className="max-w-7xl mx-auto px-6 pt-28 pb-16 space-y-8">
        {checkingUser ? (
          <LoadingPanel
            title="Loading Plans & Access..."
            subtitle="Verifying account & live USD pricing"
          />
        ) : isOwner ? (
          <section className="cine-laser-gold">
            <div className="rounded-[24px] bg-gradient-to-br from-[#230B4E] via-[#14062E] to-[#080214] p-8 sm:p-10 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/25 border border-purple-300/50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-purple-100">
                    <Crown className="w-3.5 h-3.5" />
                    Owner Account • No Payment Needed
                  </span>
                  <h1 className="text-3xl sm:text-4xl font-extrabold mt-3">
                    100% Free Lifetime Access — $0 Forever
                  </h1>
                  <p className="text-sm text-zinc-200 mt-2 max-w-2xl">
                    Since you are the platform owner ({user?.email}), pricing &amp; checkout are hidden for your account. Every AI agent, bonus tool, voice engine &amp; self-audit tool is already unlocked for free.
                  </p>
                </div>
                <div className="rounded-2xl bg-white/10 border border-white/15 px-6 py-4 text-center">
                  <div className="text-xs uppercase tracking-wider text-purple-200">Owner Plan</div>
                  <div className="text-4xl font-extrabold text-white mt-0.5">$0</div>
                  <div className="text-[11px] text-zinc-200">Lifetime Unlocked</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                {[
                  "All 20 / 20 Autonomous AI Agents",
                  "Live Global Sales Thread Globe",
                  "Self-Audit + RevPilot Auto-Scan",
                  "21 Studio Neural Voices (Edge TTS · $0)",
                  "4 Bonus Tools (PDF, WhatsApp, Brief, Voice)",
                  "Your Own Gmail OAuth (Safe Limits)",
                ].map((feat) => (
                  <div
                    key={feat}
                    className="rounded-xl bg-white/5 border border-white/10 px-4 py-3 flex items-center gap-2.5 text-zinc-100"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/dashboard"
                  className="px-6 py-2.5 rounded-full bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 text-[#111113] text-sm font-bold hover:brightness-105 transition"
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
                  className="px-5 py-2.5 rounded-full bg-white/10 border border-white/25 text-zinc-100 text-sm font-semibold hover:bg-white/20 transition"
                >
                  Scan Any Website
                </Link>
              </div>

              <p className="text-xs text-zinc-400 inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Regular customers still see all Small Business ($79.20–$479.20/mo promo) &amp; Big Business ($1,599.20–$4,799.20/mo promo &amp; annual USD) plans when they sign in.
              </p>
            </div>
          </section>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-4xl font-bold">{t.billingTitle}</h1>
                <p className="text-sm text-gray-400 mt-1 max-w-2xl leading-relaxed">
                  Billed strictly in USD ($) per billing period — no surprise auto-charges. Eligible first purchases include our{" "}
                  <Link href="/terms" className="text-purple-200 hover:underline whitespace-nowrap">
                    7-day refund guarantee
                  </Link>
                  .
                </p>
              </div>
              <div className="glass inline-flex rounded-xl p-1 gap-1">
                <button
                  type="button"
                  onClick={() => setCycle("monthly")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    cycle === "monthly" ? "bg-gradient-to-r from-[#6D28D9] via-[#9333EA] to-[#C026D3] text-white font-bold" : "text-gray-300"
                  }`}
                >
                  {t.monthly}
                </button>
                <button
                  type="button"
                  onClick={() => setCycle("annual")}
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    cycle === "annual" ? "bg-gradient-to-r from-[#6D28D9] via-[#9333EA] to-[#C026D3] text-white font-bold" : "text-gray-300"
                  }`}
                >
                  {t.annual}
                </button>
              </div>
            </div>

            {capturing && (
              <LoadingPanel
                title="Confirming PayPal Payment..."
                subtitle="Verifying capture & activating your plan"
              />
            )}
            {feedback && (
              <div className="rounded-xl border border-green-500/40 bg-green-500/10 p-4 text-sm text-green-200">
                {feedback}
              </div>
            )}
            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200 flex items-center justify-between gap-4">
                <span>{error}</span>
                <Link href="/login" className="text-zinc-200 font-semibold hover:underline shrink-0">
                  Sign In →
                </Link>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {plans.map((plan) => {
                const amount = cycle === "monthly" ? plan.price_monthly : plan.price_annual
                const promoAmount =
                  cycle === "monthly" ? Number((amount * 0.8).toFixed(2)) : amount
                const isSmallBiz =
                  plan.id === "micro" || plan.id === "small" || plan.id === "growth_sb"
                return (
                  <div
                    key={plan.id}
                    className={`glass rounded-2xl p-6 flex flex-col gap-4 border ${
                      isSmallBiz ? "border-emerald-400/45" : "border-purple-400/35"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                            isSmallBiz
                              ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40"
                              : "bg-purple-500/20 text-purple-100 border border-purple-400/40"
                          }`}
                        >
                          {isSmallBiz ? "Small Business" : "Big Business"}
                        </span>
                        <div className="text-[11px] uppercase tracking-wider text-purple-200 inline-flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          {plan.trial_days}-day refund window
                        </div>
                      </div>
                      <h2 className="text-2xl font-bold mt-2">{plan.name}</h2>
                      <div className="text-3xl font-bold mt-2">
                        ${promoAmount.toLocaleString("en-US", { minimumFractionDigits: cycle === "monthly" ? 2 : 0, maximumFractionDigits: 2 })}
                        <span className="text-sm text-gray-400">
                          {" "}USD / {cycle === "monthly" ? "mo" : "yr"}
                        </span>
                      </div>
                      {cycle === "monthly" ? (
                        <p className="text-xs text-zinc-200 mt-1">
                          20% off first 2 mo • then ${plan.price_monthly.toLocaleString("en-US")}/mo • or ${plan.price_annual.toLocaleString("en-US")}/yr
                        </p>
                      ) : (
                        <p className="text-xs text-gray-400 mt-1">
                          Annual USD billing (Monthly: ${plan.price_monthly.toLocaleString("en-US")}/mo)
                        </p>
                      )}
                      <p className="text-xs text-gray-400 mt-1">
                        Up to {plan.agent_limit} AI {plan.agent_limit === 1 ? "agent" : "agents"}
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

                    <div className="space-y-2">
                      <button
                        type="button"
                        disabled={busyPlan !== null}
                        onClick={() => handleCheckout(plan.id, "paypal")}
                        className="w-full py-2.5 rounded-lg bg-gradient-to-r from-[#6D28D9] via-[#9333EA] to-[#C026D3] text-white text-xs font-bold hover:brightness-110 transition disabled:opacity-50 shadow-md"
                      >
                        {busyPlan === `${plan.id}-paypal` ? "Opening PayPal..." : "Pay with PayPal (USD) →"}
                      </button>
                      <p className="text-[11px] text-gray-400 text-center leading-snug">
                        One-time USD charge per period · No auto-renewal · 7-day refund guarantee. Card checkout coming soon.
                      </p>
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
