export interface StoreItem {
  id: string
  name: string
  description: string
  type: "theme" | "icon" | "banner" | "sound_pack"
  costXP: number
  icon: string
  preview?: string
  owned: boolean
}
