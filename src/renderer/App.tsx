import React, { useEffect, useState } from "react"
import { AppShell } from "./components/layout/AppShell"
import { Breadcrumbs } from "./components/layout/Breadcrumbs"
import { AchievementPopup } from "./components/shared/AchievementPopup"
import { Toast } from "./components/shared/Toast"
import { useProgressStore } from "./stores/useProgressStore"
import { useSessionStore } from "./stores/useSessionStore"
import { Dashboard } from "./pages/Dashboard"
import { LearningPath } from "./pages/LearningPath"
import { ModulePage } from "./pages/ModulePage"
import { ProjectPage } from "./pages/ProjectPage"
import { AchievementsPage } from "./pages/AchievementsPage"
import { SettingsPage } from "./pages/SettingsPage"
import { GettingStarted } from "./pages/GettingStarted"
import { Splash } from "./pages/Splash"
import { useNavigationStore } from "./stores/useNavigationStore"
import { useUserStore } from "./stores/useUserStore"
import { useThemeStore } from "./stores/useThemeStore"
import { useXPStore } from "./stores/useXPStore"
import { useStreakStore } from "./stores/useStreakStore"

function ResumeRedirect(): React.ReactElement {
  const navigate = useNavigationStore((s) => s.navigate)
  const resumeState = useProgressStore((s) => s.resumeState)
  React.useEffect(() => {
    if (resumeState?.last_project_id) {
      navigate({ page: "project", projectId: resumeState.last_project_id })
    } else {
      navigate({ page: "dashboard" })
    }
  }, [resumeState?.last_project_id, navigate])
  return (
    <div className="p-6 flex items-center justify-center min-h-[200px]">
      <p className="text-gray-500 dark:text-gray-400">Loading…</p>
    </div>
  )
}

function GettingStartedOrRedirect(): React.ReactElement {
  const entries = useProgressStore((s) => s.entries)
  const navigate = useNavigationStore((s) => s.navigate)
  const completed = entries.some((e: any) => e.module_id === "getting-started" && e.status === "completed")
  React.useEffect(() => {
    if (completed) navigate({ page: "dashboard" })
  }, [completed, navigate])
  if (completed) return <div className="p-6"><p className="text-gray-500 dark:text-gray-400">Redirecting…</p></div>
  return <GettingStarted />
}

function CurrentPage(): React.ReactElement {
  const current = useNavigationStore((s) => s.current)

  switch (current.page) {
    case "resume-learning":
      return <ResumeRedirect />
    case "dashboard":
      return <Dashboard />
    case "learning-path":
      return <LearningPath />
    case "module":
      return <ModulePage moduleId={current.moduleId} />
    case "project":
      return <ProjectPage projectId={current.projectId} />
    case "achievements":
      return <AchievementsPage />
    case "settings":
      return <SettingsPage />
    case "getting-started":
      return <GettingStartedOrRedirect />
    default:
      return <Dashboard />
  }
}

function App(): React.ReactElement {
  const signedIn = useSessionStore((s) => s.signedIn)
  const setSignedIn = useSessionStore((s) => s.setSignedIn)
  const [updateReady, setUpdateReady] = useState(false)

  const fetchProfile = useUserStore((s) => s.fetchProfile)
  const fetchTheme = useThemeStore((s) => s.fetchTheme)
  const fetchAllProgress = useProgressStore((s) => s.fetchAll)
  const fetchResumeState = useProgressStore((s) => s.fetchResumeState)
  const fetchXP = useXPStore((s) => s.fetch)
  const fetchStreak = useStreakStore((s) => s.fetch)

  useEffect(() => {
    window.api.user.getCurrentUserId().then((userId) => {
      useSessionStore.getState().setSignedIn(userId != null)
    })
  }, [])

  useEffect(() => {
    if (typeof window.api?.app?.onUpdateDownloaded === "function") {
      window.api.app.onUpdateDownloaded(() => setUpdateReady(true))
    }
  }, [])

  useEffect(() => {
    if (signedIn !== true) return
    Promise.all([
      fetchProfile(),
      fetchTheme(),
      fetchAllProgress(),
      fetchResumeState(),
      fetchXP(),
      fetchStreak()
    ])
  }, [signedIn, fetchProfile, fetchTheme, fetchAllProgress, fetchResumeState, fetchXP, fetchStreak])

  const handleSignedIn = () => setSignedIn(true)

  if (signedIn === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <p className="text-gray-500 dark:text-gray-400">Loading…</p>
      </div>
    )
  }

  if (signedIn === false) {
    return <Splash onSignedIn={handleSignedIn} />
  }

  return (
    <>
      {updateReady && (
        <div className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-center gap-3 px-4 py-2 bg-teal-600 text-white text-sm font-medium shadow-lg">
          <span>Update ready. Restart to install.</span>
          <button
            type="button"
            onClick={() => window.api.app.restartToUpdate()}
            className="px-3 py-1 rounded bg-white/20 hover:bg-white/30 font-medium"
          >
            Restart now
          </button>
        </div>
      )}
      <AppShell>
        <Breadcrumbs />
        <CurrentPage />
      </AppShell>
      <AchievementPopup />
      <Toast />
    </>
  )
}

export default App
