import { create } from "zustand"

export interface UserProfile {
  id: number
  username: string
  avatar: string
  theme: string
  created_at?: string
  equipped_banner_id?: string | null
  equipped_sound_pack_id?: string | null
}

interface UserStore {
  profile: UserProfile | null
  isLoading: boolean
  fetchProfile: () => Promise<void>
  updateProfile: (data: Partial<UserProfile>) => Promise<void>
}

export const useUserStore = create<UserStore>((set, get) => ({
  profile: null,
  isLoading: true,

  fetchProfile: async () => {
    try {
      const profile = await window.api.user.getProfile()
      set({ profile, isLoading: false })
    } catch {
      set({ isLoading: false })
    }
  },

  updateProfile: async (data) => {
    const updated = await window.api.user.updateProfile(data)
    set({ profile: updated })
  }
}))
