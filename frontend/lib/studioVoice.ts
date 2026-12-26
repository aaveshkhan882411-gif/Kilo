"use client"

import { getApiBase } from "@/lib/api"

export interface StudioVoiceOption {
  id: string
  lang: string
  label: string
  gender: "Female" | "Male" | string
  style: string
}

export interface StudioVoicePrefs {
  voiceId?: string
  ratePercent?: number
  pitchHz?: number
}

const PREFS_KEY = "growthai_studio_voice_prefs"
const MAX_BLOB_CACHE = 30

export const DEFAULT_STUDIO_VOICES: StudioVoiceOption[] = [
  { id: "en-US-AriaNeural", lang: "en", label: "Aria (US Studio Female)", gender: "Female", style: "Expressive & Crisp" },
  { id: "en-US-AndrewMultilingualNeural", lang: "en", label: "Andrew (Multilingual Male)", gender: "Male", style: "Warm & Executive" },
  { id: "en-US-AvaMultilingualNeural", lang: "en", label: "Ava (Multilingual Female)", gender: "Female", style: "Natural & Conversational" },
  { id: "hi-IN-SwaraNeural", lang: "hi", label: "Swara (Hindi Studio Female)", gender: "Female", style: "Warm & Human-Like" },
  { id: "hi-IN-MadhurNeural", lang: "hi", label: "Madhur (Hindi Studio Male)", gender: "Male", style: "Clear & Confident" },
  { id: "ar-AE-FatimaNeural", lang: "ar", label: "Fatima (UAE Arabic Female)", gender: "Female", style: "Clear & Executive" },
  { id: "ar-AE-HamdanNeural", lang: "ar", label: "Hamdan (UAE Arabic Male)", gender: "Male", style: "Calm & Professional" },
  { id: "fr-CA-SylvieNeural", lang: "fr", label: "Sylvie (Canada French Female)", gender: "Female", style: "Warm & Clear" },
  { id: "fr-CA-JeanNeural", lang: "fr", label: "Jean (Canada French Male)", gender: "Male", style: "Confident & Modern" },
  { id: "ru-RU-SvetlanaNeural", lang: "ru", label: "Svetlana (Russian Female)", gender: "Female", style: "Crisp & Natural" },
  { id: "ru-RU-DmitryNeural", lang: "ru", label: "Dmitry (Russian Male)", gender: "Male", style: "Deep & Clear" },
  { id: "es-ES-ElviraNeural", lang: "es", label: "Elvira (Spanish Female)", gender: "Female", style: "Energetic & Clear" },
  { id: "es-ES-AlvaroNeural", lang: "es", label: "Alvaro (Spanish Male)", gender: "Male", style: "Warm & Assured" },
  { id: "de-DE-TanjaNeural", lang: "de", label: "Tanja (German Female)", gender: "Female", style: "Precise & Friendly" },
  { id: "de-DE-ChristophNeural", lang: "de", label: "Christoph (German Male)", gender: "Male", style: "Executive & Clear" },
  { id: "zh-CN-XiaoxiaoNeural", lang: "zh", label: "Xiaoxiao (Mandarin Female)", gender: "Female", style: "Expressive & Natural" },
  { id: "zh-CN-YunxiNeural", lang: "zh", label: "Yunxi (Mandarin Male)", gender: "Male", style: "Modern & Smooth" },
  { id: "pt-BR-FranciscaNeural", lang: "pt", label: "Francisca (Portuguese Female)", gender: "Female", style: "Friendly & Bright" },
  { id: "pt-BR-AntonioNeural", lang: "pt", label: "Antonio (Portuguese Male)", gender: "Male", style: "Smooth & Clear" },
  { id: "ja-JP-NanamiNeural", lang: "ja", label: "Nanami (Japanese Female)", gender: "Female", style: "Clear & Polite" },
  { id: "ja-JP-KeitaNeural", lang: "ja", label: "Keita (Japanese Male)", gender: "Male", style: "Calm & Crisp" },
]

export const DEFAULT_VOICE_BY_LANG: Record<string, string> = {
  en: "en-US-AriaNeural",
  hi: "hi-IN-SwaraNeural",
  ar: "ar-AE-FatimaNeural",
  fr: "fr-CA-SylvieNeural",
  ru: "ru-RU-SvetlanaNeural",
  es: "es-ES-ElviraNeural",
  de: "de-DE-TanjaNeural",
  zh: "zh-CN-XiaoxiaoNeural",
  pt: "pt-BR-FranciscaNeural",
  ja: "ja-JP-NanamiNeural",
}

