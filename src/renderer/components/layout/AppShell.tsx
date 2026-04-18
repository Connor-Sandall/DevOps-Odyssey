import React from "react"
import { TitleBar } from "./TitleBar"
import { Sidebar } from "./Sidebar"
import { getPageContainerClassName } from "../../lib/layoutUtils"

export function AppShell({ children }: { children: React.ReactNode }): React.ReactElement {
  return (
    <div className="h-screen flex flex-col bg-gray-100 dark:bg-[#0f172a] app-shell">
      <TitleBar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-auto flex flex-col main-content-panel bg-slate-50/50 dark:bg-slate-900/30">
          <div className={`${getPageContainerClassName()} flex flex-col flex-1 min-h-0`}>
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
