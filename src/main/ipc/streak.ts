import { ipcMain } from "electron"
import { IPC_CHANNELS } from "../../shared/ipcChannels"
import { getCurrentUserId } from "../session"
import { getStreak, recordActivity } from "../services/streakService"

export function registerStreakIPC(): void {
  ipcMain.handle(IPC_CHANNELS.STREAK.GET, () => {
    const userId = getCurrentUserId()
    if (userId == null) return null
    return getStreak(userId)
  })

  ipcMain.handle(IPC_CHANNELS.STREAK.RECORD_ACTIVITY, () => {
    const userId = getCurrentUserId()
    if (userId == null) return { currentStreak: 0 }
    return recordActivity(userId)
  })
}
