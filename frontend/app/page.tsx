import type { Metadata } from "next"
import { EagleHuntHome } from "@/components/eagle-hunt-home"

export const metadata: Metadata = {
  alternates: {
    canonical: "https://revpilothq.pages.dev/",
  },
}

export default function HomePage() {
  return <EagleHuntHome />
}
