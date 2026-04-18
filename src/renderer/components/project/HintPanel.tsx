import React from "react"
import { MarkdownContent } from "../shared/MarkdownContent"

interface HintPanelProps {
  hint: string
  revealed: boolean
  onReveal: () => void
}

export function HintPanel({ hint, revealed, onReveal }: HintPanelProps): React.ReactElement {
  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={onReveal}
        className="text-sm text-primary-400 hover:text-primary-300"
      >
        {revealed ? "Hide Hint" : "Show Hint"}
      </button>
      {revealed && (
        <div className="mt-2 p-3 rounded-lg bg-primary-950/50 border border-primary-800 text-sm text-gray-300 hint-content">
          <MarkdownContent content={hint} className="text-gray-300 prose-sm" />
        </div>
      )}
    </div>
  )
}
