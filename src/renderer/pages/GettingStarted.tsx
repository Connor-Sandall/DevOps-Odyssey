import React, { useState } from "react"
import { useNavigationStore } from "../stores/useNavigationStore"
import { useUserStore } from "../stores/useUserStore"
import { useProgressStore } from "../stores/useProgressStore"
import { useXPStore } from "../stores/useXPStore"
import { useAchievementStore } from "../stores/useAchievementStore"

export function GettingStarted(): React.ReactElement {
  const navigate = useNavigationStore((s) => s.navigate)
  const profile = useUserStore((s) => s.profile)
  const updateProfile = useUserStore((s) => s.updateProfile)
  const updateProgress = useProgressStore((s) => s.updateProgress)
  const fetchAllProgress = useProgressStore((s) => s.fetchAll)
  const fetchXP = useXPStore((s) => s.fetch)
  const pushAchievementPopups = useAchievementStore((s) => s.pushPopups)
  const [username, setUsername] = useState(profile?.username ?? "DevOps Explorer")
  const [saving, setSaving] = useState(false)

  const handleContinue = async () => {
    setSaving(true)
    try {
      await updateProfile({
        username: username.trim() || "DevOps Explorer",
        avatar: profile?.avatar ?? "default",
        theme: (profile?.theme as "dark" | "light") ?? "dark"
      })
      await updateProgress({
        moduleId: "getting-started",
        subtopicId: null,
        projectId: null,
        status: "completed"
      })
      const { triggered } = await window.api.achievements.checkTriggers()
      if (triggered?.length) {
        pushAchievementPopups(triggered.map((t: any) => ({
          id: t.id,
          title: t.title,
          description: t.description,
          icon: t.icon ?? "🏆",
          xp_bonus: t.xp_bonus ?? 0
        })))
      }
      await Promise.all([fetchAllProgress(), fetchXP()])
      navigate({ page: "dashboard" })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Getting Started</h1>
        <p className="text-gray-500 dark:text-gray-400">
          Set up your environment and learn how to use DevOps Odyssey.
        </p>
      </div>

      <section className="card p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">What to install</h2>
        <p className="text-gray-700 dark:text-gray-300 mb-4">
          You’ll write and run code on your own machine. Install these once so you can complete projects.
        </p>
        <ul className="space-y-3 text-gray-700 dark:text-gray-300">
          <li>
            <strong>Python 3</strong> (3.9 or newer) — Used in most early projects. Download from{" "}
            <a href="https://www.python.org/downloads/" target="_blank" rel="noopener noreferrer" className="text-primary-500 hover:underline">python.org</a>.
            On Windows, check “Add Python to PATH” during setup.
          </li>
          <li>
            <strong>Git</strong> — For version control projects later. Download from{" "}
            <a href="https://git-scm.com/downloads" target="_blank" rel="noopener noreferrer" className="text-primary-500 hover:underline">git-scm.com</a>.
          </li>
          <li>
            <strong>A code editor</strong> — Any editor works. Good free options: VS Code, Notepad++, or Thonny (beginner-friendly). You can also use a plain text editor.
          </li>
        </ul>
      </section>

      <section className="card p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">How to work on projects</h2>
        <p className="text-gray-700 dark:text-gray-300 mb-4">
          Each project has a <strong>Project folder</strong> field on the project page. Use it so the app can verify your work (when a project supports it).
        </p>
        <ol className="list-decimal list-inside space-y-2 text-gray-700 dark:text-gray-300">
          <li>Create a folder on your computer for the project (e.g. <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">C:\dev\hello-world</code>).</li>
          <li>Open that folder in your editor and create the files the project asks for.</li>
          <li>Run your code in a terminal from that folder (e.g. <code className="bg-gray-200 dark:bg-gray-700 px-1 rounded">python hello.py</code>).</li>
          <li>In DevOps Odyssey, paste the folder path into <strong>Project folder</strong> and use <strong>Verify</strong> on tasks when available.</li>
          <li>Mark tasks complete and <strong>Submit project</strong> when you’re done to earn XP.</li>
        </ol>
      </section>

      <section className="card p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">What to start with</h2>
        <p className="text-gray-700 dark:text-gray-300 mb-4">
          Go to <strong>Learning Path</strong> in the sidebar and start with <strong>Basic Programming</strong>. The first projects are short and teach Python from zero. After that you’ll move on to scripts, automation, and DevOps tools.
        </p>
        <p className="text-gray-700 dark:text-gray-300">
          Use <strong>Resume</strong> anytime to jump back to the last project you had open.
        </p>
      </section>

      <section className="card p-6">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">Your display name</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
          This name is shown in the app. You can change it later in Settings.
        </p>
        <input
          id="username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="DevOps Explorer"
          className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white mb-4"
        />
        <button
          type="button"
          onClick={handleContinue}
          disabled={saving}
          className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? "Saving…" : "Mark complete & continue to Dashboard"}
        </button>
      </section>
    </div>
  )
}
