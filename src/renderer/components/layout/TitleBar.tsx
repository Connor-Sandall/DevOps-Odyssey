import React, { useState, useEffect, useCallback } from "react"

function useIsMaximized(): boolean {
  const [isMaximized, setIsMaximized] = useState(false)
  const refresh = useCallback(() => {
    window.api.window.isMaximized().then(setIsMaximized)
  }, [])
  useEffect(() => {
    refresh()
    const onFocus = () => refresh()
    window.addEventListener("focus", onFocus)
    return () => window.removeEventListener("focus", onFocus)
  }, [refresh])
  return isMaximized
}

export function TitleBar(): React.ReactElement {
  const isMaximized = useIsMaximized()

  const handleMinimize = () => window.api.window.minimize()
  const handleMaximizeRestore = () => {
    if (isMaximized) window.api.window.unmaximize()
    else window.api.window.maximize()
  }
  const handleDoubleClick = () => {
    if (isMaximized) window.api.window.unmaximize()
    else window.api.window.maximize()
  }
  const handleFullScreen = () => window.api.window.toggleFullScreen()
  const handleClose = () => window.api.window.close()

  return (
    <div
      className="h-9 bg-[#0f172a] dark:bg-[#0f172a] flex items-center select-none flex-shrink-0 title-bar-drag border-b border-slate-700/30"
      onDoubleClick={handleDoubleClick}
      style={{ WebkitAppRegion: "drag" } as React.CSSProperties}
    >
      <div className="flex items-center gap-2 px-3 text-slate-200 text-sm font-semibold tracking-tight">
        DevOps Odyssey
      </div>

      {/* Spacer to push buttons to the right */}
      <div className="flex-1 min-w-0" />

      {/* Window controls - no-drag so they're clickable */}
      <div
        className="flex items-stretch h-full"
        style={{ WebkitAppRegion: "no-drag" } as React.CSSProperties}
      >
        <button
          type="button"
          onClick={handleMinimize}
          className="w-12 h-full flex items-center justify-center text-slate-400 hover:bg-slate-700/50 hover:text-slate-100 transition-colors"
          aria-label="Minimize"
        >
          <span className="text-lg leading-none font-light">−</span>
        </button>
        <button
          type="button"
          onClick={handleMaximizeRestore}
          className="w-12 h-full flex items-center justify-center text-slate-400 hover:bg-slate-700/50 hover:text-slate-100 transition-colors"
          aria-label={isMaximized ? "Restore" : "Maximize"}
        >
          <span className="text-sm leading-none">
            {isMaximized ? "⧉" : "□"}
          </span>
        </button>
        <button
          type="button"
          onClick={handleFullScreen}
          className="w-12 h-full flex items-center justify-center text-slate-400 hover:bg-slate-700/50 hover:text-slate-100 transition-colors"
          aria-label="Full screen"
        >
          <span className="text-sm">⛶</span>
        </button>
        <button
          type="button"
          onClick={handleClose}
          className="w-12 h-full flex items-center justify-center text-white/80 hover:bg-red-500 hover:text-white transition-colors"
          aria-label="Close"
        >
          <span className="text-lg leading-none">×</span>
        </button>
      </div>
    </div>
  )
}
