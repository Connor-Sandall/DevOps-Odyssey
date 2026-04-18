import { describe, it, expect } from "vitest"
import { getNextProjectIdInModule } from "./nextProjectId"

describe("getNextProjectIdInModule", () => {
  it("returns next project id when current is not last", async () => {
    const getSubtopics = async () => ({
      subtopics: [
        { id: "hello-python", orderIndex: 0, projects: [{ id: "hello-python" }] },
        { id: "variables", orderIndex: 1, projects: [{ id: "variables-basics" }] }
      ]
    })
    const next = await getNextProjectIdInModule("basic-programming/hello-python/hello-python", getSubtopics)
    expect(next).toBe("basic-programming/variables/variables-basics")
  })

  it("returns null when current is last project in module", async () => {
    const getSubtopics = async () => ({
      subtopics: [{ id: "hello-python", orderIndex: 0, projects: [{ id: "hello-python" }] }]
    })
    const next = await getNextProjectIdInModule("basic-programming/hello-python/hello-python", getSubtopics)
    expect(next).toBeNull()
  })

  it("returns null when moduleId is empty", async () => {
    const getSubtopics = async () => ({ subtopics: [] })
    const next = await getNextProjectIdInModule("", getSubtopics)
    expect(next).toBeNull()
  })

  it("returns null when getSubtopics throws", async () => {
    const getSubtopics = async () => {
      throw new Error("Network error")
    }
    const next = await getNextProjectIdInModule("basic-programming/hello-python/hello-python", getSubtopics)
    expect(next).toBeNull()
  })

  it("orders subtopics by orderIndex and builds ids correctly", async () => {
    const getSubtopics = async () => ({
      subtopics: [
        { id: "second", orderIndex: 1, projects: [{ id: "proj-b" }] },
        { id: "first", orderIndex: 0, projects: [{ id: "proj-a" }] }
      ]
    })
    const next = await getNextProjectIdInModule("mod/first/proj-a", getSubtopics)
    expect(next).toBe("mod/second/proj-b")
  })

  it("handles subtopic with multiple projects", async () => {
    const getSubtopics = async () => ({
      subtopics: [
        {
          id: "topic",
          orderIndex: 0,
          projects: [{ id: "proj-1" }, { id: "proj-2" }]
        }
      ]
    })
    const next1 = await getNextProjectIdInModule("mod/topic/proj-1", getSubtopics)
    expect(next1).toBe("mod/topic/proj-2")
    const next2 = await getNextProjectIdInModule("mod/topic/proj-2", getSubtopics)
    expect(next2).toBeNull()
  })
})
