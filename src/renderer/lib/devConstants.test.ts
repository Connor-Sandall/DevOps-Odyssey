import { describe, it, expect } from "vitest"
import { validateDevCheatCode, getDevMaxXP, DEV_CHEAT_CODE } from "./devConstants"

describe("devConstants", () => {
  describe("validateDevCheatCode", () => {
    it("returns true only for exact match (case-sensitive)", () => {
      expect(validateDevCheatCode("sandallrules")).toBe(true)
    })

    it("returns false for wrong code", () => {
      expect(validateDevCheatCode("wrong")).toBe(false)
      expect(validateDevCheatCode("")).toBe(false)
    })

    it("returns false for case mismatch", () => {
      expect(validateDevCheatCode("Sandallrules")).toBe(false)
      expect(validateDevCheatCode("SANDALLRULES")).toBe(false)
    })
  })

  describe("getDevMaxXP", () => {
    it("returns a safe positive integer", () => {
      const xp = getDevMaxXP()
      expect(Number.isInteger(xp)).toBe(true)
      expect(xp).toBeGreaterThan(0)
      expect(xp).toBeLessThanOrEqual(Number.MAX_SAFE_INTEGER)
    })

    it("returns XP to complete level 20 (totalXPForLevel(21))", () => {
      const xp = getDevMaxXP()
      expect(xp).toBeGreaterThan(10000)
    })
  })

  describe("DEV_CHEAT_CODE", () => {
    it("equals sandallrules", () => {
      expect(DEV_CHEAT_CODE).toBe("sandallrules")
    })
  })
})
