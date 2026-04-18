import { getDatabase } from "../database"
import { getCurrentUserId } from "../session"
import { computeStreakUpdate } from "../../shared/streakLogic"

export const BONUS_XP_PER_5_DAY_STREAK = 75

/** Local date string YYYY-MM-DD in user's timezone. */
function todayLocal(): string {
  const d = new Date()
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0")
}


export interface StreakState {
  currentStreak: number
  lastActiveDate: string
  lastRewardedStreakMultiple: number
}

export function getStreak(userId: number): StreakState | null {
  const db = getDatabase()
  const row = db.prepare(
    "SELECT last_active_date, current_streak, last_rewarded_streak_multiple FROM user_streak WHERE user_id = ?"
  ).get(userId) as { last_active_date: string; current_streak: number; last_rewarded_streak_multiple: number } | undefined
  if (!row) return null
  return {
    currentStreak: row.current_streak ?? 0,
    lastActiveDate: row.last_active_date ?? "",
    lastRewardedStreakMultiple: row.last_rewarded_streak_multiple ?? 0
  }
}

export interface RecordActivityResult {
  currentStreak: number
  bonusXP?: number
  message?: string
}

export function recordActivity(userId: number): RecordActivityResult {
  const db = getDatabase()
  const today = todayLocal()
  const row = db.prepare(
    "SELECT last_active_date, current_streak, last_rewarded_streak_multiple FROM user_streak WHERE user_id = ?"
  ).get(userId) as { last_active_date: string; current_streak: number; last_rewarded_streak_multiple: number } | undefined

  const last = row?.last_active_date ?? ""
  const current = row?.current_streak ?? 0
  const lastRewarded = row?.last_rewarded_streak_multiple ?? 0
  const { newStreak, shouldAwardBonus } = computeStreakUpdate(last, current, lastRewarded, today)

  if (!row) {
    db.prepare(
      "INSERT INTO user_streak (user_id, last_active_date, current_streak, last_rewarded_streak_multiple) VALUES (?, ?, ?, ?)"
    ).run(userId, today, newStreak, shouldAwardBonus ? newStreak : 0)
  } else {
    db.prepare(
      "UPDATE user_streak SET last_active_date = ?, current_streak = ?, last_rewarded_streak_multiple = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?"
    ).run(today, newStreak, shouldAwardBonus ? newStreak : lastRewarded, userId)
  }

  let bonusXP: number | undefined
  let message: string | undefined
  if (shouldAwardBonus) {
    bonusXP = BONUS_XP_PER_5_DAY_STREAK
    message = `+${bonusXP} XP for 5-day streak!`
    db.prepare(
      "UPDATE user_xp SET total_xp = total_xp + ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?"
    ).run(bonusXP, userId)
    db.prepare(
      "INSERT INTO xp_transactions (user_id, amount, source_type, source_id) VALUES (?, ?, ?, ?)"
    ).run(userId, bonusXP, "streak", `streak-${newStreak}`)
  }

  return { currentStreak: newStreak, bonusXP, message }
}
