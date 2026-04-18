import React from "react"

export interface TopicProgressRingProps {
  title: string
  completed: number
  total: number
  icon?: string
  className?: string
}

const SIZE = 88
const STROKE = 6
const R = (SIZE - STROKE) / 2
const CX = SIZE / 2
const CY = SIZE / 2

export function TopicProgressRing({
  title,
  completed,
  total,
  icon,
  className = ""
}: TopicProgressRingProps): React.ReactElement {
  const pct = total > 0 ? Math.min(100, Math.round((completed / total) * 100)) : 0
  const circumference = 2 * Math.PI * R
  const offset = circumference - (pct / 100) * circumference

  return (
    <div
      className={`flex flex-col items-center p-4 rounded-2xl bg-white/80 dark:bg-slate-800/30 backdrop-blur-md border border-gray-200/80 dark:border-slate-600/20 hover:border-teal-500/30 dark:hover:border-teal-500/20 transition-all duration-200 ${className}`}
      role="progressbar"
      aria-valuenow={completed}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-label={`${title}: ${completed} of ${total} completed`}
    >
      <div className="relative" style={{ width: SIZE, height: SIZE }}>
        <svg
          width={SIZE}
          height={SIZE}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="transform -rotate-90"
          aria-hidden
        >
          <circle
            cx={CX}
            cy={CY}
            r={R}
            fill="none"
            stroke="currentColor"
            strokeWidth={STROKE}
            className="text-gray-200 dark:text-slate-700"
          />
          <circle
            cx={CX}
            cy={CY}
            r={R}
            fill="none"
            stroke="currentColor"
            strokeWidth={STROKE}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="text-teal-500 dark:text-teal-400 transition-all duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {icon && <span className="text-xl leading-tight">{icon}</span>}
          <span className="text-sm font-semibold text-gray-800 dark:text-slate-200 tabular-nums">
            {completed}/{total}
          </span>
        </div>
      </div>
      <p className="mt-2 text-sm font-medium text-gray-700 dark:text-slate-300 truncate w-full text-center" title={title}>
        {title}
      </p>
    </div>
  )
}
