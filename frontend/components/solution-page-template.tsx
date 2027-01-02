import Link from "next/link"
import { ArrowRight, CheckCircle2, Globe, Sparkles } from "lucide-react"
import { Navigation } from "@/components/navigation"
import { GrowthLogo } from "@/components/growth-logo"

export interface SolutionPageData {
  slug: string
  badge: string
  headline: string
  subheadline: string
  recommendedPlan: string
  recommendedPrice: string
  planId: "micro" | "small" | "growth_sb" | "standard" | "premium"
  agents: Array<{ name: string; role: string }>
  problems: string[]
  workflows: string[]
  faqs: Array<{ q: string; a: string }>
}

export function SolutionPageTemplate({ data }: { data: SolutionPageData }) {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: data.faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  }

  return (
    <main className="min-h-screen bg-[#FAF5FF] text-[#111827]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="sleeko-canvas pb-14">
        <Navigation />
        <section className="max-w-5xl mx-auto px-5 pt-10 pb-6 text-center text-white">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-purple-100 mb-4">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            {data.badge}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight max-w-4xl mx-auto">
            {data.headline}
          </h1>
          <p className="text-sm sm:text-lg text-purple-100/90 max-w-2xl mx-auto mt-4 leading-relaxed">
            {data.subheadline}
          </p>
          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href={`/signup?plan=${data.planId}`}
              className="btn-sheen inline-flex items-center gap-2 rounded-full bg-white text-[#1E0A5E] px-7 py-3 text-sm font-bold shadow-lg hover:bg-purple-50 transition"
            >
              <span>Start {data.recommendedPlan} ({data.recommendedPrice})</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/analyze"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md hover:bg-white/20 transition"
            >
              <Globe className="w-4 h-4" />
              <span>Run Free Website Scan</span>
            </Link>
          </div>
          <p className="text-xs font-semibold text-white/95 bg-slate-950/35 border border-white/20 backdrop-blur-sm rounded-full px-4 py-1.5 inline-block mt-4 shadow-sm">
            7-day refund guarantee · Cancel anytime · USD billing · No coding required
          </p>
        </section>
      </div>

      <section className="max-w-5xl mx-auto px-5 py-14 space-y-12">
        {/* Problems solved */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-white border border-purple-200 p-6 shadow-sm">
            <h2 className="text-xl font-extrabold text-[#1E0A5E] mb-3">
              Common Revenue Leaks We Fix
            </h2>
            <ul className="space-y-2.5 text-sm text-[#374151]">
              {data.problems.map((p) => (
                <li key={p} className="flex items-start gap-2.5">
                  <span className="mt-1 h-2 w-2 rounded-full bg-rose-500 shrink-0" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl bg-white border border-emerald-200 p-6 shadow-sm">
            <h2 className="text-xl font-extrabold text-[#064E3B] mb-3">
              How RevPilot Automates It
            </h2>
            <ul className="space-y-2.5 text-sm text-[#374151]">
              {data.workflows.map((w) => (
                <li key={w} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Included agents */}
        <div>
          <h2 className="text-2xl font-extrabold text-[#1E0A5E] mb-4">
            Recommended AI Agents for Your Business
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.agents.map((agent) => (
              <div
                key={agent.name}
                className="rounded-2xl bg-white border border-purple-200 p-5 shadow-sm"
              >
                <div className="text-sm font-bold text-[#6D28D9]">{agent.name}</div>
                <p className="text-xs text-[#4B5563] mt-1.5 leading-relaxed">{agent.role}</p>
              </div>
            ))}
          </div>
        </div>

        {/* FAQs */}
        <div className="rounded-3xl bg-white border border-purple-200 p-6 sm:p-8 shadow-sm">
          <h2 className="text-2xl font-extrabold text-[#1E0A5E] mb-4">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {data.faqs.map((faq) => (
              <div key={faq.q} className="border-b border-purple-100 pb-4 last:border-b-0 last:pb-0">
                <h3 className="text-sm font-bold text-[#1E0A5E]">{faq.q}</h3>
                <p className="text-sm text-[#4B5563] mt-1 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="cine-laser-violet">
          <div className="rounded-[24px] bg-gradient-to-br from-[#1E0A5E] via-[#4C1D95] to-[#6D28D9] p-8 text-center text-white space-y-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Ready to deploy your AI team in 1 prompt?
            </h2>
            <p className="text-sm text-purple-100/90 max-w-xl mx-auto">
              Start with {data.recommendedPlan} at {data.recommendedPrice}, scan your website for free, and keep 100% control over your Gmail OAuth &amp; leads.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                href={`/signup?plan=${data.planId}`}
                className="rounded-full bg-white text-[#1E0A5E] px-7 py-3 text-sm font-bold hover:bg-purple-50 transition"
              >
                Get Started →
              </Link>
              <Link
                href="/#one-prompt"
                className="rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition"
              >
                Try 1-Prompt Builder
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[#050507] text-purple-200/85 px-5 pt-8 pb-24 border-t border-purple-900/40">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <Link href="/" className="shrink-0">
            <GrowthLogo size={24} />
          </Link>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/" className="hover:text-white">Home</Link>
            <Link href="/solutions/dental-clinics" className="hover:text-white">Dental Clinics</Link>
            <Link href="/solutions/real-estate" className="hover:text-white">Real Estate</Link>
            <Link href="/solutions/ecommerce" className="hover:text-white">E-Commerce</Link>
            <Link href="/analyze" className="hover:text-white">Free Scan</Link>
            <Link href="/privacy" className="hover:text-white">Privacy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
          </div>
        </div>
      </footer>
    </main>
  )
}
