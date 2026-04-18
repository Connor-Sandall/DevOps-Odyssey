import { ipcMain } from "electron"
import { IPC_CHANNELS } from "../../shared/ipcChannels"
import { getDatabase } from "../database"
import { getCurrentUserId } from "../session"
import { calculateLevel, xpToNextLevel } from "../engine/gamification"

export function registerXPIPC(): void {
  ipcMain.handle(IPC_CHANNELS.XP.GET, () => {
    const db = getDatabase()
    const userId = getCurrentUserId()
    if (userId == null) return null
    const row = db.prepare("SELECT * FROM user_xp WHERE user_id = ?").get(userId) as any
    if (!row) return null
    const levelProgress = xpToNextLevel(row.total_xp)
    return { ...row, levelProgress }
  })

  ipcMain.handle(IPC_CHANNELS.XP.ADD, (_event, data) => {
    const db = getDatabase()
    const userId = getCurrentUserId()
    if (userId == null) return null
    const { amount, sourceType, sourceId } = data

    db.prepare(
      "INSERT INTO xp_transactions (user_id, amount, source_type, source_id) VALUES (?, ?, ?, ?)"
    ).run(userId, amount, sourceType, sourceId)

    db.prepare(
      "UPDATE user_xp SET total_xp = total_xp + ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?"
    ).run(amount, userId)

    const xpData = db.prepare("SELECT * FROM user_xp WHERE user_id = ?").get(userId) as any
    const newLevel = calculateLevel(xpData.total_xp)
    const leveledUp = newLevel > xpData.current_level
    if (leveledUp) {
      db.prepare("UPDATE user_xp SET current_level = ? WHERE user_id = ?").run(newLevel, userId)
    }

    const updated = db.prepare("SELECT * FROM user_xp WHERE user_id = ?").get(userId) as any
    const levelProgress = xpToNextLevel(updated.total_xp)
    return { ...updated, levelProgress, leveledUp }
  })

  ipcMain.handle(IPC_CHANNELS.XP.GET_TRANSACTIONS, () => {
    const db = getDatabase()
    const userId = getCurrentUserId()
    if (userId == null) return []
    return db.prepare(
      "SELECT * FROM xp_transactions WHERE user_id = ? ORDER BY earned_at DESC LIMIT 50"
    ).all(userId)
  })
}
