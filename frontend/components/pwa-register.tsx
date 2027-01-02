"use client"

import { useEffect, useState } from "react"

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>
}

export function PwaRegister() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    if (typeof window === "undefined") return
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined)
    }

    function onBeforeInstall(event: Event) {
      event.preventDefault()
      setInstallPrompt(event as BeforeInstallPromptEvent)
    }

    function onAppInstalled() {
      setInstallPrompt(null)
    }

    window.addEventListener("beforeinstallprompt", onBeforeInstall)
    window.addEventListener("appinstalled", onAppInstalled)
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall)
      window.removeEventListener("appinstalled", onAppInstalled)
    }
  }, [])

  async function handleInstall() {
    if (!installPrompt) return
    await installPrompt.prompt()
    const choice = await installPrompt.userChoice
    if (choice.outcome === "accepted") {
      setInstallPrompt(null)
    }
  }

  if (!installPrompt || dismissed) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 glass rounded-2xl px-4 py-3 flex items-center gap-3 shadow-2xl border border-cyan/40 max-w-xs">
      <div className="flex-1 min-w-0">
        <div className="text-xs font-semibold text-white">Install RevPilot App</div>
        <div className="text-[11px] text-gray-300">Add to phone or desktop home screen.</div>
      </div>
      <button
        type="button"
        onClick={handleInstall}
        className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#6D28D9] to-[#9333EA] text-white text-xs font-semibold hover:brightness-110 shrink-0"
      >
        Install
      </button>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss install banner"
        className="text-gray-400 hover:text-white text-xs px-1"
      >
        ✕
      </button>
    </div>
  )
}
