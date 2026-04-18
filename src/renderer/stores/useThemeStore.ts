import { create } from "zustand"

export type Theme = "dark" | "light" | string

interface ThemeStore {
  theme: string
  isLoading: boolean
  fetchTheme: () => Promise<void>
  setTheme: (theme: Theme) => Promise<void>
  /** Sync store and DOM from an already-persisted value (e.g. after store equip). No API call. */
  setThemeLocal: (theme: string) => void
  toggleTheme: () => Promise<void>
}

function applyTheme(theme: string): void {
  document.documentElement.classList.toggle("dark", theme !== "light")
  document.documentElement.setAttribute("data-theme", theme)
}

export const useThemeStore = create<ThemeStore>((set, get) => ({
  theme: "dark",
  isLoading: true,

  fetchTheme: async () => {
    try {
      const theme = await window.api.theme.get()
      set({ theme, isLoading: false })
      applyTheme(theme)
    } catch {
      set({ isLoading: false })
      applyTheme("dark")
    }
  },

  setTheme: async (theme) => {
    await window.api.theme.set(theme)
    set({ theme })
    applyTheme(theme)
  },

  setThemeLocal: (theme) => {
    set({ theme })
    applyTheme(theme)
  },

  toggleTheme: async () => {
    const current = get().theme
    const next = current === "light" ? "dark" : "light"
    await get().setTheme(next)
  }
}))
