const fs = require("fs")
const path = require("path")

const contentDir = path.join(__dirname, "..", "content", "modules")

function findProjectJsonFiles(dir, list = []) {
  if (!fs.existsSync(dir)) return list
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  for (const e of entries) {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) findProjectJsonFiles(full, list)
    else if (e.name === "project.json") list.push(full)
  }
  return list
}

function deriveCheckText(task) {
  const v = task.validation
  if (!v) return "Confirm the step works as described above."
  const desc = (v.description || "").trim()
  if (desc) {
    if (desc.length > 120) return desc.slice(0, 117) + "..."
    return desc
  }
  if (v.type === "manual_check" && v.value) return String(v.value)
  return "Confirm the step works as described above."
}

const files = findProjectJsonFiles(contentDir)
let filesUpdated = 0
let totalTasks = 0
for (const file of files) {
  const raw = fs.readFileSync(file, "utf-8")
  const data = JSON.parse(raw)
  if (!Array.isArray(data.tasks)) continue
  let changed = false
  for (const task of data.tasks) {
    if (task.validation !== undefined) {
      task.checkText = deriveCheckText(task)
      delete task.validation
      changed = true
      totalTasks++
    }
  }
  if (changed) {
    fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n", "utf-8")
    filesUpdated++
  }
}
console.log(`Updated ${filesUpdated} project files, ${totalTasks} tasks with checkText`)
