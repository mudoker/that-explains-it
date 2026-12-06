import type { MachineDefinition } from "@/types/machine"
import { MathFormula } from "@/components/ui/math-formula"
import { TurbofanSchematic } from "./schematics/TurbofanSchematic"
import { SplitAcSchematic } from "./schematics/SplitAcSchematic"
import { RadialFiringMatrix } from "./schematics/RadialFiringMatrix"
import { AlgorithmSchematic } from "./schematics/AlgorithmSchematic"
import { HowItWorksSteps } from "./HowItWorksSteps"
import { FailureModeCard } from "./FailureModeCard"
import { playMechanicalClick, playModeSwitch } from "@/lib/audio"

interface TextbookManualProps {
  machine: MachineDefinition
  inputs: Record<string, number>
  isBroken: boolean
  activeFailureId: string | null
  cycleDegree: number
  highlightedPartId: string | null
  metricResult: { formatted: string; state: string; value: number }
  onInputChange: (id: string, val: number) => void
  onSelectPart: (partId: string | null) => void
  onSeekAngle: (deg: number) => void
  onSelectFailure: (failureId: string | null) => void
  onOpenTab: (tab: "plates" | "quiz") => void
}

export function TextbookManual({
  machine,
  inputs,
  isBroken,
  activeFailureId,
  cycleDegree,
  highlightedPartId,
  metricResult,
  onInputChange,
  onSelectPart,
  onSeekAngle,
  onSelectFailure,
  onOpenTab,
}: TextbookManualProps) {
  const throttleFrac = (inputs["throttle"] ?? 85) / 100
  const opr = Math.round(12 + throttleFrac * 30)
  const t3Kelvin = Math.round(320 + throttleFrac * 580)
  const t4Kelvin = Math.round(800 + throttleFrac * 950)

  const outT = inputs["outdoorTemp"] ?? 35
  const setT = inputs["targetTemp"] ?? 22
  const fan = (inputs["fanSpeed"] ?? 80) / 100
  const cop = Math.max(1.8, 5.4 - Math.max(4, outT - setT) * 0.095)
  const qCool = Math.max(0.8, (1.2 + fan * 2.8) * (1 - (outT - 30) * 0.012))
  const qReject = qCool + qCool / cop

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
            { id: "sec-principle", label: "§1 Principle" },
            { id: "sec-how-it-works", label: "§2 How It Works" },
            { id: "sec-schematic", label: "§3 Flow Plate" },
            { id: "sec-equations", label: "§4 Live Equations" },
            { id: "sec-minilab", label: "§5 Live Lab" },
            { id: "sec-failure", label: "§6 Fault Modes" },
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

      {/* §1 ARCHITECTURAL PRINCIPLE */}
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

      {/* §2 STEP-BY-STEP HOW IT WORKS (PLAIN ENGLISH + 3D HIGHLIGHT) */}
      <HowItWorksSteps
        machine={machine}
        highlightedPartId={highlightedPartId}
        onSelectPart={onSelectPart}
      />

      {/* §3 EMBEDDED INTERACTIVE SCHEMATIC */}
      <section id="sec-schematic" className="flex flex-col gap-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="rounded-sm border border-[var(--ink-primary)] bg-[var(--iso-claude-orange)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--ink-primary)]">
              § 1.3
            </span>
            <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">Interactive System Schematic</h2>
          </div>
          <button
            onClick={() => {
              playModeSwitch()
              onOpenTab("plates")
            }}
            className="font-mono text-[11px] font-bold text-[var(--iso-claude-orange-hover)] hover:underline cursor-pointer"
          >
            All Plates →
          </button>
        </div>

        {machine.id === "turbofan" ? (
          <TurbofanSchematic
            highlightedPartId={highlightedPartId}
            onSelectPart={onSelectPart}
            opr={opr}
            t3Kelvin={t3Kelvin}
            t4Kelvin={t4Kelvin}
            bypassRatio={inputs["bypass"] ?? 10}
          />
        ) : machine.id === "split-air-conditioner" ? (
          <SplitAcSchematic
            highlightedPartId={highlightedPartId}
            onSelectPart={onSelectPart}
            qRejectKw={qReject.toFixed(2)}
            qCoolKw={qCool.toFixed(2)}
          />
        ) : machine.id === "radial-engine" ? (
          <RadialFiringMatrix cycleDegree={cycleDegree} onSeekAngle={onSeekAngle} />
        ) : (
          <AlgorithmSchematic
            machine={machine}
            highlightedPartId={highlightedPartId}
            onSelectPart={onSelectPart}
          />
        )}
      </section>

      {/* §4 GOVERNING EQUATIONS WITH LIVE NUMERIC SUBSTITUTION */}
      <section id="sec-equations" className="flex flex-col gap-3.5">
        <div className="flex items-center gap-2">
          <span className="rounded-sm border border-[var(--ink-primary)] bg-[var(--iso-claude-orange)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--ink-primary)]">
            § 1.4
          </span>
          <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
            Governing Equations & Live Substitution
          </h2>
        </div>

        <div className="flex flex-col gap-3">
          {machine.equations.map((eq, idx) => {
            const liveSubstituted = eq.evaluateLatex?.(inputs, isBroken)
            return (
              <div
                key={idx}
                className="overflow-hidden rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] shadow-[2px_2px_0_var(--ink-primary)]"
              >
                <div className="flex items-center justify-between border-b border-[var(--ink-primary)] bg-[var(--bg-stage)] px-3.5 py-1.5 font-mono text-[10px]">
                  <span className="font-bold tracking-wider uppercase text-[var(--ink-primary)]">
                    EQ. 1.{idx + 1} · {eq.name}
                  </span>
                  <span className="rounded-xs border border-[var(--ink-primary)] bg-[var(--tint-sand-orange)] px-1.5 py-0.5 font-bold text-[var(--iso-claude-orange-hover)]">
                    LIVE
                  </span>
                </div>

                {/* Symbolic KaTeX Formula */}
                <div className="px-4 pt-3 pb-2 text-[var(--ink-primary)] bg-[var(--bg-surface)] text-[15px] overflow-x-auto">
                  <MathFormula latex={eq.formula} displayMode />
                </div>

                {/* Live Parameter-Substituted KaTeX Line (= numbers = final output!) */}
                {liveSubstituted && (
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

      {/* §5 INLINE PARAMETRIC MINI-LAB */}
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

      {/* §5 OPERATING & FAILURE MODES (1-CLICK NORMAL / FAULT BAR) */}
      <FailureModeCard
        machine={machine}
        isBroken={isBroken}
        activeFailureId={activeFailureId}
        onSelectFailure={onSelectFailure}
        onOpenQuiz={() => onOpenTab("quiz")}
      />
    </>
  )
}
