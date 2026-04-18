import React, { useEffect, useState } from "react"
import { useNavigationStore } from "../stores/useNavigationStore"
import { useUserStore } from "../stores/useUserStore"
import { useXPStore } from "../stores/useXPStore"
import { useProgressStore } from "../stores/useProgressStore"
import { useStreakStore } from "../stores/useStreakStore"
import { useToastStore } from "../stores/useToastStore"
import { xpProgressInLevel } from "../lib/xpCalculator"
import { getLevelTitle, getNextLevelTitle } from "../lib/levelSystem"
import { ProgressBar } from "../components/shared/ProgressBar"
import { TopicProgressRing } from "../components/shared/TopicProgressRing"
import { ClosestAchievementCard, type ClosestAchievement } from "../components/shared/ClosestAchievementCard"
import { StreakIndicator } from "../components/shared/StreakIndicator"

function getLevelProgress(
  totalXP: number,
  levelProgressFromApi?: { current: number; required: number; percentage: number } | null
) {
  if (levelProgressFromApi != null) {
    return {
      current: levelProgressFromApi.current,
      needed: levelProgressFromApi.required,
      percentage: levelProgressFromApi.percentage
    }
  }
  return xpProgressInLevel(totalXP)
}

interface ModuleSummary {
  id: string
  orderIndex: number
  title: string
  description: string
  icon: string
  requiredLevel: number
  subtopicCount: number
  projectCount: number
  totalXP: number
}

export function Dashboard(): React.ReactElement {
  const navigate = useNavigationStore((s) => s.navigate)
  const profile = useUserStore((s) => s.profile)
  const xp = useXPStore((s) => s.xp)
  const resumeState = useProgressStore((s) => s.resumeState)
  const entries = useProgressStore((s) => s.entries)
  const streak = useStreakStore((s) => s.streak)
  const fetchStreak = useStreakStore((s) => s.fetch)
  const recordStreakActivity = useStreakStore((s) => s.recordActivity)
  const showToast = useToastStore((s) => s.show)

  const [modules, setModules] = useState<ModuleSummary[]>([])
  const [closestAchievement, setClosestAchievement] = useState<ClosestAchievement | null>(null)
  const [allAchievementsCompleted, setAllAchievementsCompleted] = useState(false)

  useEffect(() => {
    window.api.curriculum.getModules().then((data) => setModules(Array.isArray(data) ? data : []))
  }, [])

  useEffect(() => {
    Promise.all([
      window.api.achievements.getClosest(1),
      window.api.achievements.getAll()
    ]).then(([closestList, allList]) => {
      const list = Array.isArray(closestList) ? closestList : []
      const all = Array.isArray(allList) ? allList : []
      setClosestAchievement(list[0] ?? null)
      setAllAchievementsCompleted(all.length > 0 && list.length === 0)
    })
  }, [entries, xp])

  useEffect(() => {
    fetchStreak()
  }, [fetchStreak])

  useEffect(() => {
    recordStreakActivity().then((result) => {
      if (result.message) showToast(result.message)
    })
  }, []) // run once on dashboard load (activity = opening app)

  const totalXP = xp?.total_xp ?? 0
  const level = xp?.current_level ?? 1
  const progress = getLevelProgress(totalXP, (xp as { levelProgress?: { current: number; required: number; percentage: number } })?.levelProgress)
  const hasResume = Boolean(resumeState?.last_project_id && resumeState.last_module_id)
  const resumeProjectId = resumeState?.last_project_id ?? null
  const currentStreak = streak?.currentStreak ?? 0

  const getModuleProgress = (moduleId: string) => {
    const completed = entries.filter(
      (e: { module_id: string; status: string; project_id?: string }) =>
        e.module_id === moduleId && e.status === "completed" && e.project_id
    ).length
    const total = modules.find((m) => m.id === moduleId)?.projectCount ?? 0
    return { completed, total, pct: total ? Math.round((completed / total) * 100) : 0 }
  }

  const sortedModules = modules
    .sort((a, b) => a.orderIndex - b.orderIndex)
    .slice(0, 12)

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 dark:text-slate-100 mb-1 tracking-tight">
        Welcome{profile?.username ? `, ${profile.username}` : ""}
      </h1>
      <p className="text-gray-500 dark:text-slate-400 mb-6 text-sm">Your DevOps learning at a glance.</p>

      {/* Level bar + Streak + Closest achievement row */}
      <section className="card p-5 mb-6 dark:bg-slate-800/20 dark:backdrop-blur-sm dark:border-slate-600/20">
        <div className="flex flex-wrap items-center gap-4 md:gap-6">
          <div className="flex-1 min-w-[200px]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-base font-semibold text-gray-800 dark:text-slate-300">
                {getLevelTitle(level)}
              </span>
              <span className="text-sm text-gray-500 dark:text-slate-400">
                Next: {getNextLevelTitle(level)}
              </span>
            </div>
            <ProgressBar value={progress.current} max={progress.needed} />
            <p className="text-xs text-gray-500 dark:text-slate-500 mt-1.5">
              {totalXP} total XP · {progress.current} / {progress.needed} to next level
            </p>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <StreakIndicator currentStreak={currentStreak} title="Daily streak: consecutive days active" />
            <ClosestAchievementCard
              achievement={closestAchievement}
              allCompleted={allAchievementsCompleted}
              onViewAll={() => navigate({ page: "achievements" })}
            />
          </div>
        </div>
      </section>

      {/* Resume CTA */}
      {hasResume && resumeProjectId && (
        <section className="mb-6">
          <button
            type="button"
            onClick={() => navigate({ page: "project", projectId: resumeProjectId })}
            className="w-full card p-5 text-left hover:border-teal-500/30 dark:hover:border-teal-500/20 transition-all flex items-center gap-4 rounded-2xl"
          >
            <span className="text-2xl">▶</span>
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-slate-100">Resume Learning</h2>
              <p className="text-sm text-gray-500 dark:text-slate-400">Pick up where you left off</p>
            </div>
          </button>
        </section>
      )}

      {/* Topic progress – circular rings grid (auto-fill on wide screens) */}
      {sortedModules.length > 0 && (
        <section className="card p-6 mb-6 dark:bg-slate-800/20 dark:backdrop-blur-sm dark:border-slate-600/20">
          <h2 className="text-base font-semibold text-gray-800 dark:text-slate-300 mb-4">Topic progress</h2>
          <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(240px,1fr))]">
            {sortedModules.map((mod) => {
              const { completed, total } = getModuleProgress(mod.id)
              const handleModuleClick = () => {
                navigate({ page: "module", moduleId: mod.id })
              }
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={handleModuleClick}
                  className="text-left rounded-2xl transition focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                >
                  <TopicProgressRing
                    title={mod.title}
                    completed={completed}
                    total={total}
                    icon={mod.icon}
                  />
                </button>
              )
            })}
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => navigate({ page: "learning-path" })}
        className="btn-primary rounded-xl"
      >
        View Learning Path
      </button>
    </div>
  )
}
