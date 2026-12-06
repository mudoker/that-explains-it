import * as React from "react"
import { AlertTriangle, CheckCircle2, Gauge } from "lucide-react"
import type { AlgorithmLesson } from "@/data/algorithms/types"
import { MathFormula } from "@/components/ui/math-formula"
import { playFailureWarning, playModeSwitch } from "@/lib/audio"

interface DsaComplexityLabProps {
  lesson: AlgorithmLesson
}

function computeComplexityLatex(visual: AlgorithmLesson["visual"], n: number, isFault: boolean) {
  const logN = Math.max(1, Math.round(Math.log2(n)))
  if (visual === "binary") {
    const ops = isFault ? n : logN
    return {
      symbolic: "T(n) = \\lceil \\log_2(n) \\rceil + 1",
      substituted: isFault
        ? `= {\\color{#DF6347}\\text{Unsorted Array} \\implies O(n) = \\mathbf{${ops.toLocaleString()}\\text{ scans (Invalid!)}}}`
        : `= \\lceil \\log_2({\\color{var(--iso-claude-orange-hover)}${n.toLocaleString()}}) \\rceil + 1 = \\mathbf{${ops + 1}\\text{ comparisons}}`,
    }
  }
  if (visual === "quick") {
    const ops = isFault ? Math.round((n * (n - 1)) / 2) : Math.round(n * Math.log2(n))
    return {
      symbolic: isFault ? "T_{\\text{worst}}(n) = \\frac{n(n - 1)}{2}" : "T_{\\text{avg}}(n) \\approx n \\log_2(n)",
      substituted: isFault
        ? `= \\frac{{\\color{#DF6347}${n.toLocaleString()}} \\cdot {\\color{#DF6347}${(n - 1).toLocaleString()}}}{2} = {\\color{#DF6347}\\mathbf{${ops.toLocaleString()}\\text{ ops (O(n}^2\\text{)!})}}`
        : `= {\\color{var(--iso-claude-orange-hover)}${n.toLocaleString()}} \\cdot {\\color{var(--iso-claude-orange-hover)}${logN}} = \\mathbf{${ops.toLocaleString()}\\text{ comparisons}}`,
    }
  }
  if (visual === "merge") {
    const ops = Math.round(n * Math.log2(n))
    return {
      symbolic: "T(n) = 2T\\!\\left(\\frac{n}{2}\\right) + O(n) = n \\log_2(n)",
      substituted: isFault
        ? `= {\\color{#DF6347}\\text{Aux Buffer OOM: } S(n) = ${n.toLocaleString()}\\text{ slots exceeded!}}`
        : `= {\\color{var(--iso-claude-orange-hover)}${n.toLocaleString()}} \\cdot {\\color{var(--iso-claude-orange-hover)}${logN}} = \\mathbf{${ops.toLocaleString()}\\text{ merges}} \\;\\; (S = ${n.toLocaleString()})`,
    }
  }
  if (visual === "bfs") {
    const edges = Math.round(n * 2.5)
    const ops = isFault ? n * edges : n + edges
    return {
      symbolic: "T(V, E) = O(|V| + |E|)",
      substituted: isFault
        ? `= {\\color{#DF6347}\\text{Missing Visited Set} \\implies \\text{Cycle Loop } > \\mathbf{${ops.toLocaleString()}\\text{ visits!}}}`
        : `= {\\color{var(--iso-claude-orange-hover)}${n.toLocaleString()}} + {\\color{var(--iso-claude-orange-hover)}${edges.toLocaleString()}} = \\mathbf{${ops.toLocaleString()}\\text{ queue ops}}`,
    }
  }
  if (visual === "dijkstra") {
    const edges = Math.round(n * 2.5)
    const ops = Math.round((n + edges) * Math.log2(n))
    return {
      symbolic: "T(V, E) = O\\big((|V| + |E|)\\log_2 |V|\\big)",
      substituted: isFault
        ? `= {\\color{#DF6347}\\text{Negative Edge Weight} \\implies \\text{Settled Node Suboptimal!}}`
        : `= ({\\color{var(--iso-claude-orange-hover)}${n.toLocaleString()}} + {\\color{var(--iso-claude-orange-hover)}${edges.toLocaleString()}}) \\cdot {\\color{var(--iso-claude-orange-hover)}${logN}} = \\mathbf{${ops.toLocaleString()}\\text{ heap ops}}`,
    }
  }
  // A* Search
  const explored = isFault ? n : Math.max(4, Math.round(Math.sqrt(n) * 2.2))
  return {
    symbolic: "f(n) = g(n) + h(n), \\quad h(n) \\le h^*(n)",
    substituted: isFault
      ? `= {\\color{#DF6347}h(n) > h^*(n)\\;(\\text{Inadmissible}) \\implies \\text{Suboptimal Path!}}`
      : `\\text{Grid } N=${n.toLocaleString()} \\implies {\\color{var(--iso-claude-orange-hover)}\\approx ${explored.toLocaleString()}\\text{ nodes expanded}} \\;(\\text{vs } ${n.toLocaleString()})`,
  }
}

