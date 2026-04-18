import { ipcMain } from "electron"
import { IPC_CHANNELS } from "../../shared/ipcChannels"
import { getDatabase } from "../database"
import { getCurrentUserId } from "../session"
import { checkAchievements, getClosestAchievements } from "../services/achievementEngine"
import { calculateLevel } from "../engine/gamification"

export function registerAchievementIPC(): void {
  ipcMain.handle(IPC_CHANNELS.ACHIEVEMENTS.GET_ALL, () => {
    const db = getDatabase()
    return db.prepare("SELECT * FROM achievements").all()
  })

  ipcMain.handle(IPC_CHANNELS.ACHIEVEMENTS.GET_USER_ACHIEVEMENTS, () => {
    const db = getDatabase()
    const userId = getCurrentUserId()
    if (userId == null) return []
    return db.prepare(`
      SELECT a.*, ua.unlocked_at
      FROM achievements a
      INNER JOIN user_achievements ua ON a.id = ua.achievement_id
      WHERE ua.user_id = ?
      ORDER BY ua.unlocked_at DESC
    `).all(userId)
  })

  ipcMain.handle(IPC_CHANNELS.ACHIEVEMENTS.UNLOCK, (_event, achievementId: string) => {
    const db = getDatabase()
    const userId = getCurrentUserId()
    if (userId == null) return { unlocked: false }
    const existing = db.prepare(
      "SELECT id FROM user_achievements WHERE user_id = ? AND achievement_id = ?"
    ).get(userId, achievementId)

    if (!existing) {
      db.prepare(
        "INSERT INTO user_achievements (user_id, achievement_id) VALUES (?, ?)"
      ).run(userId, achievementId)

      const achievement = db.prepare("SELECT xp_bonus FROM achievements WHERE id = ?").get(achievementId) as any
      if (achievement?.xp_bonus > 0) {
        db.prepare(
          "UPDATE user_xp SET total_xp = total_xp + ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?"
        ).run(achievement.xp_bonus, userId)
        db.prepare(
          "INSERT INTO xp_transactions (user_id, amount, source_type, source_id) VALUES (?, ?, ?, ?)"
        ).run(userId, achievement.xp_bonus, "achievement", achievementId)
        const xpRow = db.prepare("SELECT total_xp, current_level FROM user_xp WHERE user_id = ?").get(userId) as any
        const newLevel = calculateLevel(xpRow.total_xp)
        if (newLevel > xpRow.current_level) {
          db.prepare("UPDATE user_xp SET current_level = ? WHERE user_id = ?").run(newLevel, userId)
        }
      }

      return { unlocked: true, achievement }
    }
    return { unlocked: false }
  })

  ipcMain.handle(IPC_CHANNELS.ACHIEVEMENTS.CHECK_TRIGGERS, async () => {
    const newlyUnlockedIds = checkAchievements()
    const db = getDatabase()
    const userId = getCurrentUserId()
    if (userId == null) return { triggered: [] }
    const results: { id: string; title: string; description: string; icon: string; xp_bonus: number }[] = []
    for (const id of newlyUnlockedIds) {
      const row = db.prepare("SELECT * FROM achievements WHERE id = ?").get(id) as any
      if (row) {
        db.prepare("INSERT INTO user_achievements (user_id, achievement_id) VALUES (?, ?)").run(userId, id)
        if (row.xp_bonus > 0) {
          db.prepare("UPDATE user_xp SET total_xp = total_xp + ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?").run(row.xp_bonus, userId)
          db.prepare("INSERT INTO xp_transactions (user_id, amount, source_type, source_id) VALUES (?, ?, ?, ?)").run(userId, row.xp_bonus, "achievement", id)
          const xpRow = db.prepare("SELECT total_xp, current_level FROM user_xp WHERE user_id = ?").get(userId) as any
          const newLevel = calculateLevel(xpRow.total_xp)
          if (newLevel > xpRow.current_level) {
            db.prepare("UPDATE user_xp SET current_level = ? WHERE user_id = ?").run(newLevel, userId)
          }
        }
        results.push({
          id: row.id,
          title: row.title,
          description: row.description,
          icon: row.icon,
          xp_bonus: row.xp_bonus
        })
      }
    }
    return { triggered: results }
  })

  ipcMain.handle(IPC_CHANNELS.ACHIEVEMENTS.GET_CLOSEST, (_event, limit: number = 5) => {
    const userId = getCurrentUserId()
    if (userId == null) return []
    return getClosestAchievements(userId, limit ?? 5)
  })
}
