import * as React from "react"
import katex from "katex"
import "katex/dist/katex.min.css"
import { cn } from "@/lib/utils"

interface MathFormulaProps {
  latex: string
  displayMode?: boolean
  className?: string
}

export function MathFormula({ latex, displayMode = true, className }: MathFormulaProps) {
  const html = React.useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        strict: false,
        trust: false,
      })
    } catch {
      return latex
    }
  }, [latex, displayMode])

  return (
    <span
      className={cn(
        "katex-formula inline-block max-w-full overflow-x-auto align-middle",
        displayMode && "block w-full py-1",
        className
      )}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
