"use client"

import { FormEvent, useState } from "react"
import Link from "next/link"
import { ArrowRight, Bot, CheckCircle2, Globe, Sparkles, Volume2, Wand2 } from "lucide-react"
import { ApiError, dashboardApi } from "@/lib/api"
import { playStudioVoice } from "@/lib/studioVoice"

const AGENT_ROLES: Record<string, string> = {
  "AI CEO": "Sets daily priorities & tracks growth targets",
  "AI Orchestrator": "Coordinates all hired AI agents together",
  "AI Lead Intelligence": "Scores & qualifies every inbound lead",
  "AI Sales": "Crafts pitches & follows up to close deals",
  "AI Email": "Sends outreach safely from your own Gmail OAuth",
  "AI CRM": "Organizes contacts, deals & pipeline stages",
  "AI Voice": "Handles voice commands & Studio Neural replies",
  "AI WhatsApp": "Preps 1-click WhatsApp follow-ups & pay links",
  "AI Appointment": "Books calls & confirms meeting reminders",
  "AI Marketing": "Writes posts, offers & campaign copy",
  "AI Follow-up": "Prevents leads from going cold automatically",
  "AI Review Manager": "Tracks customer reviews & feedback",
  "AI Analytics": "Shows live revenue, funnel & KPI insights",
  "AI Support": "Answers common customer questions fast",
  "AI Receptionist": "Greets visitors & routes inquiries 24/7",
}

const PLAN_LABELS: Record<string, { name: string; price: string; segment: string }> = {
  micro: { name: "Mini Starter", price: "$79.20/mo promo", segment: "Small Business" },
  small: { name: "Small Biz", price: "$239.20/mo promo", segment: "Small Business" },
  growth_sb: { name: "Growth Lite", price: "$479.20/mo promo", segment: "Small Business" },
  standard: { name: "Standard", price: "$1,599.20/mo promo", segment: "Big Business" },
  premium: { name: "Premium", price: "$2,399.20/mo promo", segment: "Big Business" },
  enterprise: { name: "Enterprise", price: "$3,199.20/mo promo", segment: "Big Business" },
  autonomous: { name: "Autonomous", price: "$4,799.20/mo promo", segment: "Big Business" },
}

const EXAMPLES = [
  {
    label: "Dental Clinic",
    prompt: "I run a local dental clinic. I need 1-2 agents to reply to leads, send appointment reminders on WhatsApp, and track patients.",
  },
  {
    label: "E-Commerce Store",
    prompt: "I run an online fashion store. Help me recover carts, follow up buyers on WhatsApp and Gmail, and run marketing promos.",
  },
  {
    label: "Marketing Agency",
    prompt: "We are a scaling agency needing full autonomous sales, voice outreach, CRM, lead scoring, analytics, and follow-up team.",
  },
]

interface AutopilotPlanResult {
  recommended_plan: string
  selected_agents: string[]
  workflows: string[]
  website_summary: {
    business_name?: string
    page_count?: number
    deep_audit_score?: number | null
    opportunities?: string[]
    bottlenecks?: string[]
    note?: string
  } | null
  next_action_url: string
  next_action_label: string
  free_bonuses_included: string[]
}

function cleanWorkflowStep(step: string, fullPrompt: string): string {
  // Replace awkward backend mid-word truncation (e.g. clean_prompt[:60]) with clean full goal wording
  if (step.startsWith("Capture inbound leads from '") && step.includes("' and score automatically.")) {
    const clean = fullPrompt.trim().replace(/\s+/g, " ")
    const trimmed = clean.length > 78 ? `${clean.slice(0, 78).replace(/\s+\S*$/, "")}...` : clean
    return `Capture inbound leads for "${trimmed}" and score automatically.`
  }
  return step
}

