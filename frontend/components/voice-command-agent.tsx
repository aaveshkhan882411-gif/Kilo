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

export function VoiceCommandAgent() {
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
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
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

        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={500}
          placeholder={listening ? "Listening..." : "Ask RevPilot anything..."}
          className="flex-1 min-w-0 bg-transparent px-2 py-2 text-sm text-[#111827] placeholder:text-[#6B7280] focus:outline-none"
        />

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
      </form>

      <div className="flex flex-wrap gap-1.5 px-1 pt-2.5 border-t border-cyan-100 mt-2">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendCommand(q)}
            className="text-[11px] px-3 py-1 rounded-full bg-cyan-50 text-[#0369A1] hover:bg-cyan-100 font-medium transition"
          >
            {q}
          </button>
        ))}
      </div>

      {lastReply && (
        <div className="mt-3 rounded-xl bg-[#FAF5FF] border border-[#DDD6FE] px-3.5 py-2.5 text-xs sm:text-sm text-[#1E0A5E]">
          <p>{lastReply.text}</p>
          {lastReply.actionUrl && lastReply.actionLabel && (
            <Link
              href={lastReply.actionUrl}
              className="inline-block mt-1.5 text-xs font-bold text-[#0284C7] hover:underline"
            >
              {lastReply.actionLabel} →
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
