import * as React from "react"
import { Sparkles, Binary, Network, Gauge, Layers } from "lucide-react"
import {
  LLM_PROMPT_PRESETS,
  solveLlmInference,
  type LlmPromptPresetId,
} from "@/data/llm-solver"
import { playMechanicalClick } from "@/lib/audio"
import { LlmTokenizerEmbedding } from "./LlmTokenizerEmbedding"
import { LlmAttentionVisualizer } from "./LlmAttentionVisualizer"
import { LlmSamplerAndAutoregress } from "./LlmSamplerAndAutoregress"
import { LlmLifecycleStages } from "./LlmLifecycleStages"

interface LlmPipelineStudioProps {
  inputs: Record<string, number>
  isBroken: boolean
  activeFailureId: string | null
}

type StudioTabId = "tokenize" | "attention" | "sampler" | "lifecycle"

const PIPELINE_NODES = [
  "Prompt",
  "BPE",
  "Embed+RoPE",
  "Attention",
  "MLP/MoE",
  "KV Cache",
  "Softmax",
  "Loop",
]

export function LlmPipelineStudio({
  inputs,
  isBroken,
  activeFailureId,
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
      {/* Header */}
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

      {/* End-to-End 8-Node Pipeline Status Strip */}
      <div className="flex flex-wrap items-center gap-1 rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] p-1.5 font-mono text-[9.5px]">
        {PIPELINE_NODES.map((node, i) => {
          const lit = activeNodeSet.has(i)
          return (
            <React.Fragment key={node}>
              <span
                className={`rounded-xs border px-1.5 py-0.5 font-bold ${
                  lit
                    ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]"
                    : "border-transparent bg-[var(--bg-surface)] text-[var(--ink-muted)]"
                }`}
              >
                {node}
              </span>
              {i < PIPELINE_NODES.length - 1 && (
                <span className="text-[var(--ink-muted)]">→</span>
              )}
            </React.Fragment>
          )
        })}
      </div>

      {/* Stage Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {[
          { id: "tokenize" as const, label: "1. BPE & RoPE", icon: Binary },
          { id: "attention" as const, label: "2. Attention Heads", icon: Network },
          { id: "sampler" as const, label: "3. Decode & KV Cache", icon: Gauge },
          { id: "lifecycle" as const, label: "4. Train → RLHF", icon: Layers },
        ].map((item) => {
          const Icon = item.icon
          const active = tab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                playMechanicalClick()
                setTab(item.id)
              }}
              className={`btn-tactile py-1 px-2.5 font-mono text-[10.5px] font-bold ${
                active ? "btn-tactile-primary" : ""
              }`}
            >
              <Icon className="size-3.5" />
              <span>{item.label}</span>
            </button>
          )
        })}
      </div>

      {/* Active Interactive Lab Panel */}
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
      {tab === "attention" && (
        <LlmAttentionVisualizer preset={preset} activeHeads={res.activeHeads} />
      )}
      {tab === "sampler" && (
        <LlmSamplerAndAutoregress preset={preset} res={res} isBroken={isBroken} />
      )}
      {tab === "lifecycle" && <LlmLifecycleStages />}
    </section>
  )
}
