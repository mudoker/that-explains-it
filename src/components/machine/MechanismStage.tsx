import * as React from "react"
import {
  Compass,
  Play,
  Pause,
  Scissors,
  Layers,
  Eye,
  Box,
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  AlertTriangle,
  BookOpen,
  Wrench,
  Sliders,
} from "lucide-react"
import type { MachineDefinition, ViewMode } from "@/types/machine"
import { MechanismCanvas } from "./MechanismCanvas"
import { MACHINES } from "@/data/machines"
import { toast } from "sonner"
import { playMechanicalClick, playModeSwitch, playFailureWarning } from "@/lib/audio"

interface MechanismStageProps {
  machine: MachineDefinition
  onNavigateHome?: () => void
  onNavigateLanding?: () => void
  onSelectMachine?: (machine: MachineDefinition) => void
}

export function MechanismStage({ machine, onNavigateHome, onNavigateLanding, onSelectMachine }: MechanismStageProps) {
  const [viewMode, setViewMode] = React.useState<ViewMode>("solid")
  const [isPaused, setIsPaused] = React.useState(false)
  const [speedMultiplier, setSpeedMultiplier] = React.useState(1.0)
  const [isBroken, setIsBroken] = React.useState(false)
  const [currentStep, setCurrentStep] = React.useState(1)
  const [activeTab, setActiveTab] = React.useState<"folio" | "sandbox" | "specs">("folio")

  // Solver inputs state initialized from machine defaults
  const [inputs, setInputs] = React.useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {}
    machine.inputs.forEach((inp) => {
      initial[inp.id] = inp.defaultVal
    })
    return initial
  })

  // Compute live hero metric from mathematical solver
  const computedHero = machine.heroMetric.compute(inputs, isBroken)

  const handleInputChange = (id: string, val: number) => {
    setInputs((prev) => ({ ...prev, [id]: val }))
  }

  const handleTriggerBreak = () => {
    if (isBroken) {
      playMechanicalClick()
      setIsBroken(false)
      toast.success("Mechanism Restored", {
        description: "Operating state restored to nominal engineering tolerances.",
      })
    } else {
      playFailureWarning()
      setIsBroken(true)
      toast.error(machine.breakScenario.title, {
        description: machine.breakScenario.consequence,
      })
    }
  }

  const totalSteps = 4

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-[#F7F3EA] text-[#1A202C]">
      {/* =========================================================================
          1. TOP FLOATING COMMAND BAR (Isometric Ligne Claire Blueprint 4.2)
          ========================================================================= */}
      <header className="z-30 flex h-14 shrink-0 items-center justify-between border-b-[1.5px] border-[#1A202C] bg-[#FAF7F0] px-4 sm:px-6">
        <div className="flex items-center gap-3">
          {onNavigateHome && (
            <button
              onClick={onNavigateHome}
              className="btn-tactile !p-1.5 size-8"
              title="Return to Catalog"
              aria-label="Back"
            >
              <ArrowLeft className="size-4" />
            </button>
          )}

          <div
            onClick={onNavigateLanding}
            className="flex items-center gap-2 cursor-pointer group"
            title="Return to Landing Page"
          >
            <span className="flex size-6 items-center justify-center rounded-xs border-[1.5px] border-[#1A202C] bg-[#DF6347] font-mono text-xs font-bold text-[#FAF7F0] shadow-[1.5px_1.5px_0_#1A202C] group-hover:scale-105 transition-transform">
              TE
            </span>
            <span className="font-mono text-xs font-bold tracking-wider uppercase text-[#1A202C] hidden sm:inline group-hover:underline">
              THAT EXPLAINS IT · WORKBENCH
            </span>
          </div>

          <div className="h-4 w-px bg-[#C8BDA9] mx-1 hidden sm:block" />

          {/* Machine Selector Dropdown */}
          <div className="relative">
            <select
              value={machine.id}
              onChange={(e) => {
                const found = MACHINES.find((m) => m.id === e.target.value)
                if (found && onSelectMachine) {
                  playMechanicalClick()
                  onSelectMachine(found)
                }
              }}
              className="btn-tactile !py-1 !px-2.5 font-mono text-xs cursor-pointer appearance-none pr-7 bg-[#FFFFFF]"
            >
              {MACHINES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.shortName}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs">
              ▾
            </span>
          </div>
        </div>

        {/* View Tabs */}
        <div className="flex items-center gap-1.5">
          {onNavigateLanding && (
            <button
              onClick={() => {
                playMechanicalClick()
                onNavigateLanding()
              }}
              className="btn-tactile !py-1 !px-2.5 text-xs text-[#1A202C] bg-[#FFFFFF] hover:bg-[#FAF7F0]"
              title="Return to Landing Page"
            >
              <Compass className="size-3.5 text-[#DF6347]" />
              <span className="hidden lg:inline">Landing Page</span>
            </button>
          )}
          <button
            onClick={() => setActiveTab("folio")}
            className={`btn-tactile !py-1 !px-3 text-xs ${
              activeTab === "folio" ? "btn-tactile-primary" : ""
            }`}
          >
            <BookOpen className="size-3.5" />
            <span className="hidden md:inline">Educational Folio</span>
          </button>
          <button
            onClick={() => setActiveTab("sandbox")}
            className={`btn-tactile !py-1 !px-3 text-xs ${
              activeTab === "sandbox" ? "btn-tactile-primary" : ""
            }`}
          >
            <Sliders className="size-3.5" />
            <span className="hidden md:inline">Parameters & Math</span>
          </button>
          <button
            onClick={() => setActiveTab("specs")}
            className={`btn-tactile !py-1 !px-3 text-xs ${
              activeTab === "specs" ? "btn-tactile-primary" : ""
            }`}
          >
            <Wrench className="size-3.5" />
            <span className="hidden md:inline">BOM Specs</span>
          </button>
        </div>

        {/* Live Cadence Status Pill */}
        <div className="flex items-center gap-2">
          <div className="pill-ligne-claire hidden lg:inline-flex">
            <span className="size-2 rounded-full bg-[#10b981] animate-pulse" />
            <span>FIRING CADENCE: 80° INTERVAL</span>
          </div>
        </div>
      </header>

      {/* =========================================================================
          2. ASYMMETRIC MAIN WORKBENCH: LEFT NARRATIVE FOLIO (38%) + RIGHT STAGE (62%)
          ========================================================================= */}
      <div className="flex flex-1 overflow-hidden flex-col md:flex-row">
        {/* -----------------------------------------------------------------------
            LEFT NARRATIVE FOLIO: Educational Textbook Manual
            ----------------------------------------------------------------------- */}
        <aside className="w-full md:w-[38%] shrink-0 border-r-[1.5px] border-[#1A202C] bg-[#F7F3EA] overflow-y-auto flex flex-col">
          <div className="p-6 sm:p-8 flex flex-col gap-6">
            {/* Textbook Chapter Header */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#7C776B]">
                  MODULE 01 · RADIAL ENGINE KINEMATICS
                </span>
                <span className="pill-ligne-claire !py-0.5 !px-2 text-[10px]">
                  STEP {currentStep} / {totalSteps}
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1A202C]">
                {machine.name}
              </h1>
              <p className="text-sm text-[#4A5260] leading-relaxed">
                {machine.tagline}
              </p>
            </div>

            {/* Interactive Step Scrubber Rail */}
            <div className="flex items-center justify-between rounded-sm border-[1.5px] border-[#1A202C] bg-[#FAF7F0] p-2.5 shadow-[1.5px_1.5px_0_#1A202C]">
              <button
                disabled={currentStep === 1}
                onClick={() => {
                  playMechanicalClick()
                  setCurrentStep((p) => Math.max(1, p - 1))
                }}
                className="btn-tactile !py-1 !px-2 text-xs disabled:opacity-40"
              >
                <ChevronLeft className="size-3.5" />
                <span>Prev</span>
              </button>

              <div className="flex items-center gap-2">
                {[1, 2, 3, 4].map((step) => (
                  <button
                    key={step}
                    onClick={() => {
                      playMechanicalClick()
                      setCurrentStep(step)
                    }}
                    className={`size-6 rounded-full border-[1.5px] border-[#1A202C] font-mono text-[10px] font-bold transition-all ${
                      currentStep === step
                        ? "bg-[#DF6347] text-[#FAF7F0] shadow-[1.5px_1.5px_0_#1A202C] scale-110"
                        : "bg-[#FFFFFF] text-[#1A202C] hover:bg-[#F1ECE1]"
                    }`}
                  >
                    {step}
                  </button>
                ))}
              </div>

              <button
                disabled={currentStep === totalSteps}
                onClick={() => {
                  playMechanicalClick()
                  setCurrentStep((p) => Math.min(totalSteps, p + 1))
                }}
                className="btn-tactile !py-1 !px-2 text-xs disabled:opacity-40"
              >
                <span>Next</span>
                <ChevronRight className="size-3.5" />
              </button>
            </div>

            {/* ===================================================================
                DYNAMIC TEXTBOOK LESSON CONTENT (Changes with Step)
                =================================================================== */}
            {currentStep === 1 && (
              <div className="flex flex-col gap-4 text-sm text-[#4A5260] leading-relaxed">
                <h2 className="font-display text-lg font-bold text-[#1A202C]">
                  1. The Master & Articulated Rod Architecture
                </h2>
                <p>
                  In a conventional inline engine, each connecting rod connects to its own dedicated crankshaft throw, creating an elongated, heavy crankshaft that suffers from torsional flexing. In contrast, the <strong>9-cylinder radial engine</strong> arranges all cylinders in a circular star around a <strong>single common crankpin journal</strong>.
                </p>
                <p>
                  Because nine large bearing journals cannot physically fit onto one crankpin, engineers devised the <strong>master-and-articulated rod assembly</strong>:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#1A202C]">
                  <li>
                    <strong>Cylinder #1 (Master Rod)</strong>: Houses the massive single-piece bearing that rides directly on the crankshaft throw.
                  </li>
                  <li>
                    <strong>Cylinders #2 through #9 (Articulated Rods)</strong>: Fastened via precision-ground knuckle pins arranged around the circumference of the master rod's big-end flange.
                  </li>
                </ul>

                {/* Key Insight Callout */}
                <div className="rounded-md border-[1.5px] border-[#1A202C] bg-[#EBF5E8] p-3.5 shadow-[2px_2px_0_#1A202C]">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="flex size-5 items-center justify-center rounded-xs bg-[#B8DFB0] border border-[#1A202C] text-[10px] font-bold">
                      ✓
                    </span>
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#1A202C]">
                      Kinematic Quirk: Elliptical Stroke
                    </span>
                  </div>
                  <p className="text-xs text-[#2A3442]">
                    Because articulated knuckle pins orbit about the moving master rod rather than the crankshaft center, articulated pistons trace a slightly elliptical path. As a result, cylinders 2 through 9 have a stroke length up to 0.25 inches longer than cylinder 1!
                  </p>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="flex flex-col gap-4 text-sm text-[#4A5260] leading-relaxed">
                <h2 className="font-display text-lg font-bold text-[#1A202C]">
                  2. Why 9 Cylinders? The 80° Firing Cadence
                </h2>
                <p>
                  A four-stroke internal combustion engine requires <strong>two full crankshaft revolutions (720°)</strong> to complete the intake, compression, power, and exhaust strokes for every cylinder.
                </p>
                <p>
                  To produce smooth power and prevent destructive torsional vibrations, the firing pulses must be spaced at exactly equal angular intervals:
                </p>
                <div className="code-well-dark !py-2.5 !px-3 font-mono text-xs">
                  Δθ = 720° / 9 cylinders = 80.0° Interval
                </div>
                <p>
                  Because the single crankshaft throw passes all nine cylinders consecutively, the engine cannot fire them in sequence (1, 2, 3...) because every cylinder must skip one revolution. Instead, the engine fires <strong>every other cylinder</strong> across two revolutions:
                </p>

                {/* Firing Order Timeline */}
                <div className="rounded-md border-[1.5px] border-[#1A202C] bg-[#FAF7F0] p-3 shadow-[2px_2px_0_#1A202C] flex flex-col gap-2">
                  <div className="flex items-center justify-between font-mono text-xs font-bold">
                    <span>REVOLUTION 1:</span>
                    <span className="text-[#DF6347]">1 → 3 → 5 → 7 → 9</span>
                  </div>
                  <div className="flex items-center justify-between font-mono text-xs font-bold">
                    <span>REVOLUTION 2:</span>
                    <span className="text-[#2358C7]">2 → 4 → 6 → 8</span>
                  </div>
                  <div className="text-[11px] text-[#7C776B] font-mono border-t border-[#C8BDA9] pt-1.5 mt-1">
                    Continuous 80° cadence: 1 - 3 - 5 - 7 - 9 - 2 - 4 - 6 - 8
                  </div>
                </div>

                <p className="text-xs">
                  If an even number of cylinders were used (e.g., 8 or 10), it would be mathematically impossible to achieve an even 80° interval without consecutive firings interfering.
                </p>
              </div>
            )}

            {currentStep === 3 && (
              <div className="flex flex-col gap-4 text-sm text-[#4A5260] leading-relaxed">
                <h2 className="font-display text-lg font-bold text-[#1A202C]">
                  3. Four-Stroke Thermodynamic Cycle (Otto)
                </h2>
                <p>
                  Each of the nine air-cooled cylinders operates on the classic Otto thermodynamic cycle, converting chemical energy from 100LL aviation fuel into mechanical torque:
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-sm border border-[#1A202C] bg-[#FAF7F0] p-2">
                    <span className="font-mono font-bold text-[#2358C7]">1. INTAKE</span>
                    <p className="text-[11px] text-[#4A5260] mt-1">Supercharged manifold mixture enters at 38 inHg.</p>
                  </div>
                  <div className="rounded-sm border border-[#1A202C] bg-[#FAF7F0] p-2">
                    <span className="font-mono font-bold text-[#F5C378]">2. COMPRESSION</span>
                    <p className="text-[11px] text-[#4A5260] mt-1">6.7:1 ratio squeezes gas, heating to ~420°C.</p>
                  </div>
                  <div className="rounded-sm border border-[#1A202C] bg-[#FAF7F0] p-2">
                    <span className="font-mono font-bold text-[#DF6347]">3. POWER</span>
                    <p className="text-[11px] text-[#4A5260] mt-1">Dual magnetos fire at 25° BTDC. Peak pressure: 950 psi.</p>
                  </div>
                  <div className="rounded-sm border border-[#1A202C] bg-[#FAF7F0] p-2">
                    <span className="font-mono font-bold text-[#7C776B]">4. EXHAUST</span>
                    <p className="text-[11px] text-[#4A5260] mt-1">Sodium-cooled valves open to scavenge burnt gas.</p>
                  </div>
                </div>

                {/* Make Something Go Wrong Button */}
                <div className="rounded-md border-[1.5px] border-[#1A202C] bg-[#FDECEC] p-3.5 shadow-[2px_2px_0_#1A202C]">
                  <div className="flex items-center gap-2 mb-1.5">
                    <AlertTriangle className="size-4 text-[#DF6347]" />
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#1A202C]">
                      Make Something Go Wrong
                    </span>
                  </div>
                  <p className="text-xs text-[#2A3442] mb-3">
                    Simulate catastrophic master rod knuckle pin seizure under peak takeoff manifold pressure.
                  </p>
                  <button
                    onClick={handleTriggerBreak}
                    className={`btn-tactile text-xs w-full ${
                      isBroken ? "btn-tactile-primary" : "btn-tactile-danger"
                    }`}
                  >
                    {isBroken ? "Reset Nominal Tolerances" : "Trigger Knuckle Pin Seizure"}
                  </button>
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div className="flex flex-col gap-4 text-sm text-[#4A5260] leading-relaxed">
                <h2 className="font-display text-lg font-bold text-[#1A202C]">
                  4. Mathematical Solver & Power Equations
                </h2>
                <p>
                  The engine's brake power output is calculated in real time using the classic four-stroke indicated work formula:
                </p>

                {/* Dark-Slate Code / Math Well */}
                <div className="code-well-dark">
                  <div className="text-[#8c8b87] mb-1">// Four-Stroke Power Derivation</div>
                  <div>
                    <span className="text-[#F5C378]">BHP</span> = (<span className="text-[#A6C8F0]">BMEP</span> * L * A * N * k) / (33,000 * 2)
                  </div>
                  <div className="mt-2 text-[#8c8b87]">// Operating Point at Takeoff:</div>
                  <div>
                    Displacement: <span className="text-[#B8DFB0]">1,820 cu in (29.8 L)</span>
                  </div>
                  <div>
                    Manifold: <span className="text-[#B8DFB0]">{inputs["manifold"] ?? 38} inHg</span> · RPM:{" "}
                    <span className="text-[#B8DFB0]">{inputs["rpm"] ?? 2100}</span>
                  </div>
                  <div>
                    Brake Horsepower: <span className="text-[#DF6347] font-bold">{computedHero.formatted} BHP</span>
                  </div>
                </div>

                <div className="flex flex-col gap-3 rounded-md border-[1.5px] border-[#1A202C] bg-[#FAF7F0] p-3.5 shadow-[2px_2px_0_#1A202C]">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider">
                    Drive Mechanical Parameters
                  </span>

                  {/* RPM Slider */}
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between font-mono text-xs">
                      <span className="text-[#7C776B]">Crankshaft Speed</span>
                      <span className="font-bold">{inputs["rpm"] ?? 2100} RPM</span>
                    </div>
                    <input
                      type="range"
                      min={1000}
                      max={2400}
                      step={50}
                      value={inputs["rpm"] ?? 2100}
                      onChange={(e) => handleInputChange("rpm", Number(e.target.value))}
                      className="cursor-pointer accent-[#1A202C]"
                    />
                  </div>

                  {/* Manifold Pressure Slider */}
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between font-mono text-xs">
                      <span className="text-[#7C776B]">Manifold Pressure</span>
                      <span className="font-bold">{inputs["manifold"] ?? 38} inHg</span>
                    </div>
                    <input
                      type="range"
                      min={25}
                      max={45}
                      step={1}
                      value={inputs["manifold"] ?? 38}
                      onChange={(e) => handleInputChange("manifold", Number(e.target.value))}
                      className="cursor-pointer accent-[#1A202C]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Bill of Materials Table */}
            <div className="flex flex-col gap-2 border-t-[1.5px] border-[#C8BDA9] pt-4">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#7C776B]">
                Subsystem Bill of Materials
              </span>
              <div className="overflow-hidden rounded-sm border-[1.5px] border-[#1A202C] bg-[#FFFFFF] shadow-[1.5px_1.5px_0_#1A202C]">
                <table className="w-full text-left font-mono text-xs">
                  <thead className="border-b border-[#1A202C] bg-[#FAF7F0] text-[#7C776B]">
                    <tr>
                      <th className="p-2">Component</th>
                      <th className="p-2">Alloy / Material</th>
                      <th className="p-2 text-right">Count</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2DACB]">
                    {machine.parts.slice(0, 5).map((p) => (
                      <tr key={p.id}>
                        <td className="p-2 font-medium text-[#1A202C]">{p.name}</td>
                        <td className="p-2 text-[#7C776B] text-[11px]">{p.material}</td>
                        <td className="p-2 text-right text-[#1A202C]">x{p.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </aside>

        {/* -----------------------------------------------------------------------
            RIGHT STAGE: Full-Height Interactive Isometric Ligne Claire Workbench
            ----------------------------------------------------------------------- */}
        <main className="relative flex-1 overflow-hidden bg-[#FAF7F0] flex flex-col">
          {/* Top Stage Telemetry HUD (Live KPI Chips) */}
          <div className="pointer-events-none absolute inset-x-0 top-4 z-20 flex flex-wrap items-center justify-between px-6 gap-3">
            {/* KPI Chips */}
            <div className="pointer-events-auto flex items-center gap-3 flex-wrap">
              {/* Primary Hero KPI Chip */}
              <div className="rounded-sm border-[1.5px] border-[#1A202C] bg-[#FFFFFF] px-3.5 py-2 shadow-[2px_2px_0_#1A202C]">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] font-bold text-[#7C776B] uppercase tracking-wider">
                    {machine.heroMetric.label}
                  </span>
                  <span
                    className={`size-2 rounded-full ${
                      computedHero.isWarning ? "bg-[#DF6347]" : "bg-[#10b981]"
                    }`}
                  />
                </div>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="font-display text-xl font-bold text-[#1A202C]">
                    {computedHero.formatted}
                  </span>
                  <span className="font-mono text-xs text-[#7C776B]">
                    {machine.heroMetric.unit}
                  </span>
                </div>
              </div>

              {/* Firing Cadence Chip */}
              <div className="rounded-sm border-[1.5px] border-[#1A202C] bg-[#FFFFFF] px-3 py-2 shadow-[2px_2px_0_#1A202C] hidden sm:block">
                <span className="font-mono text-[10px] font-bold text-[#7C776B] uppercase tracking-wider">
                  Firing Cadence
                </span>
                <div className="font-mono text-xs font-bold text-[#1A202C] mt-0.5">
                  1-3-5-7-9-2-4-6-8
                </div>
              </div>

              {/* BMEP Chip */}
              <div className="rounded-sm border-[1.5px] border-[#1A202C] bg-[#FFFFFF] px-3 py-2 shadow-[2px_2px_0_#1A202C] hidden lg:block">
                <span className="font-mono text-[10px] font-bold text-[#7C776B] uppercase tracking-wider">
                  BMEP Pressure
                </span>
                <div className="font-mono text-xs font-bold text-[#1A202C] mt-0.5">
                  195 PSI
                </div>
              </div>
            </div>

            {/* Top-Right Stage Controls: Playback & View Modes */}
            <div className="pointer-events-auto flex items-center gap-2">
              {/* Play / Pause Toggle */}
              <button
                onClick={() => {
                  playMechanicalClick()
                  setIsPaused((p) => !p)
                }}
                className="btn-tactile !py-1.5 !px-3 text-xs"
                title="Pause / Resume Rotation"
              >
                {isPaused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
                <span>{isPaused ? "Run" : "Pause"}</span>
              </button>

              {/* Speed Multipliers */}
              <button
                onClick={() => {
                  playMechanicalClick()
                  setSpeedMultiplier((m) => (m === 1.0 ? 0.5 : m === 0.5 ? 2.0 : 1.0))
                }}
                className="btn-tactile !py-1.5 !px-2.5 text-xs font-mono"
                title="Cycle Speed (0.5x, 1x, 2x)"
              >
                {speedMultiplier}x
              </button>

              {/* View Mode Tactile Buttons */}
              <div className="flex items-center gap-1 rounded-sm border-[1.5px] border-[#1A202C] bg-[#FFFFFF] p-1 shadow-[2px_2px_0_#1A202C]">
                <button
                  onClick={() => {
                    playModeSwitch()
                    setViewMode("solid")
                  }}
                  className={`btn-tactile !border-0 !shadow-none !py-1 !px-2 text-xs ${
                    viewMode === "solid" ? "bg-[#1A202C] !text-[#FAF7F0]" : ""
                  }`}
                  title="Solid Cel-Shaded View"
                >
                  <Box className="size-3.5" />
                  <span className="hidden xl:inline">Solid</span>
                </button>
                <button
                  onClick={() => {
                    playModeSwitch()
                    setViewMode("cutaway")
                  }}
                  className={`btn-tactile !border-0 !shadow-none !py-1 !px-2 text-xs ${
                    viewMode === "cutaway" ? "bg-[#1A202C] !text-[#FAF7F0]" : ""
                  }`}
                  title="Cutaway Section with Diagonal Hatching"
                >
                  <Scissors className="size-3.5" />
                  <span className="hidden xl:inline">Cutaway</span>
                </button>
                <button
                  onClick={() => {
                    playModeSwitch()
                    setViewMode("exploded")
                  }}
                  className={`btn-tactile !border-0 !shadow-none !py-1 !px-2 text-xs ${
                    viewMode === "exploded" ? "bg-[#1A202C] !text-[#FAF7F0]" : ""
                  }`}
                  title="Exploded Drafting Assembly"
                >
                  <Layers className="size-3.5" />
                  <span className="hidden xl:inline">Explode</span>
                </button>
                <button
                  onClick={() => {
                    playModeSwitch()
                    setViewMode("xray")
                  }}
                  className={`btn-tactile !border-0 !shadow-none !py-1 !px-2 text-xs ${
                    viewMode === "xray" ? "bg-[#1A202C] !text-[#FAF7F0]" : ""
                  }`}
                  title="X-Ray Blueprint Translucency"
                >
                  <Eye className="size-3.5" />
                  <span className="hidden xl:inline">X-Ray</span>
                </button>
              </div>
            </div>
          </div>

          {/* The Isometric Ligne Claire 3D Canvas */}
          <div className="relative size-full flex-1">
            <MechanismCanvas
              machine={machine}
              viewMode={viewMode}
              inputs={inputs}
              isBroken={isBroken}
              isPaused={isPaused}
              speedMultiplier={speedMultiplier}
              activeCylinderIndex={currentStep}
            />
          </div>

          {/* Bottom Interactive Step Dock */}
          <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-4">
            <div className="pointer-events-auto flex items-center gap-3 rounded-sm border-[1.5px] border-[#1A202C] bg-[#FAF7F0] px-4 py-2 shadow-[2px_2px_0_#1A202C]">
              <span className="font-mono text-xs font-bold text-[#1A202C]">
                {currentStep === 1 && "Step 1: Master-and-Articulated Rod Kinematics"}
                {currentStep === 2 && "Step 2: Odd-Cylinder 80° Firing Sequence"}
                {currentStep === 3 && "Step 3: Four-Stroke Thermodynamic Conversion"}
                {currentStep === 4 && "Step 4: Supercharging & Power Derivation"}
              </span>

              <div className="flex items-center gap-1.5 border-l border-[#C8BDA9] pl-3">
                <button
                  disabled={currentStep === 1}
                  onClick={() => setCurrentStep((p) => Math.max(1, p - 1))}
                  className="btn-tactile !py-0.5 !px-1.5 text-xs disabled:opacity-40"
                >
                  ←
                </button>
                <span className="font-mono text-xs font-bold">
                  {currentStep} / {totalSteps}
                </span>
                <button
                  disabled={currentStep === totalSteps}
                  onClick={() => setCurrentStep((p) => Math.min(totalSteps, p + 1))}
                  className="btn-tactile !py-0.5 !px-1.5 text-xs disabled:opacity-40"
                >
                  →
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
