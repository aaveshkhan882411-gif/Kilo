import type { Metadata, Viewport } from "next"
import "./globals.css"
import { I18nProvider } from "@/lib/i18n"
import { PwaRegister } from "@/components/pwa-register"
import { FloatingVoiceAgent } from "@/components/floating-voice-agent"

export const metadata: Metadata = {
  title: "GrowthAI — Autonomous AI Workforce",
  description: "AI That Works. Systems That Evolve.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon.svg?v=6", type: "image/svg+xml" },
      { url: "/icon-192.png?v=6", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/icon.svg?v=6",
    apple: "/icon-192.png?v=6",
  },
}

export const viewport: Viewport = {
  themeColor: "#120726",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        <I18nProvider>
          {children}
          <FloatingVoiceAgent />
          <PwaRegister />
        </I18nProvider>
      </body>
    </html>
  )
}
