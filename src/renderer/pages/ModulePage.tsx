import React, { useEffect, useState } from "react"
import { useNavigationStore } from "../stores/useNavigationStore"
import { useProgressStore } from "../stores/useProgressStore"
import { Badge } from "../components/shared/Badge"

interface Subtopic {
  id: string
  orderIndex: number
  title: string
  description: string
  projects: { id: string; title: string; difficulty: string; xpReward: number; description?: string }[]
}

interface ModuleDetail {
  id: string
  title: string
  description: string
  subtopics: Subtopic[]
}

export function ModulePage({ moduleId }: { moduleId: string }): React.ReactElement {
  const navigate = useNavigationStore((s) => s.navigate)
  const entries = useProgressStore((s) => s.entries)
  const [module, setModule] = useState<ModuleDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = () => {
    setLoading(true)
    setError(null)
    window.api.curriculum
      .getSubtopics(moduleId)
      .then((data) => {
        setModule(data && typeof data === "object" ? (data as ModuleDetail) : null)
      })
      .catch(() => setError("Failed to load module"))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [moduleId])

  const isProjectCompleted = (subtopicId: string, projectSlug: string) =>
    entries.some(
      (e: any) =>
        e.module_id === moduleId &&
        e.subtopic_id === subtopicId &&
        e.project_id === projectSlug &&
        e.status === "completed"
    )

  if (loading) {
    return (
      <div>
        <p className="text-gray-500 dark:text-gray-400">Loading module…</p>
      </div>
    )
  }

  if (error || (!loading && !module)) {
    return (
      <div>
        <p className="text-red-500 dark:text-red-400">{error ?? "Module not found."}</p>
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={load} className="btn-primary">
            Retry
          </button>
          <button
            type="button"
            onClick={() => navigate({ page: "learning-path" })}
            className="btn-secondary"
          >
            Back to Learning Path
          </button>
        </div>
      </div>
    )
  }

  const fullProjectId = (subtopicId: string, projectSlug: string) =>
    `${moduleId}/${subtopicId}/${projectSlug}`

  return (
    <div>
      <button
        type="button"
        onClick={() => navigate({ page: "learning-path" })}
        className="text-sm text-primary-400 hover:text-primary-300 mb-4"
      >
        ← Learning Path
      </button>
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{module.title}</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-8">{module.description}</p>
      <div className="space-y-8">
        {!(module.subtopics ?? []).length ? (
          <p className="text-gray-500 dark:text-gray-400">No topics or projects in this module yet.</p>
        ) : (module.subtopics ?? [])
          .sort((a, b) => a.orderIndex - b.orderIndex)
          .map((sub) => (
            <section key={sub.id}>
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">{sub.title}</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{sub.description}</p>
              <div className="space-y-2">
                {(sub.projects ?? []).map((proj) => {
                  const projectId = fullProjectId(sub.id, proj.id)
                  const completed = isProjectCompleted(sub.id, proj.id)
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => navigate({ page: "project", projectId })}
                      className={`w-full text-left p-4 rounded-lg border transition-colors card flex items-center justify-between gap-4 ${
                        completed
                          ? "border-green-500/30 bg-green-500/5"
                          : "hover:border-primary-500/50"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-gray-900 dark:text-white">{proj.title}</span>
                          <Badge label={proj.difficulty} variant="default" />
                          {completed && (
                            <span className="text-green-500 text-sm">✓ Completed</span>
                          )}
                        </div>
                        {proj.description && (
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 truncate">
                            {proj.description}
                          </p>
                        )}
                      </div>
                      <span className="text-xp-gold font-medium shrink-0">+{proj.xpReward} XP</span>
                    </button>
                  )
                })}
              </div>
            </section>
          ))}
      </div>
    </div>
  )
}
