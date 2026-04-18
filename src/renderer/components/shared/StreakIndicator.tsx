import React from "react"
import { Cog } from "lucide-react"

interface StreakIndicatorProps {
  currentStreak: number
  className?: string
  title?: string
}

export function StreakIndicator({
  currentStreak,
  className = "",
  title
}: StreakIndicatorProps): React.ReactElement {
  const label = `Streak: ${currentStreak} day${currentStreak === 1 ? "" : "s"}`
  return (
    <div
      className={`flex items-center gap-2 text-sm text-gray-700 dark:text-slate-300 ${className}`}
      title={title ?? label}
      role="status"
      aria-label={label}
    >
      <Cog className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" aria-hidden />
      <span>{label}</span>
    </div>
  )
}
