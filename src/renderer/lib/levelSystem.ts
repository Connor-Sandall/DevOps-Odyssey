import { LEVEL_TITLES } from "./constants"

export function getLevelTitle(level: number): string {
  if (level >= 20) return LEVEL_TITLES[20]
  return LEVEL_TITLES[level] || `Level ${level}`
}

export function getNextLevelTitle(level: number): string {
  return getLevelTitle(level + 1)
}
