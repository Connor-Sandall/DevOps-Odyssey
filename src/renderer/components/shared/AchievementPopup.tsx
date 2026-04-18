import React, { useEffect } from "react"
import { useAchievementStore } from "../../stores/useAchievementStore"
import { playNotificationSound } from "../../utils/sound"

export function AchievementPopup(): React.ReactElement | null {
  const pendingPopups = useAchievementStore((s) => s.pendingPopups)
  const dismissPopup = useAchievementStore((s) => s.dismissPopup)
  const current = pendingPopups[0]

  useEffect(() => {
    if (!current) return
    playNotificationSound()
    const t = setTimeout(() => dismissPopup(), 5000)
    return () => clearTimeout(t)
  }, [current, dismissPopup])

  if (!current) return null

  return (
    <div className="fixed top-4 right-4 z-50 animate-achievement-slide">
      <div className="glass-panel p-4 max-w-sm border-2 border-achievement-gold/50">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{current.icon}</span>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-achievement-gold">Achievement Unlocked!</h3>
            <p className="font-semibold text-gray-900 dark:text-white mt-0.5">{current.title}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{current.description}</p>
            {current.xp_bonus > 0 && (
              <p className="text-xs text-xp-gold font-medium mt-1">+{current.xp_bonus} XP</p>
            )}
          </div>
          <button
            type="button"
            onClick={dismissPopup}
            className="text-gray-400 hover:text-gray-200 p-1"
            aria-label="Dismiss"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  )
}
