export interface ProjectTask {
  id: string
  orderIndex: number
  instruction: string
  hint?: string
  checkText?: string | null
}

export interface Project {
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

export function calculateProjectXP(baseXP: number, difficulty: string): number {
  const multipliers: Record<string, number> = {
    easy: 1,
    medium: 1.5,
    hard: 2,
    expert: 3
  }
  return Math.round(baseXP * (multipliers[difficulty] || 1))
}
