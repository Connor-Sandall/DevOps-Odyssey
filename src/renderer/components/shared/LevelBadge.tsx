import React from "react"
import { getLevelTitle } from "../../lib/levelSystem"

interface LevelBadgeProps {
  level: number
}

export function LevelBadge({ level }: LevelBadgeProps): React.ReactElement {
  return (
    <div className="flex items-center space-x-2">
      <span className="text-lg font-bold text-primary-400">Lv.{level}</span>
      <span className="text-sm text-gray-400">{getLevelTitle(level)}</span>
    </div>
  )
}
