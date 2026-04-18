import React from "react"
import { TaskStep } from "./TaskStep"
import { HintPanel } from "./HintPanel"
import { CompletionScreen } from "./CompletionScreen"
import { MarkdownContent } from "../shared/MarkdownContent"
import type { ProjectFromApi } from "../../stores/useProjectStore"

interface ProjectRendererProps {
  project: ProjectFromApi
  taskCompletion: Record<string, boolean>
  hintsRevealed: Set<string>
  onCompleteTask: (taskId: string) => void
  onRevealHint: (taskId: string) => void
  isProjectComplete: boolean
  onSubmit: () => Promise<number>
  /** Submit (XP + achievements) then navigate to next project or next module. */
  onMarkCompleteAndContinue: () => Promise<void>
  submitResult: { xpEarned: number; leveledUp?: boolean } | null
  submitError?: string | null
  onContinue: () => void
}

export function ProjectRenderer({
  project,
  taskCompletion,
  hintsRevealed,
  onCompleteTask,
  onRevealHint,
  isProjectComplete,
  onSubmit,
  onMarkCompleteAndContinue,
  submitResult,
  submitError,
  onContinue
}: ProjectRendererProps): React.ReactElement {
  const [submitting, setSubmitting] = React.useState(false)

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      await onSubmit()
    } finally {
      setSubmitting(false)
    }
  }

  const handleMarkCompleteAndContinue = async () => {
    setSubmitting(true)
    try {
      await onMarkCompleteAndContinue()
    } finally {
      setSubmitting(false)
    }
  }

  if (submitResult) {
    return (
      <CompletionScreen
        projectTitle={project.title}
        xpEarned={submitResult.xpEarned}
        leveledUp={submitResult.leveledUp}
        onContinue={onContinue}
      />
    )
  }

  return (
    <div className="p-6 max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{project.title}</h1>
        <span className="text-sm text-gray-500 dark:text-gray-400 capitalize">{project.difficulty}</span>
        <span className="text-sm text-xp-gold font-medium ml-2">+{project.xpReward} XP</span>
      </div>

      {project.scenario && (
        <section>
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Scenario</h2>
          <div className="rounded-lg bg-gray-800/50 dark:bg-gray-900/50 p-4 text-gray-300">
            <MarkdownContent content={project.scenario} />
          </div>
        </section>
      )}

      {project.objective && (
        <section>
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Objective</h2>
          <div className="rounded-lg bg-gray-800/50 dark:bg-gray-900/50 p-4 text-gray-300">
            <MarkdownContent content={project.objective} />
          </div>
        </section>
      )}

      <section>
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">Tasks</h2>
        <div className="space-y-3">
          {project.tasks
            .slice()
            .sort((a, b) => a.orderIndex - b.orderIndex)
            .map((task) => (
              <div
                key={task.id}
                className="rounded-lg border border-gray-700 dark:border-gray-600 overflow-hidden"
              >
                <TaskStep
                  index={task.orderIndex}
                  instruction={task.instruction}
                  completed={taskCompletion[task.id] === true}
                  onToggleComplete={() => onCompleteTask(task.id)}
                  checkText={task.checkText}
                />
                {task.hint && (
                  <div className="px-4 pb-3">
                    <HintPanel
                      hint={task.hint}
                      revealed={hintsRevealed.has(task.id)}
                      onReveal={() => onRevealHint(task.id)}
                    />
                  </div>
                )}
              </div>
            ))}
        </div>
      </section>

      <div className="pt-4">
        {submitError && (
          <p className="text-red-500 dark:text-red-400 mb-2">{submitError}</p>
        )}
        <button
          type="button"
          onClick={handleMarkCompleteAndContinue}
          disabled={submitting}
          className="btn-primary px-6 py-3 text-lg"
        >
          {submitting ? "Submitting…" : "Mark complete and continue"}
        </button>
      </div>
    </div>
  )
}
