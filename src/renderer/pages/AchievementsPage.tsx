import React, { useEffect, useState } from "react"

interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  xp_bonus: number
  category?: string
  criteria_type?: string
  criteria_value?: string
  unlocked_at?: string
}

export function AchievementsPage(): React.ReactElement {
  const [all, setAll] = useState<Achievement[]>([])
  const [unlocked, setUnlocked] = useState<Achievement[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = () => {
    setLoading(true)
    setError(null)
    Promise.all([
      window.api.achievements.getAll(),
      window.api.achievements.getUserAchievements()
    ])
      .then(([allList, unlockedList]) => {
        setAll(Array.isArray(allList) ? allList : [])
        setUnlocked(Array.isArray(unlockedList) ? unlockedList : [])
      })
      .catch(() => setError("Failed to load achievements"))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const unlockedIds = new Set(unlocked.map((a) => a.id))

  if (loading) {
    return (
      <div>
        <p className="text-gray-500 dark:text-gray-400">Loading achievements…</p>
      </div>
    )
  }

  if (error) {
    return (
      <div>
        <p className="text-red-500 dark:text-red-400">{error}</p>
        <button type="button" onClick={load} className="mt-4 btn-secondary">
          Retry
        </button>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Achievements</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">
        {unlocked.length} of {all.length} unlocked
      </p>
      {all.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400">No achievements defined yet.</p>
      ) : (
      <div className="grid-autofit-cards">
        {all.map((a) => {
          const isUnlocked = unlockedIds.has(a.id)
          return (
            <div
              key={a.id}
              className={`card p-4 flex items-start gap-3 ${!isUnlocked ? "opacity-75" : ""}`}
            >
              <span className="text-2xl shrink-0">{isUnlocked ? a.icon : "🔒"}</span>
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold text-gray-900 dark:text-white">{a.title}</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{a.description}</p>
                {a.xp_bonus > 0 && (
                  <p className="text-xs text-xp-gold mt-1">+{a.xp_bonus} XP</p>
                )}
                {isUnlocked && a.unlocked_at && (
                  <p className="text-xs text-gray-500 mt-1">
                    Unlocked {new Date(a.unlocked_at).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>
      )}
    </div>
  )
}
