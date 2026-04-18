import React from "react"

interface XPIndicatorProps {
  currentXP: number
  xpForNext: number
}

export function XPIndicator({ currentXP, xpForNext }: XPIndicatorProps): React.ReactElement {
  return (
    <div className="flex items-center space-x-2">
      <span className="text-xp-gold font-bold">{currentXP} XP</span>
      <span className="text-gray-500 text-sm">/ {xpForNext}</span>
    </div>
  )
}
