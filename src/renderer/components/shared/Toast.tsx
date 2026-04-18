import React, { useEffect } from "react"
import { useToastStore } from "../../stores/useToastStore"

export function Toast(): React.ReactElement | null {
  const toasts = useToastStore((s) => s.toasts)
  const drainExpired = useToastStore((s) => s.drainExpired)

  useEffect(() => {
    const t = setInterval(drainExpired, 500)
    return () => clearInterval(t)
  }, [drainExpired])

  if (toasts.length === 0) return null

  return (
    <div
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 pointer-events-none"
      role="status"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="px-4 py-2 rounded-lg bg-slate-800/95 dark:bg-slate-900/95 text-white text-sm font-medium shadow-lg border border-slate-600/30 backdrop-blur-sm"
        >
          {t.message}
        </div>
      ))}
    </div>
  )
}
