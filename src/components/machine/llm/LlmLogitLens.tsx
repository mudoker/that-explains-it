import * as React from "react"
import { Layers } from "lucide-react"
import { playMechanicalClick } from "@/lib/audio"

interface LlmLogitLensProps {
  promptLabel: string
  modelParams: number
}

const LAYER_STAGES = [
  {
    layer: 1,
    name: "L1 · Token & Syntax",
    note: "Captures local word boundaries, punctuation, and part-of-speech cues; output distribution is still broad and generic.",
    guesses: [
      { tok: " the", pct: 18 },
      { tok: " a", pct: 15 },
      { tok: " and", pct: 11 },
      { tok: " floor", pct: 9 },
      { tok: " mat", pct: 6 },
    ],
    experts: [42, 18, 12, 65, 22, 15],
  },
  {
    layer: 24,
    name: "L24 · Entity & Coref",
    note: "Attention heads resolve who ('the cat') is performing the action ('sat on'), pruning implausible grammatical branches.",
    guesses: [
      { tok: " floor", pct: 28 },
      { tok: " mat", pct: 24 },
      { tok: " sofa", pct: 16 },
      { tok: " warm", pct: 12 },
      { tok: " roof", pct: 7 },
    ],
    experts: [24, 78, 52, 20, 61, 18],
  },
  {
    layer: 52,
    name: "L52 · MLP Fact Recall",
    note: "SwiGLU/MoE feed-forward blocks retrieve strong associative priors from pre-training ('cat sat on the' → 'mat').",
    guesses: [
      { tok: " mat", pct: 54 },
      { tok: " warm", pct: 18 },
      { tok: " floor", pct: 11 },
      { tok: " sofa", pct: 8 },
      { tok: " roof", pct: 4 },
    ],
    experts: [15, 86, 30, 12, 91, 44],
  },
  {
    layer: 80,
    name: "L80 · Final LM Head",
    note: "Final RMSNorm + unembedding W_U sharpens confidence into a clean, calibrated probability distribution ready for sampling.",
    guesses: [
      { tok: " mat", pct: 72 },
      { tok: " warm", pct: 12 },
      { tok: " soft", pct: 7 },
      { tok: " roof", pct: 4 },
      { tok: " sofa", pct: 3 },
    ],
    experts: [10, 92, 48, 14, 88, 26],
  },
]

export function LlmLogitLens({ promptLabel, modelParams }: LlmLogitLensProps) {
  const [stageIdx, setStageIdx] = React.useState(2)
  const stage = LAYER_STAGES[stageIdx]

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-[var(--ink-primary)]">
          <Layers className="size-3.5 text-[var(--iso-claude-orange-hover)]" />
          Logit Lens · Hidden Residual Evolution ({promptLabel}, {modelParams}B)
        </span>
      </div>

      {/* Layer Depth Selector Pills */}
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {LAYER_STAGES.map((st, idx) => (
          <button
            key={st.layer}
            type="button"
            onClick={() => {
              playMechanicalClick()
              setStageIdx(idx)
            }}
            className={`rounded-sm border-[1.5px] px-2 py-1.5 text-left font-mono text-[9.5px] font-bold cursor-pointer ${
              idx === stageIdx
                ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C] shadow-[1.5px_1.5px_0_var(--ink-primary)]"
                : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-secondary)] hover:bg-[var(--tint-sand-orange)]"
            }`}
          >
            {st.name}
          </button>
        ))}
      </div>

      <p className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-stage)] px-3 py-2 text-xs leading-relaxed text-[var(--ink-secondary)]">
        <strong className="text-[var(--ink-primary)]">Layer {stage.layer}/80:</strong> {stage.note}
      </p>

      {/* Dual View: Intermediate Top-5 Predictions + MoE Expert Router Activations */}
      <div className="grid gap-2.5 sm:grid-cols-2">
        <div className="rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-stage)] p-2.5">
          <div className="mb-1.5 font-mono text-[9.5px] font-bold text-[var(--ink-primary)]">
            DECODED TOP-5 AT LAYER {stage.layer}
          </div>
          <div className="space-y-1.5 font-mono text-[10px]">
            {stage.guesses.map((g, i) => (
              <div key={g.tok} className="grid grid-cols-[54px_1fr_36px] items-center gap-1.5">
                <span className="truncate rounded-xs border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1 text-center font-bold">
                  {g.tok}
                </span>
                <div className="h-3.5 overflow-hidden rounded-xs bg-[#161B26]">
                  <div
                    className={`h-full transition-all duration-300 ${i === 0 ? "bg-[#EC8B53]" : "bg-sky-400"}`}
                    style={{ width: `${Math.max(4, g.pct)}%` }}
                  />
                </div>
                <span className="text-right font-bold">{g.pct}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-stage)] p-2.5">
          <div className="mb-1.5 font-mono text-[9.5px] font-bold text-[var(--ink-primary)]">
            MoE EXPERT ROUTER GATE (6 Experts)
          </div>
          <svg viewBox="0 0 180 96" className="h-[96px] w-full rounded-xs bg-[#161B26]">
            {stage.experts.map((pct, i) => {
              const barH = Math.max(6, Math.round((pct / 100) * 68))
              const topTwo = pct >= 70
              return (
                <g key={i}>
                  <rect
                    x={12 + i * 26}
                    y={80 - barH}
                    width={18}
                    height={barH}
                    rx={2}
                    fill={topTwo ? "#EC8B53" : "#475569"}
                  />
                  <text x={21 + i * 26} y={91} textAnchor="middle" fontSize="7" fontFamily="monospace" fill="#94A3B8">
                    E{i + 1}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>
      </div>
    </div>
  )
}
