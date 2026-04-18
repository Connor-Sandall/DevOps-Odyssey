/**
 * Central layout constants so all pages inherit the same content width and grids.
 * Used by AppShell (page container) and by pages for auto-fill card grids.
 */

/** Class applied to the main content wrapper (max-width, padding). Matches globals.css .page-container */
export const PAGE_CONTAINER_CLASS = "page-container"

/** Class for auto-fill card grids: repeat(auto-fit, minmax(240px, 1fr)). Matches globals.css .grid-autofit-cards */
export const GRID_AUTOFIT_CARDS_CLASS = "grid-autofit-cards"

/** CSS variable name for content max width (set in globals.css :root and .dark) */
export const CONTENT_MAX_CSS_VAR = "--content-max"

/**
 * Returns the class name string for the page container.
 * Used so layout logic can be unit-tested and changed in one place.
 */
export function getPageContainerClassName(): string {
  return PAGE_CONTAINER_CLASS
}

/**
 * Returns the class name string for auto-fill card grids.
 */
export function getGridAutofitCardsClassName(): string {
  return GRID_AUTOFIT_CARDS_CLASS
}
