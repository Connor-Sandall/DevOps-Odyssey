/**
 * Builds the ordered list of project IDs for a module and returns the next project ID after currentProjectId.
 * Used so Continue after project completion goes to the next project in the learning path.
 */
export interface SubtopicWithProjects {
  id: string
  orderIndex?: number
  projects?: Array<{ id?: string } | string>
}

export interface GetSubtopicsResult {
  subtopics?: SubtopicWithProjects[]
}

export async function getNextProjectIdInModule(
  currentProjectId: string,
  getSubtopics: (moduleId: string) => Promise<GetSubtopicsResult>
): Promise<string | null> {
  const parts = currentProjectId.split("/")
  const moduleId = parts[0]
  if (!moduleId) return null
  try {
    const data = await getSubtopics(moduleId)
    const subtopics = (data?.subtopics ?? []).slice().sort(
      (a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)
    )
    const projectIds: string[] = []
    for (const sub of subtopics) {
      const subId = sub.id
      const projects = sub.projects ?? []
      for (const proj of projects) {
        const slug = typeof proj === "string" ? proj : proj?.id
        if (slug) projectIds.push(`${moduleId}/${subId}/${slug}`)
      }
    }
    const i = projectIds.indexOf(currentProjectId)
    return i >= 0 && i < projectIds.length - 1 ? projectIds[i + 1]! : null
  } catch {
    return null
  }
}

/** Returns the first project ID in the given module (by subtopic/project order). */
export async function getFirstProjectIdInModule(
  moduleId: string,
  getSubtopics: (moduleId: string) => Promise<GetSubtopicsResult>
): Promise<string | null> {
  try {
    const data = await getSubtopics(moduleId)
    const subtopics = (data?.subtopics ?? []).slice().sort(
      (a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)
    )
    for (const sub of subtopics) {
      const projects = sub.projects ?? []
      const first = projects[0]
      const slug = typeof first === "string" ? first : (first as { id?: string })?.id
      if (slug) return `${moduleId}/${sub.id}/${slug}`
    }
    return null
  } catch {
    return null
  }
}

/** Returns the first project ID in the next module after the given moduleId (by orderIndex). */
export async function getFirstProjectIdOfNextModule(
  currentModuleId: string,
  getModules: () => Promise<Array<{ id: string; orderIndex?: number }>>,
  getSubtopics: (moduleId: string) => Promise<GetSubtopicsResult>
): Promise<string | null> {
  try {
    const modules = await getModules()
    const sorted = modules.slice().sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
    const i = sorted.findIndex((m) => m.id === currentModuleId)
    if (i < 0 || i >= sorted.length - 1) return null
    const nextModule = sorted[i + 1]
    if (!nextModule) return null
    return getFirstProjectIdInModule(nextModule.id, getSubtopics)
  } catch {
    return null
  }
}
