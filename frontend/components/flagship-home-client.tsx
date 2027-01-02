"use client"

import { useState } from "react"
import { Navigation } from "@/components/navigation"
import { FlagshipStage } from "@/components/flagship-stage"
import { FLAGSHIP_THEMES, FlagshipThemeId } from "@/lib/flagshipThemes"

export function FlagshipHeroShell() {
  const [themeId, setThemeId] = useState<FlagshipThemeId>("royal")
  const active = FLAGSHIP_THEMES.find((t) => t.id === themeId) || FLAGSHIP_THEMES[0]

  return (
    <div
      className="transition-colors duration-700"
      style={{ backgroundColor: active.bgBase }}
    >
      <Navigation tone={active.mode} />
      <FlagshipStage activeId={themeId} onSelectTheme={setThemeId} />
    </div>
  )
}
