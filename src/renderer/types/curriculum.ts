export interface Module {
  id: string
  orderIndex: number
  title: string
  description: string
  icon: string
  requiredLevel: number
  subtopics: Subtopic[]
}

export interface Subtopic {
  id: string
  moduleId: string
  orderIndex: number
  title: string
  description: string
  projects: ProjectSummary[]
}

export interface ProjectSummary {
  id: string
  title: string
  difficulty: "easy" | "medium" | "hard" | "expert"
  xpReward: number
  description: string
}

export interface ProjectDetail {
  id: string
  title: string
  description: string
  difficulty: "easy" | "medium" | "hard" | "expert"
  xpReward: number
  scenario: string
  objective: string
  tasks: ProjectTask[]
  achievementTriggers: string[]
}

export interface ProjectTask {
  id: string
  orderIndex: number
  instruction: string
  hint?: string
  /** Brief blurb: what to look for to know the task is done. */
  checkText?: string | null
}
