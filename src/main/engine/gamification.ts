/**
 * Single source of truth for XP and level math (ARCHITECTURE §6).
 * Used by XP IPC, achievement bonus, and can be exposed to renderer via IPC.
 */

/** XP required to go from level L to L+1 (delta). */
export function xpForLevel(level: number): number {
  return level * 500 + (level - 1) * 250
}

/** Cumulative XP required to reach level N (sum from 1 to N-1). */
export function xpRequiredForLevel(level: number): number {
  let total = 0
  for (let i = 1; i < level; i++) {
    total += xpForLevel(i)
  }
  return total
}

/** Compute current level from total XP. */
export function calculateLevel(totalXP: number): number {
  let level = 1
  let remaining = totalXP
  while (remaining >= xpForLevel(level)) {
    remaining -= xpForLevel(level)
    level++
  }
  return level
}

/** Progress within current level: current XP in level, XP needed for next level. */
export function xpToNextLevel(totalXP: number): {
  current: number
  required: number
  percentage: number
  level: number
} {
  const level = calculateLevel(totalXP)
  const xpAtLevelStart = xpRequiredForLevel(level)
  const current = totalXP - xpAtLevelStart
  const required = xpForLevel(level)
  return {
    current,
    required,
    percentage: required > 0 ? Math.round((current / required) * 100) : 0,
    level
  }
}

const DIFFICULTY_MULTIPLIERS: Record<string, number> = {
  easy: 1.0,
  medium: 1.5,
  hard: 2.0,
  expert: 3.0
}

/** Project XP = baseXP * difficulty multiplier (ARCHITECTURE §6). */
export function calculateProjectXP(baseXP: number, difficulty: string): number {
  const multiplier = DIFFICULTY_MULTIPLIERS[difficulty] ?? 1.0
  return Math.round(baseXP * multiplier)
}
