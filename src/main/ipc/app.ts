import { ipcMain } from "electron"
import { IPC_CHANNELS } from "../../shared/ipcChannels"
import { getDatabase } from "../database"
import { getCurrentUserId } from "../session"
import { quitAndInstall } from "../updater"

export function registerAppIPC(): void {
  ipcMain.handle(IPC_CHANNELS.APP.RESTART_TO_UPDATE, () => {
    quitAndInstall()
  })

  ipcMain.handle(IPC_CHANNELS.APP.RESET_PROGRESS, () => {
    const db = getDatabase()
    const userId = getCurrentUserId()
    if (userId == null) return { success: false }
    db.prepare("DELETE FROM user_progress WHERE user_id = ?").run(userId)
    db.prepare("DELETE FROM user_achievements WHERE user_id = ?").run(userId)
    db.prepare("DELETE FROM user_purchases WHERE user_id = ?").run(userId)
    db.prepare("DELETE FROM xp_transactions WHERE user_id = ?").run(userId)
    db.prepare("UPDATE user_xp SET total_xp = 0, current_level = 1, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?").run(userId)
    db.prepare(
      "UPDATE resume_state SET last_module_id = NULL, last_subtopic_id = NULL, last_project_id = NULL, last_task_index = 0, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?"
    ).run(userId)
    return { success: true }
  })
}
