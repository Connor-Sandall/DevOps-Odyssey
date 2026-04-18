import { create } from "zustand"

export interface ResumeState {
  last_module_id: string | null
  last_subtopic_id: string | null
  last_project_id: string | null
  last_task_index: number
}

interface ProgressStore {
  entries: any[]
  resumeState: ResumeState | null
  isLoading: boolean
  fetchAll: () => Promise<void>
  fetchResumeState: () => Promise<void>
  setResumeState: (data: Partial<ResumeState>) => Promise<void>
  updateProgress: (data: { moduleId: string; subtopicId?: string; projectId?: string; status: string }) => Promise<void>
}

export const useProgressStore = create<ProgressStore>((set) => ({
  entries: [],
  resumeState: null,
  isLoading: true,

  fetchAll: async () => {
    try {
      const entries = await window.api.progress.getAll()
      set({ entries, isLoading: false })
    } catch {
      set({ isLoading: false })
    }
  },

  fetchResumeState: async () => {
    try {
      const resumeState = await window.api.progress.getResumeState()
      set({ resumeState })
    } catch {
      set({ resumeState: null })
    }
  },

  setResumeState: async (data) => {
    await window.api.progress.setResumeState(data)
    const resumeState = await window.api.progress.getResumeState()
    set({ resumeState })
  },

  updateProgress: async (data) => {
    await window.api.progress.update(data)
    const entries = await window.api.progress.getAll()
    set({ entries })
  }
}))
