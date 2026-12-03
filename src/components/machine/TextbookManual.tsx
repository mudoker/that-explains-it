import { AlertTriangle, HelpCircle } from "lucide-react"
import type { MachineDefinition } from "@/types/machine"
import { MathFormula } from "@/components/ui/math-formula"
import { TurbofanSchematic } from "./schematics/TurbofanSchematic"
import { SplitAcSchematic } from "./schematics/SplitAcSchematic"
import { RadialFiringMatrix } from "./schematics/RadialFiringMatrix"
import { AlgorithmSchematic } from "./schematics/AlgorithmSchematic"
import { playMechanicalClick, playModeSwitch, playFailureWarning } from "@/lib/audio"

interface TextbookManualProps {
  machine: MachineDefinition
  inputs: Record<string, number>
  isBroken: boolean
  cycleDegree: number
  highlightedPartId: string | null
  metricResult: { formatted: string; state: string; value: number }
  onInputChange: (id: string, val: number) => void
  onSelectPart: (partId: string | null) => void
  onSeekAngle: (deg: number) => void
  onToggleBroken: () => void
  onOpenTab: (tab: "plates" | "quiz") => void
}

export function TextbookManual({
  machine,
  inputs,
  isBroken,
  cycleDegree,
  highlightedPartId,
  metricResult,
  onInputChange,
  onSelectPart,
  onSeekAngle,
  onToggleBroken,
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
      <div className="flex flex-col gap-2 border-b-[1.5px] border-[#1A202C] pb-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-bold tracking-widest uppercase text-[#D96D36]">
            ENGINEERING MANUAL · {machine.category.toUpperCase()}
          </span>
          <span className="rounded-sm border border-[#1A202C] bg-[#FDF0E6] px-2 py-0.5 font-mono text-[10px] font-bold">
            PLATE {machine.id.slice(0, 3).toUpperCase()}-01
          </span>
        </div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#1A202C]">{machine.name}</h1>
        <p className="text-xs font-mono text-[#7C776B] leading-relaxed">{machine.tagline}</p>

        <div className="flex flex-wrap items-center gap-1.5 pt-2">
          {[
            { id: "sec-principle", label: "§1 Principle" },
            { id: "sec-schematic", label: "§2 Flow Plate" },
            { id: "sec-equations", label: "§3 Live Equations" },
            { id: "sec-minilab", label: "§4 Live Lab" },
            { id: "sec-failure", label: "§5 Failure Mode" },
          ].map((s) => (
            <button
              key={s.id}
              onClick={() => scrollTo(s.id)}
              className="rounded-sm border border-[#1A202C] bg-[#FFFFFF] px-2 py-0.5 font-mono text-[10px] font-bold text-[#1A202C] shadow-[1px_1px_0_#1A202C] hover:bg-[#FDF0E6] cursor-pointer"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* §1 ARCHITECTURAL PRINCIPLE */}
      <section id="sec-principle" className="flex flex-col gap-3.5 text-sm text-[#4A5260] leading-relaxed">
        <div className="flex items-center gap-2">
          <span className="rounded-sm border border-[#1A202C] bg-[#EC8B53] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1A202C]">
            § 1.1
          </span>
          <h2 className="font-display text-lg font-bold text-[#1A202C]">Architectural Principle & Envelope</h2>
        </div>
        <p>{machine.description}</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { label: "Length", val: machine.dimensions.length },
            { label: "Span", val: machine.dimensions.diameter ?? "Modular" },
            { label: "Mass / Space", val: machine.dimensions.weight },
            { label: "Scale", val: machine.dimensions.scale },
          ].map((dim) => (
            <div key={dim.label} className="rounded-sm border-[1.5px] border-[#1A202C] bg-[#FFFFFF] p-2.5 shadow-[1.5px_1.5px_0_#1A202C]">
              <span className="font-mono text-[9px] uppercase text-[#7C776B] block">{dim.label}</span>
              <span className="font-mono text-xs font-bold text-[#1A202C]">{dim.val}</span>
            </div>
          ))}
        </div>
        <div className="rounded-md border-[1.5px] border-[#1A202C] bg-[#FDF0E6] p-3.5 shadow-[2px_2px_0_#1A202C]">
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#D96D36] block mb-1">
            NOMINAL DESIGN OPERATING POINT
          </span>
          <p className="font-mono text-xs text-[#1A202C] font-semibold">{machine.operatingPoint}</p>
        </div>
      </section>

      {/* §2 EMBEDDED INTERACTIVE SCHEMATIC */}
      <section id="sec-schematic" className="flex flex-col gap-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="rounded-sm border border-[#1A202C] bg-[#EC8B53] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1A202C]">
              § 1.2
            </span>
            <h2 className="font-display text-lg font-bold text-[#1A202C]">Interactive System Schematic</h2>
          </div>
          <button
            onClick={() => {
              playModeSwitch()
              onOpenTab("plates")
            }}
            className="font-mono text-[11px] font-bold text-[#D96D36] hover:underline cursor-pointer"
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

      {/* §3 GOVERNING EQUATIONS WITH LIVE NUMERIC SUBSTITUTION */}
      <section id="sec-equations" className="flex flex-col gap-3.5">
        <div className="flex items-center gap-2">
          <span className="rounded-sm border border-[#1A202C] bg-[#EC8B53] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1A202C]">
            § 1.3
          </span>
          <h2 className="font-display text-lg font-bold text-[#1A202C]">
            Governing Equations & Live Substitution
          </h2>
        </div>

        <div className="flex flex-col gap-3">
          {machine.equations.map((eq, idx) => {
            const liveSubstituted = eq.evaluateLatex?.(inputs, isBroken)
            return (
              <div
                key={idx}
                className="overflow-hidden rounded-md border-[1.5px] border-[#1A202C] bg-[#FFFFFF] shadow-[2px_2px_0_#1A202C]"
              >
                <div className="flex items-center justify-between border-b border-[#1A202C] bg-[#FAF7F0] px-3.5 py-1.5 font-mono text-[10px]">
                  <span className="font-bold tracking-wider uppercase text-[#1A202C]">
                    EQ. 1.{idx + 1} · {eq.name}
                  </span>
                  <span className="rounded-xs border border-[#1A202C] bg-[#FDF0E6] px-1.5 py-0.5 font-bold text-[#D96D36]">
                    LIVE
                  </span>
                </div>

                {/* Symbolic KaTeX Formula */}
                <div className="px-4 pt-3 pb-2 text-[#1A202C] bg-[#FFFFFF] text-[15px] overflow-x-auto">
                  <MathFormula latex={eq.formula} displayMode />
                </div>

                {/* Live Parameter-Substituted KaTeX Line (= numbers = final output!) */}
                {liveSubstituted && (
                  <div className="mx-3 mb-3 rounded-sm border border-[#E2DACB] bg-[#FDF0E6]/65 px-3 py-2 text-[#1A202C] text-[13.5px] overflow-x-auto">
                    <MathFormula latex={liveSubstituted} displayMode />
                  </div>
                )}

                <div className="border-t border-[#E2DACB] bg-[#F7F3EA] px-3.5 py-2 text-[11.5px] text-[#4A5260] leading-relaxed">
                  {eq.description}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* §4 INLINE PARAMETRIC MINI-LAB */}
      <section id="sec-minilab" className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="rounded-sm border border-[#1A202C] bg-[#EC8B53] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1A202C]">
            § 1.4
          </span>
          <h2 className="font-display text-lg font-bold text-[#1A202C]">Interactive Parameter Lab</h2>
        </div>

        <div className="flex flex-col gap-3.5 rounded-md border-[1.5px] border-[#1A202C] bg-[#FFFFFF] p-4 shadow-[2px_2px_0_#1A202C]">
          {machine.inputs.map((inp) => (
            <div key={inp.id} className="flex flex-col gap-1">
              <div className="flex justify-between font-mono text-xs">
                <span className="font-bold text-[#1A202C]">{inp.label}</span>
                <span className="rounded-xs bg-[#FDF0E6] border border-[#1A202C] px-1.5 py-0.5 font-bold text-[#1A202C]">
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
                className="w-full cursor-pointer accent-[#EC8B53]"
              />
              <div className="flex justify-between font-mono text-[10px] text-[#7C776B]">
                <span>Min: {inp.min}{inp.unit}</span>
                <span>Nominal: {inp.defaultVal}{inp.unit}</span>
                <span>Max: {inp.max}{inp.unit}</span>
              </div>
            </div>
          ))}
          <div className="flex items-center justify-between pt-2 border-t border-[#E2DACB] font-mono text-xs">
            <span className="text-[#7C776B]">Solved {machine.heroMetric.label}:</span>
            <span className="font-bold text-sm text-[#D96D36]">
              {metricResult.formatted} {machine.heroMetric.unit} ({metricResult.state})
            </span>
          </div>
        </div>
      </section>

      {/* §5 FAILURE MODE ANALYSIS */}
      <section id="sec-failure" className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="rounded-sm border border-[#1A202C] bg-[#F2A8A8] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1A202C]">
            § 1.5
          </span>
          <h2 className="font-display text-lg font-bold text-[#1A202C]">
            Failure Mode: {machine.breakScenario.title}
          </h2>
        </div>

        <div className="rounded-md border-[1.5px] border-[#1A202C] bg-[#FDECEC] p-4 shadow-[2px_2px_0_#1A202C] flex flex-col gap-2.5">
          <p className="text-xs text-[#1A202C] leading-relaxed">
            <strong>Physical Consequence:</strong> {machine.breakScenario.consequence}
          </p>
          <p className="text-xs text-[#4A5260] leading-relaxed">
            <strong>Telemetry Impact:</strong> {machine.breakScenario.solverImpact}
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              onClick={() => {
                playFailureWarning()
                onToggleBroken()
              }}
              className={`btn-tactile py-1.5 px-3 text-xs font-bold ${
                isBroken ? "btn-tactile-primary" : "btn-tactile-coral"
              }`}
            >
              <AlertTriangle className="size-3.5" />
              <span>{isBroken ? "Restore Nominal System" : "Trigger Fire / Smoke Failure"}</span>
            </button>

            <button
              onClick={() => {
                playModeSwitch()
                onOpenTab("quiz")
              }}
              className="btn-tactile btn-tactile-primary py-1.5 px-3 text-xs font-bold"
            >
              <HelpCircle className="size-3.5" />
              <span>Take Chapter Quiz →</span>
            </button>
          </div>
        </div>
      </section>
    </>
  )
}
