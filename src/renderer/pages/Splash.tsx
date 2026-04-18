import React, { useEffect, useState } from "react"
import { useNavigationStore } from "../stores/useNavigationStore"
import { useUserStore } from "../stores/useUserStore"
import { useThemeStore } from "../stores/useThemeStore"
import { useProgressStore } from "../stores/useProgressStore"
import { useXPStore } from "../stores/useXPStore"
import { useAchievementStore } from "../stores/useAchievementStore"

interface AccountRow {
  id: number
  username: string
  avatar: string
  theme: string
  created_at?: string
}

interface SplashProps {
  onSignedIn: () => void
}

export function Splash({ onSignedIn }: SplashProps): React.ReactElement {
  const [accounts, setAccounts] = useState<AccountRow[]>([])
  const [rememberMe, setRememberMe] = useState(true)
  const [loading, setLoading] = useState(true)
  const [newUsername, setNewUsername] = useState("")
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const navigate = useNavigationStore((s) => s.navigate)
  const fetchProfile = useUserStore((s) => s.fetchProfile)
  const fetchTheme = useThemeStore((s) => s.fetchTheme)
  const fetchAllProgress = useProgressStore((s) => s.fetchAll)
  const fetchResumeState = useProgressStore((s) => s.fetchResumeState)
  const fetchXP = useXPStore((s) => s.fetch)
  const fetchUnlocked = useAchievementStore((s) => s.fetchUnlocked)

  useEffect(() => {
    Promise.all([
      window.api.user.listAccounts(),
      window.api.user.getRememberMe()
    ]).then(([list, remember]) => {
      setAccounts(Array.isArray(list) ? list : [])
      setRememberMe(remember === true)
    }).catch(() => setAccounts([])).finally(() => setLoading(false))
  }, [])

  const handleRememberMeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked
    setRememberMe(checked)
    window.api.user.setRememberMe(checked)
  }

  const handleSignIn = async (userId: number) => {
    setError(null)
    await window.api.user.setCurrentUserId(userId)
    await window.api.user.setRememberMe(rememberMe)
    await Promise.all([
      fetchProfile(),
      fetchTheme(),
      fetchAllProgress(),
      fetchResumeState(),
      fetchXP(),
      fetchUnlocked()
    ])
    onSignedIn()
    navigate({ page: "dashboard" })
  }

  const handleAddAccount = async () => {
    const name = newUsername.trim() || "DevOps Explorer"
    setError(null)
    setAdding(true)
    try {
      const profile = await window.api.user.createAccount({ username: name })
      if (profile?.id) {
        setAccounts((prev) => [...prev, { id: profile.id, username: profile.username, avatar: profile.avatar ?? "default", theme: profile.theme ?? "dark", created_at: profile.created_at }])
        setNewUsername("")
        await handleSignIn(profile.id)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create account")
    } finally {
      setAdding(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <p className="text-gray-500 dark:text-gray-400">Loading…</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-900 p-6">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">DevOps Odyssey</h1>
          <p className="mt-2 text-gray-500 dark:text-gray-400">Sign in to continue your journey</p>
        </div>

        <div className="card p-6 space-y-4">
          {error && (
            <p className="text-sm text-red-500 dark:text-red-400">{error}</p>
          )}
          {accounts.length > 0 ? (
            <>
              <h2 className="text-sm font-medium text-gray-700 dark:text-gray-300">Choose an account</h2>
              <ul className="space-y-2">
                {accounts.map((acc) => (
                  <li key={acc.id}>
                    <button
                      type="button"
                      onClick={() => handleSignIn(acc.id)}
                      className="w-full text-left px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      <span className="font-medium">{acc.username}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400">No accounts yet. Create one below.</p>
          )}

          <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={handleRememberMeChange}
                className="rounded border-gray-300 dark:border-gray-600"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Remember me</span>
            </label>
          </div>
        </div>

        <div className="card p-6 space-y-3">
          <h2 className="text-sm font-medium text-gray-700 dark:text-gray-300">Add account</h2>
          <input
            type="text"
            value={newUsername}
            onChange={(e) => setNewUsername(e.target.value)}
            placeholder="Display name"
            className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          />
          <button
            type="button"
            onClick={handleAddAccount}
            disabled={adding}
            className="w-full btn-primary disabled:opacity-50"
          >
            {adding ? "Creating…" : "Create account & sign in"}
          </button>
        </div>
      </div>
    </div>
  )
}
