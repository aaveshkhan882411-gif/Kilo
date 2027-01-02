"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { GrowthLogo } from "@/components/growth-logo"
import {
  ApiError,
  AUTH_CHANGE_EVENT,
  authApi,
  getCachedUser,
  UserProfile,
} from "@/lib/api"
import { LANGUAGES, LanguageCode, useI18n } from "@/lib/i18n"

export function Navigation() {
  const { lang, setLang, t } = useI18n()
  const [menuOpen, setMenuOpen] = useState(false)
  const [user, setUser] = useState<UserProfile | null>(null)

  useEffect(() => {
    let active = true
    const cached = getCachedUser()
    if (cached) setUser(cached)

    const onAuthChange = (event: Event) => {
      if (!active) return
      const next = (event as CustomEvent<UserProfile | null>).detail ?? null
      setUser(next)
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

  return (
    <div className="w-full px-3 sm:px-6 pt-3 sm:pt-4 pb-2 relative z-50">
      <header className="max-w-5xl mx-auto rounded-full bg-white text-[#111827] shadow-[0_10px_35px_rgba(15,3,40,0.22)] border border-white/80 px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-4">
        <Link href="/" className="shrink-0" aria-label="RevPilot Home">
          <GrowthLogo size={24} darkText />
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-[13px] font-medium text-[#374151]">
          <Link href="/" className="hover:text-[#0284C7] transition font-semibold">Home</Link>
          <Link href="/#workforce" className="hover:text-[#0284C7] transition">{t.workforce}</Link>
          <Link href="/#pricing" className="hover:text-[#0284C7] transition">{t.pricing}</Link>
          <Link href="/analyze" className="hover:text-[#0284C7] transition">Analyze</Link>
          <select
            aria-label="Select language"
            value={lang}
            onChange={(e) => setLang(e.target.value as LanguageCode)}
            className="rounded-full bg-[#F3F4F6] border border-[#E5E7EB] px-2.5 py-1 text-[11px] text-[#111827] focus:outline-none"
          >
            {LANGUAGES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.label}
              </option>
            ))}
          </select>
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {user ? (
            <>
              <Link
                href="/settings"
                className="text-[12px] font-semibold text-[#4B5563] hover:text-[#0284C7] transition whitespace-nowrap border-r border-gray-200 pr-3"
              >
                {t.settings}
              </Link>
              <Link
                href="/billing"
                className="text-[13px] font-semibold text-[#374151] hover:text-[#0284C7] transition whitespace-nowrap"
              >
                {user.is_platform_owner ? "Free Plan" : "Billing"}
              </Link>
              <Link
                href="/dashboard"
                className="btn-sheen px-4 py-2 rounded-full bg-gradient-to-r from-[#0284C7] to-[#10B981] hover:brightness-105 text-white text-[12px] font-semibold transition shadow-sm whitespace-nowrap"
              >
                Dashboard
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className="text-[13px] font-semibold text-[#374151] hover:text-[#0284C7] transition whitespace-nowrap">
                {t.signIn}
              </Link>
              <Link
                href="/signup"
                className="btn-sheen px-4 py-2 rounded-full bg-gradient-to-r from-[#0284C7] to-[#10B981] hover:brightness-105 text-white text-[12px] font-semibold transition shadow-sm whitespace-nowrap"
              >
                Try For Free
              </Link>
            </>
          )}
        </div>

        {/* Mobile ALWAYS-VISIBLE Dashboard (when signed in) OR Sign In + Try Free right beside Menu! */}
        <div className="flex md:hidden items-center gap-1.5 shrink-0">
          {user ? (
            <Link
              href="/dashboard"
              className="px-3 py-1.5 rounded-full bg-[#6D28D9] text-[11px] font-bold text-white whitespace-nowrap shadow-sm"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="px-2.5 py-1.5 rounded-full border border-purple-200 bg-purple-50 text-[11px] font-bold text-[#4C1D95] whitespace-nowrap"
              >
                {t.signIn}
              </Link>
              <Link
                href="/signup"
                className="px-2.5 py-1.5 rounded-full bg-[#6D28D9] text-[11px] font-bold text-white whitespace-nowrap shadow-sm"
              >
                Try Free
              </Link>
            </>
          )}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="px-2.5 py-1.5 rounded-full bg-[#F3F4F6] text-[11px] font-semibold text-[#111827] whitespace-nowrap"
          >
            {menuOpen ? "✕" : "Menu"}
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="md:hidden max-w-5xl mx-auto mt-2 rounded-2xl bg-white text-[#111827] shadow-xl border border-[#EDE9FE] p-4 flex flex-col gap-3 text-sm font-medium">
          <Link href="/" onClick={() => setMenuOpen(false)}>Home</Link>
          <Link href="/#workforce" onClick={() => setMenuOpen(false)}>{t.workforce}</Link>
          <Link href="/#pricing" onClick={() => setMenuOpen(false)}>{t.pricing}</Link>
          <Link href="/analyze" onClick={() => setMenuOpen(false)}>Analyze</Link>
          <Link href="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</Link>
          <Link href="/billing" onClick={() => setMenuOpen(false)}>{t.billing}</Link>
          <Link href="/settings" onClick={() => setMenuOpen(false)}>{t.settings}</Link>
          <div className="pt-2 border-t border-gray-100">
            <select
              aria-label="Select language"
              value={lang}
              onChange={(e) => setLang(e.target.value as LanguageCode)}
              className="w-full rounded-xl bg-[#F3F4F6] border border-[#E5E7EB] px-3 py-2 text-xs text-[#111827]"
            >
              {LANGUAGES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          {user ? (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                href="/dashboard"
                onClick={() => setMenuOpen(false)}
                className="text-center py-2.5 rounded-full bg-[#6D28D9] text-white font-semibold"
              >
                Dashboard
              </Link>
              <button
                type="button"
                onClick={async () => {
                  setMenuOpen(false)
                  try {
                    await authApi.logout()
                  } finally {
                    setUser(null)
                  }
                }}
                className="text-center py-2.5 rounded-full border border-purple-200 bg-purple-50 text-[#4C1D95] font-semibold"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="text-center py-2.5 rounded-full border border-purple-200 bg-purple-50 text-[#4C1D95] font-semibold"
              >
                {t.signIn}
              </Link>
              <Link
                href="/signup"
                onClick={() => setMenuOpen(false)}
                className="text-center py-2.5 rounded-full bg-[#6D28D9] text-white font-semibold"
              >
                Try For Free
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
