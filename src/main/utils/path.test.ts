import { describe, it, expect } from "vitest"
import { normalizedPath } from "./path"

describe("normalizedPath", () => {
  it("normalizes backslashes to forward slashes", () => {
    expect(normalizedPath("C:\\Users\\foo\\app")).toBe("c:/users/foo/app")
  })

  it("lowercases the path for case-insensitive comparison", () => {
    expect(normalizedPath("C:\\USERS\\FOO")).toBe("c:/users/foo")
  })

  it("handles mixed and trailing slashes", () => {
    expect(normalizedPath("C:/Users/foo/")).toContain("c:/users/foo")
  })

  it("handles relative paths", () => {
    expect(normalizedPath("..\\content\\modules")).toBe("../content/modules")
  })
})
