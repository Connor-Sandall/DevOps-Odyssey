import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import { ProjectRenderer } from "./ProjectRenderer"

const mockOnSubmit = vi.fn()
const mockOnMarkCompleteAndContinue = vi.fn()
const mockOnCompleteTask = vi.fn()
const mockOnRevealHint = vi.fn()
const mockOnContinue = vi.fn()

const defaultProject = {
  id: "mod/sub/proj",
  title: "Test Project",
  difficulty: "easy",
  xpReward: 50,
  scenario: "",
  objective: "",
  tasks: [
    { id: "task-1", orderIndex: 1, instruction: "Do the first thing", checkText: "You should see 'Hello' in the output." },
    { id: "task-2", orderIndex: 2, instruction: "Do the second thing", checkText: "Both lines print correctly." }
  ]
}

describe("ProjectRenderer", () => {
  it("shows project title and tasks", () => {
    render(
      <ProjectRenderer
        project={defaultProject}
        taskCompletion={{}}
        hintsRevealed={new Set()}
        onCompleteTask={mockOnCompleteTask}
        onRevealHint={mockOnRevealHint}
        isProjectComplete={false}
        onSubmit={mockOnSubmit}
        onMarkCompleteAndContinue={mockOnMarkCompleteAndContinue}
        submitResult={null}
        onContinue={mockOnContinue}
      />
    )
    expect(screen.getByText("Test Project")).toBeInTheDocument()
    expect(screen.getByText(/Do the first thing/)).toBeInTheDocument()
  })

  it("always shows Mark complete and continue button", () => {
    render(
      <ProjectRenderer
        project={defaultProject}
        taskCompletion={{}}
        hintsRevealed={new Set()}
        onCompleteTask={mockOnCompleteTask}
        onRevealHint={mockOnRevealHint}
        isProjectComplete={false}
        onSubmit={mockOnSubmit}
        onMarkCompleteAndContinue={mockOnMarkCompleteAndContinue}
        submitResult={null}
        onContinue={mockOnContinue}
      />
    )
    expect(screen.getByRole("button", { name: /mark complete and continue/i })).toBeInTheDocument()
  })

  it("shows CompletionScreen when submitResult is set", () => {
    render(
      <ProjectRenderer
        project={defaultProject}
        taskCompletion={{}}
        hintsRevealed={new Set()}
        onCompleteTask={mockOnCompleteTask}
        onRevealHint={mockOnRevealHint}
        isProjectComplete={false}
        onSubmit={mockOnSubmit}
        onMarkCompleteAndContinue={mockOnMarkCompleteAndContinue}
        submitResult={{ xpEarned: 50 }}
        onContinue={mockOnContinue}
      />
    )
    expect(screen.getByText("Project Complete!")).toBeInTheDocument()
  })
})
