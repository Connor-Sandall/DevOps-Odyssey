import { ipcMain } from "electron"
import { IPC_CHANNELS } from "../../shared/ipcChannels"
import { getDatabase } from "../database"
import { getCurrentUserId } from "../session"

export function registerProgressIPC(): void {
  ipcMain.handle(IPC_CHANNELS.PROGRESS.GET, (_event, moduleId: string) => {
    const db = getDatabase()
    const userId = getCurrentUserId()
    if (userId == null) return []
    return db.prepare("SELECT * FROM user_progress WHERE user_id = ? AND module_id = ?").all(userId, moduleId)
  })

  ipcMain.handle(IPC_CHANNELS.PROGRESS.GET_ALL, () => {
    const db = getDatabase()
    const userId = getCurrentUserId()
    if (userId == null) return []
    return db.prepare("SELECT * FROM user_progress WHERE user_id = ?").all(userId)
  })

  ipcMain.handle(IPC_CHANNELS.PROGRESS.UPDATE, (_event, data) => {
    const db = getDatabase()
    const userId = getCurrentUserId()
    if (userId == null) return { success: false }
    const { moduleId, subtopicId, projectId, status } = data
    const existing = db.prepare(
      "SELECT id FROM user_progress WHERE user_id = ? AND module_id = ? AND subtopic_id = ? AND project_id = ?"
    ).get(userId, moduleId, subtopicId || null, projectId || null)

    if (existing) {
      db.prepare(
        "UPDATE user_progress SET status = ?, completed_at = CASE WHEN ? = 'completed' THEN CURRENT_TIMESTAMP ELSE completed_at END WHERE id = ?"
      ).run(status, status, (existing as any).id)
    } else {
      db.prepare(
        "INSERT INTO user_progress (user_id, module_id, subtopic_id, project_id, status, started_at) VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)"
      ).run(userId, moduleId, subtopicId || null, projectId || null, status)
    }
    return { success: true }
  })

  ipcMain.handle(IPC_CHANNELS.PROGRESS.GET_RESUME_STATE, () => {
    const db = getDatabase()
    const userId = getCurrentUserId()
    if (userId == null) return null
    return db.prepare("SELECT * FROM resume_state WHERE user_id = ?").get(userId)
  })

  ipcMain.handle(IPC_CHANNELS.PROGRESS.SET_RESUME_STATE, (_event, data) => {
    const db = getDatabase()
    const userId = getCurrentUserId()
    if (userId == null) return
    const { lastModuleId, lastSubtopicId, lastProjectId, lastTaskIndex } = data
    db.prepare(
      "UPDATE resume_state SET last_module_id = ?, last_subtopic_id = ?, last_project_id = ?, last_task_index = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?"
    ).run(lastModuleId, lastSubtopicId || null, lastProjectId || null, lastTaskIndex || 0, userId)
  })

  ipcMain.handle(IPC_CHANNELS.PROGRESS.GET_MODULE_PROGRESS, (_event, moduleId: string) => {
    const db = getDatabase()
    const userId = getCurrentUserId()
    if (userId == null) return { total: 0, completed: 0 }
    const total = db.prepare(
      "SELECT COUNT(*) as count FROM user_progress WHERE user_id = ? AND module_id = ?"
    ).get(userId, moduleId) as any
    const completed = db.prepare(
      "SELECT COUNT(*) as count FROM user_progress WHERE user_id = ? AND module_id = ? AND status = 'completed'"
    ).get(userId, moduleId) as any
    return { total: total?.count || 0, completed: completed?.count || 0 }
  })
}
