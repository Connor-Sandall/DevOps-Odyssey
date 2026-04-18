import React from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import rehypeHighlight from "rehype-highlight"
import rehypeRaw from "rehype-raw"

const FENCE_PLACEHOLDER = "\u200B\u200B\u200BFENCE\u200B\u200B\u200B"
const FENCE_REGEX = /```[\s\S]*?```/g

interface MarkdownContentProps {
  content: string
  className?: string
}

/** Escape for safe use inside HTML (e.g. <code>). */
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

/**
 * Protect fenced code blocks by replacing with a placeholder.
 * Returns [replacedString, array of original fence strings in order].
 */
function protectFencedBlocks(text: string): [string, string[]] {
  const fences: string[] = []
  const out = text.replace(FENCE_REGEX, (m) => {
    fences.push(m)
    return FENCE_PLACEHOLDER
  })
  return [out, fences]
}

function restoreFencedBlocks(text: string, fences: string[]): string {
  let out = text
  for (const f of fences) {
    out = out.replace(FENCE_PLACEHOLDER, f)
  }
  return out
}

/**
 * Single preprocessing pipeline so backticks never appear in the UI.
 * 1) Protect fenced ```...``` blocks.
 * 2) Replace inline `code` and [[c]]code[[/c]] with <code>...</code>.
 * 3) Restore fenced blocks.
 * Used by MarkdownContent so ReactMarkdown receives no raw backticks for inline code.
 */
export function preprocessForMarkdown(content: string): string {
  const [withoutFences, fences] = protectFencedBlocks(content)
  let out = withoutFences
    .replace(/`([^`]*)`/g, (_, inner) => "<code>" + escapeHtml(inner) + "</code>")
    .replace(/\[\[c\]\]([\s\S]*?)\[\[\/c\]\]/g, (_, inner) => "<code>" + escapeHtml(inner) + "</code>")
  return restoreFencedBlocks(out, fences)
}

type InlineSegment = { type: "text"; value: string } | { type: "code"; value: string }

/**
 * Replace all placeholders in a substring with the next N fences (mutates fenceIndex).
 */
function restoreFencesInSegment(
  segmentText: string,
  fences: string[],
  fenceIndex: { current: number }
): string {
  let out = segmentText
  while (out.includes(FENCE_PLACEHOLDER) && fenceIndex.current < fences.length) {
    out = out.replace(FENCE_PLACEHOLDER, fences[fenceIndex.current++] ?? FENCE_PLACEHOLDER)
  }
  return out
}

/**
 * Tokenize string into text and inline-code segments (both `x` and [[c]]x[[/c]]).
 * Fenced blocks are protected so backticks inside them are not treated as inline.
 */
export function tokenizeInline(content: string): InlineSegment[] {
  const [str, fences] = protectFencedBlocks(content)
  const segments: InlineSegment[] = []
  let pos = 0
  const fenceIndex = { current: 0 }
  while (pos < str.length) {
    const rest = str.slice(pos)
    const backtickMatch = rest.match(/`([^`]*)`/)
    const tagMatch = rest.match(/\[\[c\]\]([\s\S]*?)\[\[\/c\]\]/)
    const bIdx = backtickMatch ? rest.indexOf(backtickMatch[0]) : -1
    const tIdx = tagMatch ? rest.indexOf(tagMatch[0]) : -1
    let nextRel = -1
    let codeValue: string | null = null
    let matchLen = 0
    if (bIdx >= 0 && (tIdx < 0 || bIdx <= tIdx)) {
      nextRel = bIdx
      codeValue = backtickMatch![1]
      matchLen = backtickMatch![0].length
    } else if (tIdx >= 0) {
      nextRel = tIdx
      codeValue = tagMatch![1]
      matchLen = tagMatch![0].length
    }
    if (nextRel < 0) {
      const tail = restoreFencesInSegment(rest, fences, fenceIndex)
      if (tail) segments.push({ type: "text", value: tail })
      break
    }
    if (nextRel > 0) {
      const textPart = restoreFencesInSegment(rest.slice(0, nextRel), fences, fenceIndex)
      segments.push({ type: "text", value: textPart })
    }
    if (codeValue !== null) {
      segments.push({ type: "code", value: codeValue })
    }
    pos += nextRel + matchLen
  }
  return segments
}

const INLINE_CODE_CLASS = "px-1 py-0.5 rounded bg-gray-700 dark:bg-gray-600 font-mono text-xs"

/** Render text with both `inline` and [[c]]inline[[/c]] as styled <code> (no backticks in UI). */
export function renderInlineWithCode(text: string): React.ReactNode {
  const segments = tokenizeInline(text)
  if (segments.length === 0) return null
  if (segments.length === 1 && segments[0].type === "text") return segments[0].value
  return (
    <>
      {segments.map((s, i) =>
        s.type === "code" ? (
          <code key={i} className={INLINE_CODE_CLASS}>
            {s.value}
          </code>
        ) : (
          <React.Fragment key={i}>{s.value}</React.Fragment>
        )
      )}
    </>
  )
}

/** Central renderer for all rich content (instruction, hint, scenario, objective, etc.). No literal backticks in output. */
export function MarkdownContent({ content, className = "" }: MarkdownContentProps): React.ReactElement {
  const processed = preprocessForMarkdown(content)
  const codeClassName =
    "px-1.5 py-0.5 rounded bg-gray-700 dark:bg-slate-800 text-gray-200 dark:text-gray-300 font-mono text-sm"
  return (
    <div className={`prose prose-invert prose-sm max-w-none dark:prose-invert ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, rehypeHighlight]}
        components={{
          code({ node, className: codeClass, children, ...props }) {
            return (
              <code className={codeClass ?? codeClassName} {...props}>
                {children}
              </code>
            )
          }
        }}
      >
        {processed}
      </ReactMarkdown>
    </div>
  )
}

/** Alias for the shared rich-text component used everywhere. */
export const ContentRichText = MarkdownContent
