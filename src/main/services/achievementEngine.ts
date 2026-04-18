import { getDatabase } from "../database"
import { getCurrentUserId } from "../session"

export interface AchievementCriteria {
  type: string
  value: string
}

export function checkAchievements(): string[] {
  const db = getDatabase()
  const userId = getCurrentUserId()
  if (userId == null) return []

  const unlockedIds = new Set(
    (db.prepare("SELECT achievement_id FROM user_achievements WHERE user_id = ?").all(userId) as any[])
      .map((r: any) => r.achievement_id)
  )

  const allAchievements = db.prepare("SELECT * FROM achievements").all() as any[]
  const newlyUnlocked: string[] = []

  for (const achievement of allAchievements) {
    if (unlockedIds.has(achievement.id)) continue

    if (evaluateCriteria(achievement.criteria_type, achievement.criteria_value, userId)) {
      newlyUnlocked.push(achievement.id)
    }
  }

  return newlyUnlocked
}

function evaluateCriteria(type: string, value: string, userId: number): boolean {
  const db = getDatabase()

  switch (type) {
    case "projects_completed": {
      const count = db.prepare(
        "SELECT COUNT(*) as count FROM user_progress WHERE user_id = ? AND status = 'completed' AND project_id IS NOT NULL"
      ).get(userId) as any
      return (count?.count ?? 0) >= parseInt(value, 10)
    }
    case "modules_completed": {
      const count = db.prepare(
        "SELECT COUNT(DISTINCT module_id) as count FROM user_progress WHERE user_id = ? AND status = 'completed' AND subtopic_id IS NULL AND project_id IS NULL"
      ).get(userId) as any
      return (count?.count ?? 0) >= parseInt(value, 10)
    }
    case "xp_total": {
      const xp = db.prepare("SELECT total_xp FROM user_xp WHERE user_id = ?").get(userId) as any
      return (xp?.total_xp ?? 0) >= parseInt(value, 10)
    }
    case "level_reached": {
      const row = db.prepare("SELECT current_level FROM user_xp WHERE user_id = ?").get(userId) as any
      return (row?.current_level ?? 0) >= parseInt(value, 10)
    }
    case "specific_project": {
      const parts = value.split("/")
      const moduleId = parts[0] ?? ""
      const subtopicId = parts[1] ?? ""
      const projectSlug = parts[2] ?? value
      const progress = db.prepare(
        "SELECT status FROM user_progress WHERE user_id = ? AND module_id = ? AND subtopic_id = ? AND project_id = ? AND status = 'completed'"
      ).get(userId, moduleId, subtopicId, projectSlug)
      return !!progress
    }
    case "getting_started_completed": {
      const progress = db.prepare(
        "SELECT id FROM user_progress WHERE user_id = ? AND module_id = ? AND status = 'completed'"
      ).get(userId, "getting-started")
      return !!progress
    }
    default:
      return false
  }
}

export interface AchievementProgress {
  id: string
  title: string
  icon: string
  description: string
  current: number
  target: number
  progress: number
  label: string
}

export function getClosestAchievements(userId: number, limit: number): AchievementProgress[] {
  const db = getDatabase()
  const unlockedIds = new Set(
    (db.prepare("SELECT achievement_id FROM user_achievements WHERE user_id = ?").all(userId) as any[])
      .map((r: any) => r.achievement_id)
  )
  const all = db.prepare("SELECT * FROM achievements").all() as any[]
  const results: AchievementProgress[] = []

  for (const a of all) {
    if (unlockedIds.has(a.id)) continue
    const p = getProgressForCriteria(a.criteria_type, a.criteria_value, userId)
    if (p) results.push({ id: a.id, title: a.title, icon: a.icon ?? "🏆", description: a.description, ...p })
  }

  results.sort((a, b) => b.progress - a.progress)
  return results.slice(0, limit)
}

function getProgressForCriteria(
  type: string,
  value: string,
  userId: number
): Omit<AchievementProgress, "id" | "title" | "icon" | "description"> | null {
  const db = getDatabase()
  let target = parseInt(value, 10) || 1
  let current = 0
  let label = ""

  switch (type) {
    case "projects_completed": {
      const row = db.prepare(
        "SELECT COUNT(*) as count FROM user_progress WHERE user_id = ? AND status = 'completed' AND project_id IS NOT NULL"
      ).get(userId) as any
      current = row?.count ?? 0
      label = `${current}/${value} projects`
      break
    }
    case "xp_total": {
      const row = db.prepare("SELECT total_xp FROM user_xp WHERE user_id = ?").get(userId) as any
      current = row?.total_xp ?? 0
      label = `${current}/${value} XP`
      break
    }
    case "level_reached": {
      const row = db.prepare("SELECT current_level FROM user_xp WHERE user_id = ?").get(userId) as any
      current = row?.current_level ?? 0
      label = `Level ${current}/${value}`
      break
    }
    case "modules_completed": {
      const row = db.prepare(
        "SELECT COUNT(DISTINCT module_id) as count FROM user_progress WHERE user_id = ? AND status = 'completed' AND subtopic_id IS NULL AND project_id IS NULL"
      ).get(userId) as any
      current = row?.count ?? 0
      label = `${current}/${value} modules`
      break
    }
    case "specific_project":
    case "getting_started_completed":
      label = "Complete the requirement"
      current = 0
      target = 1
      break
    default:
      return null
  }

  const progress = target > 0 ? Math.min(1, current / target) : 0
  return { current, target, progress, label }
}

