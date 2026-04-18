import { create } from "zustand"

interface StreakState {
  currentStreak: number
  lastActiveDate: string
  lastRewardedStreakMultiple: number
}

interface StreakStoreState {
  streak: StreakState | null
  isLoading: boolean
  fetch: () => Promise<void>
  recordActivity: () => Promise<{ currentStreak: number; bonusXP?: number; message?: string }>
}

export const useStreakStore = create<StreakStoreState>((set, get) => ({
  streak: null,
  isLoading: true,

  fetch: async () => {
    try {
      const streak = await window.api.streak.get()
      set({ streak, isLoading: false })
    } catch {
      set({ isLoading: false })
    }
  },

  recordActivity: async () => {
    const result = await window.api.streak.recordActivity()
    await get().fetch()
    return result
  }
}))

