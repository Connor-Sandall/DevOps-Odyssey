import React, { useEffect } from "react"
import { useNavigationStore } from "../stores/useNavigationStore"
import { useProjectStore } from "../stores/useProjectStore"
import { useProgressStore } from "../stores/useProgressStore"
import { useXPStore } from "../stores/useXPStore"
import { useStreakStore } from "../stores/useStreakStore"
import { useToastStore } from "../stores/useToastStore"
import { useAchievementStore } from "../stores/useAchievementStore"
import { ProjectRenderer } from "../components/project/ProjectRenderer"
import { getNextProjectIdInModule, getFirstProjectIdOfNextModule } from "../lib/nextProjectId"

interface ProjectPageProps {
  projectId: string
}

export function ProjectPage({ projectId }: ProjectPageProps): React.ReactElement {
  const navigate = useNavigationStore((s) => s.navigate)
  const {
    activeProject,
    taskCompletion,
    hintsRevealed,
    isLoading,
    error,
    submitResult,
    loadProject,
    completeTask,
    revealHint,
    isTaskCompleted,
    isProjectComplete,
    submitProject,
    clearSubmitResult,
    reset
  } = useProjectStore()
  const fetchAllProgress = useProgressStore((s) => s.fetchAll)
  const fetchResumeState = useProgressStore((s) => s.fetchResumeState)
  const fetchXP = useXPStore((s) => s.fetch)

  useEffect(() => {
    loadProject(projectId)
    return () => reset()
  }, [projectId, loadProject, reset])

  const pushAchievementPopups = useAchievementStore((s) => s.pushPopups)
  const recordStreakActivity = useStreakStore((s) => s.recordActivity)
  const showToast = useToastStore((s) => s.show)
  const [submitError, setSubmitError] = React.useState<string | null>(null)

  const handleSubmit = async () => {
    setSubmitError(null)
    try {
      const { xpEarned, newAchievements } = await submitProject(projectId)
      if (newAchievements?.length) {
        pushAchievementPopups(newAchievements.map((t: { id: string; title: string; description: string; icon?: string; xp_bonus?: number }) => ({
          id: t.id,
          title: t.title,
          description: t.description,
          icon: t.icon ?? "🏆",
          xp_bonus: t.xp_bonus ?? 0
        })))
      }
      await Promise.all([fetchAllProgress(), fetchResumeState(), fetchXP()])
      const streakResult = await recordStreakActivity()
      if (streakResult.message) showToast(streakResult.message)
      return xpEarned
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Submit failed. Try again.")
      throw e
    }
  }

  const getSubtopics = (moduleId: string) => window.api.curriculum.getSubtopics(moduleId)
  const getModules = () => window.api.curriculum.getModules()

  const getNextProjectOrModule = async (): Promise<string | null> => {
    const nextInModule = await getNextProjectIdInModule(projectId, getSubtopics)
    if (nextInModule) return nextInModule
    return getFirstProjectIdOfNextModule(projectId.split("/")[0]!, getModules, getSubtopics)
  }

  const handleContinue = async () => {
    const nextId = await getNextProjectOrModule()
    clearSubmitResult()
    if (nextId) {
      navigate({ page: "project", projectId: nextId })
    } else {
      navigate({ page: "dashboard" })
    }
  }

  /** Submit project (XP + achievements), then navigate to next project or next module's first project. */
  const handleMarkCompleteAndContinue = async () => {
    setSubmitError(null)
    try {
      const { xpEarned, newAchievements } = await submitProject(projectId)
      if (newAchievements?.length) {
        pushAchievementPopups(newAchievements.map((t: { id: string; title: string; description: string; icon?: string; xp_bonus?: number }) => ({
          id: t.id,
          title: t.title,
          description: t.description,
          icon: t.icon ?? "🏆",
          xp_bonus: t.xp_bonus ?? 0
        })))
      }
      await Promise.all([fetchAllProgress(), fetchResumeState(), fetchXP()])
      const streakResult = await recordStreakActivity()
      if (streakResult.message) showToast(streakResult.message)
      const nextId = await getNextProjectOrModule()
      clearSubmitResult()
      if (nextId) {
        navigate({ page: "project", projectId: nextId })
      } else {
        navigate({ page: "dashboard" })
      }
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Submit failed. Try again.")
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <p className="text-gray-500 dark:text-gray-400">Loading project…</p>
      </div>
    )
  }

  if (error || !activeProject) {
    return (
      <div>
        <p className="text-red-500 dark:text-red-400">{error ?? "Project not found"}</p>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => loadProject(projectId)}
            className="btn-primary"
          >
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

  return (
    <ProjectRenderer
      project={activeProject}
      taskCompletion={taskCompletion}
      hintsRevealed={hintsRevealed}
      onCompleteTask={completeTask}
      onRevealHint={revealHint}
      isProjectComplete={isProjectComplete()}
      onSubmit={handleSubmit}
      onMarkCompleteAndContinue={handleMarkCompleteAndContinue}
      submitResult={submitResult}
      submitError={submitError}
      onContinue={handleContinue}
    />
  )
}
