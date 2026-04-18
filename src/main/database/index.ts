import Database from "better-sqlite3"
import { app } from "electron"
import { homedir } from "os"
import { join, resolve } from "path"
import { normalizedPath } from "../utils/path"
import { SCHEMA } from "./schema"
import { runMigrations } from "./migrations"
import { seedAchievementsAndStore } from "./seed"
import { ensureSessionSafeForPackaging } from "../session"

let db: Database.Database | null = null

export function getDatabase(): Database.Database {
  if (!db) {
    throw new Error("Database not initialized. Call initDatabase() first.")
  }
  return db
}

/** Returns a directory for the database that is never inside the app install so packaged/portable builds never ship with cached accounts. */
function getDatabaseDir(): string {
  const userData = resolve(app.getPath("userData"))
  const userDataNorm = normalizedPath(userData)
  const appDir = app.isPackaged ? normalizedPath(resolve(process.resourcesPath)) : normalizedPath(resolve(__dirname, "..", ".."))
  // If userData is inside the app (e.g. portable build), use a path in the user's home so we never bundle account data
  if (userDataNorm.startsWith(appDir)) {
    return join(homedir(), ".devops-odyssey")
  }
  return userData
}

function getContentPath(): string {
  if (!app.isPackaged) {
    return join(__dirname, "..", "..", "content")
  }
  return join(process.resourcesPath, "content")
}

export function initDatabase(): void {
  const dbPath = join(getDatabaseDir(), "devops-odyssey.db")
  db = new Database(dbPath)

  // Enable WAL mode for better performance
  db.pragma("journal_mode = WAL")
  db.pragma("foreign_keys = ON")

  // Run schema
  db.exec(SCHEMA)

  // Run migrations
  runMigrations(db)

  // Seed default user if none exists
  const user = db.prepare("SELECT id FROM user_profile LIMIT 1").get()
  if (!user) {
    db.prepare("INSERT INTO user_profile (username) VALUES (?)").run("DevOps Explorer")
    db.prepare("INSERT INTO user_xp (user_id, total_xp, current_level) VALUES (1, 0, 1)").run()
    db.prepare("INSERT INTO resume_state (user_id) VALUES (1)").run()
  }

  // Seed achievements and store items from content JSON if tables are empty
  seedAchievementsAndStore(db, getContentPath())

  // Clear stale session if stored user no longer exists (robustness for packaged/portable builds)
  ensureSessionSafeForPackaging()
}
