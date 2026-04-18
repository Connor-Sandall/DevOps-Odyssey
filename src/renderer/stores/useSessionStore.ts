import { create } from "zustand"

interface SessionStore {
  signedIn: boolean | "loading"
  setSignedIn: (value: boolean) => void
  signOut: () => Promise<void>
}

export const useSessionStore = create<SessionStore>((set) => ({
  signedIn: "loading",
  setSignedIn: (value) => set({ signedIn: value }),

  signOut: async () => {
    await window.api.user.setCurrentUserId(null)
    set({ signedIn: false })
  }
}))
