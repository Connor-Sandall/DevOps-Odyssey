/**
 * Migrate markdown inline code from backticks to [[c]]...[[/c]] so the UI
 * can render code without showing backtick characters to the audience.
 *
 * Run from repo root: node scripts/migrate-code-tags.js
 */

const fs = require("fs")
const path = require("path")

const CONTENT_DIR = path.join(__dirname, "..", "content")
const FENCE_PLACEHOLDER = "\u200B\u200B\u200BFENCE\u200B\u200B\u200B"

/**
 * In string s, protect ```...``` blocks, then replace `x` with [[c]]x[[/c]].
 */
function migrateString(s) {
  if (typeof s !== "string") return s
  // Protect fenced blocks: replace ``` with placeholder (we don't care about lang)
  let out = s
  const fences = []
  out = out.replace(/```[\s\S]*?```/g, (match) => {
    fences.push(match)
    return FENCE_PLACEHOLDER
  })
  // Replace inline backtick code: `anything` -> [[c]]anything[[/c]]
  out = out.replace(/`([^`]+)`/g, "[[c]]$1[[/c]]")
  // Restore fenced blocks
  fences.forEach((f) => {
    out = out.replace(FENCE_PLACEHOLDER, f)
  })
  return out
}

function migrateObject(obj, keys) {
  if (!obj || typeof obj !== "object") return
  for (const key of Object.keys(obj)) {
    if (keys.has(key) && typeof obj[key] === "string") {
      obj[key] = migrateString(obj[key])
    } else if (Array.isArray(obj[key])) {
      obj[key].forEach((item) => migrateObject(item, keys))
    } else if (obj[key] && typeof obj[key] === "object") {
      migrateObject(obj[key], keys)
    }
  }
}

const TEXT_KEYS = new Set([
  "instruction",
  "hint",
  "scenario",
  "objective",
  "description",
  "title",
  "content",
  "value",
  "message",
])

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  for (const e of entries) {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) {
      walk(full)
    } else if (e.name.endsWith(".json")) {
      try {
        const raw = fs.readFileSync(full, "utf8")
        const data = JSON.parse(raw)
        migrateObject(data, TEXT_KEYS)
        const newRaw = JSON.stringify(data, null, 2)
        if (newRaw !== raw) {
          fs.writeFileSync(full, newRaw, "utf8")
          console.log("Migrated:", path.relative(CONTENT_DIR, full))
        }
      } catch (err) {
        console.error("Error processing", full, err.message)
      }
    }
  }
}

if (!fs.existsSync(CONTENT_DIR)) {
  console.error("Content dir not found:", CONTENT_DIR)
  process.exit(1)
}
walk(CONTENT_DIR)
console.log("Done.")
