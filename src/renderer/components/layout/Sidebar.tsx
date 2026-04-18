import React, { useEffect, useState } from "react"
import { useNavigationStore, type NavigationState } from "../../stores/useNavigationStore"
import { useThemeStore } from "../../stores/useThemeStore"
import { useXPStore } from "../../stores/useXPStore"
import { useProgressStore } from "../../stores/useProgressStore"
import { ThemeToggle } from "../shared/ThemeToggle"
import { XPIndicator } from "../shared/XPIndicator"

const navItems: { page: NavigationState["page"]; label: string }[] = [
  { page: "dashboard", label: "Dashboard" },
  { page: "getting-started", label: "Getting Started" },
  { page: "resume-learning", label: "Resume" },
  { page: "learning-path", label: "Learning Path" },
  { page: "achievements", label: "Achievements" },
  { page: "settings", label: "Settings" }
]

export function Sidebar(): React.ReactElement {
  const current = useNavigationStore((s) => s.current)
  const navigate = useNavigationStore((s) => s.navigate)
  const goBack = useNavigationStore((s) => s.goBack)
  const theme = useThemeStore((s) => s.theme)
  const toggleTheme = useThemeStore((s) => s.toggleTheme)
  const xp = useXPStore((s) => s.xp)
  const entries = useProgressStore((s) => s.entries)
  const [pathExpanded, setPathExpanded] = useState(current.page === "learning-path" || current.page === "module")
  const [modules, setModules] = useState<{ id: string; orderIndex: number; title: string; icon: string; requiredLevel?: number }[]>([])
  useEffect(() => {
    window.api.curriculum.getModules().then((data) => setModules(Array.isArray(data) ? data : []))
  }, [])
  useEffect(() => {
    if (current.page === "learning-path" || current.page === "module") setPathExpanded(true)
  }, [current.page])

  const canGoBack = current.page !== "dashboard" && current.page !== "learning-path"
  const gettingStartedCompleted = entries.some((e: any) => e.module_id === "getting-started" && e.status === "completed")
  const visibleNavItems = navItems.filter((item) => item.page !== "getting-started" || !gettingStartedCompleted)

  return (
    <aside className="w-60 bg-[#0f172a] text-slate-200 flex flex-col shrink-0 border-r border-slate-700/50">
      <div className="p-5 border-b border-slate-700/50">
        <div className="font-bold text-lg text-white tracking-tight">DevOps Odyssey</div>
        <div className="text-xs text-slate-400 mt-0.5">Learn by doing</div>
      </div>
      {canGoBack && (
        <button
          type="button"
          onClick={goBack}
          className="w-full text-left px-4 py-2.5 text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 transition-colors"
        >
          ← Back
        </button>
      )}
      <nav className="flex-1 py-3 overflow-auto">
        {visibleNavItems.map(({ page, label }) => {
          if (page !== "learning-path") {
            const isActive = current.page === page
            return (
              <button
                key={page}
                onClick={() => navigate({ page } as NavigationState)}
                className={`w-full text-left px-4 py-3 text-sm transition-all duration-200 flex items-center gap-3 border-l-2 ${
                  isActive
                    ? "bg-teal-500/10 text-teal-300 border-teal-400"
                    : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                }`}
              >
                {label}
              </button>
            )
          }
          const pathActive = current.page === "learning-path" || current.page === "module"
          return (
            <div key="learning-path">
              <button
                type="button"
                onClick={() => setPathExpanded((e) => !e)}
                className={`w-full text-left px-4 py-3 text-sm transition-all duration-200 flex items-center justify-between border-l-2 ${
                  pathActive
                    ? "bg-teal-500/10 text-teal-300 border-teal-400"
                    : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                }`}
              >
                <span>{label}</span>
                <span className="text-xs text-slate-500">{pathExpanded ? "▼" : "▶"}</span>
              </button>
              {pathExpanded && modules.length > 0 && (
                <div className="pl-4 py-2 border-l border-slate-700/50 ml-4 my-1 space-y-0.5">
                  {modules.sort((a, b) => a.orderIndex - b.orderIndex).map((mod) => {
                    const isActive = current.page === "module" && current.moduleId === mod.id
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => navigate({ page: "module", moduleId: mod.id })}
                        className={`w-full text-left px-3 py-2 text-xs rounded-lg truncate block transition-colors flex items-center gap-2 ${
                          isActive
                            ? "bg-teal-500/15 text-teal-300"
                            : "text-slate-500 hover:text-slate-300 hover:bg-slate-800/40"
                        }`}
                        title={mod.title}
                      >
                        <span className="shrink-0">{mod.icon}</span>
                        <span className="truncate">{mod.title}</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </nav>
      <div className="p-4 border-t border-slate-700/50 space-y-3">
        {xp && (
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between text-sm">
              <XPIndicator
                currentXP={(xp as { levelProgress?: { current: number } })?.levelProgress?.current ?? 0}
                xpForNext={(xp as { levelProgress?: { required: number } })?.levelProgress?.required ?? 500}
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400" aria-label="Projects completed">
              Projects completed: {entries.filter((e: { status: string; project_id?: string }) => e.status === "completed" && e.project_id).length}
            </p>
          </div>
        )}
        <div className="flex justify-end">
          <ThemeToggle isDark={theme === "dark"} onToggle={() => toggleTheme()} />
        </div>
      </div>
    </aside>
  )
}

