"use client"

import { useId } from "react"

export function GrowthLogo({
  size = 28,
  showText = true,
  darkText = false,
}: {
  size?: number
  showText?: boolean
  darkText?: boolean
}) {
  const reactId = useId().replace(/:/g, "")
  const bgId = `gai-bg-${reactId}`
  const rimId = `gai-rim-${reactId}`
  const arcId = `gai-arc-${reactId}`
  const boltId = `gai-bolt-${reactId}`
  const glowId = `gai-glow-${reactId}`

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id={bgId} x1="2" y1="0" x2="62" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={darkText ? "#240C52" : "#3B0764"} />
            <stop offset="52%" stopColor="#14052E" />
            <stop offset="100%" stopColor="#05020C" />
          </linearGradient>
          <linearGradient id={rimId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.85" />
            <stop offset="45%" stopColor="#C084FC" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.16" />
          </linearGradient>
          <linearGradient id={arcId} x1="12" y1="14" x2="52" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F5D0FE" />
            <stop offset="45%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#6D28D9" />
          </linearGradient>
          <linearGradient id={boltId} x1="30" y1="40" x2="50" y2="12" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="55%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#FEF9C3" />
          </linearGradient>
          <radialGradient id={glowId} cx="42" cy="20" r="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FACC15" stopOpacity="0.42" />
            <stop offset="55%" stopColor="#A855F7" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#05020C" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Luxury obsidian-violet squircle with warm gold-violet rim */}
        <rect width="64" height="64" rx="18" fill={`url(#${bgId})`} />
        <rect width="64" height="64" rx="18" fill={`url(#${glowId})`} />
        <rect
          x="1.2"
          y="1.2"
          width="61.6"
          height="61.6"
          rx="16.8"
          stroke={`url(#${rimId})`}
          strokeWidth="1.6"
        />

        {/* Delicate tilted orbital sales ring */}
        <ellipse
          cx="32"
          cy="33"
          rx="23"
          ry="11"
          transform="rotate(-24 32 33)"
          stroke="#E9D5FF"
          strokeOpacity="0.32"
          strokeWidth="1.5"
        />

        {/* Sculpted thick geometric "G" power arc */}
        <path
          d="M44.5 21.5A17.5 17.5 0 1 0 49.2 33.5H34.5"
          stroke={`url(#${arcId})`}
          strokeWidth="7.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Electric gold lightning spark shooting out of the G (global sales capture) */}
        <path
          d="M36.5 32.5L43.5 20.5H37.8L46.8 11.2L41.8 22.8H47.6L36.5 32.5Z"
          fill={`url(#${boltId})`}
          stroke="#FEF9C3"
          strokeWidth="0.8"
          strokeLinejoin="round"
        />
      </svg>
      {showText && (
        <span
          className={`text-[18px] font-extrabold tracking-tight ${
            darkText ? "text-[#120726]" : "text-white"
          }`}
        >
          Growth
          <span
            className={
              darkText
                ? "bg-gradient-to-r from-[#7C3AED] to-[#D97706] bg-clip-text text-transparent"
                : "bg-gradient-to-r from-[#E9D5FF] to-[#FDE047] bg-clip-text text-transparent"
            }
          >
            AI
          </span>
        </span>
      )}
    </span>
  )
}
