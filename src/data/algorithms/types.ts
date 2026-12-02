export interface AlgorithmLesson {
  id: string
  name: string
  shortName: string
  family: string
  summary: string
  origin: string
  originReference?: { label: string; href: string }
  preconditions: string[]
  invariant: string
  time: string
  space: string
  uses: string[]
  caveats: string[]
  code: string
  trace: { title: string; detail: string }[]
  visual: "binary" | "quick" | "merge" | "bfs" | "dijkstra" | "astar"
}

export type CodeLanguage = "javascript" | "java" | "cpp"

export interface CodeSample {
  language: CodeLanguage
  label: string
  code: string
  /** One-based source lines to emphasize for each trace operation. */
  stepLines: number[][]
}
