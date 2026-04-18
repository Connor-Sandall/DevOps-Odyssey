import { normalize } from "path"

/**
 * Normalize a path for reliable comparison (e.g. to ensure userData is not inside app dir).
 * Uses forward slashes and lowercasing so comparisons work across Windows/Unix.
 */
export function normalizedPath(p: string): string {
  return normalize(p).replace(/\\/g, "/").toLowerCase()
}
