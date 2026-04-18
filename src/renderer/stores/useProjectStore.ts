import { create } from "zustand"
import { calculateProjectXP } from "../lib/xpCalculator"
import { useProgressStore } from "./useProgressStore"

export interface ProjectTaskFromApi {
  id: string
  orderIndex: number
  instruction: string
  hint?: string
  /** Brief blurb: what to look for to know the task is done. */
  checkText?: string | null
}

export interface ProjectFromApi {
  id: string
  title: string
  description?: string
  difficulty: string
  xpReward: number
  scenario: string
  objective: string
  tasks: ProjectTaskFromApi[]
  achievementTriggers?: string[]
}

interface ProjectStoreState {
  activeProject: ProjectFromApi | null
  taskCompletion: Record<string, boolean>
  hintsRevealed: Set<string>
  isLoading: boolean
  error: string | null
  submitResult: { xpEarned: number; leveledUp?: boolean } | null

  loadProject: (projectId: string) => Promise<void>
  completeTask: (taskId: string) => void
  revealHint: (taskId: string) => void
  isTaskCompleted: (taskId: string) => boolean
  isHintRevealed: (taskId: string) => boolean
  isProjectComplete: () => boolean
  submitProject: (projectId: string) => Promise<{ xpEarned: number; newAchievements: any[]; leveledUp?: boolean }>
  clearSubmitResult: () => void
  reset: () => void
}

function parseProjectId(projectId: string): { moduleId: string; subtopicId: string; projectSlug: string } {
  const parts = projectId.split("/")
  return {
    moduleId: parts[0] ?? "",
    subtopicId: parts[1] ?? "",
    projectSlug: parts[2] ?? projectId
  }
}

export const useProjectStore = create<ProjectStoreState>((set, get) => ({
  activeProject: null,
  taskCompletion: {},
  hintsRevealed: new Set(),
  isLoading: true,
  error: null,
  submitResult: null,

  loadProject: async (projectId: string) => {
    set({ isLoading: true, error: null, submitResult: null })
    try {
      const project = await window.api.curriculum.getProjectDetail(projectId)
      if (project) {
        const { moduleId, subtopicId } = parseProjectId(projectId)
        await window.api.progress.setResumeState({
          lastModuleId: moduleId,
          lastSubtopicId: subtopicId,
          lastProjectId: projectId,
          lastTaskIndex: 0
        })
        await useProgressStore.getState().fetchResumeState()
      }
      set({
        activeProject: project,
        taskCompletion: {},
        hintsRevealed: new Set(),
        isLoading: false,
        error: project ? null : "Project not found"
      })
    } catch (e) {
      set({
        activeProject: null,
        isLoading: false,
        error: e instanceof Error ? e.message : "Failed to load project"
      })
    }
  },

  completeTask: (taskId: string) => {
    set((s) => ({
      taskCompletion: { ...s.taskCompletion, [taskId]: true }
    }))
  },

  revealHint: (taskId: string) => {
    set((s) => {
      const next = new Set(s.hintsRevealed)
      if (next.has(taskId)) {
        next.delete(taskId)
      } else {
        next.add(taskId)
      }
      return { hintsRevealed: next }
    })
  },

  isTaskCompleted: (taskId: string) => get().taskCompletion[taskId] === true,

  isHintRevealed: (taskId: string) => get().hintsRevealed.has(taskId),

  isProjectComplete: () => {
    const { activeProject, taskCompletion } = get()
    if (!activeProject?.tasks?.length) return false
    return activeProject.tasks.every((t) => taskCompletion[t.id])
  },

  submitProject: async (projectId: string) => {
    const { activeProject } = get()
    if (!activeProject) throw new Error("No active project")
    const xpEarned = calculateProjectXP(activeProject.xpReward, activeProject.difficulty)
    const { moduleId, subtopicId, projectSlug } = parseProjectId(projectId)

    await window.api.progress.update({
      moduleId,
      subtopicId,
      projectId: projectSlug,
      status: "completed"
    })
    const xpResult = await window.api.xp.add(xpEarned, "project", projectId)
    const leveledUp = (xpResult as any)?.leveledUp === true
    const { triggered } = await window.api.achievements.checkTriggers()
    await window.api.progress.setResumeState({
      lastModuleId: moduleId,
      lastSubtopicId: subtopicId,
      lastProjectId: projectId,
      lastTaskIndex: 0
    })

    set({ submitResult: { xpEarned, leveledUp } })
    return { xpEarned, newAchievements: triggered ?? [], leveledUp }
  },

  clearSubmitResult: () => set({ submitResult: null }),

  reset: () =>
    set({
      activeProject: null,
      taskCompletion: {},
      hintsRevealed: new Set(),
      submitResult: null,
      error: null
    })
}))
