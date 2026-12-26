"use client"

import { FormEvent, useState } from "react"
import Link from "next/link"
import { ArrowRight, Globe, Mail, MessageCircle, Phone, Sparkles } from "lucide-react"
import { Navigation } from "@/components/navigation"
import { ApiError, dashboardApi, WebsiteAnalysisResult } from "@/lib/api"

export default function AnalyzePage() {
  const [url, setUrl] = useState("")
  const [result, setResult] = useState<WebsiteAnalysisResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setResult(null)
    setLoading(true)
    try {
      const data = await dashboardApi.analyzeWebsite(url.trim())
      setResult(data)
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Please sign in first to run live website intelligence analysis.")
      } else {
        setError(
          err instanceof ApiError ? err.message : "Website analysis failed"
        )
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-obsidian flex flex-col">
      <Navigation />
      <div className="max-w-4xl w-full mx-auto px-6 pt-28 pb-16">
        <h1 className="text-4xl font-bold mb-3">Website Intelligence</h1>
        <p className="text-gray-400 mb-8">
          Enter any public website or e-commerce store URL to scan CTAs, buttons, WhatsApp/email/phone channels, structured data, bottlenecks, and AI automation opportunities.
        </p>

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
            className="px-6 py-3 rounded-lg bg-gradient-to-r from-[#6D28D9] to-[#9333EA] text-white font-semibold hover:opacity-90 transition disabled:opacity-50"
          >
            {loading ? "Analyzing..." : "Analyze Website"}
          </button>
        </form>

        {error && (
          <div className="glass rounded-xl border border-red-500/40 bg-red-500/10 p-5 text-sm text-red-200 mb-6 flex flex-col gap-3">
            <span>{error}</span>
            <Link href="/login" className="text-purple-200 hover:underline w-fit">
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
                  <Globe className="w-4 h-4 text-purple-300" />
                  Overview
                </h2>
                <p className="text-sm text-purple-100/90">
                  <span className="text-purple-300/75">Business:</span>{" "}
                  <strong className="text-white">{result.business_name || "Unknown"}</strong>
                </p>
                <p className="text-sm text-purple-100/90">
                  <span className="text-purple-300/75">Discovered pages:</span>{" "}
                  {result.page_count}
                </p>
                <p className="text-sm text-purple-100/90">
                  <span className="text-purple-300/75">CTAs found:</span>{" "}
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

            {(result.products.length > 0 || result.services.length > 0) && (
              <div className="glass rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.products.length > 0 && (
                  <div>
                    <h3 className="text-sm font-semibold text-purple-200 mb-2">Products Detected</h3>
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
                    <h3 className="text-sm font-semibold text-purple-200 mb-2">Services Detected</h3>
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

            <div className="glass rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 border border-purple-400/30">
              <div className="flex items-center gap-2.5 text-sm text-purple-100">
                <Sparkles className="w-4 h-4 text-purple-300 shrink-0" />
                <span>Ready to fix these bottlenecks automatically with your 20 AI agents?</span>
              </div>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#6D28D9] to-[#9333EA] text-white text-xs font-semibold hover:opacity-90 transition"
              >
                <span>Open Autopilot Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
