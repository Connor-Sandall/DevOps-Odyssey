import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import {
  preprocessForMarkdown,
  tokenizeInline,
  MarkdownContent,
  renderInlineWithCode
} from "./MarkdownContent"

describe("preprocessForMarkdown", () => {
  it("converts `hello.py` to <code> so no backticks appear in output", () => {
    const out = preprocessForMarkdown("Run `hello.py`.")
    expect(out).not.toContain("`hello.py`")
    expect(out).toContain("<code>")
    expect(out).toContain("hello.py")
    expect(out).toContain("</code>")
  })

  it("converts [[c]]hello.py[[/c]] to <code>", () => {
    const out = preprocessForMarkdown("Run [[c]]hello.py[[/c]].")
    expect(out).not.toContain("[[c]]")
    expect(out).toContain("<code>hello.py</code>")
  })

  it("keeps fenced blocks intact and does not convert backticks inside them", () => {
    const content = "Use this:\n```py\nprint(`x`)\n```\nDone."
    const out = preprocessForMarkdown(content)
    expect(out).toContain("```")
    expect(out).toContain("print(`x`)")
    expect(out).toMatch(/```[\s\S]*?```/)
  })

  it("handles mixed inline and fenced: inline becomes <code>, fences stay blocks", () => {
    const content = "Run `app.js` and then:\n```bash\nnpm start\n```"
    const out = preprocessForMarkdown(content)
    expect(out).toContain("<code>app.js</code>")
    expect(out).not.toMatch(/`app\.js`/)
    expect(out).toContain("```bash")
    expect(out).toContain("npm start")
    expect(out).toContain("```")
  })

  it("handles multiple inline code spans", () => {
    const content = "See `a`, `b`, and `c`."
    const out = preprocessForMarkdown(content)
    expect(out).not.toContain("`a`")
    expect(out).not.toContain("`b`")
    expect(out).not.toContain("`c`")
    expect(out).toContain("<code>a</code>")
    expect(out).toContain("<code>b</code>")
    expect(out).toContain("<code>c</code>")
  })

  it("escapes HTML inside code", () => {
    const out = preprocessForMarkdown("Use `foo<script>`.")
    expect(out).toContain("&lt;script&gt;")
    expect(out).not.toContain("<script>")
  })
})

describe("tokenizeInline", () => {
  it("splits backtick inline code into segments", () => {
    const segs = tokenizeInline("Run `hello.py`.")
    expect(segs).toEqual([
      { type: "text", value: "Run " },
      { type: "code", value: "hello.py" },
      { type: "text", value: "." }
    ])
  })

  it("splits [[c]]...[[/c]] into code segments", () => {
    const segs = tokenizeInline("Run [[c]]hello.py[[/c]].")
    expect(segs).toEqual([
      { type: "text", value: "Run " },
      { type: "code", value: "hello.py" },
      { type: "text", value: "." }
    ])
  })

  it("handles multiple inline spans", () => {
    const segs = tokenizeInline("`a` and `b`")
    expect(segs).toEqual([
      { type: "code", value: "a" },
      { type: "text", value: " and " },
      { type: "code", value: "b" }
    ])
  })

  it("does not treat backticks inside fenced blocks as inline", () => {
    const content = "Code:\n```\n`literal`\n```"
    const [str] = content.split("```")
    const segs = tokenizeInline(content)
    const codeSegments = segs.filter((s) => s.type === "code")
    expect(codeSegments).toHaveLength(0)
    const fullText = segs.map((s) => s.value).join("")
    expect(fullText).toContain("`literal`")
  })
})

describe("MarkdownContent", () => {
  it("renders `hello.py` as inline code without showing backticks", () => {
    render(<MarkdownContent content="Run `hello.py`." />)
    const code = screen.getByText("hello.py")
    expect(code.tagName).toBe("CODE")
    expect(screen.getByText(/Run/).parentElement?.textContent).not.toContain("`")
  })

  it("inline code has no backticks in DOM textContent (markdown and [[c]] syntax)", () => {
    const { container } = render(<MarkdownContent content="Run `hello.py`." />)
    const prose = container.querySelector(".prose")
    expect(prose).toBeTruthy()
    expect(prose?.textContent).toContain("hello.py")
    expect(prose?.textContent).not.toContain("`")
  })
  it("[[c]] inline code has no backticks in DOM textContent", () => {
    const { container } = render(<MarkdownContent content="Open [[c]]main.go[[/c]]." />)
    const prose = container.querySelector(".prose")
    expect(prose?.textContent).toContain("main.go")
    expect(prose?.textContent).not.toContain("`")
    expect(prose?.textContent).not.toContain("[[c]]")
  })

  it("renders [[c]]hello.py[[/c]] as inline code", () => {
    render(<MarkdownContent content="Run [[c]]hello.py[[/c]]." />)
    const code = screen.getByText("hello.py")
    expect(code.tagName).toBe("CODE")
  })

  it("renders fenced block as block and inline as code", () => {
    render(
      <MarkdownContent
        content={"Do this: `greet` then:\n```py\nprint(1)\n```"}
      />
    )
    expect(screen.getByText("greet").tagName).toBe("CODE")
    const pre = document.querySelector("pre code")
    expect(pre?.textContent).toContain("print")
    expect(pre?.textContent).toContain("1")
    const container = screen.getByText(/Do this:/).closest("div")
    expect(container?.innerHTML).not.toMatch(/`greet`/)
  })
})

describe("renderInlineWithCode", () => {
  it("renders backtick inline as <code> with no backticks in output", () => {
    const { container } = render(<>{renderInlineWithCode("Run `hello.py`.")}</>)
    const code = container.querySelector("code")
    expect(code).toBeTruthy()
    expect(code?.textContent).toBe("hello.py")
    expect(container.textContent).not.toContain("`")
  })

  it("renders [[c]]...[[/c]] as <code>", () => {
    const { container } = render(<>{renderInlineWithCode("Run [[c]]hello.py[[/c]].")}</>)
    const code = container.querySelector("code")
    expect(code?.textContent).toBe("hello.py")
    expect(container.textContent).not.toContain("[[c]]")
  })
})