const blobUrlCache = new Map<string, string>()
let activeAudio: HTMLAudioElement | null = null
let activeRequestId = 0

export function loadStudioVoicePrefs(): StudioVoicePrefs {
  if (typeof window === "undefined") return {}
  try {
    const raw = window.localStorage.getItem(PREFS_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as StudioVoicePrefs
    return {
      voiceId: typeof parsed.voiceId === "string" ? parsed.voiceId : undefined,
      ratePercent: typeof parsed.ratePercent === "number" ? parsed.ratePercent : 2,
      pitchHz: typeof parsed.pitchHz === "number" ? parsed.pitchHz : 0,
    }
  } catch {
    return {}
  }
}

export function saveStudioVoicePrefs(prefs: StudioVoicePrefs): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
  } catch {
    // ignore storage errors
  }
}

export function detectVoiceLang(text: string, fallback = "en"): string {
  if (/[\u0900-\u097F]/.test(text)) return "hi"
  if (/[\u0600-\u06FF]/.test(text)) return "ar"
  if (/[\u0400-\u04FF]/.test(text)) return "ru"
  if (/[\u3040-\u30FF]/.test(text)) return "ja"
  if (/[\u4E00-\u9FFF]/.test(text)) return "zh"
  return (fallback || "en").toLowerCase().split("-")[0]
}

export function resolvePreferredVoice(lang: string, explicitVoice?: string): string {
  if (explicitVoice) return explicitVoice
  const prefs = loadStudioVoicePrefs()
  const shortLang = (lang || "en").toLowerCase().split("-")[0]
  if (prefs.voiceId) {
    const match = DEFAULT_STUDIO_VOICES.find((v) => v.id === prefs.voiceId)
    if (match && (match.lang === shortLang || match.id.includes("Multilingual"))) {
      return match.id
    }
  }
  return DEFAULT_VOICE_BY_LANG[shortLang] || DEFAULT_VOICE_BY_LANG.en
}

function makeCacheKey(text: string, voice: string, ratePercent: number, pitchHz: number): string {
  return `${voice}|${ratePercent}|${pitchHz}|${text.trim()}`
}

