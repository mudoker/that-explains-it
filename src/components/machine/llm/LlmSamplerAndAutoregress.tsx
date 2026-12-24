import * as React from "react"
import { Play, Pause, RotateCcw, StepForward, Zap } from "lucide-react"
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
  const [streamState, setStreamState] = React.useState<{
    presetId: string
    chosenTokens: string[]
    autoStream: boolean
  }>({ presetId: preset.id, chosenTokens: [], autoStream: false })
  const [topP, setTopP] = React.useState(0.9)
  const [kvEnabled, setKvEnabled] = React.useState(true)

  const maxSteps = preset.continuations.length
  const chosenTokens = streamState.presetId === preset.id ? streamState.chosenTokens : []
  const autoStream = streamState.presetId === preset.id ? streamState.autoStream : false
  const safeStep = Math.min(chosenTokens.length, maxSteps)
  const activeStep = preset.continuations[Math.min(safeStep, maxSteps - 1)]
  const isStreaming = autoStream && !res.isOom && !isBroken && safeStep < maxSteps

  React.useEffect(() => {
    if (!isStreaming) return
    const id = window.setTimeout(() => {
      setStreamState((prev) => {
        const cur = prev.presetId === preset.id ? prev.chosenTokens : []
        if (cur.length >= maxSteps) return { ...prev, autoStream: false }
        const nextTok = preset.continuations[cur.length].token
        const next = [...cur, nextTok]
        return { presetId: preset.id, chosenTokens: next, autoStream: next.length < maxSteps }
      })
    }, 650)
    return () => window.clearTimeout(id)
  }, [isStreaming, preset, maxSteps, safeStep])

  const probs = React.useMemo(
    () => computeSoftmaxWithTemp(activeStep.candidates, res.temperature, topP),
    [activeStep.candidates, res.temperature, topP]
  )

  const filledKv = Math.max(3, Math.min(16, Math.round(3 + (Math.log2(res.contextLen) / 7) * 13)))
  const effectiveTps = res.isOom
    ? 0
    : kvEnabled
      ? res.tokPerSec
      : Math.max(1.2, Number((res.tokPerSec / Math.max(3.2, res.contextLen * 0.45)).toFixed(1)))

  const appendBranchToken = (tok: string) => {
    if (res.isOom || safeStep >= maxSteps) return
    playMechanicalClick()
    setStreamState({
      presetId: preset.id,
      chosenTokens: [...chosenTokens, tok],
      autoStream: false,
    })
  }

  return (
    <div className="space-y-2.5">
      {/* Live Autoregressive Text Stream */}
      <div className="rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-stage)] p-2.5">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[10px] font-bold uppercase text-[var(--ink-primary)]">
            Autoregressive Loop ({safeStep}/{maxSteps}) · Click any bar below to branch!
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={res.isOom || safeStep >= maxSteps}
              onClick={() => appendBranchToken(activeStep.token)}
              className="btn-tactile py-0.5 px-2 font-mono text-[10px] font-bold disabled:opacity-45"
            >
              <StepForward className="size-3" />
              <span>+1</span>
            </button>
            <button
              type="button"
              disabled={res.isOom}
              onClick={() => {
                playMechanicalClick()
                setStreamState({
                  presetId: preset.id,
                  chosenTokens: safeStep >= maxSteps ? [] : chosenTokens,
                  autoStream: !isStreaming,
                })
              }}
              className={`btn-tactile py-0.5 px-2 font-mono text-[10px] font-bold disabled:opacity-45 ${isStreaming ? "btn-tactile-primary" : ""}`}
            >
              {isStreaming ? <Pause className="size-3" /> : <Play className="size-3" />}
              <span>{isStreaming ? "Pause" : "Stream"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playMechanicalClick()
                setStreamState({ presetId: preset.id, chosenTokens: [], autoStream: false })
              }}
              className="btn-tactile py-0.5 px-1.5"
              title="Reset"
            >
              <RotateCcw className="size-3" />
            </button>
          </div>
        </div>
        <div className="min-h-[42px] rounded-xs border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-xs leading-relaxed">
          <span className="text-[var(--ink-secondary)]">{preset.prompt}</span>
          {chosenTokens.map((tok, idx) => (
            <span key={idx} className="mx-0.5 inline-block rounded-xs border border-[#EC8B53] bg-[#FDF0E6] px-1 text-[#1A202C] font-bold">
              {tok}
            </span>
          ))}
          <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-[#EC8B53] align-middle" />
        </div>
      </div>

      {/* Temperature Softmax + Interactive Top-p Cutoff + Click-to-Branch */}
      <div className="rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-stage)] p-2.5">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
          <span className="font-bold text-[var(--ink-primary)]">
            SOFTMAX (T={res.temperature.toFixed(1)}, top-p={topP.toFixed(2)})
          </span>
          <label className="inline-flex items-center gap-1.5 text-[9.5px] text-[var(--ink-muted)]">
            <span>Nucleus</span>
            <input type="range" min={0.5} max={1.0} step={0.05} value={topP} onChange={(e) => setTopP(Number(e.target.value))} className="w-20 accent-[#EC8B53]" />
          </label>
        </div>
        <div className="space-y-1">
          {probs.map((row) => {
            const pct = Math.round(row.prob * 1000) / 10
            return (
              <button
                key={row.token}
                type="button"
                onClick={() => appendBranchToken(row.token)}
                disabled={res.isOom || safeStep >= maxSteps}
                className="grid w-full grid-cols-[72px_1fr_48px] items-center gap-2 rounded-xs px-0.5 py-0.5 font-mono text-[10px] hover:bg-[var(--tint-sand-orange)]/40 cursor-pointer disabled:cursor-not-allowed"
                title={`Click to inject "${row.token}"`}
              >
                <span className="truncate rounded-xs border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-1.5 text-center font-bold">
                  {row.token === " " ? "␣" : row.token}
                </span>
                <div className="h-4 overflow-hidden rounded-xs border border-[var(--ink-primary)]/40 bg-[#161B26]">
                  <div
                    className={`h-full transition-all duration-200 ${row.inNucleus ? "bg-[#EC8B53]" : "bg-slate-600"}`}
                    style={{ width: `${Math.max(2, pct)}%` }}
                  />
                </div>
                <span className="text-right font-bold tabular-nums">{pct.toFixed(1)}%</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* KV Cache ON/OFF + 16-Slot HBM3e VRAM Array */}
      <div className="rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-stage)] p-2.5 font-mono text-[10px]">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              playMechanicalClick()
              setKvEnabled((k) => !k)
            }}
            className={`btn-tactile py-0.5 px-2 text-[9.5px] font-bold ${kvEnabled ? "btn-tactile-primary" : ""}`}
          >
            <Zap className="size-3" />
            <span>KV Cache {kvEnabled ? "ON · O(1)/tok" : "OFF · O(L²)"}</span>
          </button>
          <span className={res.isOom ? "font-bold text-rose-600 dark:text-rose-400" : "font-bold text-emerald-700 dark:text-emerald-300"}>
            {res.isOom ? "CUDA OOM FAULT" : `${effectiveTps.toFixed(1)} tok/s · VRAM ${res.totalVramGb}/80 GB`}
          </span>
        </div>
        <div className="grid grid-cols-16 gap-0.5">
          {Array.from({ length: 16 }).map((_, i) => (
            <div
              key={i}
              className={`h-5 rounded-[2px] border border-[var(--ink-primary)]/40 ${
                res.isOom ? "bg-rose-500" : kvEnabled && i < filledKv ? "bg-[#EC8B53]" : "bg-[var(--bg-surface)]"
              }`}
            />
          ))}
        </div>
        <div className="mt-1 flex justify-between text-[9px] text-[var(--ink-muted)]">
          <span>Weights: {res.weightsGb} GB ({res.modelParams}B)</span>
          <span>{kvEnabled ? `KV Cache: ${res.kvCacheGb} GB (${res.contextLen}k ctx)` : "Recomputing full history every step!"}</span>
        </div>
      </div>
    </div>
  )
}
