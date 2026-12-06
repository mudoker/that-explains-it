import * as React from "react"
import { CheckCircle2, HelpCircle, ListOrdered, Scale } from "lucide-react"
import type { AlgorithmLesson } from "@/data/algorithms/types"

interface ComparisonRow {
  name: string
  time: string
  space: string
  bestFor: string
  isCurrent?: boolean
}

interface MiniQuizItem {
  q: string
  options: string[]
  correct: number
  why: string
}

const COMPARISONS: Record<AlgorithmLesson["visual"], ComparisonRow[]> = {
  binary: [
    { name: "Binary Search", time: "O(log n)", space: "O(1)", bestFor: "Sorted random-access arrays", isCurrent: true },
    { name: "Linear Search", time: "O(n)", space: "O(1)", bestFor: "Unsorted or tiny lists" },
    { name: "Hash Table Lookup", time: "O(1) avg", space: "O(n)", bestFor: "Exact-key queries without ordering" },
  ],
  quick: [
    { name: "Quick Sort", time: "O(n log n) avg", space: "O(log n)", bestFor: "Fast in-place cache-friendly sorting", isCurrent: true },
    { name: "Merge Sort", time: "O(n log n) worst", space: "O(n)", bestFor: "Stable sorting & linked lists" },
    { name: "Heap Sort", time: "O(n log n) worst", space: "O(1)", bestFor: "Strict O(1) auxiliary memory" },
  ],
  merge: [
    { name: "Merge Sort", time: "O(n log n) always", space: "O(n)", bestFor: "Guaranteed stability & external sorting", isCurrent: true },
    { name: "Quick Sort", time: "O(n log n) avg", space: "O(log n)", bestFor: "In-place arrays with random pivots" },
    { name: "Timsort", time: "O(n log n)", space: "O(n)", bestFor: "Partially sorted real-world data" },
  ],
  bfs: [
    { name: "Breadth-First Search", time: "O(V + E)", space: "O(V)", bestFor: "Shortest hops in unweighted graphs", isCurrent: true },
    { name: "Depth-First Search", time: "O(V + E)", space: "O(V)", bestFor: "Cycle detection & topological sort" },
    { name: "Dijkstra's Algorithm", time: "O((V+E) log V)", space: "O(V)", bestFor: "Non-negative weighted graphs" },
  ],
  dijkstra: [
    { name: "Dijkstra's Algorithm", time: "O((V+E) log V)", space: "O(V + E)", bestFor: "Non-negative weighted shortest paths", isCurrent: true },
    { name: "A* Search", time: "Heuristic-guided", space: "O(V)", bestFor: "Point-to-point with geometric heuristic" },
    { name: "Bellman–Ford", time: "O(V · E)", space: "O(V)", bestFor: "Graphs allowing negative edge weights" },
  ],
  astar: [
    { name: "A* Search", time: "Heuristic-guided", space: "O(V)", bestFor: "Optimal goal-directed routing", isCurrent: true },
    { name: "Dijkstra's Algorithm", time: "O((V+E) log V)", space: "O(V + E)", bestFor: "All-targets shortest paths (h = 0)" },
    { name: "Greedy Best-First", time: "Fast, non-optimal", space: "O(V)", bestFor: "Quick approximate paths" },
  ],
}

const MINI_QUIZ: Record<AlgorithmLesson["visual"], MiniQuizItem> = {
  binary: {
    q: "Why does Binary Search achieve O(log n) instead of O(n)?",
    options: ["It sorts the array on every step", "Each comparison eliminates half of the remaining range", "It uses a hash table internally"],
    correct: 1,
    why: "Comparing against the midpoint discards either [low..mid] or [mid..high], halving the search space each iteration.",
  },
  quick: {
    q: "What causes Quick Sort to degrade to O(n²) worst-case time?",
    options: ["Choosing the smallest or largest element as pivot repeatedly", "Sorting an array of even length", "Using recursion instead of a loop"],
    correct: 0,
    why: "Unbalanced partitions of size 0 and n−1 force n levels of recursion instead of log₂(n).",
  },
  merge: {
    q: "What is Merge Sort's main trade-off compared to in-place Quick Sort?",
    options: ["It is unstable on equal keys", "It requires O(n) extra auxiliary buffer space", "It fails on already-sorted inputs"],
    correct: 1,
    why: "Standard top-down Merge Sort allocates a temporary array of size n to merge sorted halves cleanly while guaranteeing O(n log n) stability.",
  },
  bfs: {
    q: "Why does BFS use a FIFO Queue instead of a LIFO Stack?",
    options: ["To explore all nodes at distance d before distance d+1", "To save memory on deep trees", "To handle negative edge weights"],
    correct: 0,
    why: "FIFO order expands vertices layer-by-layer, guaranteeing the first time a node is reached is via the fewest hops.",
  },
  dijkstra: {
    q: "When does Dijkstra's settle-once guarantee break?",
    options: ["When the graph contains cycles", "When any edge has a negative weight", "When the graph is disconnected"],
    correct: 1,
    why: "A negative edge encountered later could reduce an already-settled vertex's distance; use Bellman–Ford for negative weights.",
  },
  astar: {
    q: "What property must heuristic h(n) satisfy for A* to guarantee an optimal path?",
    options: ["Admissible: h(n) never overestimates the true remaining cost", "h(n) must always be greater than g(n)", "h(n) must equal 0 for all nodes"],
    correct: 0,
    why: "An admissible heuristic never overestimates true cost to the goal, preventing A* from overlooking a cheaper path.",
  },
}

