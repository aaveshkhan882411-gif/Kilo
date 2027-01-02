import Link from "next/link"
import { ArrowLeft, ShieldCheck } from "lucide-react"
import { GrowthLogo } from "@/components/growth-logo"

export const metadata = {
  title: "Privacy Policy — RevPilot",
  description: "How RevPilot handles your account data, Google OAuth Gmail connection, browser chat storage, and USD billing securely.",
  alternates: {
    canonical: "https://revpilothq.pages.dev/privacy",
  },
}

export default function PrivacyPage() {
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
            <ShieldCheck className="w-3.5 h-3.5" />
            Legal &amp; Privacy
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Privacy Policy</h1>
          <p className="text-xs text-[#6B7280]">Last updated: December 29, 2026</p>
          <p className="text-sm text-[#374151] leading-relaxed">
            RevPilot (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;) respects your privacy and keeps your business data strictly isolated inside your own workspace. This Privacy Policy explains what information we collect, how we use it, and the controls you have.
          </p>
        </div>

        <div className="rounded-3xl bg-white border border-purple-200 p-7 sm:p-10 shadow-sm space-y-7 text-sm text-[#374151] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E0A5E]">1. Information We Collect</h2>
            <ul className="list-disc list-inside space-y-1.5">
              <li><strong>Account details:</strong> Name, email address, organization name, and hashed password (if using email sign-in).</li>
              <li><strong>CRM &amp; workspace data:</strong> Leads, contacts, deals, notes, and workflows you explicitly save inside your workspace.</li>
              <li><strong>Website scan input:</strong> Public URLs you submit to the Website Intelligence analyzer.</li>
              <li><strong>Billing records:</strong> Subscription tier, billing cycle, and payment confirmation status in USD (card numbers are processed directly by PayPal (and future card providers), never stored on our servers).</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E0A5E]">2. Google OAuth &amp; Gmail Integration (Limited Use)</h2>
            <p>
              When you choose <strong>Continue with Google</strong> or connect Gmail in Settings, RevPilot uses Google OAuth 2.0 to authenticate your account and send emails <strong>only when explicitly requested by your workspace actions</strong>. We never sell, rent, or share Google user data with advertisers or data brokers, and you can disconnect your Gmail access anytime from Settings or your Google Account permissions page.
            </p>
            <p className="text-xs bg-purple-50 border border-purple-200 rounded-xl p-3 text-[#4C1D95]">
              <strong>Google API Services Limited Use Disclosure:</strong> RevPilot&rsquo;s use and transfer to any other app of information received from Google APIs will adhere to the{" "}
              <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer" className="underline font-semibold">
                Google API Services User Data Policy
              </a>
              , including the Limited Use requirements.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E0A5E]">2b. AI Processing &amp; Third-Party Providers</h2>
            <p>
              Prompts you submit to AI agents are processed through our configured AI inference gateway (OpenAI-compatible LLM provider), database (Neon PostgreSQL), cache (Redis), hosting (Cloudflare Pages &amp; Render), and payment processors (PayPal USD; future card providers when enabled). We do not use your private workspace records to train public AI models.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E0A5E]">3. Local Browser Storage (IndexedDB)</h2>
            <p>
              To maximize privacy and reduce server storage, your dashboard AI chat history is stored directly in your browser&rsquo;s <strong>IndexedDB</strong> on your own device. You can clear it anytime with one click from your Dashboard.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E0A5E]">4. Security &amp; Multi-Tenant Isolation</h2>
            <p>
              All traffic runs over HTTPS with HSTS, HTTP-only secure session cookies, Content Security Policy headers, strict CORS rules, and organization-level tenant isolation so one workspace can never access another workspace&rsquo;s records.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E0A5E]">5. Your Rights (GDPR / CCPA) &amp; Account Deletion</h2>
            <p>
              Depending on your location (including EEA/UK under GDPR and California under CCPA/CPRA), you have the right to access, correct, export, restrict, or delete your personal data, and we never sell personal information. You may disconnect integrations, revoke sessions, or request full deletion via <Link href="/settings" className="text-[#6D28D9] font-semibold hover:underline">Settings</Link> or by emailing support. We retain records only as long as needed to deliver the service or meet legal obligations.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-[#1E0A5E]">6. Contact &amp; Changes to This Policy</h2>
            <p>
              For privacy questions or data deletion requests, email us at{" "}
              <a href="mailto:supportrevpilot@gmail.com" className="text-[#6D28D9] font-semibold hover:underline">
                supportrevpilot@gmail.com
              </a>
              . Updated versions of this policy will always be posted at{" "}
              <span className="font-semibold text-[#1E0A5E]">https://revpilothq.pages.dev/privacy</span> with the revised date above.
            </p>
          </section>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B7280] pt-2">
          <span>© 2026 RevPilot. All rights reserved.</span>
          <div className="flex gap-4">
            <Link href="/terms" className="hover:text-[#6D28D9] font-semibold">Terms of Service</Link>
            <Link href="/login" className="hover:text-[#6D28D9] font-semibold">Sign In</Link>
          </div>
        </footer>
      </article>
    </main>
  )
}
