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
  HelpCircle,
  Activity,
  CheckCircle2,
  RotateCcw,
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

// 9-Cylinder firing order sequence for radial four-stroke
const CYLINDER_ORDER = [1, 3, 5, 7, 9, 2, 4, 6, 8]

interface QuizQuestion {
  id: number
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

const RADIAL_QUIZ: QuizQuestion[] = [
  {
    id: 1,
    question: "Why does a single-throw four-stroke radial engine require an ODD number of cylinders (e.g., 9)?",
    options: [
      "To save structural mass on the forged crankcase perimeter.",
      "A four-stroke cycle spans two revolutions (720°); an odd count allows firing every other cylinder at an even interval (720° / 9 = 80°).",
      "Because magnetos can only emit high-voltage pulses in odd integer pulses.",
      "To prevent oil from gathering in the inverted lower cylinders.",
    ],
    correctIndex: 1,
    explanation:
      "Because a 4-stroke engine takes 720° to cycle all cylinders, firing consecutive cylinders would fire them twice as fast as the single throw passes. Firing every other cylinder across 2 revolutions yields an identical 80° interval only when the total count is odd.",
  },
  {
    id: 2,
    question: "How do the articulated slave connecting rods attach to the single crankpin?",
    options: [
      "Each rod rides on its own separate crankpin journal on a long multi-throw crankshaft.",
      "They are attached via hardened steel knuckle pins to the big-end flange of the Master Rod on Cylinder #1.",
      "They float loosely in hydrodynamic oil channels machined directly into the crankcase walls.",
      "They bolt directly to the cam ring planetary reduction gear.",
    ],
    correctIndex: 1,
    explanation:
      "Nine large bearing journals cannot physically fit onto one single crankpin. Cylinder #1 carries the one Master Rod that encircles the crankpin; the remaining 8 slave rods articulate from knuckle pins around its big-end flange.",
  },
  {
    id: 3,
    question: "If the engine runs at 2,400 RPM with a 4-lobe cam ring, at what speed and direction does the cam ring turn?",
    options: [
      "2,400 RPM in the same direction as the crankshaft.",
      "1,200 RPM in the same direction as the crankshaft.",
      "300 RPM (1/8 engine speed) in the OPPOSITE direction to the crankshaft.",
      "600 RPM (1/4 engine speed) in the OPPOSITE direction to the crankshaft.",
    ],
    correctIndex: 2,
    explanation:
      "Formula: N_cam = N_crank / (2 * lobes) = 2,400 / (2 * 4) = 300 RPM. The cam ring turns in reverse at 1/8 engine speed so its 4 lobes actuate valves on all 9 cylinders at the exact 80° cadence.",
  },
  {
    id: 4,
    question: "Why do articulated slave pistons have slightly different stroke lengths than the Master piston?",
    options: [
      "Slave cylinders are bored to larger millimeter diameters to balance heat.",
      "Knuckle pins orbit the moving master rod axis rather than the crank center, tracing an elliptical kinematic path.",
      "Centrifugal forces compress the lower connecting rods under high load.",
      "To account for atmospheric pressure changes in supercharged aircraft.",
    ],
    correctIndex: 1,
    explanation:
      "Because the knuckle pins are located at an offset radius from the crankpin on the master rod body, their trajectory is an ellipse. This causes slave pistons to travel up to 0.25 inches further than the master piston.",
  },
]

export function MechanismStage({
  machine,
  onNavigateHome,
  onNavigateLanding,
  onSelectMachine,
}: MechanismStageProps) {
  const [viewMode, setViewMode] = React.useState<ViewMode>("solid")
  const [isPaused, setIsPaused] = React.useState(false)
  const [speedMultiplier, setSpeedMultiplier] = React.useState(1.0)
  const [isBroken, setIsBroken] = React.useState(false)
  const [currentStep, setCurrentStep] = React.useState(1)
  const [activeTab, setActiveTab] = React.useState<"folio" | "quiz" | "matrix" | "specs">("folio")

  // Selected cylinder for inspection in matrix
  const [selectedCylinder, setSelectedCylinder] = React.useState<number>(1)

  // Quiz state
  const [quizAnswers, setQuizAnswers] = React.useState<Record<number, number | null>>({
    1: null,
    2: null,
    3: null,
    4: null,
  })
  const [quizSubmitted, setQuizSubmitted] = React.useState(false)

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
      toast.success("Nominal Tolerances Restored", {
        description: "Connecting rod bearing lubrication and manifold pressure normalized.",
      })
    } else {
      playFailureWarning()
      setIsBroken(true)
      toast.error(machine.breakScenario.title, {
        description: machine.breakScenario.consequence,
      })
    }
  }

  const handleQuizSelect = (qId: number, optionIdx: number) => {
    if (quizSubmitted) return
    playMechanicalClick()
    setQuizAnswers((prev) => ({ ...prev, [qId]: optionIdx }))
  }

  const score = Object.entries(quizAnswers).reduce((acc, [qId, ans]) => {
    const q = RADIAL_QUIZ.find((x) => x.id === Number(qId))
    return acc + (q && ans === q.correctIndex ? 1 : 0)
  }, 0)

  const totalSteps = 5

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-[#F7F3EA] text-[#1A202C]">
      {/* =========================================================================
          1. TOP FLOATING COMMAND BAR
          ========================================================================= */}
      <header className="z-30 flex h-14 shrink-0 items-center justify-between border-b-[1.5px] border-[#1A202C] bg-[#FAF7F0] px-4 sm:px-6">
        <div className="flex items-center gap-3">
          {onNavigateHome && (
            <button
              onClick={onNavigateHome}
              className="btn-tactile !p-1.5 size-8"
              title="Return to Catalog"
              aria-label="Back to Catalog"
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
              <span className="hidden xl:inline">Landing</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab("folio")}
            className={`btn-tactile !py-1 !px-3 text-xs ${
              activeTab === "folio" ? "btn-tactile-primary" : ""
            }`}
          >
            <BookOpen className="size-3.5" />
            <span className="hidden md:inline">Textbook Folio</span>
          </button>

          <button
            onClick={() => setActiveTab("matrix")}
            className={`btn-tactile !py-1 !px-3 text-xs ${
              activeTab === "matrix" ? "btn-tactile-primary" : ""
            }`}
          >
            <Activity className="size-3.5" />
            <span className="hidden md:inline">Firing Matrix</span>
          </button>

          <button
            onClick={() => setActiveTab("quiz")}
            className={`btn-tactile !py-1 !px-3 text-xs ${
              activeTab === "quiz" ? "btn-tactile-amber" : ""
            }`}
          >
            <HelpCircle className="size-3.5" />
            <span className="hidden md:inline">Quiz</span>
          </button>

          <button
            onClick={() => setActiveTab("specs")}
            className={`btn-tactile !py-1 !px-3 text-xs ${
              activeTab === "specs" ? "btn-tactile-primary" : ""
            }`}
          >
            <Wrench className="size-3.5" />
            <span className="hidden md:inline">BOM</span>
          </button>
        </div>

        {/* Cadence Status Pill */}
        <div className="flex items-center gap-2">
          <div className="pill-ligne-claire hidden lg:inline-flex">
            <span className="size-2 rounded-full bg-[#10b981] animate-pulse" />
            <span>CADENCE: 80° INTERVAL</span>
          </div>
        </div>
      </header>

      {/* =========================================================================
          2. TWO-COLUMN SPLIT:
             LEFT: 3D ISOMETRIC STAGE (60%)
             RIGHT: NARRATIVE FOLIO TEXTBOOK (40%)
          ========================================================================= */}
      <div className="flex flex-1 overflow-hidden flex-col md:flex-row">
        {/* -----------------------------------------------------------------------
            LEFT: Full-Height Interactive 3D Isometric Ligne Claire Stage (60%)
            ----------------------------------------------------------------------- */}
        <main className="relative flex-1 min-w-0 overflow-hidden bg-[#FAF7F0] flex flex-col border-b md:border-b-0 md:border-r-[1.5px] border-[#1A202C]">
          {/* Top Stage Telemetry HUD */}
          <div className="pointer-events-none absolute inset-x-0 top-4 z-20 flex flex-wrap items-center justify-between px-6 gap-3">
            {/* Live KPI Chips */}
            <div className="pointer-events-auto flex items-center gap-3 flex-wrap">
              {/* Primary Brake Horsepower Chip */}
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
                  <span className="font-display text-2xl font-bold text-[#1A202C]">
                    {computedHero.formatted}
                  </span>
                  <span className="font-mono text-xs text-[#7C776B]">
                    {machine.heroMetric.unit}
                  </span>
                </div>
              </div>

              {/* Crankshaft Speed */}
              <div className="rounded-sm border-[1.5px] border-[#1A202C] bg-[#FFFFFF] px-3 py-2 shadow-[2px_2px_0_#1A202C] hidden sm:block">
                <span className="font-mono text-[10px] font-bold text-[#7C776B] uppercase tracking-wider">
                  Engine Speed
                </span>
                <div className="font-mono text-xs font-bold text-[#1A202C] mt-0.5">
                  {inputs["rpm"] ?? 2100} RPM
                </div>
              </div>

              {/* Active Firing Sequence */}
              <div className="rounded-sm border-[1.5px] border-[#1A202C] bg-[#FFFFFF] px-3 py-2 shadow-[2px_2px_0_#1A202C] hidden xl:block">
                <span className="font-mono text-[10px] font-bold text-[#7C776B] uppercase tracking-wider">
                  Firing Cadence
                </span>
                <div className="font-mono text-xs font-bold text-[#DF6347] mt-0.5">
                  1-3-5-7-9-2-4-6-8
                </div>
              </div>

              {/* BMEP Pressure */}
              <div className="rounded-sm border-[1.5px] border-[#1A202C] bg-[#FFFFFF] px-3 py-2 shadow-[2px_2px_0_#1A202C] hidden 2xl:block">
                <span className="font-mono text-[10px] font-bold text-[#7C776B] uppercase tracking-wider">
                  BMEP
                </span>
                <div className="font-mono text-xs font-bold text-[#1A202C] mt-0.5">
                  195 PSI
                </div>
              </div>
            </div>

            {/* Playback & View Mode Controls */}
            <div className="pointer-events-auto flex items-center gap-2">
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

              {/* View Modes */}
              <div className="flex items-center gap-1 rounded-sm border-[1.5px] border-[#1A202C] bg-[#FFFFFF] p-1 shadow-[2px_2px_0_#1A202C]">
                <button
                  onClick={() => {
                    playModeSwitch()
                    setViewMode("solid")
                  }}
                  className={`btn-tactile !border-0 !shadow-none !py-1 !px-2 text-xs ${
                    viewMode === "solid" ? "bg-[#1A202C] !text-[#FAF7F0]" : ""
                  }`}
                  title="Cel-Shaded Solid"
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
                  title="Cutaway Section"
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
                  title="Exploded Assembly"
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
                  title="X-Ray Blueprint"
                >
                  <Eye className="size-3.5" />
                  <span className="hidden xl:inline">X-Ray</span>
                </button>
              </div>
            </div>
          </div>

          {/* 3D WebGL Canvas */}
          <div className="relative size-full flex-1">
            <MechanismCanvas
              machine={machine}
              viewMode={viewMode}
              inputs={inputs}
              isBroken={isBroken}
              isPaused={isPaused}
              speedMultiplier={speedMultiplier}
              activeCylinderIndex={selectedCylinder}
            />
          </div>

          {/* Bottom Interactive Step Dock */}
          <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-4">
            <div className="pointer-events-auto flex items-center gap-3 rounded-sm border-[1.5px] border-[#1A202C] bg-[#FAF7F0] px-4 py-2 shadow-[2px_2px_0_#1A202C]">
              <span className="font-mono text-xs font-bold text-[#1A202C]">
                {currentStep === 1 && "Module 1: Master & Articulated Kinematic Linkage"}
                {currentStep === 2 && "Module 2: The Odd-Cylinder 80° Firing Cadence"}
                {currentStep === 3 && "Module 3: Four-Stroke Thermodynamic Cycle (Otto)"}
                {currentStep === 4 && "Module 4: Supercharging & Mathematical Power Derivations"}
                {currentStep === 5 && "Module 5: Interactive Knowledge Check & Mechanical Quiz"}
              </span>

              <div className="flex items-center gap-1.5 border-l border-[#C8BDA9] pl-3">
                <button
                  disabled={currentStep === 1}
                  onClick={() => {
                    playMechanicalClick()
                    setCurrentStep((p) => Math.max(1, p - 1))
                  }}
                  className="btn-tactile !py-0.5 !px-1.5 text-xs disabled:opacity-40"
                >
                  ←
                </button>
                <span className="font-mono text-xs font-bold">
                  {currentStep} / {totalSteps}
                </span>
                <button
                  disabled={currentStep === totalSteps}
                  onClick={() => {
                    playMechanicalClick()
                    setCurrentStep((p) => Math.min(totalSteps, p + 1))
                  }}
                  className="btn-tactile !py-0.5 !px-1.5 text-xs disabled:opacity-40"
                >
                  →
                </button>
              </div>
            </div>
          </div>
        </main>

        {/* -----------------------------------------------------------------------
            RIGHT: Extensive Educational Narrative Folio (40%, Scrollable Textbook)
            ----------------------------------------------------------------------- */}
        <aside className="w-full md:w-[42%] lg:w-[40%] xl:w-[38%] shrink-0 bg-[#F7F3EA] overflow-y-auto flex flex-col">
          <div className="p-6 sm:p-8 flex flex-col gap-6">
            {/* Textbook Chapter Header */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#7C776B]">
                  AEROSPACE ENGINEERING · MANUAL VOL. 09
                </span>
                <span className="pill-ligne-claire !py-0.5 !px-2 text-[10px]">
                  STEP {currentStep} OF {totalSteps}
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1A202C]">
                {machine.name}
              </h1>
              <p className="text-sm text-[#4A5260] leading-relaxed">
                {machine.tagline}
              </p>
            </div>

            {/* Stepper Scrubber with Direct Chapter Buttons */}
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

              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((step) => (
                  <button
                    key={step}
                    onClick={() => {
                      playMechanicalClick()
                      setCurrentStep(step)
                      if (step === 5) setActiveTab("quiz")
                      else setActiveTab("folio")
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
                TAB: FIRING ORDER MATRIX (Interactive Visual Cadence)
                =================================================================== */}
            {activeTab === "matrix" && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-[#1A202C]">
                    Interactive Firing Cadence Dial
                  </h2>
                  <span className="font-mono text-xs text-[#7C776B]">Click Cylinder to Inspect</span>
                </div>
                <p className="text-xs text-[#4A5260] leading-relaxed">
                  The 9 cylinders are arranged spatially at 40° intervals around the crankcase, but they fire at equal 80° intervals across 2 full crankshaft rotations.
                </p>

                <div className="grid grid-cols-3 gap-2">
                  {CYLINDER_ORDER.map((cylNum, idx) => {
                    const isSelected = selectedCylinder === cylNum
                    const isMaster = cylNum === 1
                    return (
                      <button
                        key={cylNum}
                        onClick={() => {
                          playMechanicalClick()
                          setSelectedCylinder(cylNum)
                        }}
                        className={`rounded-sm border-[1.5px] border-[#1A202C] p-2.5 text-left transition-all ${
                          isSelected
                            ? "bg-[#DF6347] text-[#FAF7F0] shadow-[2px_2px_0_#1A202C] scale-102"
                            : "bg-[#FFFFFF] text-[#1A202C] hover:bg-[#FAF7F0]"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold">Cyl #{cylNum}</span>
                          <span className="font-mono text-[9px] opacity-80">#{idx + 1} in order</span>
                        </div>
                        <div className="text-[11px] font-mono mt-1 font-semibold">
                          {isMaster ? "MASTER ROD" : "Articulated"}
                        </div>
                        <div className="text-[10px] opacity-75 font-mono">
                          Angle: {((cylNum - 1) * 40)}°
                        </div>
                      </button>
                    )
                  })}
                </div>

                <div className="rounded-md border-[1.5px] border-[#1A202C] bg-[#EBF5E8] p-3 shadow-[1.5px_1.5px_0_#1A202C]">
                  <span className="font-mono text-xs font-bold text-[#1A202C]">
                    Inspecting Cylinder #{selectedCylinder}:
                  </span>
                  <p className="text-xs text-[#4A5260] mt-1">
                    {selectedCylinder === 1
                      ? "Cylinder #1 houses the Master Connecting Rod. It bears the entire direct gas pressure load of the crankpin journal and supports all 8 articulated slave rods."
                      : `Cylinder #${selectedCylinder} is an articulated slave cylinder. Its connecting rod connects via a precision knuckle pin to the master rod big-end flange.`}
                  </p>
                </div>
              </div>
            )}

            {/* ===================================================================
                TAB: QUIZ (Interactive Knowledge Check)
                =================================================================== */}
            {activeTab === "quiz" && (
              <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between border-b border-[#C8BDA9] pb-3">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[#1A202C]">
                      Mechanical Comprehension Quiz
                    </h2>
                    <p className="text-xs text-[#7C776B]">Test your knowledge of radial engine kinematics</p>
                  </div>
                  {quizSubmitted && (
                    <div className="pill-ligne-claire !py-1 !px-3 font-mono text-xs bg-[#B8DFB0]">
                      Score: {score} / {RADIAL_QUIZ.length}
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-5">
                  {RADIAL_QUIZ.map((q, qIndex) => {
                    const selected = quizAnswers[q.id]
                    return (
                      <div
                        key={q.id}
                        className="rounded-md border-[1.5px] border-[#1A202C] bg-[#FAF7F0] p-4 shadow-[2px_2px_0_#1A202C] flex flex-col gap-3"
                      >
                        <div className="flex items-start gap-2">
                          <span className="flex size-5 shrink-0 items-center justify-center rounded-xs bg-[#1A202C] font-mono text-[10px] font-bold text-[#FAF7F0]">
                            {qIndex + 1}
                          </span>
                          <span className="font-sans text-xs font-bold text-[#1A202C] leading-snug">
                            {q.question}
                          </span>
                        </div>

                        <div className="flex flex-col gap-1.5 pl-7">
                          {q.options.map((opt, optIndex) => {
                            const isChosen = selected === optIndex
                            const isCorrect = q.correctIndex === optIndex
                            let optBg = "bg-[#FFFFFF] hover:bg-[#F1ECE1]"
                            if (quizSubmitted) {
                              if (isCorrect) optBg = "bg-[#B8DFB0] border-[#1A202C] font-bold"
                              else if (isChosen && !isCorrect) optBg = "bg-[#F2A8A8] border-[#1A202C]"
                            } else if (isChosen) {
                              optBg = "bg-[#1A202C] text-[#FAF7F0]"
                            }

                            return (
                              <button
                                key={optIndex}
                                onClick={() => handleQuizSelect(q.id, optIndex)}
                                className={`rounded-sm border-[1.5px] border-[#1A202C] p-2 text-left font-sans text-xs transition-all flex items-start gap-2 ${optBg}`}
                              >
                                <span className="font-mono text-[10px] font-bold opacity-75">
                                  {String.fromCharCode(65 + optIndex)})
                                </span>
                                <span>{opt}</span>
                              </button>
                            )
                          })}
                        </div>

                        {quizSubmitted && (
                          <div className="mt-1 rounded-sm bg-[#EBF2FA] p-2.5 text-[11px] text-[#2A3442] border border-[#A6C8F0] leading-relaxed">
                            <strong>Engineering Explanation:</strong> {q.explanation}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>

                <div className="flex items-center gap-3">
                  {!quizSubmitted ? (
                    <button
                      onClick={() => {
                        playModeSwitch()
                        setQuizSubmitted(true)
                      }}
                      className="btn-tactile btn-tactile-primary w-full py-2.5 text-xs font-bold"
                    >
                      <CheckCircle2 className="size-4" />
                      <span>Submit Answers & Grade</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        playMechanicalClick()
                        setQuizSubmitted(false)
                        setQuizAnswers({ 1: null, 2: null, 3: null, 4: null })
                      }}
                      className="btn-tactile w-full py-2.5 text-xs font-bold"
                    >
                      <RotateCcw className="size-4" />
                      <span>Retake Quiz</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* ===================================================================
                TAB: FOLIO CHAPTER CONTENT (Step 1 to 5)
                =================================================================== */}
            {activeTab === "folio" && (
              <>
                {currentStep === 1 && (
                  <div className="flex flex-col gap-4 text-sm text-[#4A5260] leading-relaxed">
                    <h2 className="font-display text-lg font-bold text-[#1A202C]">
                      1. The Master & Articulated Rod Architecture
                    </h2>
                    <p>
                      In typical inline engines, each connecting rod rides on its own dedicated crankshaft journal, requiring a long, heavy crankshaft prone to torsional twisting. In the <strong>9-cylinder radial engine</strong>, all cylinders radiate outward in a star pattern around a <strong>single common crankpin journal</strong>.
                    </p>
                    <p>
                      Because nine separate connecting rods cannot fit onto a single crankpin bearing, engineers engineered the <strong>Master-and-Articulated Rod Linkage</strong>:
                    </p>
                    <ul className="list-disc pl-5 space-y-2 text-xs text-[#1A202C]">
                      <li>
                        <strong>Master Rod (Cylinder #1)</strong>: Forged from single-piece 4340 nickel-chromium-molybdenum steel. Its big-end split bearing embraces the crankshaft throw directly.
                      </li>
                      <li>
                        <strong>Articulated Slave Rods (Cylinders #2 to #9)</strong>: Drop-forged H-beam links connected via case-hardened knuckle pins positioned around the circumference of the master rod's big-end flange.
                      </li>
                    </ul>

                    {/* Kinematic Quirk Callout */}
                    <div className="rounded-md border-[1.5px] border-[#1A202C] bg-[#EBF5E8] p-3.5 shadow-[2px_2px_0_#1A202C]">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="flex size-5 items-center justify-center rounded-xs bg-[#B8DFB0] border border-[#1A202C] text-[10px] font-bold">
                          ✓
                        </span>
                        <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#1A202C]">
                          Kinematic Quirk: Elliptical Piston Travel
                        </span>
                      </div>
                      <p className="text-xs text-[#2A3442]">
                        Because knuckle pins orbit about the moving master rod rather than the crankshaft center, articulated pistons trace a slightly elliptical path. Consequently, articulated cylinders travel up to 0.25 inches further than the master cylinder, resulting in slightly varied compression ratios across the cylinders!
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
                      A four-stroke engine requires <strong>two complete revolutions (720°)</strong> of the crankshaft for all four strokes (Intake, Compression, Power, Exhaust) to occur in every cylinder.
                    </p>
                    <p>
                      For vibration-free operation and uniform torque delivery, the firing impulses must occur at equal angular intervals:
                    </p>

                    <div className="code-well-dark !py-2.5 !px-3 font-mono text-xs">
                      Firing Interval = 720° / 9 cylinders = 80.0° Interval
                    </div>

                    <p>
                      Because the single crank throw sweeps through all 9 cylinders in one 360° turn, firing consecutive cylinders (1, 2, 3...) would require them to fire every revolution, which violates the four-stroke cycle. Therefore, the engine fires <strong>every alternate cylinder</strong> across two revolutions:
                    </p>

                    {/* Firing Order Timeline */}
                    <div className="rounded-md border-[1.5px] border-[#1A202C] bg-[#FAF7F0] p-3 shadow-[2px_2px_0_#1A202C] flex flex-col gap-2">
                      <div className="flex items-center justify-between font-mono text-xs font-bold">
                        <span>REVOLUTION 1 (0° - 360°):</span>
                        <span className="text-[#DF6347]">1 → 3 → 5 → 7 → 9</span>
                      </div>
                      <div className="flex items-center justify-between font-mono text-xs font-bold">
                        <span>REVOLUTION 2 (360° - 720°):</span>
                        <span className="text-[#2358C7]">2 → 4 → 6 → 8</span>
                      </div>
                      <div className="text-[11px] text-[#7C776B] font-mono border-t border-[#C8BDA9] pt-1.5 mt-1">
                        Continuous 80° Cadence: 1 - 3 - 5 - 7 - 9 - 2 - 4 - 6 - 8
                      </div>
                    </div>

                    <p className="text-xs">
                      If an even number of cylinders were used on a single crank throw, two adjacent cylinders would either fire back-to-back or cancel each other out, destroying rotational balance.
                    </p>
                  </div>
                )}

                {currentStep === 3 && (
                  <div className="flex flex-col gap-4 text-sm text-[#4A5260] leading-relaxed">
                    <h2 className="font-display text-lg font-bold text-[#1A202C]">
                      3. Four-Stroke Thermodynamic Cycle (Otto)
                    </h2>
                    <p>
                      Every cylinder executes the Otto cycle, converting heat from aviation fuel combustion into expansion work:
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-sm border border-[#1A202C] bg-[#FAF7F0] p-2.5">
                        <span className="font-mono font-bold text-[#2358C7]">1. INTAKE STROKE</span>
                        <p className="text-[11px] text-[#4A5260] mt-1">
                          Piston moves inward toward crankcase; intake valve opens; supercharged fuel-air enters at 38 inHg.
                        </p>
                      </div>
                      <div className="rounded-sm border border-[#1A202C] bg-[#FAF7F0] p-2.5">
                        <span className="font-mono font-bold text-[#F5C378]">2. COMPRESSION</span>
                        <p className="text-[11px] text-[#4A5260] mt-1">
                          Both valves seal; piston moves outward; 6.7:1 compression ratio heats mixture to 420°C.
                        </p>
                      </div>
                      <div className="rounded-sm border border-[#1A202C] bg-[#FAF7F0] p-2.5">
                        <span className="font-mono font-bold text-[#DF6347]">3. POWER STROKE</span>
                        <p className="text-[11px] text-[#4A5260] mt-1">
                          Dual magnetos ignite spark at 25° BTDC; peak pressure reaches 950 psi, driving crank throw.
                        </p>
                      </div>
                      <div className="rounded-sm border border-[#1A202C] bg-[#FAF7F0] p-2.5">
                        <span className="font-mono font-bold text-[#7C776B]">4. EXHAUST STROKE</span>
                        <p className="text-[11px] text-[#4A5260] mt-1">
                          Sodium-filled exhaust valve opens; rising piston scavenges spent combustion gases into exhaust ring.
                        </p>
                      </div>
                    </div>

                    {/* Failure Injection Button */}
                    <div className="rounded-md border-[1.5px] border-[#1A202C] bg-[#FDECEC] p-3.5 shadow-[2px_2px_0_#1A202C]">
                      <div className="flex items-center gap-2 mb-1.5">
                        <AlertTriangle className="size-4 text-[#DF6347]" />
                        <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#1A202C]">
                          Make Something Go Wrong
                        </span>
                      </div>
                      <p className="text-xs text-[#2A3442] mb-3">
                        Simulate Master Rod Knuckle Pin Seizure under takeoff power conditions.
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
                      The engine solver calculates indicated and brake horsepower dynamically using real gas displacement and mean effective pressure:
                    </p>

                    {/* Mathematical Derivations Well */}
                    <div className="code-well-dark flex flex-col gap-2">
                      <div className="text-[#8c8b87]">// 1. Four-Stroke Brake Horsepower Formula</div>
                      <div>
                        <span className="text-[#F5C378]">BHP</span> = (BMEP * L * A * N * k) / (33,000 * 2)
                      </div>

                      <div className="text-[#8c8b87] mt-1">// 2. Cam Ring Reduction Ratio (4 Lobes)</div>
                      <div>
                        <span className="text-[#A6C8F0]">N_cam</span> = N_crank / (2 * 4) ={" "}
                        <span className="text-[#B8DFB0]">1/8 Crankshaft Speed (Reverse)</span>
                      </div>

                      <div className="text-[#8c8b87] mt-1">// 3. Total Engine Displacement</div>
                      <div>
                        V_d = 9 * (pi / 4) * (6.125 in)^2 * (6.875 in) ={" "}
                        <span className="text-[#DF6347] font-bold">1,823 cu in (29.88 L)</span>
                      </div>

                      <div className="text-[#8c8b87] mt-1">// 4. Current Solver Readout</div>
                      <div>
                        Output: <span className="text-[#DF6347] font-bold">{computedHero.formatted} BHP</span>{" "}
                        at {inputs["rpm"] ?? 2100} RPM & {inputs["manifold"] ?? 38} inHg
                      </div>
                    </div>

                    {/* Parameter Sliders */}
                    <div className="flex flex-col gap-3 rounded-md border-[1.5px] border-[#1A202C] bg-[#FAF7F0] p-3.5 shadow-[2px_2px_0_#1A202C]">
                      <span className="font-mono text-xs font-bold uppercase tracking-wider">
                        Operational Controls
                      </span>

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

                {currentStep === 5 && (
                  <div className="flex flex-col gap-4 text-sm text-[#4A5260] leading-relaxed">
                    <h2 className="font-display text-lg font-bold text-[#1A202C]">
                      5. Knowledge Check: Test Your Comprehension
                    </h2>
                    <p>
                      You have completed the core kinematics, firing sequence, and thermodynamic derivations of the 9-cylinder radial aircraft engine.
                    </p>
                    <button
                      onClick={() => {
                        playModeSwitch()
                        setActiveTab("quiz")
                      }}
                      className="btn-tactile btn-tactile-primary py-3 text-xs font-bold"
                    >
                      <HelpCircle className="size-4" />
                      <span>Launch Interactive 4-Question Quiz →</span>
                    </button>
                  </div>
                )}
              </>
            )}

            {/* ===================================================================
                TAB: SPECS / BILL OF MATERIALS
                =================================================================== */}
            {activeTab === "specs" && (
              <div className="flex flex-col gap-3">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#7C776B]">
                  Subsystem Bill of Materials
                </span>
                <div className="overflow-hidden rounded-sm border-[1.5px] border-[#1A202C] bg-[#FFFFFF] shadow-[1.5px_1.5px_0_#1A202C]">
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="border-b border-[#1A202C] bg-[#FAF7F0] text-[#7C776B]">
                      <tr>
                        <th className="p-2">Component</th>
                        <th className="p-2">Alloy / Spec</th>
                        <th className="p-2 text-right">Count</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2DACB]">
                      {machine.parts.map((p) => (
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
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