async function fetchStudioAudioUrl(
  text: string,
  lang: string,
  voice?: string,
  ratePercent?: number,
  pitchHz?: number
): Promise<string> {
  const prefs = loadStudioVoicePrefs()
  const chosenLang = detectVoiceLang(text, lang)
  const chosenVoice = resolvePreferredVoice(chosenLang, voice)
  const chosenRate = typeof ratePercent === "number" ? ratePercent : (prefs.ratePercent ?? 2)
  const chosenPitch = typeof pitchHz === "number" ? pitchHz : (prefs.pitchHz ?? 0)
  const key = makeCacheKey(text, chosenVoice, chosenRate, chosenPitch)

  const cached = blobUrlCache.get(key)
  if (cached) {
    // Refresh recency
    blobUrlCache.delete(key)
    blobUrlCache.set(key, cached)
    return cached
  }

  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 9000)
  try {
    const res = await fetch(`${getApiBase()}/voice/tts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: text.trim().slice(0, 600),
        lang: chosenLang,
        voice: chosenVoice,
        rate_percent: chosenRate,
        pitch_hz: chosenPitch,
      }),
      signal: controller.signal,
    })
    if (!res.ok) {
      throw new Error(`TTS HTTP ${res.status}`)
    }
    const blob = await res.blob()
    if (!blob.size) {
      throw new Error("Empty audio")
    }
    const url = URL.createObjectURL(blob)
    blobUrlCache.set(key, url)
    while (blobUrlCache.size > MAX_BLOB_CACHE) {
      const oldestKey = blobUrlCache.keys().next().value
      if (!oldestKey) break
      const oldestUrl = blobUrlCache.get(oldestKey)
      blobUrlCache.delete(oldestKey)
      if (oldestUrl) URL.revokeObjectURL(oldestUrl)
    }
    return url
  } finally {
    window.clearTimeout(timer)
  }
}

export function stopStudioVoice(): void {
  activeRequestId += 1
  if (activeAudio) {
    try {
      activeAudio.pause()
      activeAudio.currentTime = 0
      activeAudio.onended = null
      activeAudio.onerror = null
      activeAudio.ontimeupdate = null
    } catch {
      // ignore
    }
    activeAudio = null
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel()
    } catch {
      // ignore
    }
  }
}

function speakBrowserFallback(
  text: string,
  lang: string,
  ratePercent: number,
  onStart?: () => void,
  onEnd?: () => void
): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    onEnd?.()
    return
  }
  try {
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(text)
    const shortLang = detectVoiceLang(text, lang)
    const voices = window.speechSynthesis.getVoices()
    const best =
      voices.find((v) => v.lang.toLowerCase().startsWith(shortLang) && /natural|google|aria|swara|samantha/i.test(v.name)) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(shortLang)) ||
      voices.find((v) => v.lang.toLowerCase().startsWith("en-us")) ||
      null
    if (best) utter.voice = best
    utter.lang = shortLang === "hi" ? "hi-IN" : shortLang === "ar" ? "ar-AE" : `${shortLang}`
    utter.rate = Math.max(0.75, Math.min(1.4, 1 + ratePercent / 100))
    utter.onstart = () => onStart?.()
    utter.onend = () => onEnd?.()
    utter.onerror = () => onEnd?.()
    window.speechSynthesis.speak(utter)
  } catch {
    onEnd?.()
  }
}

export interface PlayStudioVoiceOptions {
  text: string
  lang?: string
  voice?: string
  ratePercent?: number
  pitchHz?: number
  allowBrowserFallback?: boolean
  onStart?: (voiceName: string) => void
  onProgress?: (ratio: number) => void
  onEnd?: () => void
  onAutoplayBlocked?: () => void
}

export async function playStudioVoice(opts: PlayStudioVoiceOptions): Promise<"studio" | "fallback" | "blocked" | "cancelled"> {
  const {
    text,
    lang = "en",
    voice,
    ratePercent,
    pitchHz,
    allowBrowserFallback = true,
    onStart,
    onProgress,
    onEnd,
    onAutoplayBlocked,
  } = opts
  if (typeof window === "undefined" || !text.trim()) return "cancelled"

  stopStudioVoice()
  const reqId = activeRequestId
  const chosenLang = detectVoiceLang(text, lang)
  const chosenVoice = resolvePreferredVoice(chosenLang, voice)
  const prefs = loadStudioVoicePrefs()
  const chosenRate = typeof ratePercent === "number" ? ratePercent : (prefs.ratePercent ?? 2)

  try {
    const audioUrl = await fetchStudioAudioUrl(text, chosenLang, chosenVoice, chosenRate, pitchHz)
    if (reqId !== activeRequestId) return "cancelled"

    const audio = new Audio(audioUrl)
    audio.preload = "auto"
    activeAudio = audio

    audio.ontimeupdate = () => {
      if (reqId !== activeRequestId) return
      if (audio.duration && Number.isFinite(audio.duration) && audio.duration > 0) {
        onProgress?.(Math.min(1, audio.currentTime / audio.duration))
      }
    }
    audio.onended = () => {
      if (reqId !== activeRequestId) return
      activeAudio = null
      onProgress?.(1)
      onEnd?.()
    }
    audio.onerror = () => {
      if (reqId !== activeRequestId) return
      activeAudio = null
      if (allowBrowserFallback) {
        speakBrowserFallback(text, chosenLang, chosenRate, () => onStart?.("Browser Voice"), onEnd)
      } else {
        onEnd?.()
      }
    }

    await audio.play()
    if (reqId !== activeRequestId) {
      audio.pause()
      return "cancelled"
    }
    onStart?.(chosenVoice)
    return "studio"
  } catch (err) {
    if (reqId !== activeRequestId) return "cancelled"
    const errName = err instanceof Error ? err.name : ""
    if (errName === "NotAllowedError") {
      onAutoplayBlocked?.()
      return "blocked"
    }
    if (allowBrowserFallback) {
      speakBrowserFallback(text, chosenLang, chosenRate, () => onStart?.("Browser Voice"), onEnd)
      return "fallback"
    }
    onEnd?.()
    return "cancelled"
  }
}

export function preloadStudioVoice(text: string, lang = "en", voice?: string): void {
  if (typeof window === "undefined" || !text.trim()) return
  void fetchStudioAudioUrl(text, lang, voice).catch(() => {
    // non-fatal prefetch
  })
}
