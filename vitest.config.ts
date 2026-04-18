import { defineConfig } from "vitest/config"
import react from "@vitejs/plugin-react"
import { resolve } from "path"

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    include: ["src/renderer/**/*.test.{ts,tsx}", "src/shared/**/*.test.ts", "src/main/**/*.test.ts"],
    setupFiles: ["src/renderer/test/setup.ts"],
    environmentMatch: [{ pattern: "src/main/**", env: "node" }]
  },
  resolve: {
    alias: {
      "@": resolve(__dirname, "src/renderer")
    }
  }
})
