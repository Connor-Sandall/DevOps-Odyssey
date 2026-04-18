import React from "react"
import { useNavigationStore } from "../../stores/useNavigationStore"

export function Breadcrumbs(): React.ReactElement {
  const current = useNavigationStore((s) => s.current)
  const navigate = useNavigationStore((s) => s.navigate)

  const parts: { label: string; onClick?: () => void }[] = [{ label: "Home", onClick: () => navigate({ page: "dashboard" }) }]

  if (current.page === "resume-learning") parts.push({ label: "Resume" })
  else if (current.page === "getting-started") parts.push({ label: "Getting Started" })
  else if (current.page === "learning-path") parts.push({ label: "Learning Path" })
  else if (current.page === "module") {
    parts.push({ label: "Learning Path", onClick: () => navigate({ page: "learning-path" }) })
    parts.push({ label: current.moduleId })
  } else if (current.page === "project") {
    parts.push({ label: "Learning Path", onClick: () => navigate({ page: "learning-path" }) })
    parts.push({ label: current.projectId })
  } else if (current.page === "achievements") parts.push({ label: "Achievements" })
  else if (current.page === "settings") parts.push({ label: "Settings" })

  return (
    <nav
      className="flex items-center gap-2 px-6 py-1.5 text-sm shrink-0 bg-transparent border-b border-slate-200/30 dark:border-slate-600/30"
      aria-label="Breadcrumb"
    >
      {parts.map((p, i) => (
        <span key={i} className="flex items-center gap-2">
          {i > 0 && <span aria-hidden className="text-slate-400 dark:text-slate-500">/</span>}
          {p.onClick ? (
            <button
              type="button"
              onClick={p.onClick}
              className="text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-500/50 rounded px-0.5 -mx-0.5"
            >
              {p.label}
            </button>
          ) : (
            <span className="text-slate-600 dark:text-slate-300 font-medium">{p.label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}
