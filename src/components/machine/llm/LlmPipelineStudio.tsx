import * as React from "react"
import { Sparkles, Binary, Network, Gauge, Layers, GitBranch } from "lucide-react"
import {
  LLM_PROMPT_PRESETS,
  solveLlmInference,
  type LlmPromptPresetId,
} from "@/data/llm-solver"
import { playMechanicalClick } from "@/lib/audio"
import { LlmTokenizerEmbedding } from "./LlmTokenizerEmbedding"
import { LlmAttentionVisualizer } from "./LlmAttentionVisualizer"
import { LlmLogitLens } from "./LlmLogitLens"
import { LlmSamplerAndAutoregress } from "./LlmSamplerAndAutoregress"
import { LlmLifecycleStages } from "./LlmLifecycleStages"

interface LlmPipelineStudioProps {
  inputs: Record<string, number>
  isBroken: boolean
  activeFailureId: string | null
  onInputChange?: (id: string, val: number) => void
}

type StudioTabId = "tokenize" | "attention" | "lens" | "sampler" | "lifecycle"

const PIPELINE_NODES = ["Prompt", "BPE", "Embed+RoPE", "Attention", "MLP/MoE", "KV Cache", "Softmax", "Loop"]

const WORKLOAD_PRESETS: { label: string; vals: Record<string, number> }[] = [
  { label: "Quick Chat 8k", vals: { contextLen: 8, modelParams: 32, temperature: 0.7, activeHeads: 32 } },
  { label: "Codebase 64k", vals: { contextLen: 64, modelParams: 70, temperature: 0.2, activeHeads: 32 } },
  { label: "OOM Stress 128k", vals: { contextLen: 128, modelParams: 100, temperature: 0.7, activeHeads: 64 } },
  { label: "Creative T=1.4", vals: { contextLen: 16, modelParams: 70, temperature: 1.4, activeHeads: 32 } },
]

export function LlmPipelineStudio({
  inputs,
  isBroken,
  activeFailureId,
  onInputChange,
}: LlmPipelineStudioProps) {
  const [tab, setTab] = React.useState<StudioTabId>("tokenize")
  const [presetId, setPresetId] = React.useState<LlmPromptPresetId>("cat-mat")
  const [customPrompt, setCustomPrompt] = React.useState(LLM_PROMPT_PRESETS[0].prompt)
  const [activeTokenIdx, setActiveTokenIdx] = React.useState(2)

  const preset = React.useMemo(
    () => LLM_PROMPT_PRESETS.find((p) => p.id === presetId) ?? LLM_PROMPT_PRESETS[0],
    [presetId]
  )
  const res = React.useMemo(() => solveLlmInference(inputs, isBroken), [inputs, isBroken])

  const activeNodeSet = new Set<number>(
    tab === "tokenize"
      ? [0, 1, 2]
      : tab === "attention"
        ? [3]
        : tab === "lens"
          ? [3, 4]
          : tab === "sampler"
            ? [5, 6, 7]
            : [0, 1, 2, 3, 4, 5, 6, 7]
  )

  return (
    <section
      id="sec-pipeline-lab"
      className="flex flex-col gap-3 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 shadow-[2.5px_2.5px_0_var(--ink-primary)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-sm border border-[var(--ink-primary)] bg-[var(--iso-claude-orange)] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1A202C]">
            § 1.3
          </span>
          <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
            Interactive LLM Transformer Studio
          </h2>
        </div>
        <span className="inline-flex items-center gap-1 rounded-xs border border-[var(--ink-primary)] bg-[var(--bg-stage)] px-2 py-0.5 font-mono text-[10px] font-bold">
          <Sparkles className="size-3 text-[var(--iso-claude-orange-hover)]" />
          {activeFailureId ? `Fault: ${activeFailureId}` : `${res.tokPerSec.toFixed(1)} tok/s Live`}
        </span>
      </div>

      {/* 1-Click Workload Presets */}
      {onInputChange && (
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[9.5px]">
          <span className="font-bold uppercase text-[var(--ink-muted)]">Preset:</span>
          {WORKLOAD_PRESETS.map((w) => (
            <button
              key={w.label}
              type="button"
              onClick={() => {
                playMechanicalClick()
                Object.entries(w.vals).forEach(([k, v]) => onInputChange(k, v))
              }}
              className="rounded-xs border border-[var(--ink-primary)] bg-[var(--bg-stage)] px-2 py-0.5 font-bold hover:bg-[var(--tint-sand-orange)] hover:text-[#1A202C] cursor-pointer"
            >
              {w.label}
            </button>
          ))}
        </div>
      )}

      {/* End-to-End 8-Node Pipeline Status Strip */}
      <div className="flex flex-wrap items-center gap-1 rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] p-1.5 font-mono text-[9.5px]">
        {PIPELINE_NODES.map((node, i) => (
          <React.Fragment key={node}>
            <span className={`rounded-xs border px-1.5 py-0.5 font-bold ${activeNodeSet.has(i) ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]" : "border-transparent bg-[var(--bg-surface)] text-[var(--ink-muted)]"}`}>
              {node}
            </span>
            {i < PIPELINE_NODES.length - 1 && <span className="text-[var(--ink-muted)]">→</span>}
          </React.Fragment>
        ))}
      </div>

      {/* 5 Stage Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {[
          { id: "tokenize" as const, label: "1. BPE & RoPE", icon: Binary },
          { id: "attention" as const, label: "2. Attention", icon: Network },
          { id: "lens" as const, label: "3. Layer Lens", icon: Layers },
          { id: "sampler" as const, label: "4. Decode & KV", icon: Gauge },
          { id: "lifecycle" as const, label: "5. Train → RLHF", icon: GitBranch },
        ].map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                playMechanicalClick()
                setTab(item.id)
              }}
              className={`btn-tactile py-1 px-2 font-mono text-[10px] font-bold ${tab === item.id ? "btn-tactile-primary" : ""}`}
            >
              <Icon className="size-3" />
              <span>{item.label}</span>
            </button>
          )
        })}
      </div>

      {tab === "tokenize" && (
        <LlmTokenizerEmbedding
          preset={preset}
          onSelectPreset={setPresetId}
          customPrompt={customPrompt}
          onCustomPromptChange={setCustomPrompt}
          activeTokenIdx={activeTokenIdx}
          onSelectToken={setActiveTokenIdx}
        />
      )}
      {tab === "attention" && <LlmAttentionVisualizer preset={preset} activeHeads={res.activeHeads} />}
      {tab === "lens" && <LlmLogitLens promptLabel={preset.label} modelParams={res.modelParams} />}
      {tab === "sampler" && <LlmSamplerAndAutoregress preset={preset} res={res} isBroken={isBroken} />}
      {tab === "lifecycle" && <LlmLifecycleStages />}
    </section>
  )
}
