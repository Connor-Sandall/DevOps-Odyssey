import React from "react"

interface ProgressBarProps {
  value: number
  max: number
  className?: string
}

export function ProgressBar({ value, max, className = "" }: ProgressBarProps): React.ReactElement {
  const percentage = max > 0 ? Math.round((value / max) * 100) : 0

  return (
    <div className={`xp-bar ${className}`}>
      <div className="xp-fill" style={{ width: `${percentage}%` }} />
    </div>
  )
}
