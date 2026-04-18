export const APP_NAME = "DevOps Odyssey"
export const APP_VERSION = "1.0.0"

export const DIFFICULTY_COLORS = {
  easy: "text-green-500 bg-green-500/10 border-green-500/20",
  medium: "text-yellow-500 bg-yellow-500/10 border-yellow-500/20",
  hard: "text-orange-500 bg-orange-500/10 border-orange-500/20",
  expert: "text-red-500 bg-red-500/10 border-red-500/20"
} as const

export const DIFFICULTY_LABELS = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
  expert: "Expert"
} as const

export const LEVEL_TITLES: Record<number, string> = {
  1: "Script Kiddie",
  2: "Terminal Novice",
  3: "Git Initiate",
  4: "Container Cadet",
  5: "Pipeline Apprentice",
  6: "Server Wrangler",
  7: "Automation Artisan",
  8: "Cloud Navigator",
  9: "Infrastructure Architect",
  10: "DevOps Warrior",
  11: "Kubernetes Commander",
  12: "SRE Specialist",
  13: "Platform Engineer",
  14: "DevOps Sage",
  15: "Cloud Sovereign",
  16: "Infrastructure Overlord",
  17: "Automation Grandmaster",
  18: "DevOps Legend",
  19: "Site Reliability Titan",
  20: "DevOps Odyssey Master"
}

export const MODULE_ICONS: Record<string, string> = {
  "basic-programming": "\u{1F4BB}",
  "bash-powershell": "\u{1F5A5}",
  "version-control": "\u{1F500}",
  "provisioning": "\u{1F3D7}",
  "configuration-management": "\u{1F527}",
  "secrets-management": "\u{1F510}",
  "monitoring": "\u{1F4CA}",
  "logging": "\u{1F4DD}",
  "ci-cd": "\u{1F504}"
}
