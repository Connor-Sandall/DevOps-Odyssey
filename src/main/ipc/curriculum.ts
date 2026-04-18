import { ipcMain } from "electron"
import { IPC_CHANNELS } from "../../shared/ipcChannels"
import { readFileSync, existsSync } from "fs"
import { join } from "path"
import { app } from "electron"

// Curriculum is loaded from JSON files in the content directory
function getContentPath(): string {
  const isDev = !app.isPackaged
  if (isDev) {
    return join(__dirname, "../../content")
  }
  return join(process.resourcesPath, "content")
}

function loadJSON(filePath: string): any {
  if (!existsSync(filePath)) return null
  return JSON.parse(readFileSync(filePath, "utf-8"))
}

export function registerCurriculumIPC(): void {
  ipcMain.handle(IPC_CHANNELS.CURRICULUM.GET_MODULES, () => {
    const contentPath = getContentPath()
    const indexPath = join(contentPath, "modules", "index.json")
    return loadJSON(indexPath) || []
  })

  ipcMain.handle(IPC_CHANNELS.CURRICULUM.GET_SUBTOPICS, (_event, moduleId: string) => {
    const contentPath = getContentPath()
    const modulePath = join(contentPath, "modules", moduleId, "index.json")
    const data = loadJSON(modulePath)
    if (!data || !Array.isArray(data.subtopics)) return data || []
    const modulesDir = join(contentPath, "modules")
    const normalizedSubtopics = data.subtopics.map((sub: { id: string; projects: any[]; [k: string]: any }) => {
      const projects = (sub.projects ?? []).map((proj: any) => {
        if (typeof proj === "string") {
          const pathParts = proj.split("/").filter(Boolean)
          const projectJsonPath = join(modulesDir, ...pathParts, "project.json")
          const projectData = loadJSON(projectJsonPath)
          const slug = pathParts[pathParts.length - 1] ?? proj
          if (projectData) {
            return {
              id: slug,
              title: projectData.title ?? slug,
              difficulty: projectData.difficulty ?? "medium",
              xpReward: projectData.xpReward ?? 100,
              description: projectData.description ?? projectData.scenario ?? ""
            }
          }
          return { id: slug, title: slug, difficulty: "medium", xpReward: 100, description: "" }
        }
        return proj
      })
      return { ...sub, projects }
    })
    return { ...data, subtopics: normalizedSubtopics }
  })

  ipcMain.handle(IPC_CHANNELS.CURRICULUM.GET_PROJECTS, (_event, subtopicId: string) => {
    // subtopicId format: "moduleId/subtopicId" — projects live inside module index.json
    const parts = subtopicId.split("/")
    const [moduleId, subtopicSlug] = parts
    if (!moduleId || !subtopicSlug) return []
    const contentPath = getContentPath()
    const modulePath = join(contentPath, "modules", moduleId, "index.json")
    const moduleData = loadJSON(modulePath)
    if (!moduleData?.subtopics) return []
    const subtopic = moduleData.subtopics.find((s: { id: string }) => s.id === subtopicSlug)
    return subtopic?.projects ?? []
  })

  ipcMain.handle(IPC_CHANNELS.CURRICULUM.GET_PROJECT_DETAIL, (_event, projectId: string) => {
    const contentPath = getContentPath()
    // projectId format: "moduleId/subtopicId/projectId"
    const parts = projectId.split("/")
    const projectPath = join(contentPath, "modules", ...parts, "project.json")
    return loadJSON(projectPath) || null
  })
}
