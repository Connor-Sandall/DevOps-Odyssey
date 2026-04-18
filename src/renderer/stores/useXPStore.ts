import { create } from "zustand"

interface XPState {
  total_xp: number
  current_level: number
}

interface XPStoreState {
  xp: XPState | null
  isLoading: boolean
  fetch: () => Promise<void>
}

export const useXPStore = create<XPStoreState>((set) => ({
  xp: null,
  isLoading: true,

  fetch: async () => {
    try {
      const xp = await window.api.xp.get()
      set({ xp, isLoading: false })
    } catch {
      set({ isLoading: false })
    }
  }
}))
