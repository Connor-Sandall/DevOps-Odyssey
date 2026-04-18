import { ipcMain } from "electron"
import { IPC_CHANNELS } from "../../shared/ipcChannels"
import { getDatabase } from "../database"
import { getCurrentUserId, setCurrentUserId, getRememberMe, setRememberMe } from "../session"

export function registerUserIPC(): void {
  ipcMain.handle(IPC_CHANNELS.USER.GET_PROFILE, () => {
    const db = getDatabase()
    const userId = getCurrentUserId()
    if (userId == null) return null
    return db.prepare("SELECT * FROM user_profile WHERE id = ?").get(userId)
  })

  ipcMain.handle(IPC_CHANNELS.USER.UPDATE_PROFILE, (_event, data) => {
    const db = getDatabase()
    const userId = getCurrentUserId()
    if (userId == null) return null
    const { username, avatar, theme } = data
    db.prepare("UPDATE user_profile SET username = ?, avatar = ?, theme = ? WHERE id = ?")
      .run(username ?? "", avatar ?? "default", theme ?? "dark", userId)
    return db.prepare("SELECT * FROM user_profile WHERE id = ?").get(userId)
  })

  ipcMain.handle(IPC_CHANNELS.USER.CREATE_PROFILE, (_event, data) => {
    const db = getDatabase()
    const { username } = data
    db.prepare("UPDATE user_profile SET username = ? WHERE id = 1").run(username ?? "DevOps Explorer")
    return db.prepare("SELECT * FROM user_profile WHERE id = 1").get()
  })

  ipcMain.handle(IPC_CHANNELS.USER.GET_CURRENT_USER_ID, () => getCurrentUserId())
  ipcMain.handle(IPC_CHANNELS.USER.SET_CURRENT_USER_ID, (_event, userId: number | null) => {
    setCurrentUserId(userId)
  })
  ipcMain.handle(IPC_CHANNELS.USER.GET_REMEMBER_ME, () => getRememberMe())
  ipcMain.handle(IPC_CHANNELS.USER.SET_REMEMBER_ME, (_event, value: boolean) => {
    setRememberMe(value)
  })
  ipcMain.handle(IPC_CHANNELS.USER.LIST_ACCOUNTS, () => {
    const db = getDatabase()
    return db.prepare("SELECT id, username, avatar, theme, created_at FROM user_profile ORDER BY id").all()
  })
  ipcMain.handle(IPC_CHANNELS.USER.CREATE_ACCOUNT, (_event, data: { username: string }) => {
    const db = getDatabase()
    const username = (data?.username ?? "DevOps Explorer").trim() || "DevOps Explorer"
    const result = db.prepare("INSERT INTO user_profile (username) VALUES (?)").run(username)
    const id = result.lastInsertRowid as number
    db.prepare("INSERT INTO user_xp (user_id, total_xp, current_level) VALUES (?, 0, 1)").run(id)
    db.prepare("INSERT INTO resume_state (user_id) VALUES (?)").run(id)
    return db.prepare("SELECT * FROM user_profile WHERE id = ?").get(id)
  })

  ipcMain.handle(IPC_CHANNELS.USER.DELETE_ACCOUNT, (_event, userId: number) => {
    const db = getDatabase()
    const currentId = getCurrentUserId()
    if (currentId == null || userId !== currentId) return { success: false, error: "Cannot delete this account" }
    try {
      db.transaction(() => {
        db.prepare("DELETE FROM user_progress WHERE user_id = ?").run(userId)
        db.prepare("DELETE FROM user_achievements WHERE user_id = ?").run(userId)
        db.prepare("DELETE FROM user_purchases WHERE user_id = ?").run(userId)
        db.prepare("DELETE FROM xp_transactions WHERE user_id = ?").run(userId)
        db.prepare("DELETE FROM user_xp WHERE user_id = ?").run(userId)
        db.prepare("DELETE FROM resume_state WHERE user_id = ?").run(userId)
        db.prepare("DELETE FROM user_streak WHERE user_id = ?").run(userId)
        db.prepare("DELETE FROM user_profile WHERE id = ?").run(userId)
      })()
      setCurrentUserId(null)
      return { success: true }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Database error"
      return { success: false, error: message }
    }
  })
}
