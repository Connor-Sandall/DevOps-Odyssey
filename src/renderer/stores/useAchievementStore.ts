import { create } from "zustand"

export interface AchievementUnlocked {
  id: string
  title: string
  description: string
  icon: string
  xp_bonus: number
}

interface AchievementStoreState {
  all: any[]
  unlocked: any[]
  pendingPopups: AchievementUnlocked[]
  fetchAll: () => Promise<void>
  fetchUnlocked: () => Promise<void>
  pushPopups: (achievements: AchievementUnlocked[]) => void
  dismissPopup: () => void
}

export const useAchievementStore = create<AchievementStoreState>((set) => ({
  all: [],
  unlocked: [],
  pendingPopups: [],

  fetchAll: async () => {
    try {
      const all = await window.api.achievements.getAll()
      set({ all })
    } catch {
      set({ all: [] })
    }
  },

  fetchUnlocked: async () => {
    try {
      const unlocked = await window.api.achievements.getUserAchievements()
      set({ unlocked })
    } catch {
      set({ unlocked: [] })
    }
  },

  pushPopups: (achievements) => {
    if (achievements.length === 0) return
    set((s) => ({
      pendingPopups: [...s.pendingPopups, ...achievements]
    }))
  },

  dismissPopup: () => {
    set((s) => ({
      pendingPopups: s.pendingPopups.slice(1)
    }))
  }
}))