interface DsaDeepDiveFooterProps {
  lesson: AlgorithmLesson
  shownStep: number
  onSelectStep: (step: number) => void
}

export function DsaDeepDiveFooter({ lesson, shownStep, onSelectStep }: DsaDeepDiveFooterProps) {
  const [selectedAns, setSelectedAns] = React.useState<number | null>(null)

  const rows = COMPARISONS[lesson.visual]
  const quiz = MINI_QUIZ[lesson.visual]

  return (
    <div className="grid gap-4 xl:grid-cols-[1.15fr_1fr]">
      {/* Left: Clickable Full Step-by-Step Trace Log */}
      <section className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 shadow-[2px_2px_0_var(--ink-primary)]">
        <div className="mb-2.5 flex items-center justify-between border-b border-[var(--border-hairline)] pb-2">
          <h3 className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wide text-[var(--ink-primary)]">
            <ListOrdered className="size-4 text-[var(--iso-claude-orange-hover)]" />
            Complete Execution Trace Log
          </h3>
          <span className="font-mono text-[10px] text-stone-500">Click any row to jump</span>
        </div>
        <div className="max-h-60 space-y-1.5 overflow-y-auto pr-1">
          {lesson.trace.map((tr, i) => {
            const active = i === shownStep
            return (
              <button
                key={`${tr.title}-${i}`}
                type="button"
                onClick={() => onSelectStep(i)}
                className={`flex w-full items-start gap-2.5 rounded-sm border px-2.5 py-2 text-left transition-colors cursor-pointer ${
                  active
                    ? "border-[var(--ink-primary)] bg-[var(--tint-sand-orange)] shadow-[1.5px_1.5px_0_var(--iso-claude-orange)]"
                    : "border-[var(--border-hairline)] bg-[var(--bg-stage)] hover:bg-[var(--tint-sand-orange)]/60"
                }`}
              >
                <span className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] font-bold ${active ? "border-[var(--ink-primary)] bg-[var(--iso-claude-orange)] text-[var(--ink-primary)]" : "border-[var(--border-medium)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]"}`}>
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-bold text-[var(--ink-primary)]">{tr.title}</p>
                  <p className="mt-0.5 text-[11px] leading-4 text-slate-600">{tr.detail}</p>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Right: Peer Algorithm Comparison + Quick Concept Check */}
      <div className="flex flex-col gap-4">
        <section className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 shadow-[2px_2px_0_var(--ink-primary)]">
          <h3 className="mb-2.5 flex items-center gap-1.5 border-b border-[var(--border-hairline)] pb-2 font-mono text-xs font-bold uppercase tracking-wide text-[var(--ink-primary)]">
            <Scale className="size-4 text-[var(--iso-claude-orange-hover)]" />
            Algorithm Trade-Off Comparison
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-medium)] font-mono text-[10px] uppercase text-stone-500">
                  <th className="pb-1.5 pr-2">Algorithm</th>
                  <th className="pb-1.5 pr-2">Time</th>
                  <th className="pb-1.5 pr-2">Space</th>
                  <th className="pb-1.5">Best For</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE7DA]">
                {rows.map((r) => (
                  <tr key={r.name} className={r.isCurrent ? "bg-[var(--tint-sand-orange)]/80 font-semibold" : ""}>
                    <td className="py-1.5 pr-2 text-[var(--ink-primary)]">{r.name}</td>
                    <td className="py-1.5 pr-2 font-mono text-[11px] text-[var(--iso-claude-orange-hover)]">{r.time}</td>
                    <td className="py-1.5 pr-2 font-mono text-[11px] text-[var(--ink-secondary)]">{r.space}</td>
                    <td className="py-1.5 text-[11px] text-slate-600">{r.bestFor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 shadow-[2px_2px_0_var(--ink-primary)]">
          <h3 className="mb-2 flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wide text-[var(--ink-primary)]">
            <HelpCircle className="size-4 text-[var(--iso-claude-orange-hover)]" />
            Quick Concept Check
          </h3>
          <p className="mb-2.5 text-xs font-semibold text-[var(--ink-primary)]">{quiz.q}</p>
          <div className="space-y-1.5">
            {quiz.options.map((opt, idx) => {
              const picked = selectedAns === idx
              const isCorrect = idx === quiz.correct
              const style =
                selectedAns === null
                  ? "border-[var(--border-medium)] bg-[var(--bg-stage)] hover:bg-[var(--tint-sand-orange)]"
                  : isCorrect
                    ? "border-[#2F6B36] bg-[#B8DFB0]/70 font-semibold"
                    : picked
                      ? "border-[#C53030] bg-[#FDECEC]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-stage)] opacity-60"
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSelectedAns(idx)}
                  className={`flex w-full items-center gap-2 rounded-sm border px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer ${style}`}
                >
                  <CheckCircle2 className={`size-3.5 shrink-0 ${picked || (selectedAns !== null && isCorrect) ? "text-[var(--ink-primary)]" : "text-[var(--ink-muted)]"}`} />
                  <span>{opt}</span>
                </button>
              )
            })}
          </div>
          {selectedAns !== null && (
            <p className="mt-2 rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2.5 py-1.5 text-[11px] leading-4 text-[var(--ink-secondary)]">
              <strong>{selectedAns === quiz.correct ? "Correct! " : "Not quite — "}</strong>
              {quiz.why}
            </p>
          )}
        </section>
      </div>
    </div>
  )
}
