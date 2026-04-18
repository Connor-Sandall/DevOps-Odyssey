import { app, BrowserWindow } from "electron"
import { autoUpdater } from "electron-updater"
import { APP_UPDATE_DOWNLOADED_EVENT } from "../shared/ipcChannels"

/** Only run in packaged app; check for updates on launch and notify when download is ready. */
export function setupAutoUpdater(getMainWindow: () => BrowserWindow | null): void {
  if (!app.isPackaged) return

  autoUpdater.autoDownload = true
  autoUpdater.autoInstallOnAppQuit = true

  autoUpdater.on("update-downloaded", () => {
    getMainWindow()?.webContents?.send(APP_UPDATE_DOWNLOADED_EVENT)
  })

  autoUpdater.checkForUpdatesAndNotify().catch(() => {
    // Fail silently when offline or no update server
  })
}

export function quitAndInstall(): void {
  autoUpdater.quitAndInstall(false, true)
}
