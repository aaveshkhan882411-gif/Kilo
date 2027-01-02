"use client"

import { FormEvent, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Navigation } from "@/components/navigation"
import { LoadingPanel } from "@/components/loading-panel"
import {
  ApiError,
  authApi,
  dashboardApi,
  HealthDetailed,
  SecurityStatus,
  UserProfile,
} from "@/lib/api"
import { LANGUAGES, LanguageCode, useI18n } from "@/lib/i18n"
import {
  DEFAULT_STUDIO_VOICES,
  DEFAULT_VOICE_BY_LANG,
  loadStudioVoicePrefs,
  playStudioVoice,
  saveStudioVoicePrefs,
  stopStudioVoice,
} from "@/lib/studioVoice"

const NICHES = [
  "Real Estate",
  "Clinics & Healthcare",
  "Digital Agencies",
  "Coaching & EdTech",
  "E-commerce & Retail",
]

export default function SettingsPage() {
  const router = useRouter()
  const { lang, setLang, t } = useI18n()

  const [user, setUser] = useState<UserProfile | null>(null)
  const [security, setSecurity] = useState<SecurityStatus | null>(null)
  const [health, setHealth] = useState<HealthDetailed | null>(null)
  const [niche, setNiche] = useState("Digital Agencies")

  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [gmailConnected, setGmailConnected] = useState(false)
  const [gmailEmail, setGmailEmail] = useState<string | null>(null)
  const [testTo, setTestTo] = useState("")
  const [voiceProvider, setVoiceProvider] = useState<"browser_only" | "twilio" | "telnyx" | "plivo" | "vobiz">("browser_only")
  const [voiceNumber, setVoiceNumber] = useState("")
  const [voiceSid, setVoiceSid] = useState("")
  const [voiceToken, setVoiceToken] = useState("")
  const [voiceMasked, setVoiceMasked] = useState("")
  const [studioVoiceId, setStudioVoiceId] = useState<string>("en-US-AriaNeural")
  const [studioRate, setStudioRate] = useState<number>(2)
  const [testingVoice, setTestingVoice] = useState(false)
  const [autoWelcomeEnabled, setAutoWelcomeEnabled] = useState(false)
  const [welcomeSubject, setWelcomeSubject] = useState("Welcome to RevPilot — Your AI Team Is Ready")
  const [welcomeBody, setWelcomeBody] = useState("")
  const [payRemSubject, setPayRemSubject] = useState("Payment Due Reminder — {{plan_name}} ({{amount_usd}} USD)")
  const [payRemBody, setPayRemBody] = useState("")
  const [defaultPayDays, setDefaultPayDays] = useState(7)
  const [savingAutoEmail, setSavingAutoEmail] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        const [me, sec] = await Promise.all([
          authApi.me(),
          authApi.securityStatus(),
        ])
        if (!mounted) return
        setUser(me)
        setSecurity(sec)
        const savedNiche = window.localStorage.getItem("growthai_niche")
        if (savedNiche) setNiche(savedNiche)
        const vPrefs = loadStudioVoicePrefs()
        if (vPrefs.voiceId) setStudioVoiceId(vPrefs.voiceId)
        if (typeof vPrefs.ratePercent === "number") setStudioRate(vPrefs.ratePercent)
        const [h, g, v, em] = await Promise.all([
          dashboardApi.healthDetailed().catch(() => null),
          dashboardApi.googleStatus().catch(() => ({ connected: false, email: null })),
          dashboardApi.getByoVoice().catch(() => null),
          dashboardApi.getEmailAutoMessage().catch(() => null),
        ])
        if (mounted) {
          setHealth(h)
          setGmailConnected(Boolean(g?.connected))
          setGmailEmail(g?.email || null)
          if (v) {
            setVoiceProvider(v.provider)
            setVoiceNumber(v.phone_number || "")
            setVoiceSid(v.account_sid || "")
            setVoiceMasked(v.token_masked || "")
          }
          if (em) {
            setAutoWelcomeEnabled(Boolean(em.auto_welcome_enabled))
            setWelcomeSubject(em.welcome_subject || "")
            setWelcomeBody(em.welcome_body || "")
            setPayRemSubject(em.payment_reminder_subject || "")
            setPayRemBody(em.payment_reminder_body || "")
            setDefaultPayDays(Number(em.default_payment_days) || 7)
          }
        }
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          router.replace("/login")
          return
        }
        if (mounted) {
          setError(err instanceof ApiError ? err.message : "Failed to load settings")
        }
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [router])

  async function handlePasswordChange(event: FormEvent) {
    event.preventDefault()
    setMessage(null)
    setError(null)
    try {
      const res = await authApi.changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      })
      setMessage(res.message)
      setCurrentPassword("")
      setNewPassword("")
      setTimeout(() => router.push("/login"), 1200)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Password update failed")
    }
  }

  async function handleRevokeSessions() {
    setMessage(null)
    setError(null)
    try {
      const res = await authApi.revokeSessions()
      setMessage(`Revoked ${res.revoked_sessions} active session(s). Redirecting to login...`)
      setTimeout(() => router.push("/login"), 1000)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not revoke sessions")
    }
  }

  async function handleConnectGmail() {
    setError(null)
    try {
      const res = await dashboardApi.googleLoginUrl()
      if (res.auth_url) {
        window.location.href = res.auth_url
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not start Google OAuth")
    }
  }

  async function handleDisconnectGmail() {
    setError(null)
    setMessage(null)
    try {
      await dashboardApi.googleDisconnect()
      setGmailConnected(false)
      setGmailEmail(null)
      setMessage("Gmail disconnected.")
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not disconnect Gmail")
    }
  }

  async function handleSendTestGmail(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setMessage(null)
    try {
      await dashboardApi.sendGmail({
        to: testTo.trim(),
        subject: "RevPilot Gmail Test",
        body: "Hello from your connected RevPilot AI Email Agent!",
      })
      setMessage(`Test email sent from your Gmail to ${testTo.trim()}!`)
      setTestTo("")
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gmail send failed")
    }
  }

  async function handleSaveVoice(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setMessage(null)
    try {
      const res = await dashboardApi.saveByoVoice({
        provider: voiceProvider,
        phone_number: voiceNumber.trim() || undefined,
        account_sid: voiceSid.trim() || undefined,
        api_token: voiceToken.trim() || undefined,
      })
      setVoiceMasked(res.token_masked || "")
      setVoiceToken("")
      setMessage(
        res.provider === "browser_only"
          ? "Voice mode set to Unlimited Free Browser Voice ($0 cost, zero call limit!)."
          : `Saved your BYO ${res.provider.toUpperCase()} phone setup (uses your own limit).`
      )
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save voice settings")
    }
  }

  async function handleResetVoice() {
    setError(null)
    setMessage(null)
    try {
      await dashboardApi.deleteByoVoice()
      setVoiceProvider("browser_only")
      setVoiceNumber("")
      setVoiceSid("")
      setVoiceToken("")
      setVoiceMasked("")
      setMessage("Reset to Unlimited Free Browser Voice.")
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not reset voice settings")
    }
  }

  function handleStudioVoiceSave(nextVoiceId: string, nextRate: number) {
    setStudioVoiceId(nextVoiceId)
    setStudioRate(nextRate)
    saveStudioVoicePrefs({ voiceId: nextVoiceId, ratePercent: nextRate, pitchHz: 0 })
  }

  async function handleTestStudioVoice() {
    if (testingVoice) {
      stopStudioVoice()
      setTestingVoice(false)
      return
    }
    const chosen = DEFAULT_STUDIO_VOICES.find((v) => v.id === studioVoiceId)
    const voiceLang = chosen?.lang || "en"
    const sample =
      voiceLang === "hi"
        ? "नमस्ते! मैं RevPilot की नई स्टूडियो न्यूरल आवाज़ हूँ — बिल्कुल इंसान जैसी, तेज़ और फ्री।"
        : voiceLang === "ar"
        ? "مرحباً! أنا صوت RevPilot الاحترافي، جاهز للعمل على مدار الساعة."
        : "Hello! This is your RevPilot Microsoft Neural Studio Voice — unlimited, natural, and completely free."
    setTestingVoice(true)
    const mode = await playStudioVoice({
      text: sample,
      lang: voiceLang,
      voice: studioVoiceId,
      ratePercent: studioRate,
      onEnd: () => setTestingVoice(false),
    })
    if (mode === "studio") {
      setMessage(`Playing studio neural voice: ${chosen?.label || studioVoiceId}`)
    } else if (mode === "fallback") {
      setMessage("Playing browser fallback voice (deploy latest backend for Edge Neural Studio MP3).")
    }
  }

  function handleNicheSelect(value: string) {
    setNiche(value)
    try {
      window.localStorage.setItem("growthai_niche", value)
    } catch {
      // ignore storage errors
    }
  }

  async function handleSaveAutoEmail(event: FormEvent) {
    event.preventDefault()
    setSavingAutoEmail(true)
    setMessage(null)
    setError(null)
    try {
      await dashboardApi.saveEmailAutoMessage({
        auto_welcome_enabled: autoWelcomeEnabled,
        welcome_subject: welcomeSubject.trim() || "Welcome to RevPilot",
        welcome_body: welcomeBody.trim() || "Hi {{client_name}}, thank you for connecting with us!",
        payment_reminder_subject: payRemSubject.trim() || "Payment Due Reminder — {{plan_name}}",
        payment_reminder_body:
          payRemBody.trim() ||
          "Hi {{client_name}}, your payment of {{amount_usd}} USD is due on {{payment_due_date}}.",
        default_payment_days: Math.max(1, Math.min(90, Number(defaultPayDays) || 7)),
      })
      setMessage("Auto-Message & Payment Due-Date settings saved!")
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save auto-message settings")
    } finally {
      setSavingAutoEmail(false)
    }
  }

  if (loading || !user) {
    return (
      <LoadingPanel
        fullScreen
        title={loading ? "Loading Settings..." : "Redirecting to Sign In..."}
        subtitle={loading ? "Checking security center, Gmail & studio voices" : "Please sign in to manage workspace settings"}
      />
    )
  }

  return (
    <main className="min-h-screen bg-obsidian text-white">
      <Navigation tone="dark" />
      <div className="max-w-5xl mx-auto px-6 pt-28 pb-16 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">{t.settingsTitle}</h1>
            <p className="text-gray-400 text-sm mt-1">
              {user?.full_name} • {user?.email} • Role:{" "}
              <span className="text-amber-200 font-semibold uppercase">{user?.role}</span>
            </p>
          </div>
          <Link href="/dashboard" className="text-sm text-zinc-200 hover:underline">
            ← Back to {t.dashboard}
          </Link>
        </div>

        {message && (
          <div className="rounded-xl border border-green-500/40 bg-green-500/10 px-4 py-3 text-sm text-green-200">
            {message}
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-bold">{t.languageLabel}</h2>
            <p className="text-xs text-gray-400">
              Switch interface language instantly (supports RTL Arabic).
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {LANGUAGES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLang(item.code as LanguageCode)}
                  className={`px-3 py-2 rounded-lg text-sm border transition ${
                    lang === item.code
                      ? "bg-gradient-to-r from-[#6D28D9] to-[#9333EA] border-purple-400 text-white font-semibold"
                      : "bg-white/5 border-white/10 text-gray-300 hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="glass rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-bold">Target Launch Niche</h2>
            <p className="text-xs text-gray-400">
              Tailor RevPilot agent playbooks and website audits for faster conversions.
            </p>
            <div className="flex flex-wrap gap-2">
              {NICHES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleNicheSelect(item)}
                  className={`px-3 py-1.5 rounded-full text-xs border transition ${
                    niche === item
                      ? "bg-white/10 border-amber-300 text-zinc-100"
                      : "bg-white/5 border-white/10 text-gray-300 hover:text-white"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </section>

        <section className="glass rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">{t.securityCenter}</h2>
              <p className="text-xs text-gray-400 mt-1">
                Active sessions: <strong className="text-white">{security?.active_sessions ?? 0}</strong> •
                HTTP-only cookies: <strong className="text-green-400">{security?.cookie_auth ? "Enabled" : "Off"}</strong> •
                Token revocation: <strong className="text-green-400">{security?.token_revocation ? "Enabled" : "Off"}</strong>
              </p>
            </div>
            <button
              type="button"
              onClick={handleRevokeSessions}
              className="px-4 py-2 rounded-lg border border-red-500/40 bg-red-500/10 text-red-200 text-xs font-semibold hover:bg-red-500/20 transition"
            >
              {t.revokeSessions}
            </button>
          </div>

          <form onSubmit={handlePasswordChange} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">New Password (min 10 chars)</label>
              <input
                type="password"
                required
                minLength={10}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              className="py-2.5 px-4 rounded-lg bg-gradient-to-r from-[#9A7418] to-[#D4AF37] text-white text-sm font-semibold hover:opacity-90 transition"
            >
              {t.changePassword}
            </button>
          </form>
        </section>

        <section className="glass rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">Connect Your Gmail (AI Email Agent)</h2>
              <p className="text-xs text-gray-400 mt-1">
                Every user sends AI emails directly from their own Gmail (500/day free, 2,000/day Google Workspace) — zero shared email limit.
              </p>
            </div>
            {gmailConnected ? (
              <div className="flex items-center gap-3">
                <span className="text-xs px-3 py-1 rounded-full bg-green-500/20 text-green-300 border border-green-500/30">
                  Connected: {gmailEmail || "Gmail"}
                </span>
                <button
                  type="button"
                  onClick={handleDisconnectGmail}
                  className="px-3 py-1.5 rounded-lg border border-red-500/40 text-red-200 text-xs hover:bg-red-500/10"
                >
                  Disconnect
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleConnectGmail}
                className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#9A7418] to-[#D4AF37] text-white text-xs font-semibold hover:opacity-90"
              >
                Connect Gmail →
              </button>
            )}
          </div>

          {gmailConnected && (
            <form onSubmit={handleSendTestGmail} className="flex flex-col sm:flex-row gap-3 pt-2">
              <input
                type="email"
                required
                value={testTo}
                onChange={(e) => setTestTo(e.target.value)}
                placeholder="Send test email to..."
                className="flex-1 rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-white"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-purple-500/20 border border-purple-400/40 text-purple-100 text-xs font-semibold hover:bg-purple-500/35"
              >
                Send Test Email
              </button>
            </form>
          )}
        </section>

        <section id="email-auto" className="glass rounded-2xl p-6 space-y-4 scroll-mt-24">
          <div>
            <h2 className="text-xl font-bold">Auto-Message &amp; Payment Due-Date Templates</h2>
            <p className="text-xs text-gray-400 mt-1">
              Automatically send welcome emails when new leads are saved in CRM, and customize payment-date reminders. Placeholders:{" "}
              <code className="text-zinc-200">{"{{client_name}}"}</code>,{" "}
              <code className="text-zinc-200">{"{{plan_name}}"}</code>,{" "}
              <code className="text-zinc-200">{"{{amount_usd}}"}</code>,{" "}
              <code className="text-zinc-200">{"{{payment_due_date}}"}</code>.
            </p>
          </div>
          <form onSubmit={handleSaveAutoEmail} className="space-y-3">
            <label className="flex items-center gap-2.5 text-sm text-zinc-100 cursor-pointer">
              <input
                type="checkbox"
                checked={autoWelcomeEnabled}
                onChange={(e) => setAutoWelcomeEnabled(e.target.checked)}
                className="h-4 w-4 accent-purple-500"
              />
              <span>Auto-send Welcome Email via Gmail whenever a new Lead is added</span>
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-300 mb-1">Welcome Email Subject</label>
                <input
                  value={welcomeSubject}
                  onChange={(e) => setWelcomeSubject(e.target.value)}
                  className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-xs text-white"
                />
                <label className="block text-xs text-gray-300 mt-2 mb-1">Welcome Auto-Message Body</label>
                <textarea
                  rows={4}
                  value={welcomeBody}
                  onChange={(e) => setWelcomeBody(e.target.value)}
                  className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-300 mb-1">Payment Reminder Subject</label>
                <input
                  value={payRemSubject}
                  onChange={(e) => setPayRemSubject(e.target.value)}
                  className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-xs text-white"
                />
                <label className="block text-xs text-gray-300 mt-2 mb-1">Payment Due-Date Body</label>
                <textarea
                  rows={4}
                  value={payRemBody}
                  onChange={(e) => setPayRemBody(e.target.value)}
                  className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-xs text-white"
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="flex items-center gap-2 text-xs text-gray-300">
                <span>Default payment due in</span>
                <input
                  type="number"
                  min={1}
                  max={90}
                  value={defaultPayDays}
                  onChange={(e) => setDefaultPayDays(Number(e.target.value))}
                  className="w-16 rounded-lg bg-white/5 border border-white/10 px-2 py-1.5 text-white text-center"
                />
                <span>days</span>
              </div>
              <button
                type="submit"
                disabled={savingAutoEmail}
                className="px-5 py-2 rounded-lg bg-gradient-to-r from-[#6D28D9] to-[#9333EA] text-white text-xs font-semibold hover:brightness-110 disabled:opacity-50"
              >
                {savingAutoEmail ? "Saving..." : "Save Auto-Message Settings"}
              </button>
            </div>
          </form>
        </section>

        <section id="voice" className="glass rounded-2xl p-6 space-y-4 scroll-mt-24">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">Live Voice Calls (Free Browser + Optional BYO Phone)</h2>
              <p className="text-xs text-gray-400 mt-1">
                Browser voice is <strong className="text-green-300">unlimited &amp; $0</strong> with zero webhook or API needed. For real SIM phone calls, optionally connect your own provider key so every user has their own call limit.
              </p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-green-500/20 text-green-300 border border-green-500/30">
              {voiceProvider === "browser_only" ? "Browser Voice Free" : `BYO ${voiceProvider.toUpperCase()}`}
            </span>
          </div>

          <form onSubmit={handleSaveVoice} className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="md:col-span-2 rounded-xl bg-purple-500/10 border border-purple-400/30 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-white">Studio Neural Voice (Edge TTS — $0 Unlimited)</h3>
                  <p className="text-[11px] text-zinc-300">
                    Microsoft Neural Studio Voices across all 10 languages (English, Hindi, Arabic, French, Russian &amp; more) with zero API key required.
                  </p>
                </div>
                <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-green-500/20 text-green-300 border border-green-500/30">
                  $0 Studio Quality
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                <div className="md:col-span-2">
                  <label className="block text-xs text-gray-300 mb-1">Choose Neural Voice</label>
                  <select
                    value={studioVoiceId}
                    onChange={(e) => handleStudioVoiceSave(e.target.value, studioRate)}
                    className="w-full rounded-lg bg-[#140B29] border border-white/15 px-3 py-2 text-sm text-white"
                  >
                    {DEFAULT_STUDIO_VOICES.map((v) => (
                      <option key={v.id} value={v.id}>
                        [{v.lang.toUpperCase()}] {v.label} — {v.style}
                        {DEFAULT_VOICE_BY_LANG[v.lang] === v.id ? " (Default)" : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-300 mb-1">
                    Speed ({studioRate >= 0 ? `+${studioRate}%` : `${studioRate}%`})
                  </label>
                  <input
                    type="range"
                    min={-20}
                    max={25}
                    step={2}
                    value={studioRate}
                    onChange={(e) => handleStudioVoiceSave(studioVoiceId, Number(e.target.value))}
                    className="w-full accent-purple-500"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleTestStudioVoice}
                  className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-[#6D28D9] to-[#9333EA] text-white text-xs font-semibold hover:brightness-110 transition"
                >
                  {testingVoice ? "Stop Preview" : "Test Studio Voice"}
                </button>
                <span className="text-[11px] text-gray-400">
                  Saved automatically to this device for Hero Intro, Voice AI &amp; Floating Agent.
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1">Voice Provider</label>
              <select
                value={voiceProvider}
                onChange={(e) => setVoiceProvider(e.target.value as typeof voiceProvider)}
                className="w-full rounded-lg bg-[#140B29] border border-white/10 px-3 py-2.5 text-sm text-white"
              >
                <option value="browser_only">Browser Voice Only (Free · Unlimited · No Key)</option>
                <option value="twilio">Twilio (Bring Your Own Key)</option>
                <option value="telnyx">Telnyx (Bring Your Own Key)</option>
                <option value="plivo">Plivo (Bring Your Own Key)</option>
                <option value="vobiz">Vobiz (Bring Your Own Key)</option>
              </select>
            </div>

            {voiceProvider !== "browser_only" && (
              <>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Your Business Phone Number</label>
                  <input
                    value={voiceNumber}
                    onChange={(e) => setVoiceNumber(e.target.value)}
                    placeholder="+14155550199"
                    className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Account SID / Org ID</label>
                  <input
                    value={voiceSid}
                    onChange={(e) => setVoiceSid(e.target.value)}
                    placeholder="Optional account identifier"
                    className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    API Token {voiceMasked ? `(saved: ${voiceMasked})` : ""}
                  </label>
                  <input
                    type="password"
                    value={voiceToken}
                    onChange={(e) => setVoiceToken(e.target.value)}
                    placeholder={voiceMasked ? "Leave blank to keep saved token" : "Paste your own provider token"}
                    className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2.5 text-sm text-white"
                  />
                </div>
              </>
            )}

            <div className="md:col-span-2 flex flex-wrap gap-3 pt-1">
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-gradient-to-r from-[#6D28D9] to-[#9333EA] text-white text-xs font-semibold hover:brightness-110 transition"
              >
                Save Voice Setup
              </button>
              {voiceProvider !== "browser_only" && (
                <button
                  type="button"
                  onClick={handleResetVoice}
                  className="px-4 py-2 rounded-lg border border-white/15 text-gray-300 text-xs hover:bg-white/10"
                >
                  Switch Back to Free Browser Voice
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="glass rounded-2xl p-6 space-y-4">
          <h2 className="text-xl font-bold">{t.paymentStatus}</h2>
          <p className="text-xs text-gray-400">
            All billing is locked to USD ($). Add your PayPal or Razorpay keys in your backend .env file when ready to accept live payouts.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {["paypal", "razorpay", "whatsapp", "email", "google_oauth", "voice"].map((provider) => {
              const statusInfo = health?.integrations?.[provider]
              const isGmailActive = provider === "email" && gmailConnected
              const isVoiceReady = provider === "voice"
              const configured = Boolean(statusInfo?.configured) || isGmailActive || isVoiceReady
              return (
                <div
                  key={provider}
                  className="rounded-xl bg-white/5 border border-white/10 p-4 flex items-center justify-between"
                >
                  <span className="text-sm font-medium capitalize">
                    {provider.replace("_", " ")}
                  </span>
                  <span
                    className={`text-[11px] uppercase px-2 py-0.5 rounded ${
                      configured
                        ? "bg-green-500/20 text-green-300"
                        : "bg-yellow-500/20 text-yellow-200"
                    }`}
                  >
                    {isGmailActive
                      ? "Ready (Gmail)"
                      : isVoiceReady
                      ? voiceProvider === "browser_only"
                        ? "Free (Browser)"
                        : `BYO (${voiceProvider})`
                      : configured
                      ? "Ready"
                      : "Optional"}
                  </span>
                </div>
              )
            })}
          </div>
        </section>
      </div>
    </main>
  )
}
