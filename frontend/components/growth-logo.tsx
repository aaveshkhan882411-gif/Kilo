"use client"

/**
 * High-definition RevPilot Apex Delta agency mark (Sapphire-Cyan, Emerald & Liquid Gold).
 * Uses the crisp 256px retina emblem so navbar, footer, dashboard & auth marks
 * match the brand-new solid stylish social avatar.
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
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/revpilot-mark.jpg?v=11"
        alt="RevPilot logo"
        width={size}
        height={size}
        decoding="async"
        className="shrink-0 rounded-[24%] object-cover ring-1 ring-purple-300/45 shadow-[0_0_18px_rgba(168,85,247,0.45)]"
        style={{ width: size, height: size }}
      />
      {showText && (
        <span
          className={`text-[18px] font-bold tracking-tight ${
            darkText ? "text-[#111113]" : "text-white"
          }`}
        >
          Rev
          <span
            className={
              darkText
                ? "text-[#6D28D9]"
                : "bg-gradient-to-r from-[#C084FC] via-[#E9D5FF] to-[#FDE047] bg-clip-text text-transparent"
            }
          >
            Pilot
          </span>
        </span>
      )}
    </span>
  )
}
