import * as React from "react"
import { LLM_PROMPT_PRESETS, tokenizePromptBpe, type LlmPromptPreset } from "@/data/llm-solver"
import { playMechanicalClick } from "@/lib/audio"

interface LlmTokenizerEmbeddingProps {
  preset: LlmPromptPreset
  onSelectPreset: (id: LlmPromptPreset["id"]) => void
  customPrompt: string
  onCustomPromptChange: (v: string) => void
  activeTokenIdx: number
  onSelectToken: (idx: number) => void
}

const CHIP_STYLES = [
  "bg-orange-100 text-orange-950 border-orange-500 dark:bg-orange-950/60 dark:text-orange-100",
  "bg-sky-100 text-sky-950 border-sky-500 dark:bg-sky-950/60 dark:text-sky-100",
  "bg-emerald-100 text-emerald-950 border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-100",
  "bg-amber-100 text-amber-950 border-amber-500 dark:bg-amber-950/60 dark:text-amber-100",
  "bg-violet-100 text-violet-950 border-violet-500 dark:bg-violet-950/60 dark:text-violet-100",
]

export function LlmTokenizerEmbedding({
  preset,
  onSelectPreset,
  customPrompt,
  onCustomPromptChange,
  activeTokenIdx,
  onSelectToken,
}: LlmTokenizerEmbeddingProps) {
  const chips = React.useMemo(() => tokenizePromptBpe(customPrompt), [customPrompt])
  const safeIdx = Math.min(activeTokenIdx, Math.max(0, chips.length - 1))
  const selected = chips[safeIdx] ?? chips[0]

  // Deterministic pseudo-embedding vector bars from token ID
  const vectorDims = React.useMemo(() => {
    const seed = selected?.id ?? 42
    return Array.from({ length: 12 }).map((_, d) => {
      const val = Math.sin(seed * 0.13 + d * 1.17)
      return Number(val.toFixed(2))
    })
  }, [selected?.id])

  return (
    <div className="space-y-3">
      {/* Preset Pills */}
      <div className="flex flex-wrap gap-1.5">
        {LLM_PROMPT_PRESETS.map((p) => {
          const active = p.id === preset.id && customPrompt === p.prompt
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                playMechanicalClick()
                onSelectPreset(p.id)
                onCustomPromptChange(p.prompt)
                onSelectToken(0)
              }}
              className={`rounded-sm border px-2 py-0.5 font-mono text-[10px] font-bold cursor-pointer ${
                active
                  ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]"
                  : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-secondary)] hover:bg-[var(--tint-sand-orange)]"
              }`}
            >
              {p.label}
            </button>
          )
        })}
      </div>

      {/* Live Custom Prompt Input */}
      <label className="block space-y-1">
        <span className="font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">
          Type Any Prompt to Tokenize (Live BPE Splitter)
        </span>
        <input
          type="text"
          value={customPrompt}
          onChange={(e) => {
            onCustomPromptChange(e.target.value)
            onSelectToken(0)
          }}
          placeholder="Type any sentence or code snippet..."
          className="w-full rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)] px-3 py-1.5 font-mono text-xs text-[var(--ink-primary)] focus:outline-hidden focus:ring-2 focus:ring-[#EC8B53]"
        />
      </label>

      {/* Color-Coded BPE Token Chips */}
      <div className="rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-stage)] p-2.5">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1 font-mono text-[10px]">
          <span className="font-bold text-[var(--ink-primary)]">
            {chips.length} Tokens · {customPrompt.length} Chars ·{" "}
            {(customPrompt.length / Math.max(1, chips.length)).toFixed(1)} ch/tok
          </span>
          <span className="text-[var(--ink-muted)]">Click a token to inspect its embedding &amp; RoPE</span>
        </div>
        <div className="flex min-h-[58px] flex-wrap gap-1.5">
          {chips.map((ch, idx) => (
            <button
              key={`${ch.id}-${idx}`}
              type="button"
              onClick={() => {
                playMechanicalClick()
                onSelectToken(idx)
              }}
              className={`inline-flex flex-col items-start rounded-xs border-[1.5px] px-2 py-0.5 font-mono cursor-pointer transition-transform ${
                CHIP_STYLES[ch.colorIdx]
              } ${idx === safeIdx ? "ring-2 ring-[#1A202C] dark:ring-[#EC8B53] -translate-y-0.5" : ""}`}
            >
              <span className="text-[11px] font-bold whitespace-pre">{ch.text === " " ? "␣" : ch.text}</span>
              <span className="text-[8.5px] opacity-80">#{ch.id}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Embedding Vector Bars + RoPE Rotary Phase Clocks */}
      <div className="grid gap-2.5 sm:grid-cols-2">
        <div className="rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-stage)] p-2.5">
          <div className="mb-1 font-mono text-[9.5px] font-bold text-[var(--ink-primary)]">
            EMBEDDING VECTOR W_E[#{selected?.id ?? 0}] (12 of 4096 dims)
          </div>
          <svg viewBox="0 0 216 86" className="h-[86px] w-full rounded-xs bg-[#161B26]">
            <line x1="6" y1="44" x2="210" y2="44" stroke="#334155" strokeWidth="1" />
            {vectorDims.map((v, d) => {
              const barH = Math.max(3, Math.abs(v) * 32)
              const y = v >= 0 ? 44 - barH : 44
              return (
                <rect
                  key={d}
                  x={10 + d * 16.5}
                  y={y}
                  width={11}
                  height={barH}
                  rx={1}
                  fill={v >= 0 ? "#EC8B53" : "#7DD3FC"}
                />
              )
            })}
            <text x="8" y="81" fill="#94A3B8" fontSize="7" fontFamily="monospace">
              pos m={safeIdx} · token "{selected?.text.trim() || "␣"}"
            </text>
          </svg>
        </div>

        <div className="rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-stage)] p-2.5">
          <div className="mb-1 font-mono text-[9.5px] font-bold text-[var(--ink-primary)]">
            RoPE ROTARY PHASE ANGLES (m · θ_i)
          </div>
          <svg viewBox="0 0 216 86" className="h-[86px] w-full rounded-xs bg-[#161B26]">
            {[0, 1, 2].map((pair) => {
              const cx = 42 + pair * 66
              const cy = 40
              const theta = safeIdx * (0.85 / Math.pow(2.4, pair))
              const x2 = cx + Math.cos(theta) * 20
              const y2 = cy - Math.sin(theta) * 20
              return (
                <g key={pair}>
                  <circle cx={cx} cy={cy} r={22} fill="none" stroke="#334155" strokeWidth="1.5" />
                  <line x1={cx} y1={cy} x2={cx + 20} y2={cy} stroke="#475569" strokeDasharray="2 2" />
                  <line x1={cx} y1={cy} x2={x2} y2={y2} stroke="#EC8B53" strokeWidth="2.2" />
                  <circle cx={x2} cy={y2} r={3} fill="#7DD3FC" />
                  <text x={cx} y="76" textAnchor="middle" fill="#94A3B8" fontSize="7.5" fontFamily="monospace">
                    d{pair}: {(theta * (180 / Math.PI)).toFixed(0)}°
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
