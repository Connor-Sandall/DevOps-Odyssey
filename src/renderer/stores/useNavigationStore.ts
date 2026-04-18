import { create } from "zustand"

export type NavigationState =
  | { page: "dashboard" }
  | { page: "learning-path" }
  | { page: "module"; moduleId: string }
  | { page: "project"; projectId: string }
  | { page: "achievements" }
  | { page: "settings" }
  | { page: "resume-learning" }
  | { page: "getting-started" }

interface NavigationStore {
  current: NavigationState
  history: NavigationState[]
  navigate: (target: NavigationState) => void
  goBack: () => void
}

const defaultState: NavigationState = { page: "dashboard" }

export const useNavigationStore = create<NavigationStore>((set) => ({
  current: defaultState,
  history: [],

  navigate: (target) =>
    set((state) => ({
      current: target,
      history: state.current.page === "dashboard" ? state.history : [state.current, ...state.history].slice(0, 20)
    })),

  goBack: () =>
    set((state) => {
      const [next, ...rest] = state.history
      if (!next) return state
      return { current: next, history: rest }
    })
}))
