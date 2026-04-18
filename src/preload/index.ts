import { contextBridge, ipcRenderer } from "electron"
import { IPC_CHANNELS, APP_UPDATE_DOWNLOADED_EVENT } from "../shared/ipcChannels"

const api = {
  user: {
    getProfile: () => ipcRenderer.invoke(IPC_CHANNELS.USER.GET_PROFILE),
    updateProfile: (data: any) => ipcRenderer.invoke(IPC_CHANNELS.USER.UPDATE_PROFILE, data),
    createProfile: (data: any) => ipcRenderer.invoke(IPC_CHANNELS.USER.CREATE_PROFILE, data),
    getCurrentUserId: () => ipcRenderer.invoke(IPC_CHANNELS.USER.GET_CURRENT_USER_ID),
    setCurrentUserId: (userId: number | null) => ipcRenderer.invoke(IPC_CHANNELS.USER.SET_CURRENT_USER_ID, userId),
    listAccounts: () => ipcRenderer.invoke(IPC_CHANNELS.USER.LIST_ACCOUNTS),
    createAccount: (data: { username: string }) => ipcRenderer.invoke(IPC_CHANNELS.USER.CREATE_ACCOUNT, data),
    deleteAccount: (userId: number) => ipcRenderer.invoke(IPC_CHANNELS.USER.DELETE_ACCOUNT, userId),
    getRememberMe: () => ipcRenderer.invoke(IPC_CHANNELS.USER.GET_REMEMBER_ME),
    setRememberMe: (value: boolean) => ipcRenderer.invoke(IPC_CHANNELS.USER.SET_REMEMBER_ME, value)
  },
  progress: {
    get: (moduleId: string) => ipcRenderer.invoke(IPC_CHANNELS.PROGRESS.GET, moduleId),
    update: (data: any) => ipcRenderer.invoke(IPC_CHANNELS.PROGRESS.UPDATE, data),
    getResumeState: () => ipcRenderer.invoke(IPC_CHANNELS.PROGRESS.GET_RESUME_STATE),
    setResumeState: (data: any) => ipcRenderer.invoke(IPC_CHANNELS.PROGRESS.SET_RESUME_STATE, data),
    getModuleProgress: (moduleId: string) => ipcRenderer.invoke(IPC_CHANNELS.PROGRESS.GET_MODULE_PROGRESS, moduleId),
    getAll: () => ipcRenderer.invoke(IPC_CHANNELS.PROGRESS.GET_ALL)
  },
  xp: {
    get: () => ipcRenderer.invoke(IPC_CHANNELS.XP.GET),
    add: (amount: number, sourceType: string, sourceId: string) =>
      ipcRenderer.invoke(IPC_CHANNELS.XP.ADD, { amount, sourceType, sourceId }),
    getTransactions: () => ipcRenderer.invoke(IPC_CHANNELS.XP.GET_TRANSACTIONS)
  },
  achievements: {
    getAll: () => ipcRenderer.invoke(IPC_CHANNELS.ACHIEVEMENTS.GET_ALL),
    unlock: (achievementId: string) => ipcRenderer.invoke(IPC_CHANNELS.ACHIEVEMENTS.UNLOCK, achievementId),
    getUserAchievements: () => ipcRenderer.invoke(IPC_CHANNELS.ACHIEVEMENTS.GET_USER_ACHIEVEMENTS),
    checkTriggers: () => ipcRenderer.invoke(IPC_CHANNELS.ACHIEVEMENTS.CHECK_TRIGGERS),
    getClosest: (limit?: number) => ipcRenderer.invoke(IPC_CHANNELS.ACHIEVEMENTS.GET_CLOSEST, limit)
  },
  curriculum: {
    getModules: () => ipcRenderer.invoke(IPC_CHANNELS.CURRICULUM.GET_MODULES),
    getSubtopics: (moduleId: string) => ipcRenderer.invoke(IPC_CHANNELS.CURRICULUM.GET_SUBTOPICS, moduleId),
    getProjects: (subtopicId: string) => ipcRenderer.invoke(IPC_CHANNELS.CURRICULUM.GET_PROJECTS, subtopicId),
    getProjectDetail: (projectId: string) => ipcRenderer.invoke(IPC_CHANNELS.CURRICULUM.GET_PROJECT_DETAIL, projectId)
  },
  theme: {
    get: () => ipcRenderer.invoke(IPC_CHANNELS.APP.GET_THEME),
    set: (theme: "dark" | "light") => ipcRenderer.invoke(IPC_CHANNELS.APP.SET_THEME, theme)
  },
  streak: {
    get: () => ipcRenderer.invoke(IPC_CHANNELS.STREAK.GET),
    recordActivity: () => ipcRenderer.invoke(IPC_CHANNELS.STREAK.RECORD_ACTIVITY)
  },
  app: {
    resetProgress: () => ipcRenderer.invoke(IPC_CHANNELS.APP.RESET_PROGRESS),
    restartToUpdate: () => ipcRenderer.invoke(IPC_CHANNELS.APP.RESTART_TO_UPDATE),
    onUpdateDownloaded: (callback: () => void) => {
      ipcRenderer.on(APP_UPDATE_DOWNLOADED_EVENT, () => callback())
    }
  },
  window: {
    minimize: () => ipcRenderer.invoke(IPC_CHANNELS.WINDOW.MINIMIZE),
    maximize: () => ipcRenderer.invoke(IPC_CHANNELS.WINDOW.MAXIMIZE),
    unmaximize: () => ipcRenderer.invoke(IPC_CHANNELS.WINDOW.UNMAXIMIZE),
    close: () => ipcRenderer.invoke(IPC_CHANNELS.WINDOW.CLOSE),
    toggleFullScreen: () => ipcRenderer.invoke(IPC_CHANNELS.WINDOW.TOGGLE_FULL_SCREEN),
    isMaximized: () => ipcRenderer.invoke(IPC_CHANNELS.WINDOW.IS_MAXIMIZED),
    isFullScreen: () => ipcRenderer.invoke(IPC_CHANNELS.WINDOW.IS_FULL_SCREEN)
  }
}

contextBridge.exposeInMainWorld("api", api)
