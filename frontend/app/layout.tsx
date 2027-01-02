import type { Metadata, Viewport } from "next"
import "./globals.css"
import { I18nProvider } from "@/lib/i18n"
import { PwaRegister } from "@/components/pwa-register"
import { FloatingVoiceAgent } from "@/components/floating-voice-agent"

const SITE_URL = "https://revpilothq.pages.dev"

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "RevPilot",
  url: SITE_URL,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web, iOS, Android (PWA)",
  description:
    "Autonomous AI Workforce with 20 specialized AI agents for small and scaling businesses — voice AI, Gmail OAuth outreach, 1-click WhatsApp links, CRM, lead scoring, and live website bottleneck scanning starting at $79.20/mo USD promo.",
  offers: {
    "@type": "AggregateOffer",
    lowPrice: "79.20",
    highPrice: "4799.20",
    priceCurrency: "USD",
    offerCount: "7",
  },
  featureList: [
    "20 Autonomous AI Agents",
    "1-Prompt AI Team Builder",
    "21 Studio Neural Voices (10 languages)",
    "Gmail OAuth Outreach & Payment Reminders",
    "Website Intelligence Scanner",
    "1-Click WhatsApp Follow-Up Links",
  ],
  publisher: {
    "@type": "Organization",
    name: "RevPilot",
    url: SITE_URL,
    email: "supportrevpilot@gmail.com",
    logo: `${SITE_URL}/icon-512.png?v=11`,
  },
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "RevPilot — 20 Autonomous AI Agents for Business Growth",
  description:
    "Launch 1 to 20 AI agents in one prompt. Voice AI, Gmail outreach, WhatsApp links, CRM, lead scoring & website scanning for small and big businesses starting at $79.20/mo USD promo.",
  keywords: [
    "RevPilot",
    "AI agents for small business",
    "autonomous AI workforce",
    "AI sales agent",
    "AI CRM automation",
    "website audit AI",
    "dental clinic AI automation",
    "real estate AI leads",
    "WhatsApp AI follow up",
  ],
  openGraph: {
    title: "RevPilot — 20 Autonomous AI Agents Starting at $79.20/mo",
    description:
      "Replace slow manual follow-ups with 20 AI agents. Built-in 1-Prompt AI Team Builder, Voice AI, Gmail OAuth, WhatsApp links & free website scanner.",
    url: SITE_URL,
    siteName: "RevPilot",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/og-revpilot.jpg?v=12",
        width: 1200,
        height: 630,
        alt: "RevPilot — 20 Autonomous AI Agents & Free Website Scanner",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@RevPilot20",
    creator: "@RevPilot20",
    title: "RevPilot — 20 Autonomous AI Agents Starting at $79.20/mo",
    description:
      "1 prompt launches your AI sales, email, WhatsApp & support team. Try free website scan today.",
    images: ["/og-revpilot.jpg?v=12"],
  },
  manifest: "/manifest.webmanifest",
  verification: {
    google: "gDjYaOckaHDxDg9nX8g3OcApuZVqTyY8o1TfUvX3reI",
    other: {
      "msvalidate.01": "54D5A4E5FB516B710CAC64CD76338E7D",
    },
  },
  icons: {
    icon: [
      { url: "/icon.svg?v=11", type: "image/svg+xml" },
      { url: "/icon-192.png?v=11", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png?v=11", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/icon-192.png?v=11",
    apple: "/icon-192.png?v=11",
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#111113",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,700;0,800;1,700;1,800;1,900&family=Cormorant+Garamond:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Unbounded:wght@600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
        <I18nProvider>
          {children}
          <FloatingVoiceAgent />
          <PwaRegister />
        </I18nProvider>
      </body>
    </html>
  )
}
