import React, { useEffect, useState } from "react"
import { useNavigationStore } from "../stores/useNavigationStore"
import { useProgressStore } from "../stores/useProgressStore"

interface ModuleSummary {
  id: string
  orderIndex: number
  title: string
  description: string
  icon: string
  subtopicCount: number
  projectCount: number
  totalXP: number
}

export function LearningPath(): React.ReactElement {
  const navigate = useNavigationStore((s) => s.navigate)
  const entries = useProgressStore((s) => s.entries)
  const [modules, setModules] = useState<ModuleSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expandedModuleId, setExpandedModuleId] = useState<string | null>(null)
  const [subtopicsByModule, setSubtopicsByModule] = useState<Record<string, { id: string; orderIndex: number; title: string }[]>>({})

  const load = () => {
    setLoading(true)
    setError(null)
    window.api.curriculum
      .getModules()
      .then((data) => setModules(Array.isArray(data) ? data : []))
      .catch(() => setError("Failed to load learning path"))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const getModuleProgress = (moduleId: string) => {
    const completed = entries.filter(
      (e: any) => e.module_id === moduleId && e.status === "completed" && e.project_id
    ).length
    const total = modules.find((m) => m.id === moduleId)?.projectCount ?? 0
    return { completed, total, percentage: total ? Math.round((completed / total) * 100) : 0 }
  }

  const loadSubtopics = (moduleId: string) => {
    if (subtopicsByModule[moduleId]) return
    window.api.curriculum.getSubtopics(moduleId).then((data: any) => {
      const subtopics = data?.subtopics ?? []
      setSubtopicsByModule((prev) => ({ ...prev, [moduleId]: subtopics }))
    })
  }

  const toggleExpand = (modId: string) => {
    setExpandedModuleId((prev) => (prev === modId ? null : modId))
    if (expandedModuleId !== modId) loadSubtopics(modId)
  }

  if (loading) {
    return (
      <div>
        <p className="text-gray-500 dark:text-gray-400">Loading learning path…</p>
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
      <h1 className="text-3xl font-bold mb-1 text-gray-900 dark:text-slate-100 tracking-tight">Learning Path</h1>
      <p className="max-w-prose text-gray-500 dark:text-slate-400 mb-8 text-sm">
        Explore any module at any time. Complete projects to earn XP and unlock achievements.
      </p>
      {modules.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400">No modules available yet.</p>
      ) : (
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {modules
          .sort((a, b) => a.orderIndex - b.orderIndex)
          .map((mod) => {
            const progress = getModuleProgress(mod.id)
            const expanded = expandedModuleId === mod.id
            const subtopics = subtopicsByModule[mod.id] ?? []
            return (
              <div
                key={mod.id}
                className="rounded-2xl border transition-all card overflow-hidden dark:bg-slate-800/20 dark:backdrop-blur-sm border-gray-200 dark:border-slate-600/20"
              >
                <div className="flex items-start gap-4 p-5">
                  <button
                    type="button"
                    onClick={() => toggleExpand(mod.id)}
                    className="shrink-0 w-8 h-8 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700/50 rounded-lg transition-colors"
                    aria-label={expanded ? "Collapse" : "Expand"}
                  >
                    {expanded ? "▼" : "▶"}
                  </button>
                  <span className="text-2xl shrink-0">{mod.icon}</span>
                  <button
                    type="button"
                    onClick={() => navigate({ page: "module", moduleId: mod.id })}
                    className="flex-1 text-left min-w-0 cursor-pointer"
                  >
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-slate-100">{mod.title}</h2>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">{mod.description}</p>
                    <div className="mt-2 flex items-center gap-3 text-sm">
                      <span className="text-gray-500 dark:text-slate-500">
                        {mod.projectCount} projects · {mod.totalXP} XP
                      </span>
                      {progress.total > 0 && (
                        <span className="text-teal-500 dark:text-teal-400 font-medium">
                          {progress.completed}/{progress.total} completed
                        </span>
                      )}
                    </div>
                    {progress.total > 0 && (
                      <div className="mt-2 h-1.5 bg-slate-700/50 dark:bg-slate-700/50 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-teal-500 dark:bg-teal-400/80 rounded-full transition-all"
                          style={{ width: `${progress.percentage}%` }}
                        />
                      </div>
                    )}
                  </button>
                  <span className="text-slate-400 shrink-0">→</span>
                </div>
                {expanded && (
                  <div className="px-5 pb-5 pl-14 border-t border-gray-200 dark:border-slate-600/20 pt-3">
                    <p className="text-xs font-medium text-gray-500 dark:text-slate-500 mb-2">Topics</p>
                    {subtopics.length === 0 ? (
                      <p className="text-sm text-gray-500 dark:text-slate-400">Loading…</p>
                    ) : (
                      <ul className="space-y-1">
                        {subtopics.sort((a: any, b: any) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)).map((sub: any) => (
                          <li key={sub.id} className="text-sm text-gray-700 dark:text-slate-300">
                            {sub.title}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )
          })}
      </div>
      )}
    </div>
  )
}
