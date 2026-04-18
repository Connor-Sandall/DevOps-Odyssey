import { describe, it, expect } from "vitest"

/**
 * Selection logic for "closest" achievement: the one with smallest remaining (target - current) > 0,
 * i.e. highest progress among incomplete. Mirrors main process getClosestAchievements sort.
 */
function selectClosest<T extends { progress: number }>(items: T[]): T | null {
  if (items.length === 0) return null
  const sorted = [...items].sort((a, b) => b.progress - a.progress)
  return sorted[0] ?? null
}

describe("closest achievement selection", () => {
  it("returns null for empty list", () => {
    expect(selectClosest([])).toBeNull()
  })

  it("returns the one with highest progress", () => {
    const items = [
      { id: "a", progress: 0.2 },
      { id: "b", progress: 0.8 },
      { id: "c", progress: 0.5 }
    ]
    expect(selectClosest(items)?.id).toBe("b")
  })

  it("returns single item", () => {
    const items = [{ id: "x", progress: 0.3 }]
    expect(selectClosest(items)?.id).toBe("x")
  })

  it("smallest remaining = highest progress wins", () => {
    const items = [
      { id: "far", progress: 0.1, current: 1, target: 10 },
      { id: "close", progress: 0.9, current: 9, target: 10 }
    ]
    expect(selectClosest(items)?.id).toBe("close")
  })
})
