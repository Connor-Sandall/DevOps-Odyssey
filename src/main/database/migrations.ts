import Database from "better-sqlite3"

export function runMigrations(db: Database.Database): void {
  // Create migrations table if not exists
  db.exec(`
    CREATE TABLE IF NOT EXISTS migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // Add migrations here as the app evolves
  const migrations: { name: string; sql: string; optionalColumn?: { table: string; column: string } }[] = [
    {
      name: "002_app_state_and_accounts",
      sql: `
        CREATE TABLE IF NOT EXISTS app_state (
          key TEXT PRIMARY KEY,
          value TEXT
        );
        INSERT OR IGNORE INTO app_state (key, value) VALUES ('remember_me', '1');
      `
    },
    {
      name: "003_on_the_road_again_achievement",
      sql: `INSERT OR IGNORE INTO achievements (id, title, description, icon, xp_bonus, category, criteria_type, criteria_value)
            VALUES ('on-the-road-again', 'On the Road Again', 'Complete the Getting Started guide', '🛤️', 50, 'milestone', 'getting_started_completed', '1');`
    },
    {
      name: "004_remove_containers_services_orchestration_achievements",
      sql: `
        DELETE FROM user_achievements WHERE achievement_id IN (
          'first-container', 'first-cluster', 'mastery-containers', 'mastery-services', 'mastery-orchestration'
        );
        DELETE FROM achievements WHERE id IN (
          'first-container', 'first-cluster', 'mastery-containers', 'mastery-services', 'mastery-orchestration'
        );
      `
    },
    {
      name: "005_user_streak",
      sql: `
        CREATE TABLE IF NOT EXISTS user_streak (
          user_id INTEGER NOT NULL DEFAULT 1 UNIQUE,
          last_active_date TEXT NOT NULL,
          current_streak INTEGER NOT NULL DEFAULT 0,
          last_rewarded_streak_multiple INTEGER NOT NULL DEFAULT 0,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES user_profile(id)
        );
      `
    },
    {
      name: "006_user_profile_equipped",
      sql: `ALTER TABLE user_profile ADD COLUMN equipped_banner_id TEXT;`,
      optionalColumn: { table: "user_profile", column: "equipped_banner_id" }
    },
    {
      name: "007_user_profile_sound_pack",
      sql: `ALTER TABLE user_profile ADD COLUMN equipped_sound_pack_id TEXT;`,
      optionalColumn: { table: "user_profile", column: "equipped_sound_pack_id" }
    }
  ]

  const applied = new Set(
    db.prepare("SELECT name FROM migrations").all().map((r: any) => r.name)
  )

  for (const migration of migrations) {
    if (applied.has(migration.name)) continue
    const opt = migration.optionalColumn
    if (opt) {
      const info = db.prepare(`PRAGMA table_info(${opt.table})`).all() as { name: string }[]
      if (info.some((c) => c.name === opt.column)) {
        db.prepare("INSERT INTO migrations (name) VALUES (?)").run(migration.name)
        continue
      }
    }
    db.exec(migration.sql)
    db.prepare("INSERT INTO migrations (name) VALUES (?)").run(migration.name)
  }
}
