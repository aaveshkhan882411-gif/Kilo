import Link from "next/link"
import type { Metadata } from "next"
import { Navigation } from "@/components/navigation"

export const metadata: Metadata = {
  alternates: {
    canonical: "https://revpilothq.pages.dev/",
  },
}
import { SleekoStage } from "@/components/sleeko-stage"
import { CinematicStory } from "@/components/cinematic-story"
import { AgentsGrid } from "@/components/agents-grid"
import { Pricing } from "@/components/pricing"
import { GrowthLogo } from "@/components/growth-logo"
import { CinematicBgCanvas } from "@/components/cinematic-bg-canvas"
import { LogoIntroSplash } from "@/components/logo-intro-splash"

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#F0F9FF] text-[#0B192C]">
      <LogoIntroSplash />
      {/* Signature black -> royal purple -> neon lilac -> lavender-white showcase wrapper with rich cinematic FX */}
      <div className="sleeko-canvas">
        <Navigation />
        <SleekoStage />
      </div>

      {/* Full-depth cinematic animated background (robots, circuits, data packets & growth bars) */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#F0F9FF] via-white to-[#ECFDF5]">
        <CinematicBgCanvas />
        <div className="relative z-10">
          {/* Scroll-revealed cinematic workflow pipeline, ROI comparison & security stack */}
          <CinematicStory />

          {/* Diagonal crossing agent marquee + opposing diagonal sliding rows */}
          <AgentsGrid />

          {/* Complete USD pricing: 20% promo, regular monthly, annual, 4 FREE bonuses & Membership Club */}
          <Pricing />
        </div>
      </div>

      <footer className="bg-[#030812] text-cyan-50 px-5 pt-14 pb-24 border-t border-cyan-500/20">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 text-xs">
          <div className="md:col-span-2 space-y-3">
            <GrowthLogo size={28} />
            <p className="text-purple-200/80 max-w-sm leading-relaxed">
              Autonomous AI Workforce with 20 specialized agents, voice intro & commands, Gmail OAuth sending, installable PWA app, and USD-only pricing.
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-[10px] font-semibold">
              <span className="rounded-full bg-white/10 border border-white/15 px-2.5 py-1 text-purple-100">PWA Ready</span>
              <span className="rounded-full bg-white/10 border border-white/15 px-2.5 py-1 text-purple-100">10 Languages (RTL)</span>
              <span className="rounded-full bg-white/10 border border-white/15 px-2.5 py-1 text-purple-100">Google Sign-In</span>
              <span className="rounded-full bg-white/10 border border-white/15 px-2.5 py-1 text-purple-100">USD Billing</span>
              <span className="rounded-full bg-white/10 border border-white/15 px-2.5 py-1 text-purple-100">Gmail OAuth</span>
            </div>
            <div className="text-[11px] text-purple-200/85 space-y-1 pt-1">
              <p><strong className="text-white">Built by:</strong> Aavesh Khan · Independent Founder Project (Jodhpur, Rajasthan, India)</p>
              <p><strong className="text-white">Support Window:</strong> Replies within 24–48 hrs IST · <strong className="text-white">Billing:</strong> PayPal USD · 7-day refund guarantee</p>
              <p>
                <strong className="text-white">Live API Health:</strong>{" "}
                <a href="https://growthai-backend-49mp.onrender.com/health" target="_blank" rel="noopener noreferrer" className="underline text-cyan-300 hover:text-white">
                  status/health check
                </a>
              </p>
            </div>
            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              <a
                href="mailto:supportrevpilot@gmail.com?subject=RevPilot%20Inquiry"
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#0284C7] to-[#10B981] px-4 py-2 text-xs font-bold text-white shadow-md hover:brightness-110 transition"
              >
                Email Support: supportrevpilot@gmail.com
              </a>
              <a
                href="https://x.com/RevPilot20"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/20 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20 transition"
              >
                Follow @RevPilot20 on X
              </a>
            </div>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">Product</h4>
            <div className="flex flex-col gap-2 text-purple-200/85">
              <Link href="/#workforce" className="hover:text-white transition">20 AI Agents</Link>
              <Link href="/#pricing" className="hover:text-white transition">Pricing & Annual USD</Link>
              <Link href="/analyze" className="hover:text-white transition">Website Analyzer</Link>
              <Link href="/solutions/dental-clinics" className="hover:text-white transition">For Dental Clinics</Link>
              <Link href="/solutions/real-estate" className="hover:text-white transition">For Real Estate</Link>
              <Link href="/solutions/ecommerce" className="hover:text-white transition">For E-Commerce</Link>
              <Link href="/dashboard" className="hover:text-white transition">Live Dashboard</Link>
            </div>
          </div>

          <div className="space-y-2.5">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">Account</h4>
            <div className="flex flex-col gap-2 text-purple-200/85">
              <Link href="/billing" className="hover:text-white transition">Billing & Checkout</Link>
              <Link href="/settings" className="hover:text-white transition">Security & Gmail Settings</Link>
              <Link href="/login" className="hover:text-white transition">Sign In</Link>
              <Link href="/signup" className="hover:text-white transition">Create Account</Link>
              <Link href="/privacy" className="hover:text-white transition">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-white transition">Terms of Service</Link>
            </div>
          </div>
        </div>

        <div className="max-w-5xl mx-auto mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-purple-300/75">
          <span>© 2026 RevPilot. All rights reserved.</span>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy" className="hover:text-white transition">Privacy</Link>
            <Link href="/terms" className="hover:text-white transition">Terms</Link>
            <a href="mailto:supportrevpilot@gmail.com" className="hover:text-white transition">supportrevpilot@gmail.com</a>
            <span>Small Biz $79.20–$479.20 · Big Biz $1,599.20–$4,799.20/mo promo (20% off 2 mo, USD)</span>
          </div>
        </div>
      </footer>
    </main>
  )
}
