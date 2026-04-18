export interface XPData {
  totalXP: number
  currentLevel: number
  xpForNextLevel: number
  xpProgress: number
}

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  xpBonus: number
  category: string
  criteriaType: string
  criteriaValue: string
  unlockedAt?: string
}

export interface LevelInfo {
  level: number
  title: string
  minXP: number
  maxXP: number
}
