import * as React from "react"
import { Eye, Lock } from "lucide-react"
import type { LlmHeadRole, LlmPromptPreset } from "@/data/llm-solver"
import { playMechanicalClick } from "@/lib/audio"

interface LlmAttentionVisualizerProps {
  preset: LlmPromptPreset
  activeHeads: number
}

const HEAD_ROLES: LlmHeadRole[] = ["syntax", "coreference", "semantic", "induction"]

export function LlmAttentionVisualizer({ preset, activeHeads }: LlmAttentionVisualizerProps) {
  const [headRole, setHeadRole] = React.useState<LlmHeadRole>("coreference")
  const [causalMasked, setCausalMasked] = React.useState(true)
  const [queryIdx, setQueryIdx] = React.useState(preset.tokens.length - 1)
  const [hoverCell, setHoverCell] = React.useState<{ i: number; j: number } | null>(null)

  const head = preset.heads[headRole]
  const n = preset.tokens.length
  const safeQ = Math.min(queryIdx, n - 1)

  const rowWeights = React.useMemo(() => {
    const raw = head.weights[safeQ] ?? []
    if (causalMasked) return raw
    const sym = Array.from({ length: n }).map((_, j) => {
      const a = head.weights[safeQ]?.[j] ?? 0
      const b = head.weights[j]?.[safeQ] ?? 0
      return Math.max(0.05, a + b * 0.65)
    })
    const sum = sym.reduce((x, y) => x + y, 0) || 1
    return sym.map((v) => v / sum)
  }, [head, safeQ, causalMasked, n])

  const inspected = hoverCell
    ? (() => {
        const masked = causalMasked && hoverCell.j > hoverCell.i
        const w = masked ? 0 : head.weights[hoverCell.i]?.[hoverCell.j] ?? 0
        const rawDot = masked ? "-∞" : (Math.log(Math.max(0.01, w)) + 2.8).toFixed(2)
        return `Q="${preset.tokens[hoverCell.i].trim()}" → K="${preset.tokens[hoverCell.j].trim()}" · score=${rawDot} · weight=${masked ? "0% (MASKED)" : `${(w * 100).toFixed(1)}%`}`
      })()
    : `Hover any heatmap cell to inspect its exact Q·Kᵀ/√d_k dot product & causal mask.`

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1">
          {HEAD_ROLES.map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => {
                playMechanicalClick()
                setHeadRole(role)
              }}
              className={`rounded-sm border px-2 py-0.5 font-mono text-[10px] font-bold cursor-pointer ${
                headRole === role
                  ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]"
                  : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-secondary)] hover:bg-[var(--tint-sand-orange)]"
              }`}
            >
              {preset.heads[role].label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            playMechanicalClick()
            setCausalMasked((m) => !m)
          }}
          className={`btn-tactile py-0.5 px-2 font-mono text-[10px] font-bold ${causalMasked ? "btn-tactile-primary" : ""}`}
        >
          {causalMasked ? <Lock className="size-3" /> : <Eye className="size-3" />}
          <span>{causalMasked ? "Causal ON (-∞)" : "Bidirectional"}</span>
        </button>
      </div>

      <p className="font-mono text-[10px] text-[var(--ink-secondary)]">
        <strong>{head.label}</strong> ({activeHeads} heads): {head.description}
      </p>

      {/* Curved Query -> Key Attention Arcs SVG */}
      <div className="rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-stage)] p-2.5">
        <div className="mb-1 flex items-center justify-between font-mono text-[9.5px] text-[var(--ink-muted)]">
          <span>ATTENTION ARCS FROM QUERY "{preset.tokens[safeQ].trim()}"</span>
          <span>Click any token below</span>
        </div>
        <svg viewBox="0 0 420 112" className="h-[112px] w-full rounded-xs bg-[#161B26]">
          {preset.tokens.map((_, kIdx) => {
            const w = rowWeights[kIdx] ?? 0
            if (w < 0.01) return null
            const x1 = 38 + safeQ * 68
            const x2 = 38 + kIdx * 68
            const cy = Math.max(12, 68 - Math.abs(x1 - x2) * 0.19)
            return (
              <path
                key={kIdx}
                d={`M ${x1} 74 Q ${(x1 + x2) / 2} ${cy} ${x2} 74`}
                fill="none"
                stroke={kIdx === safeQ ? "#7DD3FC" : "#EC8B53"}
                strokeWidth={Math.max(1, w * 8.5)}
                strokeOpacity={Math.min(1, 0.25 + w * 0.9)}
              />
            )
          })}
          {preset.tokens.map((tok, idx) => {
            const x = 10 + idx * 68
            const isQ = idx === safeQ
            const w = rowWeights[idx] ?? 0
            return (
              <g key={idx} onClick={() => setQueryIdx(idx)} className="cursor-pointer">
                <rect x={x} y={74} width={56} height={28} rx={3} fill={isQ ? "#EC8B53" : "#1E293B"} stroke={isQ ? "#FFFDF9" : w > 0.2 ? "#EC8B53" : "#475569"} strokeWidth={isQ ? 1.8 : 1} />
                <text x={x + 28} y={87} textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="bold" fill={isQ ? "#1A202C" : "#F8FAFC"}>
                  {tok.trim().slice(0, 8)}
                </text>
                <text x={x + 28} y={97} textAnchor="middle" fontSize="7" fontFamily="monospace" fill={isQ ? "#1A202C" : "#94A3B8"}>
                  {causalMasked && idx > safeQ ? "-∞" : `${Math.round(w * 100)}%`}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Synchronized N×N Causal Attention Heatmap with Hover Score Inspector */}
      <div className="overflow-x-auto rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-stage)] p-2.5">
        <div className="mb-1.5 font-mono text-[9.5px] font-bold text-[var(--ink-primary)]">
          N × N SOFTMAX(QKᵀ / √d_k + M) MATRIX
        </div>
        <div className="grid gap-1 font-mono text-[9px]" style={{ gridTemplateColumns: `58px repeat(${n}, minmax(38px, 1fr))` }}>
          <div />
          {preset.tokens.map((t, j) => (
            <div key={`h-${j}`} className="truncate text-center text-[var(--ink-muted)]">{t.trim()}</div>
          ))}
          {preset.tokens.map((rowTok, i) => (
            <React.Fragment key={`r-${i}`}>
              <button type="button" onClick={() => setQueryIdx(i)} className={`truncate rounded-xs px-1 text-left font-bold cursor-pointer ${i === safeQ ? "bg-[#EC8B53] text-[#1A202C]" : "text-[var(--ink-secondary)]"}`}>
                {rowTok.trim()}
              </button>
              {preset.tokens.map((_, j) => {
                const masked = causalMasked && j > i
                const val = masked ? 0 : head.weights[i]?.[j] ?? 0
                const isHov = hoverCell?.i === i && hoverCell?.j === j
                return (
                  <div
                    key={`c-${i}-${j}`}
                    onMouseEnter={() => setHoverCell({ i, j })}
                    onMouseLeave={() => setHoverCell(null)}
                    className={`flex h-7 items-center justify-center rounded-xs border text-[8.5px] font-bold cursor-crosshair ${
                      isHov ? "ring-2 ring-[#FFFDF9]" : ""
                    } ${masked ? "border-slate-700 bg-slate-900 text-slate-500" : "border-[var(--ink-primary)]/40 text-[#1A202C]"}`}
                    style={masked ? undefined : { backgroundColor: `rgba(236, 139, 83, ${Math.max(0.12, val)})` }}
                  >
                    {masked ? "-∞" : `${Math.round(val * 100)}`}
                  </div>
                )
              })}
            </React.Fragment>
          ))}
        </div>
        <div className="mt-2 rounded-xs border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 font-mono text-[9.5px] text-[var(--ink-primary)]">
          {inspected}
        </div>
      </div>
    </div>
  )
}
