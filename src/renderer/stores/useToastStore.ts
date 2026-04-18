import { create } from "zustand"

interface ToastItem {
  id: number
  message: string
  expiresAt: number
}

interface ToastStoreState {
  toasts: ToastItem[]
  show: (message: string, durationMs?: number) => void
  remove: (id: number) => void
  drainExpired: () => void
}

let nextId = 0
const DEFAULT_DURATION = 3500

export const useToastStore = create<ToastStoreState>((set, get) => ({
  toasts: [],

  show: (message: string, durationMs = DEFAULT_DURATION) => {
    const id = ++nextId
    const expiresAt = Date.now() + durationMs
    set((s) => ({ toasts: [...s.toasts, { id, message, expiresAt }] }))
    setTimeout(() => {
      get().remove(id)
    }, durationMs)
  },

  remove: (id: number) => {
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }))
  },

  drainExpired: () => {
    const now = Date.now()
    set((s) => ({ toasts: s.toasts.filter((t) => t.expiresAt > now) }))
  }
}))
