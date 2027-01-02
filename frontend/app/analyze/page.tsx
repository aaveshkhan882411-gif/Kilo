"use client"

import { FormEvent, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ArrowRight, Globe, Mail, MessageCircle, Phone, Sparkles } from "lucide-react"
import { Navigation } from "@/components/navigation"
import { LoadingPanel } from "@/components/loading-panel"
import {
  ApiError,
  AUTH_CHANGE_EVENT,
  authApi,
  dashboardApi,
  getCachedUser,
  UserProfile,
  WebsiteAnalysisResult,
} from "@/lib/api"

export default function AnalyzePage() {
  const [url, setUrl] = useState("")
  const [user, setUser] = useState<UserProfile | null>(null)
  const [result, setResult] = useState<WebsiteAnalysisResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const autoRanRef = useRef(false)

  async function runScan(rawTarget: string, currentUser: UserProfile | null) {
    const cleaned = rawTarget.trim()
    if (!cleaned) return
    const targetUrl = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`
    try {
      const parsed = new URL(targetUrl)
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        setError("Please enter a valid http:// or https:// website URL.")
        return
      }
    } catch {
      setError("Please enter a valid website URL (e.g. https://example.com).")
      return
    }
    setUrl(targetUrl)
    setError(null)
    setResult(null)
    setLoading(true)
    try {
      const data = currentUser
        ? await dashboardApi.analyzeWebsite(targetUrl)
        : await dashboardApi.analyzeWebsitePublic(targetUrl)
      setResult(data)
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        try {
          const teaser = await dashboardApi.analyzeWebsitePublic(targetUrl)
          setResult(teaser)
          return
        } catch (fallbackErr) {
          setError(
            fallbackErr instanceof ApiError
              ? fallbackErr.message
              : "Website analysis failed"
          )
          return
        }
      }
      setError(
        err instanceof ApiError ? err.message : "Website analysis failed"
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    const cached = getCachedUser()
    if (cached) setUser(cached)
    const params = new URLSearchParams(window.location.search)
    const qUrl = params.get("url")
    if (qUrl && !autoRanRef.current) {
      autoRanRef.current = true
      void runScan(qUrl, cached)
    }
    const onAuthChange = (event: Event) => {
      if (!active) return
      setUser((event as CustomEvent<UserProfile | null>).detail ?? null)
    }
    window.addEventListener(AUTH_CHANGE_EVENT, onAuthChange)
    authApi
      .me()
      .then((me) => {
        if (active) setUser(me)
      })
      .catch((err) => {
        if (!active) return
        if (err instanceof ApiError && err.status === 401) {
          setUser(null)
        }
      })
    return () => {
      active = false
      window.removeEventListener(AUTH_CHANGE_EVENT, onAuthChange)
    }
  }, [])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    await runScan(url, user)
  }

  return (
    <main className="min-h-screen bg-obsidian text-white flex flex-col">
      <Navigation tone="dark" />
      <div className="max-w-4xl w-full mx-auto px-6 pt-12 sm:pt-20 pb-16">
        <h1 className="text-4xl font-bold mb-3">Website Intelligence</h1>
        <p className="text-gray-400 mb-5">
          Enter any public website or e-commerce store URL to scan CTAs, buttons, WhatsApp/email/phone channels, structured data, bottlenecks, and AI automation opportunities.
        </p>

        {user ? (
          <div className="mb-6 rounded-xl border border-emerald-400/25 bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm text-emerald-100 flex flex-wrap items-center justify-between gap-3">
            <span>
              Signed in as <strong className="text-white">{user.email}</strong> — ready to run live AI website scans.
            </span>
            <Link
              href="/dashboard"
              className="shrink-0 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 px-3.5 py-1 text-xs font-semibold text-white transition"
            >
              Dashboard →
            </Link>
          </div>
        ) : (
          <div className="mb-6 rounded-xl border border-purple-400/25 bg-purple-500/[0.08] px-4 py-3 text-xs sm:text-sm text-purple-100 flex flex-wrap items-center justify-between gap-3">
            <span>
              <strong>No login needed!</strong> Paste any website below for a free live preview scan (5/hr). Sign in free anytime for the full unlimited AI audit.
            </span>
            <Link
              href="/login"
              className="shrink-0 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 px-3.5 py-1 text-xs font-semibold text-white transition"
            >
              Sign In Free →
            </Link>
          </div>
        )}

        <form onSubmit={handleSubmit} className="glass rounded-2xl p-6 flex flex-col md:flex-row gap-4 mb-8">
          <input
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com"
            className="flex-1 rounded-lg bg-white/5 border border-white/10 px-4 py-3 text-white focus:outline-none focus:border-purple-400"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-lg bg-gradient-to-r from-[#6D28D9] to-[#9333EA] text-white font-semibold hover:brightness-110 transition disabled:opacity-50"
          >
            {loading ? "Analyzing..." : "Analyze Website"}
          </button>
        </form>

        {loading && (
          <LoadingPanel
            title="Scanning Website..."
            subtitle="Extracting CTAs, WhatsApp/email channels & AI opportunities"
          />
        )}

        {error && (
          <div className="glass rounded-xl border border-red-500/40 bg-red-500/10 p-5 text-sm text-red-200 mb-6 flex flex-col gap-3">
            <span>{error}</span>
            <Link href="/login" className="text-zinc-200 hover:underline w-fit">
              Go to Sign In →
            </Link>
          </div>
        )}

        {result && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="cine-laser-violet !rounded-[18px]">
              <div className="h-full rounded-[16px] bg-gradient-to-br from-[#231047] via-[#170A32] to-[#110824] p-6 space-y-2">
                <h2 className="text-lg font-semibold mb-2 text-fuchsia-200 inline-flex items-center gap-2">
                  <Globe className="w-4 h-4 text-amber-200" />
                  Overview
                </h2>
                <p className="text-sm text-zinc-200">
                  <span className="text-amber-200/75">Business:</span>{" "}
                  <strong className="text-white">{result.business_name || "Unknown"}</strong>
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  {result.platform && (
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-purple-500/25 border border-purple-300/40 text-purple-100 font-medium">
                      Platform: {result.platform}
                    </span>
                  )}
                  <span
                    className={`text-[11px] px-2.5 py-0.5 rounded-full border font-medium ${
                      result.ai_powered
                        ? "bg-emerald-500/20 border-emerald-400/35 text-emerald-100"
                        : "bg-white/10 border-white/20 text-gray-200"
                    }`}
                  >
                    {result.ai_powered ? "AI-Deep Audit" : "Live Storefront Scan"}
                  </span>
                </div>
                <p className="text-sm text-zinc-200">
                  <span className="text-amber-200/75">Discovered pages:</span>{" "}
                  {result.page_count}
                </p>
                <p className="text-sm text-zinc-200">
                  <span className="text-amber-200/75">CTAs found:</span>{" "}
                  <strong className={result.ctas.length > 0 ? "text-emerald-300" : "text-rose-300"}>
                    {result.ctas.length}
                  </strong>
                </p>
                {result.ctas.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {result.ctas.map((cta, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] px-2.5 py-1 rounded-full bg-gradient-to-r from-purple-500/30 to-fuchsia-500/30 border border-fuchsia-300/40 text-white"
                      >
                        {cta}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              </div>

              <div className="cine-laser-violet !rounded-[18px]">
              <div className="h-full rounded-[16px] bg-gradient-to-br from-[#161542] via-[#131036] to-[#0E0926] p-6">
                <h2 className="text-lg font-semibold mb-3 text-indigo-200">Contact Methods</h2>
                {result.contact_methods.length === 0 ? (
                  <p className="text-sm text-indigo-200/70">No direct email, phone, or WhatsApp links detected.</p>
                ) : (
                  <ul className="space-y-2 text-sm text-indigo-50">
                    {result.contact_methods.map((item, idx) => {
                      const kind = (item.type || "contact").toLowerCase()
                      return (
                        <li key={idx} className="flex items-center gap-2 break-all">
                          {kind === "email" ? (
                            <Mail className="w-4 h-4 text-fuchsia-300 shrink-0" />
                          ) : kind === "whatsapp" ? (
                            <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <Phone className="w-4 h-4 text-indigo-300 shrink-0" />
                          )}
                          <span className="capitalize text-xs text-indigo-200/70">{kind}:</span>
                          <span>{item.value}</span>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
              </div>

              <div className="cine-laser-rose">
              <div className="h-full rounded-[16px] bg-gradient-to-br from-[#3B102C] via-[#250B25] to-[#14071F] p-6">
                <h2 className="text-lg font-semibold mb-3 text-rose-300">Bottlenecks</h2>
                {result.bottlenecks.length === 0 ? (
                  <p className="text-sm text-rose-100/75">No major bottlenecks detected.</p>
                ) : (
                  <ul className="list-disc list-inside space-y-1.5 text-sm text-rose-50/95">
                    {result.bottlenecks.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
              </div>

              <div className="cine-laser-emerald">
              <div className="h-full rounded-[16px] bg-gradient-to-br from-[#0B2E2E] via-[#0E1E2E] to-[#120A26] p-6">
                <h2 className="text-lg font-semibold mb-3 text-emerald-300">AI Opportunities</h2>
                {result.opportunities.length === 0 ? (
                  <p className="text-sm text-emerald-100/75">All baseline signals look healthy.</p>
                ) : (
                  <ul className="list-disc list-inside space-y-1.5 text-sm text-emerald-50/95">
                    {result.opportunities.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
              </div>
            </div>

            {result.deep_audit && (
              <div className="glass rounded-2xl p-6 space-y-5 border border-white/15">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Deep Conversion &amp; Trust Audit
                    </span>
                    <h2 className="text-xl font-bold text-white mt-0.5">
                      Site Readiness Score
                    </h2>
                  </div>
                  <div className="rounded-2xl bg-amber-400/12 border border-amber-300/35 px-5 py-2 text-center">
                    <div className="text-3xl font-extrabold text-white">
                      {result.deep_audit.overall_score}
                      <span className="text-sm font-semibold text-amber-200"> / 100</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                  {[
                    { label: "SEO & Preview", val: result.deep_audit.pillars.seo_preview },
                    { label: "Trust & Legal", val: result.deep_audit.pillars.trust_legal },
                    { label: "Lead Capture", val: result.deep_audit.pillars.lead_capture },
                    { label: "Conversion", val: result.deep_audit.pillars.conversion_clarity },
                  ].map((p) => (
                    <div key={p.label} className="rounded-xl bg-white/5 border border-white/10 p-3">
                      <div className="flex justify-between font-semibold text-slate-200 mb-1.5">
                        <span>{p.label}</span>
                        <span>{p.val}/25</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                          style={{ width: `${Math.min(100, Math.round((p.val / 25) * 100))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                  {result.deep_audit.checks.map((chk, idx) => (
                    <div
                      key={idx}
                      className={`rounded-xl border px-3.5 py-2.5 ${
                        chk.status === "pass"
                          ? "bg-emerald-500/10 border-emerald-400/30 text-emerald-100"
                          : chk.status === "fail"
                          ? "bg-rose-500/10 border-rose-400/30 text-rose-100"
                          : "bg-amber-500/10 border-amber-400/30 text-amber-100"
                      }`}
                    >
                      <div className="font-bold flex items-center justify-between gap-2">
                        <span>{chk.title}</span>
                        <span className="text-[10px] uppercase opacity-85">{chk.status}</span>
                      </div>
                      <p className="text-[11px] opacity-85 mt-0.5">{chk.detail}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl bg-black/35 border border-white/15 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-200">
                      Ready-to-Send Draft Outreach Email (Scan → Score → Email)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(result.deep_audit?.draft_outreach_email || "")
                        setCopied(true)
                        window.setTimeout(() => setCopied(false), 2000)
                      }}
                      className="text-[11px] font-semibold px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white transition whitespace-nowrap shrink-0"
                    >
                      {copied ? "Copied ✓" : "Copy Draft"}
                    </button>
                  </div>
                  <pre className="whitespace-pre-wrap font-sans text-xs text-slate-200 leading-relaxed">
                    {result.deep_audit.draft_outreach_email}
                  </pre>
                </div>
              </div>
            )}

            {(result.products.length > 0 || result.services.length > 0) && (
              <div className="glass rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.products.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-200 mb-2">Products Detected</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {result.products.slice(0, 12).map((p, i) => (
                        <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-white/10 text-gray-100">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {result.services.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-200 mb-2">Services Detected</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {result.services.slice(0, 12).map((s, i) => (
                        <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-white/10 text-gray-100">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="glass rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 border border-amber-300/30">
              <div className="flex items-center gap-2.5 text-sm text-zinc-100">
                <Sparkles className="w-4 h-4 text-emerald-300 shrink-0" />
                {result.teaser ? (
                  <span>
                    Showing free preview
                    {typeof result.total_products_found === "number" && result.total_products_found > result.products.length
                      ? ` (${result.products.length} of ${result.total_products_found} detected products)`
                      : ""}
                    . Sign in free for the full report, or launch RevPilot from <strong>$79.20/mo</strong>!
                  </span>
                ) : (
                  <span>Ready to fix these bottlenecks automatically with your 20 RevPilot AI agents?</span>
                )}
              </div>
              <Link
                href={result.teaser ? "/signup?plan=micro" : "/dashboard"}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#09090B] via-[#1C1917] to-[#292524] text-white text-xs font-bold hover:brightness-105 transition"
              >
                <span>{result.teaser ? "Unlock Full Free Report" : "Open Autopilot Dashboard"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
