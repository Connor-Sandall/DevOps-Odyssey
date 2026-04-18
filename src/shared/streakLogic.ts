/**
 * Pure streak computation for a single day. Used by main process and unit tests.
 * Returns { newStreak, shouldAwardBonus } where shouldAwardBonus is true when
 * newStreak is a new 5-day milestone (multiple of 5 and > lastRewardedStreakMultiple).
 */
export function computeStreakUpdate(
  lastActiveDate: string,
  currentStreak: number,
  lastRewardedStreakMultiple: number,
  todayStr: string
): { newStreak: number; shouldAwardBonus: boolean } {
  const multiple = 5
  let newStreak: number
  if (!lastActiveDate) {
    newStreak = 1
  } else {
    const [y, m, d] = lastActiveDate.split("-").map(Number)
    const [ty, tm, td] = todayStr.split("-").map(Number)
    const then = new Date(y!, m! - 1, d!)
    const today = new Date(ty!, tm! - 1, td!)
    then.setHours(0, 0, 0, 0)
    today.setHours(0, 0, 0, 0)
    const daysDiff = Math.floor((today.getTime() - then.getTime()) / (24 * 60 * 60 * 1000))
    if (lastActiveDate === todayStr) {
      newStreak = currentStreak
    } else if (daysDiff === 1) {
      newStreak = currentStreak + 1
    } else {
      newStreak = 1
    }
  }
  const shouldAwardBonus =
    newStreak > 0 && newStreak % multiple === 0 && newStreak > lastRewardedStreakMultiple
  return { newStreak, shouldAwardBonus }
}
