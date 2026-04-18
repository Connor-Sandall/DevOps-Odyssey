import { describe, it, expect } from "vitest"
import {
  getPageContainerClassName,
  getGridAutofitCardsClassName,
  PAGE_CONTAINER_CLASS,
  GRID_AUTOFIT_CARDS_CLASS,
  CONTENT_MAX_CSS_VAR
} from "./layoutUtils"

describe("layoutUtils", () => {
  it("getPageContainerClassName returns the page container class", () => {
    expect(getPageContainerClassName()).toBe("page-container")
  })

  it("PAGE_CONTAINER_CLASS is the expected value for CSS", () => {
    expect(PAGE_CONTAINER_CLASS).toBe("page-container")
  })

  it("getGridAutofitCardsClassName returns the grid class", () => {
    expect(getGridAutofitCardsClassName()).toBe("grid-autofit-cards")
  })

  it("GRID_AUTOFIT_CARDS_CLASS is the expected value for CSS", () => {
    expect(GRID_AUTOFIT_CARDS_CLASS).toBe("grid-autofit-cards")
  })

  it("CONTENT_MAX_CSS_VAR matches globals.css variable name", () => {
    expect(CONTENT_MAX_CSS_VAR).toBe("--content-max")
  })
})
