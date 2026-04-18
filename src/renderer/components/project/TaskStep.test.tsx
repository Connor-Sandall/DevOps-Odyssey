import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { TaskStep } from "./TaskStep"

describe("TaskStep", () => {
  it("shows instruction and check text when provided", () => {
    render(
      <TaskStep
        index={1}
        instruction="Add a print statement."
        completed={false}
        onToggleComplete={() => {}}
        checkText="You're done when running the script prints 'Hello, World!' to the terminal."
      />
    )
    expect(screen.getByText(/Add a print statement/)).toBeInTheDocument()
    expect(screen.getByText("Check")).toBeInTheDocument()
    expect(screen.getByText(/You're done when running the script prints/)).toBeInTheDocument()
  })

  it("does not show Check section when checkText is missing", () => {
    render(
      <TaskStep
        index={1}
        instruction="Do something"
        completed={false}
        checkText={undefined}
      />
    )
    expect(screen.queryByText("Check")).not.toBeInTheDocument()
  })

  it("shows completed state with green border", () => {
    const { container } = render(
      <TaskStep index={1} instruction="Done" completed={true} checkText="All good." />
    )
    const wrapper = container.firstElementChild
    expect(wrapper?.className).toContain("border-green-500")
  })
})
