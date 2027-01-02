"use client"

import { FormEvent, useRef, useState } from "react"
import Link from "next/link"
import { Mic, MicOff, Send, Volume2, VolumeX } from "lucide-react"
import { getApiBase } from "@/lib/api"
import { detectVoiceLang, playStudioVoice, stopStudioVoice } from "@/lib/studioVoice"

interface MessageItem {
  role: "user" | "ai"
  text: string
  actionLabel?: string
  actionUrl?: string
}

interface SpeechRecognitionInstance {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

const QUICK_PROMPTS = ["20 Agents", "Show USD pricing", "Analyze my website", "Open Dashboard"]

export function smartLocalIntent(raw: string): {
  reply: string
  actionLabel: string
  actionUrl: string
} {
  const q = raw.toLowerCase()
  if (/(owner|login|sign in|signin|account|password|email login)/.test(q)) {
    return {
      reply:
        "Sign in with Continue with Google or your email & password to open your RevPilot workspace.",
      actionLabel: "Open Sign In",
      actionUrl: "/login",
    }
  }
  if (/(agent|workforce|team|20|hire|global|globe)/.test(q)) {
    return {
      reply:
        "RevPilot includes 20 connected AI agents — AI Sales, AI Voice, AI Email, AI WhatsApp, AI CRM, AI Analytics & more — capturing leads 24/7 worldwide.",
      actionLabel: "Explore 20 Agents",
      actionUrl: "/#workforce",
    }
  }
  if (/(price|pricing|cost|plan|usd|annual|discount|promo|sale)/.test(q)) {
    return {
      reply:
        "Small Biz (1–3 agents): $79.20–$479.20/mo promo (reg. $99–$599). Big Biz (4–20 agents): $1,599.20–$4,799.20/mo promo (reg. $1,999–$5,999; $239.96/agent on Autonomous). 20% off first 2 months; annual USD $999–$59,990/yr.",
      actionLabel: "View Full USD Pricing",
      actionUrl: "/#pricing",
    }
  }
  if (/(gmail|email|connect|settings|voice|twilio|phone|whatsapp)/.test(q)) {
    return {
      reply:
        "Connect your own Gmail OAuth (respects Gmail safe sending limits) and configure Browser Voice or optional BYO Phone inside Settings.",
      actionLabel: "Open Settings",
      actionUrl: "/settings",
    }
  }
  if (/(scan|analyz|website|audit|url|site)/.test(q)) {
    return {
      reply:
        "Scan any website URL to discover growth bottlenecks, missing conversions, and the exact AI agents to fix them.",
      actionLabel: "Open Website Analyzer",
      actionUrl: "/analyze",
    }
  }
  if (/(dashboard|brief|proposal|pdf|bonus|crm|lead)/.test(q)) {
    return {
      reply:
        "Your Dashboard includes Live CRM, AI Agent chat, Auto Proposal PDF, WhatsApp + USD Payment Link, Daily Morning Brief & Owner Self-Audit.",
      actionLabel: "Open Dashboard",
      actionUrl: "/dashboard",
    }
  }
  return {
    reply:
      "I can help you launch RevPilot! Explore 20 AI agents, view 20%-off USD pricing, scan a website, or sign in as Owner to run your AI Self-Audit.",
    actionLabel: "Start / Sign In",
    actionUrl: "/login",
  }
}

export function VoiceCommandAgent({
  compact = false,
  dark = false,
}: {
  compact?: boolean
  dark?: boolean
} = {}) {
  const [input, setInput] = useState("")
  const [busy, setBusy] = useState(false)
  const [listening, setListening] = useState(false)
  const [speakReplies, setSpeakReplies] = useState(true)
  const [speaking, setSpeaking] = useState(false)
  const [lastReply, setLastReply] = useState<MessageItem | null>(null)
  const recRef = useRef<SpeechRecognitionInstance | null>(null)

  function speak(text: string) {
    if (!speakReplies || typeof window === "undefined") return
    const detected = detectVoiceLang(text, "en")
    void playStudioVoice({
      text,
      lang: detected,
      onStart: () => setSpeaking(true),
      onEnd: () => setSpeaking(false),
    })
  }

  async function sendCommand(text: string) {
    const clean = text.trim()
    if (!clean || busy) return
    setInput("")
    setBusy(true)
    try {
      const controller = new AbortController()
      const timeout = window.setTimeout(() => controller.abort(), 5000)
      const res = await fetch(`${getApiBase()}/agents/public-command`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: clean }),
        signal: controller.signal,
      })
      window.clearTimeout(timeout)
      const data = await res.json()
      if (res.ok && data.reply) {
        const item: MessageItem = {
          role: "ai",
          text: String(data.reply),
          actionLabel: data.action_label,
          actionUrl: data.action_url,
        }
        setLastReply(item)
        speak(item.text)
        return
      }
      const fallback = smartLocalIntent(clean)
      setLastReply({ role: "ai", text: fallback.reply, actionLabel: fallback.actionLabel, actionUrl: fallback.actionUrl })
      speak(fallback.reply)
    } catch {
      const fallback = smartLocalIntent(clean)
      setLastReply({ role: "ai", text: fallback.reply, actionLabel: fallback.actionLabel, actionUrl: fallback.actionUrl })
      speak(fallback.reply)
    } finally {
      setBusy(false)
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    sendCommand(input)
  }

  function toggleVoice() {
    if (typeof window === "undefined") return
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance
    }
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition
    if (!SpeechRec) {
      setLastReply({ role: "ai", text: "Voice works best in Chrome or Edge. Type your goal above!" })
      return
    }
    if (listening && recRef.current) {
      recRef.current.stop()
      setListening(false)
      return
    }
    const rec = new SpeechRec()
    rec.lang = "en-US"
    rec.interimResults = false
    rec.maxAlternatives = 1
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || ""
      setListening(false)
      if (transcript.trim()) sendCommand(transcript)
    }
    rec.onerror = () => setListening(false)
    rec.onend = () => setListening(false)
    recRef.current = rec
    setListening(true)
    rec.start()
  }

  return (
    <div className="w-full text-left">
      <form onSubmit={handleSubmit} className={compact ? "flex flex-col gap-2" : "flex items-center gap-2"}>
        {!compact && (
          <button
            type="button"
            onClick={toggleVoice}
            aria-label={listening ? "Stop voice" : "Speak to RevPilot"}
            className={`p-2.5 rounded-xl border transition shrink-0 ${
              listening
                ? "bg-red-500 text-white border-red-500"
                : "bg-cyan-50 text-[#0369A1] border-cyan-200 hover:bg-cyan-100"
            }`}
          >
            {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
        )}

        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={500}
          placeholder={listening ? "Listening..." : "Ask RevPilot anything..."}
          className={
            compact
              ? `w-full rounded-xl px-3 py-2 text-xs sm:text-sm focus:outline-none border ${
                  dark
                    ? "bg-white/[0.06] border-white/15 text-white placeholder:text-slate-400 focus:border-amber-300/60"
                    : "bg-white border-slate-200 text-[#0F172A] placeholder:text-slate-500 focus:border-sky-400"
                }`
              : "flex-1 min-w-0 bg-transparent px-2 py-2 text-sm text-[#111827] placeholder:text-[#6B7280] focus:outline-none"
          }
        />

        {compact ? (
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleVoice}
                aria-label={listening ? "Stop voice" : "Speak to RevPilot"}
                className={`p-2 rounded-xl border transition shrink-0 ${
                  listening
                    ? "bg-red-500 text-white border-red-500"
                    : dark
                    ? "bg-white/10 text-purple-200 border-white/15 hover:bg-white/20"
                    : "bg-slate-100 text-[#0F172A] border-slate-200 hover:bg-slate-200"
                }`}
              >
                {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = !speakReplies
                  setSpeakReplies(next)
                  if (!next) {
                    stopStudioVoice()
                    setSpeaking(false)
                  }
                }}
                aria-label="Toggle studio voice replies"
                title={speaking ? "Speaking (Studio Neural Voice)" : speakReplies ? "Studio Voice On" : "Studio Voice Off"}
                className={`p-2 rounded-xl border shrink-0 transition ${
                  dark
                    ? "border-white/15 bg-white/10 text-slate-200 hover:text-purple-200"
                    : "border-slate-200 bg-slate-100 text-slate-600 hover:text-sky-700"
                }`}
              >
                {speakReplies ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>
            </div>
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Send"
              className={`px-4 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60 shrink-0 ${
                dark
                  ? "bg-gradient-to-r from-[#7C3AED] to-[#C026D3] text-white hover:brightness-110"
                  : "bg-[#0F172A] text-white hover:bg-[#1E293B]"
              }`}
            >
              <Send className="w-3 h-3" />
              <span>{busy ? "..." : "Ask"}</span>
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                const next = !speakReplies
                setSpeakReplies(next)
                if (!next) {
                  stopStudioVoice()
                  setSpeaking(false)
                }
              }}
              aria-label="Toggle studio voice replies"
              title={speaking ? "Speaking (Studio Neural Voice)" : speakReplies ? "Studio Voice On" : "Studio Voice Off"}
              className={`p-2 rounded-xl shrink-0 transition ${
                speaking ? "text-[#0284C7] bg-cyan-50" : "text-[#6B7280] hover:text-[#0284C7]"
              }`}
            >
              {speakReplies ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Send"
              className="px-4 py-2 rounded-full bg-gradient-to-r from-[#0284C7] to-[#10B981] hover:brightness-105 text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-75 disabled:saturate-50 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{busy ? "..." : "Ask"}</span>
            </button>
          </>
        )}
      </form>

      <div className={`flex flex-wrap gap-1.5 pt-2.5 border-t mt-2 ${dark ? "border-white/10" : "border-cyan-100"} ${compact ? "" : "px-1"}`}>
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendCommand(q)}
            className={`text-[11px] px-2.5 py-1 rounded-full font-medium transition ${
              dark
                ? "bg-white/[0.08] text-slate-200 hover:bg-white/15 border border-white/10"
                : "bg-cyan-50 text-[#0369A1] hover:bg-cyan-100"
            }`}
          >
            {q}
          </button>
        ))}
      </div>

      {lastReply && (
        <div
          className={`mt-3 rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm ${
            dark
              ? "bg-white/[0.07] border-white/15 text-slate-100"
              : "bg-[#FAF5FF] border-[#DDD6FE] text-[#1E0A5E]"
          }`}
        >
          <p>{lastReply.text}</p>
          {lastReply.actionUrl && lastReply.actionLabel && (
            <Link
              href={lastReply.actionUrl}
              className={`inline-block mt-1.5 text-xs font-bold hover:underline ${
                dark ? "text-purple-300" : "text-[#0284C7]"
              }`}
            >
              {lastReply.actionLabel} →
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
