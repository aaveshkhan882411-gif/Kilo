"use client"

import { FormEvent, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { CheckCircle2, Crown, Globe, Mic, MicOff, Sparkles } from "lucide-react"
import { ApiError, dashboardApi, WebsiteAnalysisResult } from "@/lib/api"
import { playStudioVoice } from "@/lib/studioVoice"

interface SpeechRecLike {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

export function OwnerCommandCenter() {
  const [waNumber, setWaNumber] = useState("")
  const [savedWa, setSavedWa] = useState("")
  const [report, setReport] = useState<string>("")
  const [waUrl, setWaUrl] = useState<string>("")
  const [waDesktopUrl, setWaDesktopUrl] = useState<string>("")
  const [weakSpots, setWeakSpots] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [selfScanBusy, setSelfScanBusy] = useState(false)
  const [selfScan, setSelfScan] = useState<WebsiteAnalysisResult | null>(null)
  const [listening, setListening] = useState(false)
  const [voiceNote, setVoiceNote] = useState<string | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const recRef = useRef<SpeechRecLike | null>(null)

  // Single-prompt business autopilot
  const [bizPrompt, setBizPrompt] = useState("")
  const [bizUrl, setBizUrl] = useState("")
  const [autopilotRes, setAutopilotRes] = useState<{
    recommended_plan: string
    selected_agents: string[]
    workflows: string[]
    next_action_label: string
    next_action_url: string
  } | null>(null)
  const [autoBusy, setAutoBusy] = useState(false)

  useEffect(() => {
    dashboardApi
      .ownerStatus()
      .then((res) => {
        setWaNumber(res.whatsapp_number || "")
        setSavedWa(res.whatsapp_number || "")
      })
      .catch(() => undefined)
  }, [])

  function speakOwner(text: string) {
    setVoiceNote(text)
    void playStudioVoice({ text, lang: "en" })
  }

  async function handleSaveWa(e: FormEvent) {
    e.preventDefault()
    setMsg(null)
    setErr(null)
    try {
      const res = await dashboardApi.saveOwnerAlerts(waNumber.trim())
      setSavedWa(res.whatsapp_number)
      setMsg(`Owner WhatsApp alert number saved (+${res.whatsapp_number})!`)
    } catch (error) {
      setErr(error instanceof ApiError ? error.message : "Could not save number")
    }
  }

  async function handleRunAudit(sendGmail: boolean) {
    setBusy(true)
    setMsg(null)
    setErr(null)
    try {
      const res = await dashboardApi.runOwnerSelfAudit(sendGmail)
      setReport(res.report_text)
      setWaUrl(res.whatsapp_url)
      setWaDesktopUrl(res.whatsapp_desktop_url || "")
      setWeakSpots(res.weak_spots || [])
      const summary =
        sendGmail && res.gmail_sent
          ? `Self-audit complete and emailed to your Gmail. Found ${res.weak_spots?.length || 0} weak spots.`
          : `Self-audit complete. Found ${res.weak_spots?.length || 0} items to improve.`
      setMsg(summary)
      speakOwner(summary)
    } catch (error) {
      setErr(error instanceof ApiError ? error.message : "Self-audit failed")
    } finally {
      setBusy(false)
    }
  }

  async function handleScanGrowthAI() {
    setSelfScanBusy(true)
    setErr(null)
    setMsg(null)
    try {
      const res = await dashboardApi.analyzeWebsite("https://revpilothq.pages.dev/")
      setSelfScan(res)
      const note = `RevPilot self-scan finished. Found ${res.ctas.length} call-to-actions, ${res.bottlenecks.length} bottlenecks, and ${res.opportunities.length} upgrade opportunities.`
      setMsg(note)
      speakOwner(note)
    } catch (error) {
      setErr(error instanceof ApiError ? error.message : "RevPilot self-scan failed")
    } finally {
      setSelfScanBusy(false)
    }
  }

  function handleOwnerVoice() {
    if (typeof window === "undefined") return
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecLike
      webkitSpeechRecognition?: new () => SpeechRecLike
    }
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition
    if (!SR) {
      setErr("Voice commands work best in Chrome or Edge.")
      return
    }
    if (listening && recRef.current) {
      recRef.current.stop()
      setListening(false)
      return
    }
    const rec = new SR()
    rec.lang = "en-US"
    rec.interimResults = false
    rec.maxAlternatives = 1
    rec.onresult = (event) => {
      const spoken = (event.results?.[0]?.[0]?.transcript || "").trim()
      setListening(false)
      if (!spoken) return
      const low = spoken.toLowerCase()
      setVoiceNote(`Heard: "${spoken}"`)
      if (/(scan|website|site|growthai|landing)/.test(low)) {
        void handleScanGrowthAI()
      } else if (/(email|gmail|mail)/.test(low)) {
        void handleRunAudit(true)
      } else if (/(audit|bug|check|weak|report|status)/.test(low)) {
        void handleRunAudit(false)
      } else {
        setBizPrompt(spoken)
        speakOwner("Got it! Click Build Agent Plan to launch that business workflow.")
      }
    }
    rec.onerror = () => setListening(false)
    rec.onend = () => setListening(false)
    recRef.current = rec
    setListening(true)
    rec.start()
  }

  async function handleAutopilot(e: FormEvent) {
    e.preventDefault()
    if (!bizPrompt.trim()) return
    setAutoBusy(true)
    setErr(null)
    try {
      const res = await dashboardApi.autopilotSetup({
        business_prompt: bizPrompt.trim(),
        website_url: bizUrl.trim() || undefined,
      })
      setAutopilotRes(res)
      speakOwner(`Recommended ${res.recommended_plan} plan with ${res.selected_agents.length} AI agents ready.`)
    } catch (error) {
      setErr(error instanceof ApiError ? error.message : "Autopilot setup failed")
    } finally {
      setAutoBusy(false)
    }
  }

  return (
    <section className="relative overflow-hidden rounded-3xl p-6 space-y-5 border border-amber-300/70 bg-gradient-to-br from-[#2B1259] via-[#1C0B3F] to-[#12062B] text-white shadow-[0_20px_50px_rgba(46,16,101,0.22)]">
      <span className="agent-signal-rail" aria-hidden="true" />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-300/20 border border-amber-300/50 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-200">
            <Crown className="w-3 h-3" />
            OWNER ONLY • $0 FREE FOREVER (20 / 20 AGENTS UNLOCKED)
          </span>
          <h2 className="text-xl font-bold mt-2">Owner Voice &amp; Self-Audit Command Center</h2>
          <p className="text-xs text-purple-200/80 mt-0.5">
            Speak one command to audit RevPilot itself, detect weak spots, email reports to your Gmail &amp; prep WhatsApp alerts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleOwnerVoice}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition shadow-lg ${
              listening
                ? "bg-rose-500 text-white animate-pulse"
                : "bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 text-[#1E0A5E] hover:brightness-105"
            }`}
          >
            {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            <span>{listening ? "Listening..." : "Speak Owner Command"}</span>
          </button>
          <Link
            href="/billing"
            className="px-3.5 py-2 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-purple-100 hover:bg-white/20"
          >
            Free Access Overview
          </Link>
        </div>
      </div>

      {/* Quick Owner Free Settings Summary Strip */}
      <div className="flex flex-wrap gap-2 text-[11px]">
        {[
          "20/20 Agents Free",
          "No Checkout Shown to Owner",
          "21 Studio Neural Voices Free",
          "Auto Self-Audit Ready",
        ].map((perk) => (
          <span
            key={perk}
            className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-2.5 py-1 text-emerald-200 font-medium"
          >
            <CheckCircle2 className="w-3 h-3" />
            {perk}
          </span>
        ))}
      </div>

      {voiceNote && (
        <div className="rounded-xl border border-purple-400/35 bg-purple-500/15 px-4 py-2 text-xs text-purple-100">
          {voiceNote}
        </div>
      )}
      {msg && (
        <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-200">
          {msg}
        </div>
      )}
      {err && (
        <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
          {err}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Owner Self-Audit & RevPilot Auto-Scan */}
        <div className="rounded-2xl bg-white text-[#1E0A5E] border border-purple-200 p-4 space-y-3 shadow-sm">
          <h3 className="text-sm font-bold text-[#1E0A5E]">1. AI Self-Audit + Scan RevPilot Itself</h3>
          <form onSubmit={handleSaveWa} className="flex gap-2">
            <input
              required
              value={waNumber}
              onChange={(e) => setWaNumber(e.target.value)}
              placeholder="Your WhatsApp (+91...)"
              className="flex-1 rounded-xl bg-[#F8F6FF] border border-purple-200 px-3 py-2 text-xs text-[#1E0A5E] placeholder:text-gray-400"
            />
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-[#6D28D9] text-white text-xs font-bold hover:bg-[#5B21B6] shrink-0"
            >
              {savedWa ? "Update" : "Save"}
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => handleRunAudit(false)}
              className="py-2 rounded-xl bg-gradient-to-r from-[#6D28D9] to-[#9333EA] text-white text-xs font-bold hover:brightness-105 disabled:opacity-50"
            >
              {busy ? "Auditing..." : "Run Self-Audit"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleRunAudit(true)}
              className="py-2 rounded-xl bg-purple-50 border border-purple-200 text-[#4C1D95] text-xs font-bold hover:bg-purple-100 disabled:opacity-50"
            >
              Audit + Gmail
            </button>
            <button
              type="button"
              disabled={selfScanBusy}
              onClick={handleScanGrowthAI}
              className="py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-100 disabled:opacity-50 inline-flex items-center justify-center gap-1"
            >
              <Globe className="w-3.5 h-3.5" />
              {selfScanBusy ? "Scanning..." : "Scan RevPilot"}
            </button>
          </div>

          {(busy || selfScanBusy || autoBusy) && (
            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-purple-100" role="status" aria-live="polite">
              <div className="loading-bar-fast absolute inset-y-0 left-0 w-2/5 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#FF2A55] to-[#FACC15]" />
            </div>
          )}

          {selfScan && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-[11px] space-y-2 text-[#1E0A5E]">
              <div className="font-bold text-rose-800">
                RevPilot Live Self-Scan: {selfScan.ctas.length} CTAs · {selfScan.bottlenecks.length} Bottlenecks · {selfScan.opportunities.length} Ideas
              </div>
              {selfScan.bottlenecks.length > 0 && (
                <ul className="list-disc list-inside text-rose-700 space-y-0.5">
                  {selfScan.bottlenecks.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              )}
              {selfScan.opportunities.length > 0 && (
                <ul className="list-disc list-inside text-emerald-700 space-y-0.5">
                  {selfScan.opportunities.map((o, i) => (
                    <li key={i}>{o}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {report && (
            <div className="space-y-2">
              <pre className="rounded-xl bg-[#F8F6FF] border border-purple-200 p-3 text-[11px] text-[#1E0A5E] whitespace-pre-wrap max-h-44 overflow-y-auto">
                {report}
              </pre>
              <div className="flex flex-wrap gap-2">
                {waDesktopUrl && (
                  <a
                    href={waDesktopUrl}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-500"
                  >
                    Open WhatsApp App →
                  </a>
                )}
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold hover:bg-emerald-100"
                  >
                    Open WhatsApp Web
                  </a>
                )}
                {weakSpots.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(report).catch(() => undefined)
                      setMsg("Report copied! Paste it into chat anytime and I will fix every weak spot.")
                    }}
                    className="px-3.5 py-2 rounded-xl bg-purple-50 border border-purple-200 text-xs font-bold text-[#4C1D95] hover:bg-purple-100"
                  >
                    Copy to Fix With AI
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Single-Prompt Autopilot Setup */}
        <form onSubmit={handleAutopilot} className="rounded-2xl bg-white text-[#1E0A5E] border border-amber-200 p-4 space-y-3 shadow-sm">
          <h3 className="text-sm font-bold text-[#1E0A5E] inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            2. Single-Prompt Client Autopilot
          </h3>
          <p className="text-[11px] text-[#6B7280]">
            Paste one business description + optional website URL — AI picks the right agents &amp; workflows.
          </p>
          <textarea
            rows={3}
            required
            value={bizPrompt}
            onChange={(e) => setBizPrompt(e.target.value)}
            placeholder="Example: Dental clinic needing 24/7 voice calls, WhatsApp follow-up, and booking..."
            className="w-full rounded-xl bg-[#FFFBEB]/60 border border-amber-200 px-3 py-2 text-xs text-[#1E0A5E] placeholder:text-gray-400"
          />
          <input
            type="url"
            value={bizUrl}
            onChange={(e) => setBizUrl(e.target.value)}
            placeholder="Client website URL (optional)"
            className="w-full rounded-xl bg-[#FFFBEB]/60 border border-amber-200 px-3 py-2 text-xs text-[#1E0A5E] placeholder:text-gray-400"
          />
          <button
            type="submit"
            disabled={autoBusy}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold hover:brightness-105 disabled:opacity-50 shadow-sm"
          >
            {autoBusy ? "Analyzing & Building Plan..." : "Build Entire Agent Plan From 1 Prompt"}
          </button>

          {autopilotRes && (
            <div className="rounded-xl bg-purple-50 border border-purple-200 p-3 text-xs space-y-2">
              <div className="font-bold text-[#5B21B6] uppercase">
                Recommended: {autopilotRes.recommended_plan} ({autopilotRes.selected_agents.length} Agents)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {autopilotRes.selected_agents.map((a) => (
                  <span key={a} className="rounded-full bg-white border border-purple-200 px-2 py-0.5 text-[10px] font-semibold text-[#4C1D95]">
                    {a}
                  </span>
                ))}
              </div>
              <Link href={autopilotRes.next_action_url} className="inline-block text-[#6D28D9] font-bold hover:underline">
                {autopilotRes.next_action_label}
              </Link>
            </div>
          )}
        </form>
      </div>
    </section>
  )
}
