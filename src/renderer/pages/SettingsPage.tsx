import React, { useState, useRef, useEffect } from "react"
import { useThemeStore } from "../stores/useThemeStore"
import { useUserStore } from "../stores/useUserStore"
import { useSessionStore } from "../stores/useSessionStore"
import { useNavigationStore } from "../stores/useNavigationStore"
import { useProgressStore } from "../stores/useProgressStore"
import { useXPStore } from "../stores/useXPStore"
import { useAchievementStore } from "../stores/useAchievementStore"
import { useToastStore } from "../stores/useToastStore"
import { APP_NAME, APP_VERSION } from "../lib/constants"
import { validateDevCheatCode, getDevMaxXP } from "../lib/devConstants"

const DEV_CHEAT_RESET_MS = 5000

export function SettingsPage(): React.ReactElement {
  const theme = useThemeStore((s) => s.theme)
  const setTheme = useThemeStore((s) => s.setTheme)
  const profile = useUserStore((s) => s.profile)
  const signOut = useSessionStore((s) => s.signOut)
  const navigate = useNavigationStore((s) => s.navigate)
  const fetchAllProgress = useProgressStore((s) => s.fetchAll)
  const fetchResumeState = useProgressStore((s) => s.fetchResumeState)
  const fetchXP = useXPStore((s) => s.fetch)
  const fetchUnlocked = useAchievementStore((s) => s.fetchUnlocked)
  const showToast = useToastStore((s) => s.show)
  const xp = useXPStore((s) => s.xp)
  const [resetConfirm, setResetConfirm] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [resetError, setResetError] = useState<string | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const [darkClickCount, setDarkClickCount] = useState(0)
  const [showSecretInput, setShowSecretInput] = useState(false)
  const secretInputRef = useRef<HTMLInputElement>(null)
  const secretPanelRef = useRef<HTMLDivElement>(null)
  const resetTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const resetDarkCount = () => {
    setDarkClickCount(0)
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current)
      resetTimeoutRef.current = null
    }
  }

  useEffect(() => {
    if (!showSecretInput) return
    secretInputRef.current?.focus()
  }, [showSecretInput])

  useEffect(() => {
    return () => {
      if (resetTimeoutRef.current) clearTimeout(resetTimeoutRef.current)
    }
  }, [])

  useEffect(() => {
    if (!showSecretInput) return
    const handleClickOutside = (e: MouseEvent) => {
      if (secretPanelRef.current && !secretPanelRef.current.contains(e.target as Node)) {
        setShowSecretInput(false)
      }
    }
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowSecretInput(false)
    }
    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [showSecretInput])

  const handleDarkClick = () => {
    setTheme("dark")
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current)
      resetTimeoutRef.current = null
    }
    const next = darkClickCount + 1
    setDarkClickCount(next)
    if (next >= 5) {
      setShowSecretInput(true)
      setDarkClickCount(0)
    } else {
      resetTimeoutRef.current = setTimeout(resetDarkCount, DEV_CHEAT_RESET_MS)
    }
  }

  const handleLightClick = () => {
    setTheme("light")
    resetDarkCount()
  }

  const handleSecretSubmit = async (value: string) => {
    setShowSecretInput(false)
    if (validateDevCheatCode(value)) {
      const currentTotal = xp?.total_xp ?? 0
      const maxXP = getDevMaxXP()
      const delta = Math.max(0, Math.min(Number.MAX_SAFE_INTEGER, maxXP - currentTotal))
      if (delta > 0) {
        await window.api.xp.add(delta, "dev", "cheat")
        await fetchXP()
        showToast("XP updated")
      }
    }
  }

  const handleResetProgress = async () => {
    if (!resetConfirm) {
      setResetConfirm(true)
      return
    }
    setResetting(true)
    setResetError(null)
    try {
      await window.api.app.resetProgress()
      await Promise.all([fetchAllProgress(), fetchResumeState(), fetchXP(), fetchUnlocked()])
      setResetConfirm(false)
      navigate({ page: "dashboard" })
    } catch (e) {
      setResetError(e instanceof Error ? e.message : "Reset failed")
    } finally {
      setResetting(false)
    }
  }

  const cancelReset = () => {
    setResetConfirm(false)
    setResetError(null)
  }

  const handleDeleteAccount = async () => {
    if (!deleteConfirm || !profile?.id) return
    setDeleting(true)
    setDeleteError(null)
    try {
      const result = await window.api.user.deleteAccount(profile.id)
      if (result?.success) {
        await signOut()
      } else {
        setDeleteError(result?.error ?? "Could not delete account")
      }
    } catch (e) {
      setDeleteError(e instanceof Error ? e.message : "Delete failed")
    } finally {
      setDeleting(false)
    }
  }

  const cancelDelete = () => {
    setDeleteConfirm(false)
    setDeleteError(null)
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Settings</h1>

      <section className="card p-4 mb-4">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">Appearance</h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleLightClick}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              theme === "light" ? "btn-primary" : "btn-secondary"
            }`}
          >
            Light
          </button>
          <button
            type="button"
            onClick={handleDarkClick}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              theme === "dark" ? "btn-primary" : "btn-secondary"
            }`}
          >
            Dark
          </button>
        </div>
      </section>

      {showSecretInput && (
        <div
          ref={secretPanelRef}
          className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]"
          role="presentation"
        >
          <div className="card p-3 dark:bg-slate-800/40 dark:backdrop-blur-sm dark:border-slate-600/20 shadow-xl">
            <input
              ref={secretInputRef}
              type="text"
              autoFocus
              autoComplete="off"
              className="w-48 px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 text-gray-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/50"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSecretSubmit((e.target as HTMLInputElement).value)
                  ;(e.target as HTMLInputElement).value = ""
                }
              }}
              aria-hidden
            />
          </div>
        </div>
      )}

      <section className="card p-4 mb-4">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Profile</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
          Logged in as <span className="text-gray-800 dark:text-gray-200">{profile?.username ?? "DevOps Explorer"}</span>
        </p>
        <div className="flex gap-2 flex-wrap">
          <button type="button" onClick={() => signOut()} className="btn-secondary">
            Sign out
          </button>
          {!deleteConfirm ? (
            <button
              type="button"
              onClick={() => setDeleteConfirm(true)}
              className="px-4 py-2 rounded-lg font-medium border border-red-500 text-red-500 hover:bg-red-500/10"
            >
              Delete this account
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleDeleteAccount}
                disabled={deleting}
                className="px-4 py-2 rounded-lg font-medium bg-red-600 hover:bg-red-700 text-white disabled:opacity-50"
              >
                {deleting ? "Deleting…" : "Yes, delete my account"}
              </button>
              <button type="button" onClick={cancelDelete} className="btn-secondary" disabled={deleting}>
                Cancel
              </button>
            </>
          )}
        </div>
        {deleteError && <p className="text-sm text-red-500 dark:text-red-400 mt-2">{deleteError}</p>}
      </section>

      <section className="card p-4 mb-4">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Data</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
          Reset all progress, achievements, and XP. Your profile and username are kept. This cannot be undone.
        </p>
        {resetError && (
          <p className="text-sm text-red-500 dark:text-red-400 mb-2">{resetError}</p>
        )}
        {!resetConfirm ? (
          <button
            type="button"
            onClick={handleResetProgress}
            disabled={resetting}
            className="btn-secondary"
          >
            Reset progress
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleResetProgress}
              disabled={resetting}
              className="px-4 py-2 rounded-lg font-medium bg-red-600 hover:bg-red-700 text-white"
            >
              {resetting ? "Resetting…" : "Yes, reset everything"}
            </button>
            <button type="button" onClick={cancelReset} className="btn-secondary" disabled={resetting}>
              Cancel
            </button>
          </div>
        )}
      </section>

      <section className="card p-4">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">About</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {APP_NAME} · Version {APP_VERSION}
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
          Our job is never going to go away but it will always evolve. You need to evolve with it and to help you, here's this app. It's not perfect and I'm sure it's already outdated as I type this but believe in yourself.
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
          Progress is never linear. Stick with the practice, one project at a time.
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
          -Sandall
        </p>
      </section>
    </div>
  )
}
