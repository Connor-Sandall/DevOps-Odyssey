import Database from "better-sqlite3"
import { readFileSync, existsSync } from "fs"
import { join } from "path"

interface AchievementJson {
  id: string
  title: string
  description: string
  icon: string
  xpBonus: number
  category: string
  criteriaType: string
  criteriaValue: string
}

export function seedAchievementsAndStore(db: Database.Database, contentPath: string): void {
  const achievementsPath = join(contentPath, "achievements.json")

  if (existsSync(achievementsPath)) {
    const data = JSON.parse(readFileSync(achievementsPath, "utf-8")) as AchievementJson[]
    const insert = db.prepare(
      `INSERT OR IGNORE INTO achievements (id, title, description, icon, xp_bonus, category, criteria_type, criteria_value)
       VALUES (@id, @title, @description, @icon, @xp_bonus, @category, @criteria_type, @criteria_value)`
    )
    for (const a of data) {
      insert.run({
        id: a.id,
        title: a.title,
        description: a.description,
        icon: a.icon ?? "trophy",
        xp_bonus: a.xpBonus ?? 0,
        category: a.category ?? "general",
        criteria_type: a.criteriaType,
        criteria_value: String(a.criteriaValue)
      })
    }
  }
}