export function DsaComplexityLab({ lesson }: DsaComplexityLabProps) {
  const [n, setN] = React.useState(64)
  const [faultActive, setFaultActive] = React.useState(false)

  const eq = computeComplexityLatex(lesson.visual, n, faultActive)

  return (
    <section className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 shadow-[2px_2px_0_var(--ink-primary)]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2.5">
        <div className="flex items-center gap-2">
          <span className="rounded-sm border border-[var(--ink-primary)] bg-[var(--iso-claude-orange)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--ink-primary)]">
            LIVE LAB
          </span>
          <h3 className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wide text-[var(--ink-primary)]">
            <Gauge className="size-4 text-[var(--iso-claude-orange-hover)]" />
            Complexity Scaling & Precondition Stress
          </h3>
        </div>

        {/* 1-Click Normal / Precondition Violation Segmented Bar */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              playModeSwitch()
              setFaultActive(false)
            }}
            className={`btn-tactile py-1 px-2.5 text-[11px] font-mono font-bold ${
              !faultActive ? "btn-tactile-primary" : ""
            }`}
          >
            <CheckCircle2 className="size-3.5" />
            <span>Normal</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playFailureWarning()
              setFaultActive(true)
            }}
            className={`btn-tactile py-1 px-2.5 text-[11px] font-mono font-bold ${
              faultActive ? "btn-tactile-coral" : ""
            }`}
          >
            <AlertTriangle className="size-3.5" />
            <span>Break Precondition</span>
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        {/* Symbolic + Live Parameter-Substituted KaTeX Formula */}
        <div className={`rounded-sm border border-[var(--ink-primary)] p-3 ${faultActive ? "bg-[#FDECEC]" : "bg-[var(--bg-stage)]"}`}>
          <div className="overflow-x-auto text-[14px] text-[var(--ink-primary)]">
            <MathFormula latex={eq.symbolic} displayMode />
          </div>
          <div className="mt-2 overflow-x-auto rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-[13px] text-[var(--ink-primary)]">
            <MathFormula latex={eq.substituted} displayMode />
          </div>
        </div>

        {/* Interactive Input Scale Slider + Fault Consequence */}
        <div className="flex flex-col justify-between gap-2.5 rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] p-3">
          <div>
            <div className="mb-1 flex items-center justify-between font-mono text-xs">
              <span className="font-bold text-[var(--ink-primary)]">Input Size (N / |V|)</span>
              <span className="rounded-xs border border-[var(--ink-primary)] bg-[var(--tint-sand-orange)] px-1.5 py-0.5 font-bold text-[var(--ink-primary)]">
                {n.toLocaleString()} items
              </span>
            </div>
            <input
              type="range"
              min={8}
              max={2048}
              step={8}
              value={n}
              onChange={(e) => setN(Number(e.target.value))}
              className="w-full cursor-pointer accent-[var(--iso-claude-orange)]"
            />
            <div className="flex justify-between font-mono text-[10px] text-stone-500">
              <span>N = 8</span>
              <span>N = 512</span>
              <span>N = 2,048</span>
            </div>
          </div>

          <p className="border-t border-[var(--border-hairline)] pt-2 text-xs leading-5 text-[var(--ink-secondary)]">
            <strong className={faultActive ? "text-[#C53030]" : "text-[var(--iso-claude-orange-hover)]"}>
              {faultActive ? "Precondition Violated: " : "Invariant Guaranteed: "}
            </strong>
            {faultActive ? lesson.caveats[0] ?? lesson.preconditions[0] : lesson.invariant}
          </p>
        </div>
      </div>
    </section>
  )
}
