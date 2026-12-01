import * as React from "react"
import { Copy, Check, RotateCcw, HelpCircle, SlidersHorizontal, Eye, EyeOff } from "lucide-react"
import type { MachineDefinition } from "@/types/machine"
import { MathFormula } from "@/components/ui/math-formula"
import { HowItWorksSteps } from "./HowItWorksSteps"
import { FailureModeCard } from "./FailureModeCard"
import { playMechanicalClick, playModeSwitch } from "@/lib/audio"

interface TextbookManualProps {
  machine: MachineDefinition
  inputs: Record<string, number>
  isBroken: boolean
  activeFailureId: string | null
  highlightedPartId: string | null
  metricResult: { formatted: string; state: string; value: number }
  onInputChange: (id: string, val: number) => void
  onSelectPart: (partId: string | null) => void
  onSelectFailure: (failureId: string | null) => void
  onOpenQuiz: () => void
}

export function TextbookManual({
  machine,
  inputs,
  isBroken,
  activeFailureId,
  highlightedPartId,
  metricResult,
  onInputChange,
  onSelectPart,
  onSelectFailure,
  onOpenQuiz,
}: TextbookManualProps) {
  const [showLiveValues, setShowLiveValues] = React.useState(true)
  const [copiedIdx, setCopiedIdx] = React.useState<number | null>(null)

  const nominalBaseline = React.useMemo(() => {
    const defMap: Record<string, number> = {}
    machine.inputs.forEach((inp) => (defMap[inp.id] = inp.defaultVal))
    return machine.heroMetric.compute(defMap, false)
  }, [machine])

  const deltaPct =
    nominalBaseline.value > 0
      ? Math.round(((metricResult.value - nominalBaseline.value) / nominalBaseline.value) * 100)
      : 0

  const applyPreset = (mode: "min" | "nominal" | "max") => {
    playMechanicalClick()
    machine.inputs.forEach((inp) => {
      const target = mode === "min" ? inp.min : mode === "max" ? inp.max : inp.defaultVal
      onInputChange(inp.id, target)
    })
  }

  const handleCopyLatex = (latex: string, idx: number) => {
    playMechanicalClick()
    navigator.clipboard?.writeText(latex).catch(() => {})
    setCopiedIdx(idx)
    window.setTimeout(() => setCopiedIdx((cur) => (cur === idx ? null : cur)), 1400)
  }

  const scrollTo = (id: string) => {
    playMechanicalClick()
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <>
      {/* CHAPTER MASTHEAD */}
      <div className="flex flex-col gap-2 border-b-[1.5px] border-[var(--ink-primary)] pb-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-bold tracking-widest uppercase text-[var(--iso-claude-orange-hover)]">
            ENGINEERING MANUAL · {machine.category.toUpperCase()}
          </span>
          <span className="rounded-sm border border-[var(--ink-primary)] bg-[var(--tint-sand-orange)] px-2 py-0.5 font-mono text-[10px] font-bold">
            PLATE {machine.id.slice(0, 3).toUpperCase()}-01
          </span>
        </div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--ink-primary)]">{machine.name}</h1>
        <p className="text-xs font-mono text-[var(--ink-muted)] leading-relaxed">{machine.tagline}</p>

        <div className="flex flex-wrap items-center gap-1.5 pt-2">
          {[
            { id: "sec-principle", label: "§1.1 Principle" },
            { id: "sec-how-it-works", label: "§1.2 How It Works" },
            { id: "sec-equations", label: "§1.4 Live Equations" },
            { id: "sec-minilab", label: "§1.5 Live Lab" },
            { id: "sec-failure", label: "§1.6 Fault Modes" },
            { id: "sec-quiz", label: "§1.7 Quiz" },
          ].map((s) => (
            <button
              key={s.id}
              onClick={() => scrollTo(s.id)}
              className="rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--ink-primary)] shadow-[1px_1px_0_var(--ink-primary)] hover:bg-[var(--tint-sand-orange)] cursor-pointer"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* §1.1 ARCHITECTURAL PRINCIPLE */}
      <section id="sec-principle" className="flex flex-col gap-3.5 text-sm text-[var(--ink-secondary)] leading-relaxed">
        <div className="flex items-center gap-2">
          <span className="rounded-sm border border-[var(--ink-primary)] bg-[var(--iso-claude-orange)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--ink-primary)]">
            § 1.1
          </span>
          <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">Architectural Principle & Envelope</h2>
        </div>
        <p>{machine.description}</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { label: "Length", val: machine.dimensions.length },
            { label: "Span", val: machine.dimensions.diameter ?? "Modular" },
            { label: "Mass / Space", val: machine.dimensions.weight },
            { label: "Scale", val: machine.dimensions.scale },
          ].map((dim) => (
            <div key={dim.label} className="rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-2.5 shadow-[1.5px_1.5px_0_var(--ink-primary)]">
              <span className="font-mono text-[9px] uppercase text-[var(--ink-muted)] block">{dim.label}</span>
              <span className="font-mono text-xs font-bold text-[var(--ink-primary)]">{dim.val}</span>
            </div>
          ))}
        </div>
        <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--tint-sand-orange)] p-3.5 shadow-[2px_2px_0_var(--ink-primary)]">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--iso-claude-orange-hover)] block mb-1">
            NOMINAL DESIGN OPERATING POINT
          </span>
          <p className="font-mono text-xs text-[var(--ink-primary)] font-semibold">{machine.operatingPoint}</p>
        </div>
      </section>

      {/* §1.2 COLLAPSIBLE STEP-BY-STEP HOW IT WORKS */}
      <HowItWorksSteps
        machine={machine}
        highlightedPartId={highlightedPartId}
        onSelectPart={onSelectPart}
      />

      {/* §1.4 ENRICHED INTERACTIVE GOVERNING EQUATIONS & LIVE SUBSTITUTION */}
      <section id="sec-equations" className="flex flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded-sm border border-[var(--ink-primary)] bg-[var(--iso-claude-orange)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--ink-primary)]">
              § 1.4
            </span>
            <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
              Governing Equations & Live Substitution
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              playMechanicalClick()
              setShowLiveValues((v) => !v)
            }}
            className="btn-tactile py-0.5 px-2 font-mono text-[10px] font-bold"
          >
            {showLiveValues ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
            <span>{showLiveValues ? "Hide Live Numbers" : "Show Live Numbers"}</span>
          </button>
        </div>

        {/* Interactive Operating-Point Controls Bar right above the Equations */}
        <div className="flex flex-col gap-2.5 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)] p-3 shadow-[2px_2px_0_var(--ink-primary)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-primary)]">
              <SlidersHorizontal className="size-3 text-[var(--iso-claude-orange-hover)]" />
              Live Equation Workbench
            </span>
            <div className="flex flex-wrap items-center gap-1">
              {[
                { id: "min" as const, label: "Min / Idle" },
                { id: "nominal" as const, label: "Nominal" },
                { id: "max" as const, label: "Peak / Max" },
              ].map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.id)}
                  className="rounded-xs border border-[var(--ink-primary)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--ink-primary)] hover:bg-[var(--tint-sand-orange)] cursor-pointer transition-colors"
                >
                  {preset.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => applyPreset("nominal")}
                className="rounded-xs border border-[var(--border-medium)] bg-[var(--bg-surface)] p-1 text-[var(--ink-secondary)] hover:bg-[var(--tint-sand-orange)] hover:text-[var(--ink-primary)] cursor-pointer"
                title="Reset all parameters to nominal"
              >
                <RotateCcw className="size-3" />
              </button>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {machine.inputs.map((inp) => {
              const val = inputs[inp.id] ?? inp.defaultVal
              return (
                <div
                  key={inp.id}
                  className="flex flex-col gap-1 rounded-sm border border-[var(--ink-primary)]/40 bg-[var(--bg-surface)] px-2.5 py-2"
                >
                  <div className="flex items-center justify-between font-mono text-[10.5px]">
                    <span className="font-bold text-[var(--ink-primary)]">{inp.label}</span>
                    <span className="rounded-xs border border-[var(--ink-primary)] bg-[var(--tint-sand-orange)] px-1.5 py-0.2 font-bold text-[var(--ink-primary)]">
                      {val} {inp.unit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={inp.min}
                    max={inp.max}
                    step={inp.step}
                    value={val}
                    onChange={(e) => onInputChange(inp.id, Number(e.target.value))}
                    className="w-full cursor-pointer accent-[var(--iso-claude-orange)]"
                  />
                </div>
              )
            })}
          </div>

          {/* Live Solved Output & Sensitivity Delta Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-2 font-mono text-[11px]">
            <span className="text-[var(--ink-secondary)]">
              Solved <strong>{machine.heroMetric.label}</strong>:
            </span>
            <div className="flex items-center gap-2">
              <span className="font-bold text-xs text-[var(--iso-claude-orange-hover)]">
                {metricResult.formatted} {machine.heroMetric.unit}
              </span>
              <span
                className={`rounded-xs border border-[var(--ink-primary)] px-1.5 py-0.5 text-[9.5px] font-bold ${
                  isBroken
                    ? "bg-[#FDECEC] text-[#B91C1C]"
                    : deltaPct === 0
                      ? "bg-[var(--bg-surface)] text-[var(--ink-secondary)]"
                      : "bg-[var(--tint-sand-orange)] text-[var(--ink-primary)]"
                }`}
              >
                {isBroken
                  ? "FAULT ACTIVE"
                  : deltaPct === 0
                    ? "NOMINAL BASELINE"
                    : `${deltaPct > 0 ? "+" : ""}${deltaPct}% vs nominal`}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {machine.equations.map((eq, idx) => {
            const liveSubstituted = eq.evaluateLatex?.(inputs, isBroken)
            const isCopied = copiedIdx === idx
            return (
              <div
                key={idx}
                className="overflow-hidden rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] shadow-[2px_2px_0_var(--ink-primary)]"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[var(--ink-primary)] bg-[var(--bg-stage)] px-3.5 py-1.5 font-mono text-[10px]">
                  <span className="font-bold tracking-wider uppercase text-[var(--ink-primary)]">
                    EQ. 1.{idx + 1} · {eq.name}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopyLatex(eq.formula, idx)}
                      className="inline-flex items-center gap-1 rounded-xs border border-[var(--border-medium)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-bold text-[var(--ink-secondary)] hover:border-[var(--ink-primary)] hover:text-[var(--ink-primary)] cursor-pointer transition-colors"
                      title="Copy LaTeX formula"
                    >
                      {isCopied ? <Check className="size-2.5 text-emerald-700" /> : <Copy className="size-2.5" />}
                      <span>{isCopied ? "Copied" : "LaTeX"}</span>
                    </button>
                    <span className="rounded-xs border border-[var(--ink-primary)] bg-[var(--tint-sand-orange)] px-1.5 py-0.5 font-bold text-[var(--iso-claude-orange-hover)]">
                      LIVE
                    </span>
                  </div>
                </div>

                {/* Symbolic KaTeX Formula */}
                <div className="px-4 pt-3 pb-2 text-[var(--ink-primary)] bg-[var(--bg-surface)] text-[15px] overflow-x-auto">
                  <MathFormula latex={eq.formula} displayMode />
                </div>

                {/* Live Parameter-Substituted KaTeX Line (= numbers = final output!) */}
                {showLiveValues && liveSubstituted && (
                  <div className="mx-3 mb-3 rounded-sm border border-[var(--border-hairline)] bg-[var(--tint-sand-orange)]/65 px-3 py-2 text-[var(--ink-primary)] text-[13.5px] overflow-x-auto">
                    <MathFormula latex={liveSubstituted} displayMode />
                  </div>
                )}

                <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2 text-[11.5px] text-[var(--ink-secondary)] leading-relaxed">
                  {eq.description}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* §1.5 INLINE PARAMETRIC MINI-LAB */}
      <section id="sec-minilab" className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="rounded-sm border border-[var(--ink-primary)] bg-[var(--iso-claude-orange)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--ink-primary)]">
            § 1.5
          </span>
          <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">Interactive Parameter Lab</h2>
        </div>

        <div className="flex flex-col gap-3.5 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 shadow-[2px_2px_0_var(--ink-primary)]">
          {machine.inputs.map((inp) => (
            <div key={inp.id} className="flex flex-col gap-1">
              <div className="flex justify-between font-mono text-xs">
                <span className="font-bold text-[var(--ink-primary)]">{inp.label}</span>
                <span className="rounded-xs bg-[var(--tint-sand-orange)] border border-[var(--ink-primary)] px-1.5 py-0.5 font-bold text-[var(--ink-primary)]">
                  {inputs[inp.id] ?? inp.defaultVal} {inp.unit}
                </span>
              </div>
              <input
                type="range"
                min={inp.min}
                max={inp.max}
                step={inp.step}
                value={inputs[inp.id] ?? inp.defaultVal}
                onChange={(e) => onInputChange(inp.id, Number(e.target.value))}
                className="w-full cursor-pointer accent-[var(--iso-claude-orange)]"
              />
              <div className="flex justify-between font-mono text-[10px] text-[var(--ink-muted)]">
                <span>Min: {inp.min}{inp.unit}</span>
                <span>Nominal: {inp.defaultVal}{inp.unit}</span>
                <span>Max: {inp.max}{inp.unit}</span>
              </div>
            </div>
          ))}
          <div className="flex items-center justify-between pt-2 border-t border-[var(--border-hairline)] font-mono text-xs">
            <span className="text-[var(--ink-muted)]">Solved {machine.heroMetric.label}:</span>
            <span className="font-bold text-sm text-[var(--iso-claude-orange-hover)]">
              {metricResult.formatted} {machine.heroMetric.unit} ({metricResult.state})
            </span>
          </div>
        </div>
      </section>

      {/* §1.6 OPERATING & FAILURE MODES (1-CLICK NORMAL / FAULT BAR) */}
      <FailureModeCard
        machine={machine}
        isBroken={isBroken}
        activeFailureId={activeFailureId}
        onSelectFailure={onSelectFailure}
      />

      {/* §1.7 DEDICATED COMPREHENSION QUIZ SECTION (SEPARATE & OUTSIDE §1.6 CARD) */}
      <section id="sec-quiz" className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="rounded-sm border border-[var(--ink-primary)] bg-[var(--iso-claude-orange)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--ink-primary)]">
            § 1.7
          </span>
          <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
            Comprehension Quiz
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            playModeSwitch()
            onOpenQuiz()
          }}
          className="btn-tactile btn-tactile-primary w-full justify-between px-4 py-3 text-sm font-mono font-bold"
        >
          <span className="inline-flex items-center gap-2">
            <HelpCircle className="size-4 shrink-0" />
            <span>Test Your Understanding of {machine.shortName}</span>
          </span>
          <span>Start Quiz →</span>
        </button>
      </section>
    </>
  )
}
