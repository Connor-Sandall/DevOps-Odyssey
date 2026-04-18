import { describe, it, expect } from "vitest"
import { computeStreakUpdate } from "./streakLogic"

describe("computeStreakUpdate", () => {
  const today = "2025-02-15"

  it("first activity: no last date => streak 1", () => {
    const r = computeStreakUpdate("", 0, 0, today)
    expect(r.newStreak).toBe(1)
    expect(r.shouldAwardBonus).toBe(false)
  })

  it("active today again => streak unchanged", () => {
    const r = computeStreakUpdate(today, 3, 0, today)
    expect(r.newStreak).toBe(3)
    expect(r.shouldAwardBonus).toBe(false)
  })

  it("active yesterday => streak +1", () => {
    const r = computeStreakUpdate("2025-02-14", 2, 0, today)
    expect(r.newStreak).toBe(3)
    expect(r.shouldAwardBonus).toBe(false)
  })

  it("active 2 days ago => streak resets to 1", () => {
    const r = computeStreakUpdate("2025-02-13", 5, 5, today)
    expect(r.newStreak).toBe(1)
    expect(r.shouldAwardBonus).toBe(false)
  })

  it("streak reaches 5 => shouldAwardBonus true when not yet rewarded", () => {
    const r = computeStreakUpdate("2025-02-14", 4, 0, today)
    expect(r.newStreak).toBe(5)
    expect(r.shouldAwardBonus).toBe(true)
  })

  it("streak already 5 and lastRewarded 5 => same day again no bonus", () => {
    const r = computeStreakUpdate(today, 5, 5, today)
    expect(r.newStreak).toBe(5)
    expect(r.shouldAwardBonus).toBe(false)
  })

  it("streak reaches 10 => shouldAwardBonus true when lastRewarded 5", () => {
    const r = computeStreakUpdate("2025-02-14", 9, 5, today)
    expect(r.newStreak).toBe(10)
    expect(r.shouldAwardBonus).toBe(true)
  })

  it("streak 15 with lastRewarded 10 => bonus", () => {
    const r = computeStreakUpdate("2025-02-14", 14, 10, today)
    expect(r.newStreak).toBe(15)
    expect(r.shouldAwardBonus).toBe(true)
  })
})
