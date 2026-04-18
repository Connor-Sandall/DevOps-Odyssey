export {}

declare global {
  interface Window {
    api: {
      user: {
        getProfile: () => Promise<any>
        updateProfile: (data: any) => Promise<any>
        createProfile: (data: any) => Promise<any>
        getCurrentUserId: () => Promise<number | null>
        setCurrentUserId: (userId: number | null) => Promise<void>
        listAccounts: () => Promise<{ id: number; username: string; avatar: string; theme: string; created_at?: string }[]>
        createAccount: (data: { username: string }) => Promise<any>
        deleteAccount: (userId: number) => Promise<{ success: boolean; error?: string }>
        getRememberMe: () => Promise<boolean>
        setRememberMe: (value: boolean) => Promise<void>
      }
      progress: {
        get: (moduleId: string) => Promise<any[]>
        update: (data: any) => Promise<any>
        getResumeState: () => Promise<any>
        setResumeState: (data: any) => Promise<any>
        getModuleProgress: (moduleId: string) => Promise<any>
        getAll: () => Promise<any[]>
      }
      xp: {
        get: () => Promise<{ total_xp: number; current_level: number }>
        add: (amount: number, sourceType: string, sourceId: string) => Promise<any>
        getTransactions: () => Promise<any[]>
      }
      achievements: {
        getAll: () => Promise<any[]>
        unlock: (achievementId: string) => Promise<any>
        getUserAchievements: () => Promise<any[]>
        checkTriggers: () => Promise<any>
        getClosest: (limit?: number) => Promise<{ id: string; title: string; icon: string; current: number; target: number; progress: number; label: string }[]>
      }
      streak: {
        get: () => Promise<{ currentStreak: number; lastActiveDate: string; lastRewardedStreakMultiple: number } | null>
        recordActivity: () => Promise<{ currentStreak: number; bonusXP?: number; message?: string }>
      }
      curriculum: {
        getModules: () => Promise<any[]>
        getSubtopics: (moduleId: string) => Promise<any>
        getProjects: (subtopicId: string) => Promise<any[]>
        getProjectDetail: (projectId: string) => Promise<any>
      }
      theme: {
        get: () => Promise<"dark" | "light">
        set: (theme: "dark" | "light") => Promise<"dark" | "light">
      }
      app: {
        resetProgress: () => Promise<{ success: boolean }>
        restartToUpdate: () => Promise<void>
        onUpdateDownloaded: (callback: () => void) => void
      }
      window: {
        minimize: () => Promise<void>
        maximize: () => Promise<void>
        unmaximize: () => Promise<void>
        close: () => Promise<void>
        toggleFullScreen: () => Promise<boolean>
        isMaximized: () => Promise<boolean>
        isFullScreen: () => Promise<boolean>
      }
    }
  }
}
