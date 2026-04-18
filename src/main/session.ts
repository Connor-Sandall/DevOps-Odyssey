import { getDatabase } from "./database"

const KEY_CURRENT_USER_ID = "current_user_id"
const KEY_REMEMBER_ME = "remember_me"

/**
 * Call after DB is ready. Clears current_user_id if the referenced user no longer exists
 * (e.g. account was deleted, or DB was copied from another machine). Prevents ghost sessions
 * and ensures packaged builds don't show a stale account when the DB is in a shared location.
 */
export function ensureSessionSafeForPackaging(): void {
  const db = getDatabase()
  const row = db.prepare("SELECT value FROM app_state WHERE key = ?").get(KEY_CURRENT_USER_ID) as { value: string } | undefined
  if (!row?.value) return
  const userId = parseInt(row.value, 10)
  if (Number.isNaN(userId)) {
    db.prepare("DELETE FROM app_state WHERE key = ?").run(KEY_CURRENT_USER_ID)
    return
  }
  const user = db.prepare("SELECT id FROM user_profile WHERE id = ?").get(userId)
  if (!user) {
    db.prepare("DELETE FROM app_state WHERE key = ?").run(KEY_CURRENT_USER_ID)
    db.prepare("INSERT OR REPLACE INTO app_state (key, value) VALUES (?, ?)").run(KEY_REMEMBER_ME, "0")
  }
}

export function getCurrentUserId(): number | null {
  const db = getDatabase()
  const row = db.prepare("SELECT value FROM app_state WHERE key = ?").get(KEY_CURRENT_USER_ID) as { value: string } | undefined
  if (!row?.value) return null
  const id = parseInt(row.value, 10)
  return Number.isNaN(id) ? null : id
}

export function setCurrentUserId(userId: number | null): void {
  const db = getDatabase()
  if (userId === null) {
    db.prepare("DELETE FROM app_state WHERE key = ?").run(KEY_CURRENT_USER_ID)
  } else {
    db.prepare("INSERT OR REPLACE INTO app_state (key, value) VALUES (?, ?)").run(KEY_CURRENT_USER_ID, String(userId))
  }
}

export function getRememberMe(): boolean {
  const db = getDatabase()
  const row = db.prepare("SELECT value FROM app_state WHERE key = ?").get(KEY_REMEMBER_ME) as { value: string } | undefined
  return row?.value === "1"
}

export function setRememberMe(value: boolean): void {
  const db = getDatabase()
  db.prepare("INSERT OR REPLACE INTO app_state (key, value) VALUES (?, ?)").run(KEY_REMEMBER_ME, value ? "1" : "0")
}

