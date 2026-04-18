export interface UserProgress {
  moduleId: string
  subtopicId?: string
  projectId?: string
  status: "not_started" | "in_progress" | "completed"
  startedAt?: string
  completedAt?: string
}

export interface ResumeState {
  lastModuleId?: string
  lastSubtopicId?: string
  lastProjectId?: string
  lastTaskIndex: number
}

export interface ModuleProgress {
  total: number
  completed: number
  percentage: number
}
