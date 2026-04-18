import { ipcMain } from "electron"
import { IPC_CHANNELS } from "../../shared/ipcChannels"
import { getDatabase } from "../database"
import { getCurrentUserId } from "../session"

export function registerThemeIPC(): void {
  ipcMain.handle(IPC_CHANNELS.APP.GET_THEME, () => {
    const db = getDatabase()
    const userId = getCurrentUserId()
    if (userId == null) return "dark"
    const row = db.prepare("SELECT theme FROM user_profile WHERE id = ?").get(userId) as { theme: string } | undefined
    return row?.theme ?? "dark"
  })

  ipcMain.handle(IPC_CHANNELS.APP.SET_THEME, (_event, theme: string) => {
    const db = getDatabase()
    const userId = getCurrentUserId()
    if (userId == null) return theme
    db.prepare("UPDATE user_profile SET theme = ? WHERE id = ?").run(theme, userId)
    return theme
  })
}
