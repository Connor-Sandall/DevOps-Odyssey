import { ipcMain, BrowserWindow } from "electron"
import { IPC_CHANNELS } from "../../shared/ipcChannels"

export function registerWindowIPC(getMainWindow: () => BrowserWindow | null): void {
  ipcMain.handle(IPC_CHANNELS.WINDOW.MINIMIZE, () => {
    const win = getMainWindow()
    if (win && !win.isDestroyed()) win.minimize()
  })

  ipcMain.handle(IPC_CHANNELS.WINDOW.MAXIMIZE, () => {
    const win = getMainWindow()
    if (win && !win.isDestroyed()) win.maximize()
  })

  ipcMain.handle(IPC_CHANNELS.WINDOW.UNMAXIMIZE, () => {
    const win = getMainWindow()
    if (win && !win.isDestroyed()) win.unmaximize()
  })

  ipcMain.handle(IPC_CHANNELS.WINDOW.CLOSE, () => {
    const win = getMainWindow()
    if (win && !win.isDestroyed()) win.close()
  })

  ipcMain.handle(IPC_CHANNELS.WINDOW.TOGGLE_FULL_SCREEN, () => {
    const win = getMainWindow()
    if (win && !win.isDestroyed()) {
      win.setFullScreen(!win.isFullScreen())
      return win.isFullScreen()
    }
    return false
  })

  ipcMain.handle(IPC_CHANNELS.WINDOW.IS_MAXIMIZED, () => {
    const win = getMainWindow()
    return win && !win.isDestroyed() ? win.isMaximized() : false
  })

  ipcMain.handle(IPC_CHANNELS.WINDOW.IS_FULL_SCREEN, () => {
    const win = getMainWindow()
    return win && !win.isDestroyed() ? win.isFullScreen() : false
  })
}
