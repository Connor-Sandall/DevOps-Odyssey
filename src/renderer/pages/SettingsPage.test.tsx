import { describe, it, expect, vi, beforeEach } from "vitest"
import { render, screen, fireEvent, act } from "@testing-library/react"
import { SettingsPage } from "./SettingsPage"

const mockSetTheme = vi.fn()
const mockFetchXP = vi.fn()
const mockShowToast = vi.fn()

vi.mock("../stores/useThemeStore", () => ({
  useThemeStore: (selector: (s: { theme: string; setTheme: (t: string) => void }) => unknown) =>
    selector({ theme: "dark", setTheme: mockSetTheme })
}))
vi.mock("../stores/useXPStore", () => ({
  useXPStore: (selector: (s: { xp: { total_xp: number } | null; fetch: () => Promise<void> }) => unknown) =>
    selector({ xp: { total_xp: 0 }, fetch: mockFetchXP })
}))
vi.mock("../stores/useToastStore", () => ({
  useToastStore: (selector: (s: { show: (msg: string) => void }) => unknown) =>
    selector({ show: mockShowToast })
}))
vi.mock("../stores/useUserStore", () => ({
  useUserStore: () => ({ profile: { id: 1, username: "Test", avatar: "default", theme: "dark" } })
}))
vi.mock("../stores/useSessionStore", () => ({ useSessionStore: () => ({ signOut: vi.fn() }) }))
vi.mock("../stores/useNavigationStore", () => ({ useNavigationStore: () => ({ navigate: vi.fn() }) }))
vi.mock("../stores/useProgressStore", () => ({
  useProgressStore: () => ({ fetchAll: vi.fn(), fetchResumeState: vi.fn() })
}))
vi.mock("../stores/useAchievementStore", () => ({ useAchievementStore: () => ({ fetchUnlocked: vi.fn() }) }))

const mockXpAdd = vi.fn().mockResolvedValue({})
beforeEach(() => {
  vi.clearAllMocks()
  ;(window as any).api = { ...(window as any).api, xp: { add: mockXpAdd } }
})

describe("SettingsPage", () => {
  describe("dev cheat (when DEV)", () => {
    it("clicking Dark 5 times shows secret input", async () => {
      const origDev = (import.meta as any).env?.DEV
      ;(import.meta as any).env = { ...(import.meta as any).env, DEV: true }
      render(<SettingsPage />)
      const darkBtn = screen.getByRole("button", { name: /dark/i })
      expect(darkBtn).toBeInTheDocument()
      for (let i = 0; i < 5; i++) {
        fireEvent.click(darkBtn)
      }
      const input = document.querySelector('input[type="text"]')
      expect(input).toBeInTheDocument()
      ;(import.meta as any).env = { ...(import.meta as any).env, DEV: origDev }
    })

    it("entering sandallrules and Enter calls xp.add with max XP delta", async () => {
      ;(import.meta as any).env = { ...(import.meta as any).env, DEV: true }
      render(<SettingsPage />)
      const darkBtn = screen.getByRole("button", { name: /dark/i })
      for (let i = 0; i < 5; i++) fireEvent.click(darkBtn)
      const input = document.querySelector('input[type="text"]') as HTMLInputElement
      expect(input).toBeInTheDocument()
      fireEvent.change(input, { target: { value: "sandallrules" } })
      fireEvent.keyDown(input, { key: "Enter" })
      expect(mockXpAdd).toHaveBeenCalled()
      const [amount] = mockXpAdd.mock.calls[0]
      expect(amount).toBeGreaterThan(0)
      expect(amount).toBeLessThanOrEqual(Number.MAX_SAFE_INTEGER)
    })

    it("entering wrong code and Enter does not call xp.add", async () => {
      ;(import.meta as any).env = { ...(import.meta as any).env, DEV: true }
      render(<SettingsPage />)
      const darkBtn = screen.getByRole("button", { name: /dark/i })
      for (let i = 0; i < 5; i++) fireEvent.click(darkBtn)
      const input = document.querySelector('input[type="text"]') as HTMLInputElement
      fireEvent.change(input, { target: { value: "wrong" } })
      fireEvent.keyDown(input, { key: "Enter" })
      expect(mockXpAdd).not.toHaveBeenCalled()
    })

    it("clicking Light resets dark click count", async () => {
      ;(import.meta as any).env = { ...(import.meta as any).env, DEV: true }
      render(<SettingsPage />)
      const darkBtn = screen.getByRole("button", { name: /dark/i })
      const lightBtn = screen.getByRole("button", { name: /light/i })
      fireEvent.click(darkBtn)
      fireEvent.click(darkBtn)
      fireEvent.click(lightBtn)
      fireEvent.click(darkBtn)
      fireEvent.click(darkBtn)
      fireEvent.click(darkBtn)
      const input = document.querySelector('input[type="text"]')
      expect(input).not.toBeInTheDocument()
    })

    it("count resets after timeout so 5 fresh clicks are needed again to show input", async () => {
      vi.useFakeTimers()
      ;(import.meta as any).env = { ...(import.meta as any).env, DEV: true }
      render(<SettingsPage />)
      const darkBtn = screen.getByRole("button", { name: /dark/i })
      fireEvent.click(darkBtn)
      fireEvent.click(darkBtn)
      fireEvent.click(darkBtn)
      fireEvent.click(darkBtn)
      await act(async () => {
        vi.advanceTimersByTime(6000)
      })
      expect(document.querySelector('input[type="text"]')).not.toBeInTheDocument()
      fireEvent.click(darkBtn)
      expect(document.querySelector('input[type="text"]')).not.toBeInTheDocument()
      fireEvent.click(darkBtn)
      fireEvent.click(darkBtn)
      fireEvent.click(darkBtn)
      fireEvent.click(darkBtn)
      expect(document.querySelector('input[type="text"]')).toBeInTheDocument()
      vi.useRealTimers()
    })
  })
})
