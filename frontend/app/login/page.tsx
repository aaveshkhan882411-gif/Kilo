"use client"

import { FormEvent, Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Navigation } from "@/components/navigation"
import { GoogleSignInButton } from "@/components/google-signin-button"
import { LoadingPanel } from "@/components/loading-panel"
import { authApi, ApiError } from "@/lib/api"

const ERROR_MESSAGES: Record<string, string> = {
  google_unverified: "Your Google email must be verified to sign in.",
  inactive_user: "This account is currently inactive.",
  inactive_org: "This workspace is currently inactive.",
  session_required: "Please sign in first to connect Gmail.",
}

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    router.prefetch("/dashboard")
    const code = searchParams.get("error")
    if (code && ERROR_MESSAGES[code]) {
      setError(ERROR_MESSAGES[code])
      return
    }
    authApi
      .me()
      .then(() => {
        router.replace("/dashboard")
      })
      .catch(() => {
        // Not signed in — stay on login page
      })
  }, [router, searchParams])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await authApi.login({ email: email.trim(), password })
      router.push("/dashboard")
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Unable to sign in right now"
      )
      setLoading(false)
    }
  }

  return (
    <div className="auth-card-enter cine-laser-violet w-full max-w-md !rounded-[26px]">
      <div className="relative overflow-hidden rounded-[24px] bg-[#120726]/95 border border-purple-400/20 p-8 text-white shadow-2xl">
      <span className="agent-signal-rail" aria-hidden="true" />
      <h1 className="text-3xl font-bold mb-2">Welcome back</h1>
      <p className="text-purple-200/80 text-sm mb-6">
        Sign in with Google or your owner/account email &amp; password.
      </p>

      {error && (
        <div className="mb-4 rounded-xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      )}

      <GoogleSignInButton onError={(msg) => setError(msg)} />
      <p className="text-[11px] text-purple-200/70 text-center mt-2">
        1-click sign-in with your Google account — no password needed.
      </p>

      <div className="flex items-center gap-3 my-5">
        <span className="h-px flex-1 bg-white/15" />
        <span className="text-[11px] uppercase tracking-wider text-purple-200/60">
          or use email
        </span>
        <span className="h-px flex-1 bg-white/15" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-purple-100 mb-1">Email</label>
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
          <div className="flex items-center justify-between mb-1">
            <label className="block text-sm text-purple-100">Password</label>
            <a
              href="mailto:supportrevpilot@gmail.com?subject=Password%20Reset%20Request"
              className="text-[11px] text-cyan-300 hover:text-cyan-200 hover:underline"
            >
              Forgot password?
            </a>
          </div>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl bg-white/5 border border-white/15 px-4 py-3 text-white placeholder:text-gray-400 focus:outline-none focus:border-purple-400"
            placeholder="••••••••"
          />
          <p className="text-[11px] text-purple-200/65 mt-1.5">
            Signed up with Google? Use <strong className="text-purple-100">Continue with Google</strong> above instead of a password.
          </p>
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
            <span>Sign In</span>
          )}
        </button>
        {loading && (
          <div className="space-y-1.5 pt-1" role="status" aria-live="polite">
            <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div className="loading-bar-fast absolute inset-y-0 left-0 w-2/5 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#FF2A55] to-[#FACC15]" />
            </div>
            <p className="text-[11px] text-center text-purple-200/80">
              Verifying credentials &amp; opening live AI dashboard...
            </p>
          </div>
        )}
      </form>

      <p className="text-sm text-purple-200/80 mt-6 text-center">
        New to RevPilot?{" "}
        <Link href="/signup" className="text-white font-semibold hover:underline">
          Create your workspace
        </Link>
      </p>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-obsidian flex flex-col">
      <Navigation />
      <div className="flex-1 flex items-center justify-center px-6 pt-16 pb-12">
        <Suspense fallback={<LoadingPanel title="Opening Sign In..." subtitle="Preparing secure login" />}>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  )
}
