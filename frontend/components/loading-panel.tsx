"use client"

import { GrowthLogo } from "@/components/growth-logo"

interface LoadingPanelProps {
  title?: string
  subtitle?: string
  fullScreen?: boolean
}

export function LoadingPanel({
  title = "Loading RevPilot...",
  subtitle = "Syncing live AI agents & workspace",
  fullScreen = false,
}: LoadingPanelProps) {
  const wrapper = fullScreen
    ? "min-h-screen bg-obsidian flex items-center justify-center px-6"
    : "flex items-center justify-center py-10 px-4"

  return (
    <div className={wrapper} role="status" aria-live="polite">
      <div className="cine-laser-violet w-full max-w-sm !rounded-3xl">
        <div className="rounded-[22px] bg-[#120726]/95 border border-purple-400/25 px-7 py-7 flex flex-col items-center text-center gap-4 shadow-2xl">
          <div className="relative h-16 w-16 flex items-center justify-center">
            <span
              className="loading-ring-fast absolute inset-0 rounded-full border-2 border-transparent border-t-[#FACC15] border-r-[#E879F9]"
              aria-hidden="true"
            />
            <span
              className="loading-ring-reverse absolute inset-1.5 rounded-full border-2 border-transparent border-b-[#FF2A55] border-l-[#7C3AED]"
              aria-hidden="true"
            />
            <GrowthLogo size={26} showText={false} />
          </div>

          <div className="space-y-1">
            <p className="text-sm font-bold text-white tracking-wide">{title}</p>
            <p className="text-[11px] text-purple-200/80">{subtitle}</p>
          </div>

          <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div className="loading-bar-fast absolute inset-y-0 left-0 w-2/5 rounded-full bg-gradient-to-r from-[#7C3AED] via-[#FF2A55] to-[#FACC15]" />
          </div>
        </div>
      </div>
    </div>
  )
}
