import React from "react"

export interface ClosestAchievement {
  id: string
  title: string
  icon: string
  current: number
  target: number
  progress: number
  label: string
}

interface ClosestAchievementCardProps {
  achievement: ClosestAchievement | null
  onViewAll?: () => void
  className?: string
  allCompleted?: boolean
}

export function ClosestAchievementCard({
  achievement,
  onViewAll,
  className = "",
  allCompleted = false
}: ClosestAchievementCardProps): React.ReactElement | null {
  if (allCompleted) {
    return (
      <div
        className={`rounded-xl bg-white/80 dark:bg-slate-800/40 backdrop-blur-md border border-gray-200/80 dark:border-slate-600/20 p-4 min-w-0 max-w-[220px] ${className}`}
        role="region"
        aria-label="All achievements completed"
      >
        <p className="text-xs font-medium text-gray-500 dark:text-slate-400 mb-1">Achievements</p>
        <p className="font-medium text-gray-900 dark:text-slate-100 text-sm">All achievements completed!</p>
        {onViewAll && (
          <button type="button" onClick={onViewAll} className="mt-2 text-xs text-teal-600 dark:text-teal-400 hover:underline font-medium">
            View all →
          </button>
        )}
      </div>
    )
  }

  if (!achievement) return null

  const pct = Math.round(achievement.progress * 100)

  return (
    <div
      className={`rounded-xl bg-white/80 dark:bg-slate-800/40 backdrop-blur-md border border-gray-200/80 dark:border-slate-600/20 p-4 min-w-0 max-w-[220px] ${className}`}
      role="region"
      aria-label={`Closest achievement: ${achievement.title}`}
    >
      <p className="text-xs font-medium text-gray-500 dark:text-slate-400 mb-1">Closest achievement</p>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg shrink-0" aria-hidden>{achievement.icon}</span>
        <p className="font-medium text-gray-900 dark:text-slate-100 truncate text-sm">{achievement.title}</p>
      </div>
      <p className="text-xs text-gray-500 dark:text-slate-400 mb-1.5">{achievement.label}</p>
      <div className="h-1.5 bg-gray-200 dark:bg-slate-700/50 rounded-full overflow-hidden">
        <div
          className="h-full bg-xp-gold/80 dark:bg-amber-400/80 rounded-full transition-all"
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={achievement.current}
          aria-valuemin={0}
          aria-valuemax={achievement.target}
        />
      </div>
      {onViewAll && (
        <button
          type="button"
          onClick={onViewAll}
          className="mt-2 text-xs text-teal-600 dark:text-teal-400 hover:underline font-medium"
        >
          View all →
        </button>
      )}
    </div>
  )
}
