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
        className="shrink-0 rounded-[24%] object-cover ring-1 ring-cyan-200/25 shadow-[0_0_16px_rgba(14,165,233,0.35)]"
        style={{ width: size, height: size }}
      />
      {showText && (
        <span
          className={`text-[18px] font-bold tracking-tight ${
            darkText ? "text-[#061426]" : "text-white"
          }`}
        >
          Rev
          <span
            className={
              darkText
                ? "text-[#0284C7]"
                : "bg-gradient-to-r from-[#38BDF8] via-[#34D399] to-[#FDE68A] bg-clip-text text-transparent"
            }
          >
            Pilot
          </span>
        </span>
      )}
    </span>
  )
}