export function OnePromptBuilder({
  mode = "public",
}: {
  mode?: "public" | "dashboard"
}) {
  const [prompt, setPrompt] = useState("")
  const [websiteUrl, setWebsiteUrl] = useState("")
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const [result, setResult] = useState<AutopilotPlanResult | null>(null)

  async function handleBuild(e: FormEvent) {
    e.preventDefault()
    if (prompt.trim().length < 8) {
      setErr("Please write at least one short sentence describing your business goal.")
      return
    }
    setBusy(true)
    setErr(null)
    setResult(null)
    try {
      const cleanPrompt = prompt.trim()
      const res = await dashboardApi.autopilotSetup({
        business_prompt: cleanPrompt,
        website_url: websiteUrl.trim() || undefined,
      })
      const cleanedWorkflows = (res.workflows || []).map((s) =>
        cleanWorkflowStep(s, cleanPrompt)
      )
      setResult({ ...res, workflows: cleanedWorkflows })
    } catch (error) {
      setErr(
        error instanceof ApiError
          ? error.message
          : "Could not build your AI team plan right now. Please try again."
      )
    } finally {
      setBusy(false)
    }
  }

  function speakSummary() {
    if (!result) return
    const meta = PLAN_LABELS[result.recommended_plan] || {
      name: result.recommended_plan,
      price: "",
      segment: "",
    }
    const text = `I built your ${meta.name} team with ${result.selected_agents.length} AI agents: ${result.selected_agents.join(", ")}. ${meta.price ? `Starting at ${meta.price}.` : ""}`
    void playStudioVoice({ text, lang: "en" })
  }

  const planMeta = result
    ? PLAN_LABELS[result.recommended_plan] || {
        name: result.recommended_plan,
        price: "USD Plan",
        segment: "RevPilot",
      }
    : null

  const launchHref = result
    ? mode === "dashboard"
      ? `/billing?plan=${encodeURIComponent(result.recommended_plan)}`
      : result.next_action_url || `/signup?plan=${encodeURIComponent(result.recommended_plan)}`
    : "/billing"

  return (
    <div id="one-prompt" className="cine-laser-gold scroll-mt-24">
      <div className="rounded-[24px] bg-gradient-to-br from-[#FFFFFF] via-[#F0F9FF] to-[#ECFDF5] p-5 sm:p-7 text-[#061426]">
        <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
          <div className="space-y-1 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-100 border border-cyan-200 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#0369A1]">
              <Wand2 className="w-3.5 h-3.5 text-[#10B981]" />
              1-Prompt AI Team Builder
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#061426]">
              Describe your business in 1 prompt — build your entire AI team.
            </h3>
            <p className="text-xs sm:text-sm text-[#475569]">
              Type what you need (and optionally your website). RevPilot picks the right agents, explains each agent&apos;s exact job, maps your launch workflow, and recommends the best USD plan.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-bold text-emerald-800 shrink-0">
            <Sparkles className="w-3 h-3" />
            Free Preview
          </span>
        </div>

        {/* Quick-fill example chips */}
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="text-[11px] font-semibold text-[#475569]">Try example:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              type="button"
              onClick={() => {
                setPrompt(ex.prompt)
                setErr(null)
              }}
              className="rounded-full border border-cyan-200 bg-white px-3 py-1 text-[11px] font-semibold text-[#0369A1] hover:bg-cyan-50 hover:border-[#0284C7] transition"
            >
              {ex.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleBuild} className="space-y-3">
          <textarea
            rows={4}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Example: Local clinic in Jaipur — reply to leads, send WhatsApp reminders, and book calls."
            className="w-full min-h-[104px] sm:min-h-[88px] rounded-2xl bg-white border border-cyan-200 px-4 py-3 text-sm text-[#061426] placeholder:text-[#64748B] focus:outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-cyan-200"
          />
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Globe className="w-4 h-4 text-[#0284C7] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="url"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="Optional: https://yourwebsite.com"
                className="w-full rounded-xl bg-white border border-cyan-200 pl-10 pr-3.5 py-2.5 text-sm text-[#061426] placeholder:text-[#64748B] focus:outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-cyan-200"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="btn-sheen shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0284C7] via-[#0EA5E9] to-[#10B981] px-6 py-2.5 text-sm font-bold text-white shadow-md hover:brightness-105 transition disabled:opacity-65"
            >
              <Sparkles className="w-4 h-4" />
              <span>{busy ? "Building AI Team..." : "Build My AI Team"}</span>
            </button>
          </div>
        </form>

        {err && (
          <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
            {err}
          </div>
        )}

        {result && planMeta && (
          <div className="mt-5 rounded-2xl border border-cyan-200 bg-white p-5 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-cyan-100">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
                  Recommended {planMeta.segment} Plan
                </div>
                <div className="text-xl font-extrabold text-[#061426] flex flex-wrap items-center gap-2 mt-0.5">
                  <span>{planMeta.name}</span>
                  <span className="rounded-full bg-emerald-100 border border-emerald-200 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                    {planMeta.price}
                  </span>
                  <span className="rounded-full bg-cyan-100 px-2.5 py-0.5 text-xs font-bold text-[#0369A1]">
                    {result.recommended_plan === "autonomous"
                      ? `${result.selected_agents.length} Core Shown (20 Included)`
                      : `${result.selected_agents.length} AI ${result.selected_agents.length === 1 ? "Agent" : "Agents"}`}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={speakSummary}
                className="inline-flex items-center gap-1.5 rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1.5 text-xs font-semibold text-[#0369A1] hover:bg-cyan-100 transition"
              >
                <Volume2 className="w-3.5 h-3.5" />
                Hear Plan
              </button>
            </div>

            {/* Selected agents & exact responsibilities */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#0369A1] mb-2">
                Hired AI Team &amp; Exact Jobs
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {result.selected_agents.map((name) => (
                  <div
                    key={name}
                    className="rounded-xl border border-cyan-100 bg-[#F0F9FF] p-3 flex items-start gap-2.5"
                  >
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#0284C7] to-[#10B981] text-white shrink-0 mt-0.5">
                      <Bot className="w-3.5 h-3.5" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#061426]">{name}</div>
                      <p className="text-[11px] text-[#475569] leading-snug mt-0.5">
                        {AGENT_ROLES[name] || "Executes your automated RevPilot tasks."}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Launch Workflow Steps */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-cyan-100 bg-[#F0F9FF]/70 p-3.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#0369A1] mb-2">
                  How Your Team Works
                </h4>
                <ul className="space-y-1.5 text-xs text-[#374151]">
                  {result.workflows.map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {result.website_summary && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 mb-2">
                    Website Scan Snapshot
                  </h4>
                  {result.website_summary.note ? (
                    <p className="text-xs text-amber-900">{result.website_summary.note}</p>
                  ) : (
                    <div className="space-y-1.5 text-xs text-[#1F2937]">
                      <p className="flex flex-wrap items-center gap-2">
                        <span>
                          <strong>{result.website_summary.business_name || "Website"}</strong> ·{" "}
                          {result.website_summary.page_count ?? 0} pages scanned
                        </span>
                        {typeof result.website_summary.deep_audit_score === "number" && (
                          <span className="rounded-full bg-emerald-100 border border-emerald-300 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                            Deep Score: {result.website_summary.deep_audit_score}/100
                          </span>
                        )}
                      </p>
                      {(result.website_summary.opportunities || []).slice(0, 2).map((op, i) => (
                        <p key={i} className="text-amber-950">• {op}</p>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <p className="text-[11px] text-[#475569]">
                Includes all 4 Free Bonus Tools (Auto-Message, Proposal PDF, WhatsApp Links, Studio Voices).
              </p>
              <Link
                href={launchHref}
                className="btn-sheen inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#061426] via-[#0284C7] to-[#10B981] hover:brightness-105 px-6 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md transition"
              >
                <span>
                  {mode === "dashboard"
                    ? `Activate ${planMeta.name} Plan`
                    : result.recommended_plan === "autonomous"
                    ? `Launch ${planMeta.name} (20 Agents Included)`
                    : `Launch ${planMeta.name} (${result.selected_agents.length} ${result.selected_agents.length === 1 ? "Agent" : "Agents"})`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
