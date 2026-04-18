import React from "react"
import { MarkdownContent, renderInlineWithCode } from "../shared/MarkdownContent"

interface TaskStepProps {
  index: number
  instruction: string
  completed: boolean
  onToggleComplete?: () => void
  /** Brief blurb explaining what to look for to know the task is done. */
  checkText?: string | null
}

export function TaskStep({ index, instruction, completed, onToggleComplete, checkText }: TaskStepProps): React.ReactElement {
  const sectionBorderBg = completed ? "border-green-500/30 bg-green-500/5" : "border-transparent"

  return (
    <div className={`p-4 rounded-lg border ${sectionBorderBg}`}>
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={onToggleComplete}
          className={`w-6 h-6 rounded flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
            completed ? "bg-green-500 text-white" : "bg-gray-600 hover:bg-gray-500 text-gray-300"
          }`}
          aria-label={completed ? "Mark incomplete" : "Mark complete"}
        >
          {completed ? "\u{2713}" : index}
        </button>
        <div className={`flex-1 min-w-0 task-instruction ${completed ? "line-through opacity-80" : ""}`}>
          <MarkdownContent content={instruction} className="text-gray-200 dark:text-gray-300" />
          {checkText && (
            <div className="mt-2 p-2 rounded bg-gray-700/50 dark:bg-gray-800/50 border border-gray-600/50">
              <p className="text-xs font-medium text-gray-400 dark:text-gray-400 mb-0.5">Check</p>
              <p className="text-sm text-gray-300 dark:text-gray-300">
                {renderInlineWithCode(checkText)}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
