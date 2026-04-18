import { totalXPForLevel } from "./xpCalculator"

/** Exact code (case-sensitive) to grant max XP in dev. */
export const DEV_CHEAT_CODE = "sandallrules"

/** Max level in app (see LEVEL_TITLES). XP to complete this level = totalXPForLevel(maxLevel + 1). */
const MAX_LEVEL = 20

/**
 * XP value that maxes progression (level 20 complete). Safe integer for UI/DB.
 * Only used when DEV cheat is enabled.
 */
export function getDevMaxXP(): number {
  return totalXPForLevel(MAX_LEVEL + 1)
}

/** Returns true only for exact match (case-sensitive). */
export function validateDevCheatCode(input: string): boolean {
  return input === DEV_CHEAT_CODE
}
