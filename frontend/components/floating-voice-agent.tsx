"use client"

import { FormEvent, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { MessageSquare, Mic, MicOff, Send, Volume2, VolumeX, X } from "lucide-react"
import { ApiError, dashboardApi, getApiBase } from "@/lib/api"
import { smartLocalIntent } from "@/components/voice-command-agent"
import { detectVoiceLang, playStudioVoice, stopStudioVoice } from "@/lib/studioVoice"

interface ChatLine {
  role: "user" | "ai"
  text: string
  actionLabel?: string
  actionUrl?: string
}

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

export function FloatingVoiceAgent() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState("")
  const [busy, setBusy] = useState(false)
  const [listening, setListening] = useState(false)
  const [speakReplies, setSpeakReplies] = useState(true)
  const [speaking, setSpeaking] = useState(false)
  const [messages, setMessages] = useState<ChatLine[]>([
    {
      role: "ai",
      text: "Hi! I am your RevPilot Studio Voice Agent. Ask me about our 20 AI Agents, USD Pricing, Dashboard, Settings, or scan any website.",
    },
  ])
  const recRef = useRef<SpeechRecLike | null>(null)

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

  async function send(raw: string) {
    const clean = raw.trim()
    if (!clean || busy) return
    setInput("")
    setMessages((prev) => [...prev, { role: "user", text: clean }])
    setBusy(true)
    try {
      // Live in-chat website scan when user says "scan growthai" or "scan https://..."
      const low = clean.toLowerCase()
      const explicitUrl = clean.match(/https?:\/\/[^\s"'<>]+/i)?.[0]
      const wantsScan = /\b(scan|analyze)\b/.test(low) && (Boolean(explicitUrl) || low.includes("growthai") || low.includes("website") || low.includes("site"))
      if (wantsScan && (explicitUrl || low.includes("growthai"))) {
        const target = explicitUrl || "https://revpilothq.pages.dev/"
        try {
          const scan = await dashboardApi.analyzeWebsite(target)
          const contactCount = scan.contact_methods?.length ?? 0
          const bCount = scan.bottlenecks?.length ?? 0
          const summary = `Live scan complete for ${scan.business_name || target}: ${scan.page_count} pages, ${scan.ctas.length} CTAs, ${contactCount} contact channel${contactCount === 1 ? "" : "s"}, and ${bCount === 0 ? "0 major bottlenecks!" : `${bCount} bottleneck(s): ${scan.bottlenecks[0]}`}`
          const line: ChatLine = {
            role: "ai",
            text: summary,
            actionLabel: "Open Full Analyzer Report",
            actionUrl: "/analyze",
          }
          setMessages((prev) => [...prev, line])
          speak(summary)
          return
        } catch (scanErr) {
          if (scanErr instanceof ApiError && scanErr.status === 401) {
            const msg = "Sign in first so I can run a live website scan for you — or open Analyze Website."
            setMessages((prev) => [...prev, { role: "ai", text: msg, actionLabel: "Sign In", actionUrl: "/login" }])
            speak(msg)
            return
          }
          // fall through to AI concierge if scan fails
        }
      }

      const controller = new AbortController()
      const timer = window.setTimeout(() => controller.abort(), 5000)
      const res = await fetch(`${getApiBase()}/agents/public-command`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: clean }),
        signal: controller.signal,
      })
      window.clearTimeout(timer)
      const data = await res.json()
      if (res.ok && data.reply) {
        const line: ChatLine = {
          role: "ai",
          text: String(data.reply),
          actionLabel: data.action_label,
          actionUrl: data.action_url,
        }
        setMessages((prev) => [...prev, line])
        speak(line.text)
        return
      }
      const local = smartLocalIntent(clean)
      setMessages((prev) => [...prev, { role: "ai", text: local.reply, actionLabel: local.actionLabel, actionUrl: local.actionUrl }])
      speak(local.reply)
    } catch {
      const local = smartLocalIntent(clean)
      setMessages((prev) => [...prev, { role: "ai", text: local.reply, actionLabel: local.actionLabel, actionUrl: local.actionUrl }])
      speak(local.reply)
    } finally {
      setBusy(false)
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    send(input)
  }

  function toggleMic() {
    if (typeof window === "undefined") return
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecLike
      webkitSpeechRecognition?: new () => SpeechRecLike
    }
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition
    if (!SR) {
      setMessages((prev) => [...prev, { role: "ai", text: "Voice works best in Chrome or Edge. Type your command below!" }])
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
      const text = event.results?.[0]?.[0]?.transcript || ""
      setListening(false)
      if (text.trim()) send(text)
    }
    rec.onerror = () => setListening(false)
    rec.onend = () => setListening(false)
    recRef.current = rec
    setListening(true)
    rec.start()
  }

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-[60]">
      {open ? (
        <div className="w-[330px] sm:w-[360px] rounded-3xl bg-[#0F0820] border border-purple-400/40 shadow-[0_24px_70px_rgba(15,3,40,0.65)] overflow-hidden text-white flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-[#5B21B6] to-[#9333EA]">
            <div className="flex items-center gap-2">
              <Mic className="w-4 h-4 text-white" />
              <span className="text-sm font-bold">
                {speaking ? "Speaking (Neural Voice)" : "RevPilot Voice Agent"}
              </span>
            </div>
            <div className="flex items-center gap-1">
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
                title={speakReplies ? "Studio Voice On" : "Studio Voice Muted"}
                className="p-1 rounded-full hover:bg-white/20"
              >
                {speakReplies ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  stopStudioVoice()
                  setSpeaking(false)
                  setOpen(false)
                }}
                aria-label="Close voice agent"
                className="p-1 rounded-full hover:bg-white/20"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-3.5 space-y-2.5 max-h-64 overflow-y-auto text-xs">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`rounded-2xl px-3.5 py-2.5 ${
                  m.role === "user"
                    ? "bg-purple-600/40 text-white ml-8 text-right"
                    : "bg-white/10 text-purple-50 mr-6"
                }`}
              >
                <p>{m.text}</p>
                {m.actionUrl && m.actionLabel && (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false)
                      router.push(m.actionUrl!)
                    }}
                    className="mt-1.5 inline-block font-bold text-purple-200 underline hover:text-white"
                  >
                    {m.actionLabel} →
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="px-3 pb-2 flex flex-wrap gap-1.5">
            {["20 Agents", "Pricing", "Analyze Website", "Dashboard"].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => send(chip)}
                className="rounded-full bg-white/10 hover:bg-purple-600/40 border border-white/15 px-2.5 py-1 text-[10px] font-medium text-purple-100"
              >
                {chip}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-1.5 p-2.5 border-t border-white/10 bg-black/30">
            <button
              type="button"
              onClick={toggleMic}
              aria-label="Speak command"
              className={`p-2 rounded-full transition shrink-0 ${
                listening ? "bg-red-500 text-white" : "bg-cyan-500/30 text-cyan-50 hover:bg-cyan-500/50"
              }`}
            >
              {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={listening ? "Listening..." : "Speak or type command..."}
              className="flex-1 bg-transparent px-2 text-xs text-white placeholder:text-cyan-200/55 focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Send command"
              className="p-2 rounded-full bg-[#0284C7] hover:bg-[#0369A1] text-white disabled:opacity-40 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Voice AI"
          className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-gradient-to-r from-[#0369A1] via-[#0284C7] to-[#10B981] h-11 w-11 sm:h-auto sm:w-auto justify-center sm:px-4 sm:py-3 text-xs font-bold text-white shadow-[0_14px_38px_rgba(14,165,233,0.48)] border border-cyan-200/35 hover:scale-105 transition"
        >
          <MessageSquare className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">Voice AI</span>
        </button>
      )}
    </div>
  )
}
