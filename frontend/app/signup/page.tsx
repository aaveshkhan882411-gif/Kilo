"use client"

import { FormEvent, Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Navigation } from "@/components/navigation"
import { GoogleSignInButton } from "@/components/google-signin-button"
import { LoadingPanel } from "@/components/loading-panel"
import { authApi, ApiError } from "@/lib/api"

const PLAN_DISPLAY: Record<string, string> = {
  micro: "Mini Starter — $79.20/mo promo",
  small: "Small Biz — $239.20/mo promo",
  growth_sb: "Growth Lite — $479.20/mo promo",
  standard: "Standard — $1,599.20/mo promo",
  premium: "Premium — $2,399.20/mo promo",
  enterprise: "Enterprise — $3,199.20/mo promo",
  autonomous: "Autonomous — $4,799.20/mo promo",
}

function SignupForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const selectedPlan = searchParams.get("plan") || "micro"
  const planDisplayLabel = PLAN_DISPLAY[selectedPlan] || selectedPlan

  const [fullName, setFullName] = useState("")
  const [orgName, setOrgName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    router.prefetch("/dashboard")
    const hasExplicitPlan = Boolean(searchParams.get("plan"))
    authApi
      .me()
      .then((me) => {
        if (me?.is_platform_owner) {
          router.replace("/dashboard")
        } else if (hasExplicitPlan) {
          const cycleParam = searchParams.get("cycle")
          const q = cycleParam
            ? `?plan=${encodeURIComponent(selectedPlan)}&cycle=${encodeURIComponent(cycleParam)}`
            : `?plan=${encodeURIComponent(selectedPlan)}`
          router.replace(`/billing${q}`)
        } else {
          router.replace("/dashboard")
        }
      })
      .catch(() => {
        // Not signed in — stay on signup page
      })
  }, [router, searchParams, selectedPlan])

  function toSlug(name: string): string {
    const base = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40)
    const suffix = Math.random().toString(36).slice(2, 6)
    return `${base || "org"}-${suffix}`
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await authApi.register({
        full_name: fullName.trim(),
        organization_name: orgName.trim(),
        organization_slug: toSlug(orgName),
        email: email.trim(),
        password,
      })
      await authApi.login({ email: email.trim(), password })
      router.push(`/dashboard?plan=${encodeURIComponent(selectedPlan)}`)
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not create workspace"
      )
      setLoading(false)
    }
  }

  return (
    <div className="auth-card-enter cine-laser-violet w-full max-w-md !rounded-[26px]">
      <div className="relative overflow-hidden rounded-[24px] bg-[#120726]/95 border border-purple-400/20 p-8 text-white shadow-2xl">
      <span className="agent-signal-rail" aria-hidden="true" />
      <div className="inline-block text-xs font-semibold uppercase tracking-wider text-cyan-300 mb-2">
        Selected Plan: {planDisplayLabel}
      </div>
      <h1 className="text-3xl font-bold mb-2">Create your workspace</h1>
      <p className="text-purple-200/80 text-sm mb-6">
        Launch your AI sales & automation team in under 60 seconds.
      </p>

      {error && (
        <div className="mb-4 rounded-xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

      <GoogleSignInButton
        plan={selectedPlan}
        label="Continue with Google"
        onError={(msg) => setError(msg)}
      />
      <p className="text-[11px] text-purple-200/70 text-center mt-2">
        Fastest start — creates your workspace in 1 click, no password needed.
      </p>

      <div className="flex items-center gap-3 my-5">
        <span className="h-px flex-1 bg-white/15" />
        <span className="text-[11px] uppercase tracking-wider text-purple-200/60">
          or create with email
        </span>
        <span className="h-px flex-1 bg-white/15" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-purple-100 mb-1">Full Name</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-purple-400"
            placeholder="Alex Morgan"
          />
        </div>

        <div>
          <label className="block text-sm text-purple-100 mb-1">
            Business / Organization Name
          </label>
          <input
            type="text"
            required
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-purple-400"
            placeholder="Acme Digital"
          />
        </div>

        <div>
          <label className="block text-sm text-purple-100 mb-1">Work Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-purple-400"
            placeholder="you@company.com"
          />
        </div>

        <div>
          <label className="block text-sm text-purple-100 mb-1">Password</label>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-purple-400"
            placeholder="At least 8 characters"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-sheen w-full py-3 rounded-xl bg-gradient-to-r from-[#6D28D9] via-[#9333EA] to-[#C026D3] text-white font-semibold hover:brightness-110 transition disabled:opacity-75 shadow-lg inline-flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <span className="btn-spinner" aria-hidden="true" />
              <span>Launching workspace...</span>
            </>
          ) : (
            <span>Create Account</span>
          )}
        </button>
        {loading && (
          <div className="space-y-1.5 pt-1" role="status" aria-live="polite">
            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div className="loading-bar-fast absolute inset-y-0 left-0 w-2/5 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#FF2A55] to-[#FACC15]" />
            </div>
            <p className="text-[11px] text-center text-purple-200/80">
              Provisioning your 20 AI agents &amp; workspace...
            </p>
          </div>
        )}
        <p className="text-[11px] text-purple-200/75 text-center leading-relaxed pt-1">
          By creating an account, you agree to our{" "}
          <Link href="/terms" className="text-cyan-300 hover:underline">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="text-cyan-300 hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </form>

      <p className="text-sm text-purple-200/80 mt-6 text-center">
        Already have an account?{" "}
        <Link href="/login" className="text-white font-semibold hover:underline">
          Sign in
        </Link>
      </p>
      </div>
    </div>
  )
}

export default function SignupPage() {
  return (
    <main className="min-h-screen bg-obsidian flex flex-col">
      <Navigation />
      <div className="flex-1 flex items-center justify-center px-6 pt-8 pb-10">
        <Suspense fallback={<LoadingPanel title="Opening Sign Up..." subtitle="Preparing your AI workspace" />}>
          <SignupForm />
        </Suspense>
      </div>
    </main>
  )
}
