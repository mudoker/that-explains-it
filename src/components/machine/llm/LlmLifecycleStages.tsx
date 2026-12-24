import * as React from "react"
import { Database, GraduationCap, ShieldCheck, Brain } from "lucide-react"
import { playMechanicalClick } from "@/lib/audio"

interface StageSpec {
  id: string
  title: string
  tag: string
  icon: React.ComponentType<{ className?: string }>
  dataScale: string
  compute: string
  objective: string
  summary: string
  steps: string[]
}

const STAGES: StageSpec[] = [
  {
    id: "pretrain",
    title: "1. Pre-Training",
    tag: "Self-Supervised",
    icon: Database,
    dataScale: "15T+ Tokens",
    compute: "10²⁵–10²⁶ FLOPs",
    objective: "Next-Token Cross-Entropy",
    summary:
      "The model reads trillions of web pages, books, and code repositories predicting the next token at every position simultaneously—compressing grammar, reasoning patterns, and world facts into weight matrices.",
    steps: ["Raw Web/Code Corpus", "BPE Tokenize", "Transformer Forward", "Cross-Entropy Loss", "AdamW Backprop"],
  },
  {
    id: "sft",
    title: "2. Supervised Fine-Tuning",
    tag: "Instruction Follow",
    icon: GraduationCap,
    dataScale: "100k–1M Dialogs",
    compute: "Hours–Days",
    objective: "Assistant Response Masking",
    summary:
      "Raw base models only auto-complete documents. High-quality human-written (User, Assistant) examples teach the model conversational structure, concise formatting, coding discipline, and tool syntax.",
    steps: ["Base Pre-Trained Model", "Curated Q&A Pairs", "Chat Template Tokens", "Loss on Assistant Only", "Instruction Model"],
  },
  {
    id: "rlhf",
    title: "3. RLHF / Constitutional AI",
    tag: "Alignment",
    icon: ShieldCheck,
    dataScale: "Preference Pairs",
    compute: "PPO / DPO / GRPO",
    objective: "Helpfulness + Harmlessness",
    summary:
      "Human raters or constitutional principles rank competing model completions. Reward models and direct preference optimization steer the policy away from hallucinations, sycophancy, and unsafe instructions.",
    steps: ["Sample 2–4 Answers", "Human / AI Constitution", "Reward / DPO Signal", "KL Penalty Anchor", "Aligned ChatGPT / Claude"],
  },
  {
    id: "inference",
    title: "4. Inference & Reasoning",
    tag: "Test-Time Compute",
    icon: Brain,
    dataScale: "Your Prompt + Tools",
    compute: "HBM3e Decode",
    objective: "Grounded Generation",
    summary:
      "At runtime, system prompts, RAG documents, and optional hidden chain-of-thought reasoning tokens expand the KV cache before final tokens stream back—letting the model verify math, code, and edge cases step by step.",
    steps: ["System + User Prompt", "Parallel Prefill", "Hidden Thinking Tokens", "Tool / Search Call", "Streamed Answer"],
  },
]

export function LlmLifecycleStages() {
  const [stageIdx, setStageIdx] = React.useState(0)
  const active = STAGES[stageIdx]
  const Icon = active.icon

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {STAGES.map((st, idx) => {
          const isCur = idx === stageIdx
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => {
                playMechanicalClick()
                setStageIdx(idx)
              }}
              className={`rounded-sm border-[1.5px] px-2 py-1.5 text-left font-mono text-[10px] font-bold cursor-pointer transition-colors ${
                isCur
                  ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C] shadow-[1.5px_1.5px_0_var(--ink-primary)]"
                  : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-secondary)] hover:bg-[var(--tint-sand-orange)]"
              }`}
            >
              <div className="truncate">{st.title}</div>
              <div className="text-[8.5px] opacity-80">{st.tag}</div>
            </button>
          )
        })}
      </div>

      <div className="rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)] p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-[var(--ink-primary)]">
            <Icon className="size-4 text-[var(--iso-claude-orange-hover)]" />
            {active.title} — {active.tag}
          </span>
          <div className="flex flex-wrap gap-1 font-mono text-[9.5px]">
            <span className="rounded-xs border border-[var(--ink-primary)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-bold">
              {active.dataScale}
            </span>
            <span className="rounded-xs border border-[var(--ink-primary)] bg-[var(--tint-sand-orange)] px-1.5 py-0.5 font-bold text-[#1A202C]">
              {active.compute}
            </span>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">{active.summary}</p>

        {/* Animated Stage Flow SVG */}
        <svg viewBox="0 0 420 58" className="h-[58px] w-full rounded-xs bg-[#161B26]">
          {active.steps.map((label, i) => {
            const x = 8 + i * 82
            return (
              <g key={label}>
                <rect
                  x={x}
                  y={12}
                  width={72}
                  height={34}
                  rx={4}
                  fill={i === active.steps.length - 1 ? "#EC8B53" : "#1E293B"}
                  stroke={i === active.steps.length - 1 ? "#FFFDF9" : "#475569"}
                  strokeWidth={1.2}
                />
                <text
                  x={x + 36}
                  y={32}
                  textAnchor="middle"
                  fontSize="7"
                  fontFamily="monospace"
                  fontWeight="bold"
                  fill={i === active.steps.length - 1 ? "#1A202C" : "#F8FAFC"}
                >
                  {label.slice(0, 14)}
                </text>
                {i < active.steps.length - 1 && (
                  <path d={`M ${x + 73} 29 H ${x + 81}`} stroke="#EC8B53" strokeWidth="1.8" />
                )}
              </g>
            )
          })}
        </svg>

        <div className="font-mono text-[9.5px] text-[var(--ink-muted)]">
          Objective: <strong className="text-[var(--ink-primary)]">{active.objective}</strong>
        </div>
      </div>
    </div>
  )
}
