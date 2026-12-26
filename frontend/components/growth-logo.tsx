"use client"

import { useId } from "react"

/**
 * Unique minimalist GrowthAI agency mark:
 * Twin interlocking swept-wing crescents framing a sharp rising diamond void —
 * zero generic letters, zero lightning clichés, zero stars. Clean at 16px–512px.
 */
export function GrowthLogo({
  size = 28,
  showText = true,
  darkText = false,
}: {
  size?: number
  showText?: boolean
  darkText?: boolean
}) {
  const rid = useId().replace(/:/g, "")
  const bgId = `gai-bg-${rid}`
  const leftId = `gai-l-${rid}`
  const rightId = `gai-r-${rid}`
  const coreId = `gai-c-${rid}`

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
          <linearGradient id={bgId} x1="6" y1="2" x2="58" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={darkText ? "#1A0A36" : "#220A47"} />
            <stop offset="100%" stopColor="#07030F" />
          </linearGradient>
          <linearGradient id={leftId} x1="12" y1="50" x2="34" y2="12" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7C3AED" />
            <stop offset="65%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>
          <linearGradient id={rightId} x1="52" y1="50" x2="30" y2="12" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E11D48" />
            <stop offset="55%" stopColor="#F472B6" />
            <stop offset="100%" stopColor="#FEF08A" />
          </linearGradient>
          <linearGradient id={coreId} x1="32" y1="22" x2="32" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E9D5FF" />
          </linearGradient>
        </defs>

        {/* Pure velvet obsidian squircle with hairline sheen */}
        <rect width="64" height="64" rx="17" fill={`url(#${bgId})`} />
        <rect
          x="1"
          y="1"
          width="62"
          height="62"
          rx="16"
          stroke="#FFFFFF"
          strokeOpacity="0.16"
          strokeWidth="1.2"
        />

        {/* Left sweeping ascent blade */}
        <path
          d="M32 10C21.5 18 14 30.5 14 44.5C14 48.2 15 50.8 16.5 52C20.5 46.8 25.5 39.2 32 35.5C27 31 24.5 23.5 32 10Z"
          fill={`url(#${leftId})`}
        />

        {/* Right sweeping mirror blade */}
        <path
          d="M32 10C42.5 18 50 30.5 50 44.5C50 48.2 49 50.8 47.5 52C43.5 46.8 38.5 39.2 32 35.5C37 31 39.5 23.5 32 10Z"
          fill={`url(#${rightId})`}
        />

        {/* Luminous floating horizon diamond core (negative-space focal mark) */}
        <path
          d="M32 25L37.5 33L32 41L26.5 33L32 25Z"
          fill={`url(#${coreId})`}
        />
      </svg>
      {showText && (
        <span
          className={`text-[18px] font-bold tracking-tight ${
            darkText ? "text-[#110722]" : "text-white"
          }`}
        >
          Growth
          <span
            className={
              darkText
                ? "text-[#7C3AED]"
                : "text-[#E9D5FF]"
            }
          >
            AI
          </span>
        </span>
      )}
    </span>
  )
}
