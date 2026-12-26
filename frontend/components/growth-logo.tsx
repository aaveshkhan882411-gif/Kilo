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
  const bar1Id = `gai-b1-${reactId}`
  const bar2Id = `gai-b2-${reactId}`
  const bar3Id = `gai-b3-${reactId}`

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
          <linearGradient id={bgId} x1="4" y1="2" x2="60" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={darkText ? "#240C52" : "#3B0764"} />
            <stop offset="55%" stopColor="#160634" />
            <stop offset="100%" stopColor="#070211" />
          </linearGradient>
          <linearGradient id={rimId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E9D5FF" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#A855F7" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.12" />
          </linearGradient>
          <linearGradient id={bar1Id} x1="14" y1="48" x2="26" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#6D28D9" />
            <stop offset="100%" stopColor="#A855F7" />
          </linearGradient>
          <linearGradient id={bar2Id} x1="25" y1="48" x2="38" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9333EA" />
            <stop offset="100%" stopColor="#E879F9" />
          </linearGradient>
          <linearGradient id={bar3Id} x1="36" y1="48" x2="50" y2="14" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="55%" stopColor="#F5D0FE" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>
        </defs>

        {/* Luxury obsidian-violet squircle tile with subtle luminous rim */}
        <rect width="64" height="64" rx="18" fill={`url(#${bgId})`} />
        <rect
          x="1"
          y="1"
          width="62"
          height="62"
          rx="17"
          stroke={`url(#${rimId})`}
          strokeWidth="1.5"
        />

        {/* Soft ambient crown glow */}
        <ellipse cx="44" cy="18" rx="12" ry="10" fill="#D946EF" fillOpacity="0.24" />

        {/* Three precision ascending prism bars (AI Workforce scaling up) */}
        <path
          d="M15.5 40.5C15.5 38.6 17.1 37 19 37H21.5C23.4 37 25 38.6 25 40.5V48C25 49.9 23.4 51.5 21.5 51.5H19C17.1 51.5 15.5 49.9 15.5 48V40.5Z"
          fill={`url(#${bar1Id})`}
        />
        <path
          d="M27.5 32.5C27.5 30.6 29.1 29 31 29H33.5C35.4 29 37 30.6 37 32.5V48C37 49.9 35.4 51.5 33.5 51.5H31C29.1 51.5 27.5 49.9 27.5 48V32.5Z"
          fill={`url(#${bar2Id})`}
        />
        <path
          d="M39.5 25.5C39.5 23.6 41.1 22 43 22H45.5C47.4 22 49 23.6 49 25.5V48C49 49.9 47.4 51.5 45.5 51.5H43C41.1 51.5 39.5 49.9 39.5 48V25.5Z"
          fill={`url(#${bar3Id})`}
        />

        {/* Crisp upward momentum line floating cleanly above the bars */}
        <path
          d="M15 30L26 22L33.5 24.5L47.5 12"
          stroke="#FFFFFF"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M40.8 12H47.8V19"
          stroke="#FFFFFF"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showText && (
        <span
          className={`text-[18px] font-bold tracking-tight ${
            darkText ? "text-[#120726]" : "text-white"
          }`}
        >
          Growth<span className={darkText ? "text-[#7C3AED]" : "text-[#D8B4FE]"}>AI</span>
        </span>
      )}
    </span>
  )
}
