export function xpForLevel(level: number): number {
  return level * 500 + (level - 1) * 250
}

export function totalXPForLevel(level: number): number {
  let total = 0
  for (let i = 1; i < level; i++) {
    total += xpForLevel(i)
  }
  return total
}

export function calculateLevel(totalXP: number): number {
  let level = 1
  let remaining = totalXP

  while (remaining >= xpForLevel(level)) {
    remaining -= xpForLevel(level)
    level++
  }

  return level
}

export function xpProgressInLevel(totalXP: number): { current: number; needed: number; percentage: number } {
  const level = calculateLevel(totalXP)
  const xpAtLevelStart = totalXPForLevel(level)
  const current = totalXP - xpAtLevelStart
  const needed = xpForLevel(level)

  return {
    current,
    needed,
    percentage: Math.round((current / needed) * 100)
  }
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
