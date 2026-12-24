import * as React from "react"
import { Play, Pause, RotateCcw, StepForward } from "lucide-react"
import {
  computeSoftmaxWithTemp,
  type LlmPromptPreset,
  type LlmSolveResult,
} from "@/data/llm-solver"
import { playMechanicalClick } from "@/lib/audio"

interface LlmSamplerAndAutoregressProps {
  preset: LlmPromptPreset
  res: LlmSolveResult
  isBroken: boolean
}

export function LlmSamplerAndAutoregress({
  preset,
  res,
  isBroken,
}: LlmSamplerAndAutoregressProps) {
  const [streamState, setStreamState] = React.useState({
    presetId: preset.id,
    stepCount: 0,
    autoStream: false,
  })

  const maxSteps = preset.continuations.length
  const stepCount = streamState.presetId === preset.id ? streamState.stepCount : 0
  const autoStream = streamState.presetId === preset.id ? streamState.autoStream : false
  const safeStep = Math.min(stepCount, maxSteps)
  const activeStepIdx = Math.min(safeStep, maxSteps - 1)
  const activeStep = preset.continuations[activeStepIdx]
  const isStreaming = autoStream && !res.isOom && !isBroken && safeStep < maxSteps

  React.useEffect(() => {
    if (!isStreaming) return
    const id = window.setTimeout(() => {
      setStreamState((prev) => {
        const curStep = prev.presetId === preset.id ? prev.stepCount : 0
        const nextStep = Math.min(maxSteps, curStep + 1)
        return {
          presetId: preset.id,
          stepCount: nextStep,
          autoStream: nextStep < maxSteps,
        }
      })
    }, 650)
    return () => window.clearTimeout(id)
  }, [isStreaming, preset.id, maxSteps, safeStep])

  const probs = React.useMemo(
    () => computeSoftmaxWithTemp(activeStep.candidates, res.temperature, 0.9),
    [activeStep.candidates, res.temperature]
  )

  const generatedTokens = preset.continuations.slice(0, safeStep).map((c) => c.token)
  const filledKv = Math.max(1, Math.min(16, Math.ceil((res.contextLen / 128) * 16)))

  return (
    <div className="space-y-3">
      {/* Live Growing Autoregressive Text Stream */}
      <div className="rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-stage)] p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-bold uppercase text-[var(--ink-primary)]">
            Autoregressive Decode Loop ({safeStep}/{maxSteps} generated)
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={res.isOom || safeStep >= maxSteps}
              onClick={() => {
                playMechanicalClick()
                setStreamState({
                  presetId: preset.id,
                  stepCount: Math.min(maxSteps, safeStep + 1),
                  autoStream: false,
                })
              }}
              className="btn-tactile py-0.5 px-2 font-mono text-[10px] font-bold disabled:opacity-45"
            >
              <StepForward className="size-3" />
              <span>+1 Token</span>
            </button>
            <button
              type="button"
              disabled={res.isOom}
              onClick={() => {
                playMechanicalClick()
                const restart = safeStep >= maxSteps
                setStreamState({
                  presetId: preset.id,
                  stepCount: restart ? 0 : safeStep,
                  autoStream: !isStreaming,
                })
              }}
              className={`btn-tactile py-0.5 px-2 font-mono text-[10px] font-bold disabled:opacity-45 ${
                isStreaming ? "btn-tactile-primary" : ""
              }`}
            >
              {isStreaming ? <Pause className="size-3" /> : <Play className="size-3" />}
              <span>{isStreaming ? "Pause" : "Stream"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playMechanicalClick()
                setStreamState({ presetId: preset.id, stepCount: 0, autoStream: false })
              }}
              className="btn-tactile py-0.5 px-1.5"
              title="Reset sequence"
            >
              <RotateCcw className="size-3" />
            </button>
          </div>
        </div>

        <div className="min-h-[44px] rounded-xs border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-xs leading-relaxed">
          <span className="text-[var(--ink-secondary)]">{preset.prompt}</span>
          {generatedTokens.map((tok, idx) => (
            <span
              key={idx}
              className="mx-0.5 inline-block rounded-xs border border-[#EC8B53] bg-[#FDF0E6] px-1 text-[#1A202C] font-bold"
            >
              {tok}
            </span>
          ))}
          <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-[#EC8B53] align-middle" />
        </div>
      </div>

      {/* Temperature-Scaled Softmax + Top-p Nucleus Distribution */}
      <div className="rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-stage)] p-3">
        <div className="mb-2 flex items-center justify-between font-mono text-[10px]">
          <span className="font-bold text-[var(--ink-primary)]">
            LM HEAD LOGITS → SOFTMAX (T = {res.temperature.toFixed(1)}, top-p = 0.90)
          </span>
          <span className="text-[var(--ink-muted)]">H ≈ {res.entropyBits} bits</span>
        </div>
        <div className="space-y-1.5">
          {probs.map((row) => {
            const pct = Math.round(row.prob * 1000) / 10
            return (
              <div key={row.token} className="grid grid-cols-[74px_1fr_52px] items-center gap-2 font-mono text-[10px]">
                <span className="truncate rounded-xs bg-[var(--bg-surface)] px-1.5 py-0.5 text-center font-bold border border-[var(--border-hairline)]">
                  {row.token === " " ? "␣" : row.token}
                </span>
                <div className="h-4 overflow-hidden rounded-xs border border-[var(--ink-primary)]/40 bg-[#161B26]">
                  <div
                    className={`h-full transition-all duration-200 ${
                      row.inNucleus ? "bg-[#EC8B53]" : "bg-slate-600"
                    }`}
                    style={{ width: `${Math.max(2, pct)}%` }}
                  />
                </div>
                <span className="text-right font-bold tabular-nums">{pct.toFixed(1)}%</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Live 16-Slot KV Cache VRAM Bar + Prefill vs Decode Roofline */}
      <div className="rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-stage)] p-3 font-mono text-[10px]">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1">
          <span className="font-bold text-[var(--ink-primary)]">
            HBM3e VRAM BUDGET ({res.totalVramGb} / {res.vramLimitGb} GB)
          </span>
          <span className={res.isOom ? "font-bold text-rose-600 dark:text-rose-400" : "text-emerald-700 dark:text-emerald-300 font-bold"}>
            {res.isOom ? "CUDA OOM FAULT" : `${res.tokPerSec.toFixed(1)} tok/s · TTFT ${res.ttftMs}ms`}
          </span>
        </div>
        <div className="grid grid-cols-16 gap-0.5">
          {Array.from({ length: 16 }).map((_, i) => (
            <div
              key={i}
              className={`h-5 rounded-[2px] border border-[var(--ink-primary)]/40 ${
                res.isOom
                  ? "bg-rose-500"
                  : i < filledKv
                    ? "bg-[#EC8B53]"
                    : "bg-[var(--bg-surface)]"
              }`}
              title={`KV Slot ${i + 1}`}
            />
          ))}
        </div>
        <div className="mt-1.5 flex justify-between text-[9px] text-[var(--ink-muted)]">
          <span>Weights: {res.weightsGb} GB ({res.modelParams}B)</span>
          <span>KV Cache: {res.kvCacheGb} GB ({res.contextLen}k ctx)</span>
        </div>
      </div>
    </div>
  )
}
