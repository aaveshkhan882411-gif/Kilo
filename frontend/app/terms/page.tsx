import Link from "next/link"
import { ArrowLeft, FileText } from "lucide-react"
import { GrowthLogo } from "@/components/growth-logo"

export const metadata = {
  title: "Terms of Service — RevPilot",
  description: "Terms and conditions for using RevPilot Autonomous AI Workforce, USD billing plans, 7-day trials, refunds, and connected integrations.",
  alternates: {
    canonical: "https://revpilothq.pages.dev/terms",
  },
}

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#F5F3FF] via-white to-[#FAF5FF] text-[#1E0A5E]">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-purple-200/70">
        <div className="max-w-4xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="shrink-0">
            <GrowthLogo size={26} darkText />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B21B6] hover:text-[#1E0A5E] transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </Link>
        </div>
      </header>

      <article className="max-w-4xl mx-auto px-5 py-12 space-y-8">
        <div className="rounded-3xl bg-white border border-purple-200 p-7 sm:p-10 shadow-sm space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 border border-purple-200 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#6D28D9]">
            <FileText className="w-3.5 h-3.5" />
            Legal &amp; Terms
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Terms of Service</h1>
          <p className="text-xs text-[#6B7280]">Last updated: December 29, 2026</p>
          <p className="text-sm text-[#374151] leading-relaxed">
            By accessing or using RevPilot (<span className="font-semibold text-[#1E0A5E]">https://revpilothq.pages.dev</span>), you agree to these Terms of Service. Please read them carefully before creating a workspace.
          </p>
        </div>

        <div className="rounded-3xl bg-white border border-purple-200 p-7 sm:p-10 shadow-sm space-y-7 text-sm text-[#374151] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E0A5E]">1. Service Overview</h2>
            <p>
              RevPilot provides an AI workforce automation platform including up to 20 specialized AI agents, website intelligence scanning, CRM lead management, voice commands, and optional connected messaging/email channels.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E0A5E]">2. Accounts &amp; Security</h2>
            <p>
              You are responsible for keeping your account credentials safe and for all activity conducted inside your workspace. Please notify us or revoke active sessions from <Link href="/settings" className="text-[#6D28D9] font-semibold hover:underline">Settings</Link> immediately if you suspect unauthorized access.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E0A5E]">3. USD Plans, One-Time Period Billing &amp; 7-Day Refund Policy</h2>
            <ul className="list-disc list-inside space-y-1.5">
              <li>All paid plans and Membership Club tiers are billed strictly in <strong>United States Dollars (USD)</strong> through supported payment providers (PayPal USD; card checkout options coming soon).</li>
              <li><strong>No Surprise Auto-Charges:</strong> Each checkout processes a single payment for that billing period (monthly or annual). We send optional reminders before your next period ends so you decide whether to renew.</li>
              <li><strong>7-Day Refund Guarantee:</strong> Initial paid orders are eligible for a full refund within <strong>7 calendar days of purchase</strong> if you are not satisfied or experience technical issues preventing core use. Simply email <a href="mailto:supportrevpilot@gmail.com" className="text-[#6D28D9] font-semibold hover:underline">supportrevpilot@gmail.com</a> with your order ID.</li>
              <li>Launch promotional discounts (20% off your first 2 monthly billing periods) apply automatically at checkout as displayed on the <Link href="/billing" className="text-[#6D28D9] font-semibold hover:underline">Billing page</Link>.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E0A5E]">4. Acceptable Use &amp; Connected Channels</h2>
            <p>
              You must comply with all applicable anti-spam, privacy, and telecommunications laws (including Gmail, WhatsApp Business, and telephony provider policies) when sending outreach or automated messages using your connected accounts. Abuse, illegal activity, phishing, or unauthorized scanning of protected systems is strictly prohibited.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E0A5E]">5. AI Outputs &amp; Service Availability</h2>
            <p>
              AI-generated messages, website scan suggestions, and strategy recommendations should be reviewed before publishing or sending critical communications. We aim for high reliability but provide the platform &ldquo;as is&rdquo; without uninterrupted uptime guarantees or implied warranties.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E0A5E]">6. Governing Law, Contact &amp; Updates</h2>
            <p>
              These Terms are operated by <strong>RevPilot</strong> (Rajasthan, India) and governed by the applicable laws of India, without limiting mandatory consumer rights in your jurisdiction. Your use of RevPilot is also governed by our <Link href="/privacy" className="text-[#6D28D9] font-semibold hover:underline">Privacy Policy</Link>. For support, billing, or refund requests, contact{" "}
              <a href="mailto:supportrevpilot@gmail.com" className="text-[#6D28D9] font-semibold hover:underline">
                supportrevpilot@gmail.com
              </a>
              . Continued use of the platform after updates constitutes acceptance of the revised Terms.
            </p>
          </section>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B7280] pt-2">
          <span>© 2026 RevPilot. All rights reserved.</span>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-[#6D28D9] font-semibold">Privacy Policy</Link>
            <Link href="/login" className="hover:text-[#6D28D9] font-semibold">Sign In</Link>
          </div>
        </footer>
      </article>
    </main>
  )
}
