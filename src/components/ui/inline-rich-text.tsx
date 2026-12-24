import * as React from "react"

const INLINE_TOKEN_RE = /(`[^`]+`|\*\*[^*]+\*\*|\*(?!\s)[^*\n]+?(?<!\s)\*)/g

export function InlineRichText({ text }: { text: string }) {
  const parts: React.ReactNode[] = []
  let lastIndex = 0

  for (const match of text.matchAll(INLINE_TOKEN_RE)) {
    const start = match.index ?? 0
    if (start > lastIndex) {
      parts.push(text.slice(lastIndex, start))
    }

    const token = match[0]
    if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={start}
          className="rounded-xs border border-[var(--border-hairline)] bg-[var(--bg-stage)] px-1 py-0.5 font-mono text-[0.88em] text-[var(--ink-primary)]"
        >
          {token.slice(1, -1)}
        </code>
      )
    } else if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={start} className="font-semibold text-[var(--ink-primary)]">
          {token.slice(2, -2)}
        </strong>
      )
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(
        <em key={start} className="italic">
          {token.slice(1, -1)}
        </em>
      )
    } else {
      parts.push(token)
    }

    lastIndex = start + token.length
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }

  return <>{parts}</>
}
