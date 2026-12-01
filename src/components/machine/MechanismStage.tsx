import * as React from "react"
import {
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
  CheckCircle2,
  RotateCcw,
  Gauge,
  SlidersHorizontal,
  Flame,
  Zap,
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

// 9-Cylinder firing sequence for radial four-stroke engine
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

// Part Catalog with metallurgical specs and formulas for interactive callouts
interface PartDetail {
  id: string
  number: string
  name: string
  category: string
  material: string
  tolerance: string
  equation?: string
  description: string
}

const PART_CATALOG: PartDetail[] = [
  {
    id: "master-rod",
    number: "01",
    name: "Master Connecting Rod",
    category: "Reciprocating Kinematics",
    material: "AMS 6415 (SAE 4340) Nickel-Chromium-Moly Forging",
    tolerance: "Bearing journal roundness ±0.0002 in (0.005 mm)",
    equation: "F_{\\text{inertia}} = m_{\\text{recip}} \\cdot r \\cdot \\omega^2 (\\cos\\theta + \\frac{r}{l}\\cos 2\\theta)",
    description:
      "The primary structural backbone of the radial power assembly. Encircles the single crankshaft crankpin journal. Its large big-end flange houses 8 precision-reamed bronze bushings to receive knuckle pins.",
  },
  {
    id: "knuckle-pins",
    number: "02",
    name: "Hardened Knuckle Pins",
    category: "Articulating Hinges",
    material: "Carburized Nitralloy 135 Modified Steel (64 HRC)",
    tolerance: "Interference press fit +0.0008 in into master rod flange",
    equation: "a_{\\text{slave}}(\\theta) = r\\omega^2 [\\cos(\\theta - \\alpha) + \\lambda_k \\cos 2(\\theta - \\alpha)]",
    description:
      "Precision ground steel hinge pins locking the 8 slave connecting rods to the master rod. Because they orbit the eccentric master rod axis rather than the crank center, slave pistons trace an elliptical path with distinct stroke lengths.",
  },
  {
    id: "cam-ring",
    number: "03",
    name: "Planetary 4-Lobe Cam Ring",
    category: "Valve Train Actuation",
    material: "Case-Hardened Forged Alloy Steel with Internal Spur Gear",
    tolerance: "Lobe profile grind tolerance ±0.0003 in",
    equation: "N_{\\text{cam}} = -\\frac{N_{\\text{crank}}}{2 \\times L} = -\\frac{N_{\\text{crank}}}{8}",
    description:
      "Replaces the conventional camshaft. Features two tracks with 4 intake and 4 exhaust lobes. Driven in reverse by a planetary reduction gear at exactly 1/8 engine speed, actuating 18 valve pushrods in perfect 80° cadence.",
  },
  {
    id: "counterweight",
    number: "04",
    name: "Crankshaft Counterweights",
    category: "Rotational Balancing",
    material: "Forged High-Density Steel Alloy with Tungsten Inserts",
    tolerance: "Dynamic balance within 0.15 oz-in",
    equation: "M_{\\text{cw}} \\cdot r_{\\text{cw}} = (m_{\\text{rot}} + \\frac{1}{2}m_{\\text{recip}}) \\cdot r_{\\text{crank}}",
    description:
      "Massive sector-shaped balance weights clamped opposite the crankpin throw. Neutralizes the rotating mass of 9 rod assemblies plus reciprocating primary inertia couples.",
  },
  {
    id: "rocker-arms",
    number: "05",
    name: "Dual Rocker Arms & Springs",
    category: "Overhead Valvetrain",
    material: "Forged 8620 Alloy Steel + Shot-Peened Chrome-Vanadium Springs",
    tolerance: "Valve clearance 0.010 in cold gap",
    equation: "F_{\\text{spring}} = k \\cdot (x_{\\text{preload}} + x_{\\text{lift}})",
    description:
      "Articulated dogleg levers enclosed within aluminum rocker boxes atop each cylinder head. Transfer linear pushrod motion into vertical valve depression against dual concentric coil springs.",
  },
  {
    id: "spark-plugs",
    number: "06",
    name: "Dual Aviation Spark Plugs",
    category: "High-Tension Ignition",
    material: "Alumina Ceramic Insulator + Platinum Fine-Wire Electrodes",
    tolerance: "Spark gap 0.016 in (0.40 mm)",
    equation: "V_{\\text{breakdown}} = B \\cdot P \\cdot d / [\\ln(A \\cdot P \\cdot d) - \\ln(\\ln(1 + 1/\\gamma))]",
    description:
      "Two shielded 18mm spark plugs per cylinder, powered by independent left and right magnetos. Dual redundant sparks improve flame front propagation velocity and ensure ignition if one magneto fails in flight.",
  },
  {
    id: "intake-manifold",
    number: "07",
    name: "Supercharger Induction Runners",
    category: "Aspiration & Boost",
    material: "Hydroformed 6061-T6 Aluminum Alloy Tubing",
    tolerance: "Smooth interior radius for uniform air/fuel charge distribution",
    equation: "P_{\\text{boost}} = P_{\\text{ambient}} \\times (1 + \\frac{\\gamma - 1}{2} M_{\\text{tip}}^2)^{\\frac{\\gamma}{\\gamma-1}}",
    description:
      "Curved aluminum intake tubes delivering pressurized fuel/air mixture from the rear centrifugal supercharger diffuser ring into each individual cylinder intake port.",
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
  const [activeTab, setActiveTab] = React.useState<"folio" | "plates" | "timing" | "quiz" | "sandbox" | "specs">("folio")

  const defaultInputs = React.useMemo(() => {
    const map: Record<string, number> = {}
    machine.inputs.forEach((inp) => {
      map[inp.id] = inp.defaultVal
    })
    return map
  }, [machine.inputs])

  const [inputs, setInputs] = React.useState<Record<string, number>>(defaultInputs)
  const [activeCylinder, setActiveCylinder] = React.useState(0)
  const [highlightedPartId, setHighlightedPartId] = React.useState<string | null>("master-rod")
  const [scrubAngle, setScrubAngle] = React.useState<number | null>(null)
  const [liveCrankAngle, setLiveCrankAngle] = React.useState(0)

  // Quiz state
  const [quizAnswers, setQuizAnswers] = React.useState<Record<number, number>>({})
  const [quizSubmitted, setQuizSubmitted] = React.useState(false)

  const handleInputChange = (id: string, value: number) => {
    setInputs((prev) => ({ ...prev, [id]: value }))
  }

  // Calculate live engineering metrics
  const rpm = inputs["rpm"] ?? 2100
  const manifold = inputs["manifold"] ?? 38
  const metricResult = machine.heroMetric.compute(inputs, isBroken)
  const calculatedBHP = Math.round(metricResult.value)
  const calculatedBMEP = Math.round(135 + (manifold - 29.92) * 5.8)

  // Current stroke phase in 720 deg cycle
  const currentDegree = scrubAngle !== null ? scrubAngle : liveCrankAngle
  const cycleDegree = (currentDegree % 720 + 720) % 720

  let currentStrokeName: string
  let strokeColor: string
  if (cycleDegree >= 0 && cycleDegree < 180) {
    currentStrokeName = "Power Stroke (Expansion)"
    strokeColor = "#DF6347"
  } else if (cycleDegree >= 180 && cycleDegree < 360) {
    currentStrokeName = "Exhaust Stroke (Scavenging)"
    strokeColor = "#B8DFB0"
  } else if (cycleDegree >= 360 && cycleDegree < 540) {
    currentStrokeName = "Intake Stroke (Induction)"
    strokeColor = "#A6C8F0"
  } else {
    currentStrokeName = "Compression Stroke (Polytropic)"
    strokeColor = "#F5C378"
  }

  const handleQuizSelect = (questionId: number, optionIdx: number) => {
    if (quizSubmitted) return
    playMechanicalClick()
    setQuizAnswers((prev) => ({ ...prev, [questionId]: optionIdx }))
  }

  const handleQuizSubmit = () => {
    playModeSwitch()
    setQuizSubmitted(true)
    const score = RADIAL_QUIZ.reduce(
      (acc, q) => (quizAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
      0
    )
    if (score === RADIAL_QUIZ.length) {
      toast.success(`Flawless Score: ${score}/${RADIAL_QUIZ.length}!`, {
        description: "You have mastered radial engine kinematics and kinematics derivations.",
      })
    } else {
      toast.info(`Score: ${score}/${RADIAL_QUIZ.length}`, {
        description: "Review the textbook derivations to reinforce incorrect answers.",
      })
    }
  }

  const handleQuizReset = () => {
    playMechanicalClick()
    setQuizAnswers({})
    setQuizSubmitted(false)
  }


  return (
    <div className="flex h-screen w-full flex-col bg-[#F7F3EA] text-[#1A202C] overflow-hidden select-none">
      {/* =====================================================================
          TOP COMMAND BAR — LIGNE CLAIRE EDITORIAL HEADER
          ===================================================================== */}
      <header className="flex h-14 w-full shrink-0 items-center justify-between border-b-[1.5px] border-[#1A202C] bg-[#FAF7F0] px-4 shadow-[0_2px_0_#1A202C]">
        {/* Brand / Return / Machine Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              playMechanicalClick()
              if (onNavigateLanding) onNavigateLanding()
              else if (onNavigateHome) onNavigateHome()
            }}
            className="btn-tactile py-1 px-2.5 text-xs font-bold"
            title="Return to Landing Page"
          >
            <ArrowLeft className="size-3.5" />
            <span className="hidden sm:inline font-mono">INDEX</span>
          </button>

          <div className="h-4 w-px bg-[#C8BDA9]" />

          <div className="flex items-center gap-2">
            <span className="font-mono text-xs font-bold tracking-wider uppercase text-[#DF6347]">
              VOL. 04 · § 2.1
            </span>
            <span className="font-display text-sm font-bold tracking-tight text-[#1A202C]">
              {machine.name}
            </span>
            <span className="hidden md:inline rounded-full border border-[#1A202C] bg-[#EBF5E8] px-2 py-0.5 font-mono text-[10px] font-bold text-[#1A202C]">
              TEXTBOOK MANUAL
            </span>
          </div>
        </div>

        {/* Center / Navigation Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-1">
          <button
            onClick={() => {
              playModeSwitch()
              setActiveTab("folio")
            }}
            className={`btn-tactile px-3 py-1 text-xs font-mono font-bold ${
              activeTab === "folio" ? "btn-tactile-primary" : ""
            }`}
          >
            <BookOpen className="size-3.5" />
            <span>Manual</span>
          </button>

          <button
            onClick={() => {
              playModeSwitch()
              setActiveTab("plates")
            }}
            className={`btn-tactile px-3 py-1 text-xs font-mono font-bold ${
              activeTab === "plates" ? "btn-tactile-primary" : ""
            }`}
          >
            <Layers className="size-3.5" />
            <span>Fig Plates</span>
          </button>

          <button
            onClick={() => {
              playModeSwitch()
              setActiveTab("timing")
            }}
            className={`btn-tactile px-3 py-1 text-xs font-mono font-bold ${
              activeTab === "timing" ? "btn-tactile-primary" : ""
            }`}
          >
            <Gauge className="size-3.5" />
            <span>P-V & 720°</span>
          </button>

          <button
            onClick={() => {
              playModeSwitch()
              setActiveTab("quiz")
            }}
            className={`btn-tactile px-3 py-1 text-xs font-mono font-bold ${
              activeTab === "quiz" ? "btn-tactile-primary" : ""
            }`}
          >
            <HelpCircle className="size-3.5" />
            <span>Quiz (4)</span>
          </button>

          <button
            onClick={() => {
              playModeSwitch()
              setActiveTab("sandbox")
            }}
            className={`btn-tactile px-3 py-1 text-xs font-mono font-bold ${
              activeTab === "sandbox" ? "btn-tactile-primary" : ""
            }`}
          >
            <SlidersHorizontal className="size-3.5" />
            <span>Sandbox</span>
          </button>

          <button
            onClick={() => {
              playModeSwitch()
              setActiveTab("specs")
            }}
            className={`btn-tactile px-3 py-1 text-xs font-mono font-bold ${
              activeTab === "specs" ? "btn-tactile-primary" : ""
            }`}
          >
            <Wrench className="size-3.5" />
            <span>BOM</span>
          </button>
        </div>

        {/* Right Machine Selector Dropdown */}
        <div className="flex items-center gap-2">
          {onSelectMachine && (
            <select
              value={machine.id}
              onChange={(e) => {
                const target = MACHINES.find((m) => m.id === e.target.value)
                if (target) {
                  playMechanicalClick()
                  onSelectMachine(target)
                }
              }}
              className="rounded-sm border-[1.5px] border-[#1A202C] bg-[#FFFFFF] px-2 py-1 font-mono text-xs font-bold text-[#1A202C] shadow-[1.5px_1.5px_0_#1A202C] focus:outline-hidden"
            >
              {MACHINES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </header>

      {/* =====================================================================
          MAIN TWO-COLUMN WORKBENCH: 3D STAGE (LEFT 58%) + TEXTBOOK (RIGHT 42%)
          ===================================================================== */}
      <div className="flex flex-1 overflow-hidden">
        {/* ===================================================================
            COLUMN 1: 3D ISOMETRIC STAGE (LEFT 58%)
            =================================================================== */}
        <main className="relative flex flex-1 flex-col overflow-hidden border-r-[1.5px] border-[#1A202C] bg-[#FAF7F0]">
          {/* Top Stage KPI Chips Bar */}
          <div className="absolute top-3 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
              <div className="flex items-center gap-2 rounded-sm border-[1.5px] border-[#1A202C] bg-[#FFFFFF] px-3 py-1 shadow-[2px_2px_0_#1A202C]">
                <span className="font-mono text-[10px] uppercase text-[#7C776B]">Power</span>
                <span className="font-mono text-xs font-bold text-[#1A202C]">{calculatedBHP} BHP</span>
              </div>

              <div className="flex items-center gap-2 rounded-sm border-[1.5px] border-[#1A202C] bg-[#FFFFFF] px-3 py-1 shadow-[2px_2px_0_#1A202C]">
                <span className="font-mono text-[10px] uppercase text-[#7C776B]">Speed</span>
                <span className="font-mono text-xs font-bold text-[#1A202C]">{rpm} RPM</span>
              </div>

              <div className="flex items-center gap-2 rounded-sm border-[1.5px] border-[#1A202C] bg-[#FFFFFF] px-3 py-1 shadow-[2px_2px_0_#1A202C]">
                <span className="font-mono text-[10px] uppercase text-[#7C776B]">BMEP</span>
                <span className="font-mono text-xs font-bold text-[#1A202C]">{calculatedBMEP} psi</span>
              </div>

              <div className="flex items-center gap-1.5 rounded-sm border-[1.5px] border-[#1A202C] bg-[#FFFFFF] px-3 py-1 shadow-[2px_2px_0_#1A202C]">
                <span className="size-2 rounded-full" style={{ backgroundColor: strokeColor }} />
                <span className="font-mono text-[11px] font-bold text-[#1A202C]">
                  {cycleDegree}° · {currentStrokeName}
                </span>
              </div>
            </div>

            {/* View Mode Switches: Solid, Cutaway, Exploded, X-Ray */}
            <div className="flex items-center gap-1 pointer-events-auto rounded-sm border-[1.5px] border-[#1A202C] bg-[#FFFFFF] p-1 shadow-[2px_2px_0_#1A202C]">
              <button
                onClick={() => {
                  playMechanicalClick()
                  setViewMode("solid")
                }}
                className={`btn-tactile px-2 py-0.5 text-xs ${viewMode === "solid" ? "btn-tactile-primary" : ""}`}
                title="Solid External Castings"
              >
                <Box className="size-3" />
                <span className="font-mono text-[11px]">Solid</span>
              </button>

              <button
                onClick={() => {
                  playMechanicalClick()
                  setViewMode("cutaway")
                }}
                className={`btn-tactile px-2 py-0.5 text-xs ${viewMode === "cutaway" ? "btn-tactile-primary" : ""}`}
                title="Cross-Section Cutaway View"
              >
                <Scissors className="size-3" />
                <span className="font-mono text-[11px]">Section</span>
              </button>

              <button
                onClick={() => {
                  playMechanicalClick()
                  setViewMode("exploded")
                }}
                className={`btn-tactile px-2 py-0.5 text-xs ${viewMode === "exploded" ? "btn-tactile-primary" : ""}`}
                title="Exploded Radial Assemblies"
              >
                <Layers className="size-3" />
                <span className="font-mono text-[11px]">Exploded</span>
              </button>

              <button
                onClick={() => {
                  playMechanicalClick()
                  setViewMode("xray")
                }}
                className={`btn-tactile px-2 py-0.5 text-xs ${viewMode === "xray" ? "btn-tactile-primary" : ""}`}
                title="Translucent X-Ray Inspection"
              >
                <Eye className="size-3" />
                <span className="font-mono text-[11px]">X-Ray</span>
              </button>
            </div>
          </div>

          {/* 3D Three.js Interactive Viewport */}
          <div className="relative flex-1">
            <MechanismCanvas
              machine={machine}
              viewMode={viewMode}
              inputs={inputs}
              isBroken={isBroken}
              isPaused={isPaused}
              speedMultiplier={speedMultiplier}
              activeCylinderIndex={activeCylinder}
              highlightedPartId={highlightedPartId}
              scrubAngle={scrubAngle}
              onAngleChange={(angle) => setLiveCrankAngle(angle)}
            />
          </div>

          {/* Bottom Floating Playback & Speed Controls */}
          <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
            <div className="flex items-center gap-2 pointer-events-auto rounded-sm border-[1.5px] border-[#1A202C] bg-[#FFFFFF] p-1.5 shadow-[2px_2px_0_#1A202C]">
              <button
                onClick={() => {
                  playMechanicalClick()
                  setIsPaused(!isPaused)
                  if (scrubAngle !== null) setScrubAngle(null)
                }}
                className="btn-tactile py-1 px-3 text-xs"
              >
                {isPaused ? <Play className="size-3.5 fill-current" /> : <Pause className="size-3.5" />}
                <span className="font-mono font-bold">{isPaused ? "RESUME" : "PAUSE"}</span>
              </button>

              <div className="h-4 w-px bg-[#C8BDA9]" />

              <div className="flex items-center gap-1">
                {[0.5, 1.0, 2.0].map((s) => (
                  <button
                    key={s}
                    onClick={() => {
                      playMechanicalClick()
                      setSpeedMultiplier(s)
                    }}
                    className={`btn-tactile px-2 py-0.5 text-xs font-mono ${
                      speedMultiplier === s ? "btn-tactile-primary" : ""
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>

              {scrubAngle !== null && (
                <button
                  onClick={() => {
                    playMechanicalClick()
                    setScrubAngle(null)
                  }}
                  className="btn-tactile btn-tactile-accent px-2 py-0.5 text-xs font-mono"
                  title="Unlock manual angle and resume motion"
                >
                  <RotateCcw className="size-3" />
                  <span>LIVE</span>
                </button>
              )}
            </div>

            {/* Failure Mode Toggle Switch */}
            <div className="pointer-events-auto">
              <button
                onClick={() => {
                  playFailureWarning()
                  setIsBroken(!isBroken)
                  toast.warning(isBroken ? "Kinematic Clearance Restored" : "Stress Anomaly: Knuckle Pin Seizure Injected", {
                    description: isBroken
                      ? "Pistons reciprocating within normal hydrodynamic tolerances."
                      : "Knuckle pin 4 seized in master rod bronze flange. Extreme vibration couples induced.",
                  })
                }}
                className={`btn-tactile py-1.5 px-3 text-xs font-mono font-bold ${
                  isBroken ? "btn-tactile-coral animate-pulse" : ""
                }`}
              >
                <AlertTriangle className="size-3.5" />
                <span>{isBroken ? "FAILURE ACTIVE" : "INJECT STRESS"}</span>
              </button>
            </div>
          </div>
        </main>

        {/* ===================================================================
            COLUMN 2: NARRATIVE TEXTBOOK MANUAL FOLIO (RIGHT 42%)
            =================================================================== */}
        <aside className="flex w-full md:w-[42%] flex-col overflow-y-auto bg-[#F7F3EA] p-6 text-[#1A202C]">
          <div className="flex flex-col gap-6 max-w-2xl mx-auto w-full pb-16">
            {/* ===============================================================
                TAB 1: CORE TEXTBOOK MANUAL & DERIVATIONS
                =============================================================== */}
            {activeTab === "folio" && (
              <>
                {/* Textbook Chapter Header */}
                <div className="flex flex-col gap-1 border-b-[1.5px] border-[#1A202C] pb-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold tracking-widest uppercase text-[#DF6347]">
                      CHAPTER 2 · RECIPROCATING AERO-ENGINES
                    </span>
                    <span className="rounded-sm border border-[#1A202C] bg-[#FAF7F0] px-2 py-0.5 font-mono text-[10px] font-bold">
                      PLATE 2-A
                    </span>
                  </div>
                  <h1 className="font-display text-2xl font-bold tracking-tight text-[#1A202C]">
                    9-Cylinder Single-Throw Radial Architecture
                  </h1>
                  <p className="text-xs font-mono text-[#7C776B]">
                    Kinematic synthesis of the master/articulated link assembly, planetary cam reduction, and 4-stroke cadence.
                  </p>
                </div>

                {/* Section Navigation Rail */}
                <div className="flex items-center justify-between rounded-md border-[1.5px] border-[#1A202C] bg-[#FFFFFF] p-2 shadow-[2px_2px_0_#1A202C]">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold">SECTION {currentStep} OF 4</span>
                    <span className="text-xs text-[#7C776B]">·</span>
                    <span className="font-mono text-xs text-[#7C776B]">
                      {currentStep === 1 && "The Master Rod Solution"}
                      {currentStep === 2 && "The 720° Odd-Cylinder Law"}
                      {currentStep === 3 && "Planetary Cam Kinematics"}
                      {currentStep === 4 && "Thermodynamic Otto Cycle"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      disabled={currentStep === 1}
                      onClick={() => {
                        playMechanicalClick()
                        setCurrentStep((s) => Math.max(1, s - 1))
                      }}
                      className="btn-tactile p-1 text-xs disabled:opacity-40"
                    >
                      <ChevronLeft className="size-3.5" />
                    </button>
                    <button
                      disabled={currentStep === 4}
                      onClick={() => {
                        playMechanicalClick()
                        setCurrentStep((s) => Math.min(4, s + 1))
                      }}
                      className="btn-tactile p-1 text-xs disabled:opacity-40"
                    >
                      <ChevronRight className="size-3.5" />
                    </button>
                  </div>
                </div>

                {/* STEP 1: The Master Rod Principle */}
                {currentStep === 1 && (
                  <div className="flex flex-col gap-4 text-sm text-[#4A5260] leading-relaxed">
                    <div className="flex items-center gap-2">
                      <span className="rounded-sm border border-[#1A202C] bg-[#FAF7F0] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1A202C]">
                        § 2.1.1
                      </span>
                      <h2 className="font-display text-lg font-bold text-[#1A202C]">
                        The Master Rod and Knuckle Pin Kinematics
                      </h2>
                    </div>

                    <p>
                      In an aircraft engine, structural mass is the ultimate enemy. A multi-cylinder inline engine requires a long, heavy multi-throw crankshaft supported by numerous main bearing journals. The <strong>single-row radial engine</strong> eliminates this mass penalty by collapsing all cylinders into a single planar star surrounding a <strong>single crankpin journal</strong>.
                    </p>

                    <div className="rounded-md border-[1.5px] border-[#1A202C] bg-[#FAF7F0] p-3.5 shadow-[2px_2px_0_#1A202C] flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#1A202C]">
                          FIG. 1.1 — MASTER & ARTICULATED CLUSTER
                        </span>
                        <button
                          onClick={() => {
                            playMechanicalClick()
                            setHighlightedPartId("master-rod")
                          }}
                          className="font-mono text-[10px] text-[#DF6347] font-bold hover:underline"
                        >
                          [Highlight in 3D →]
                        </button>
                      </div>
                      <p className="text-xs text-[#7C776B]">
                        Nine full-size connecting rod bearings cannot physically share a single 2.5-inch crankpin. The engineering solution is the <strong>Master and Articulated Rod assembly</strong>:
                      </p>
                      <ul className="text-xs space-y-1 list-disc list-inside text-[#1A202C]">
                        <li>
                          <strong>Cylinder #1</strong> carries the single rigid <strong>Master Rod</strong> whose big-end completely encircles the crankpin.
                        </li>
                        <li>
                          Around the perimeter of this big-end flange are drilled eight precision reamed holes housing bronze bushings.
                        </li>
                        <li>
                          Eight <strong>articulated slave rods</strong> attach to these holes via case-hardened steel <strong>knuckle pins</strong>.
                        </li>
                      </ul>
                    </div>

                    <div className="rounded-md border-[1.5px] border-[#1A202C] bg-[#EBF5E8] p-3.5 shadow-[1.5px_1.5px_0_#1A202C]">
                      <span className="font-mono text-xs font-bold text-[#1A202C] uppercase tracking-wide">
                        The Elliptical Kinematic Anomaly
                      </span>
                      <p className="text-xs text-[#4A5260] mt-1">
                        Because the knuckle pins are mounted at an offset radius r_k from the crankpin on the moving body of the Master Rod, they do not travel in a circle around the crankshaft axis. Instead, they trace an <strong>eccentric ellipse</strong>. Consequently, each articulated piston travels a slightly different stroke length (L_slave ≠ L_master), requiring calibrated combustion chamber volumes to balance cylinder compression ratios.
                      </p>
                    </div>
                  </div>
                )}

                {/* STEP 2: The 720° Odd-Cylinder Law */}
                {currentStep === 2 && (
                  <div className="flex flex-col gap-4 text-sm text-[#4A5260] leading-relaxed">
                    <div className="flex items-center gap-2">
                      <span className="rounded-sm border border-[#1A202C] bg-[#FAF7F0] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1A202C]">
                        § 2.1.2
                      </span>
                      <h2 className="font-display text-lg font-bold text-[#1A202C]">
                        The 720° Four-Stroke Odd-Cylinder Law
                      </h2>
                    </div>

                    <p>
                      A fundamental law of radial aero-engines is that <strong>a single-row four-stroke radial engine MUST have an odd number of cylinders (3, 5, 7, or 9)</strong>. An even number of cylinders cannot fire at equal angular intervals.
                    </p>

                    <div className="rounded-md border-[1.5px] border-[#1A202C] bg-[#1F242D] p-3.5 text-[#FAF7F0] shadow-[2px_2px_0_#1A202C] font-mono text-xs">
                      <span className="text-[#A6C8F0]">// Firing Interval Derivation</span>
                      <div className="mt-1 text-sm text-[#F5C378]">
                        {"θ_fire = 720° / N_cyl = 720° / 9 = 80.00°"}
                      </div>
                      <div className="text-[11px] text-[#A6C8F0] mt-2">
                        {"Physical angular pitch between cylinders: α = 360° / 9 = 40.00°"}
                        <br />
                        {"Firing cadence: Every second cylinder (2 × 40° = 80°) across 2 turns."}
                      </div>
                    </div>

                    {/* Interactive Firing Order Matrix */}
                    <div className="flex flex-col gap-2 rounded-md border-[1.5px] border-[#1A202C] bg-[#FAF7F0] p-3.5 shadow-[2px_2px_0_#1A202C]">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold uppercase text-[#1A202C]">
                          Firing Sequence Matrix (720° Cycle)
                        </span>
                        <span className="font-mono text-[10px] text-[#DF6347]">Click to Inspect Cylinder</span>
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-1">
                        {CYLINDER_ORDER.map((cyl, idx) => (
                          <button
                            key={cyl}
                            onClick={() => {
                              playMechanicalClick()
                              setActiveCylinder(cyl - 1)
                              setScrubAngle(idx * 80)
                            }}
                            className={`flex flex-col items-center justify-center p-2 rounded-sm border-[1.5px] border-[#1A202C] transition-transform ${
                              activeCylinder === cyl - 1
                                ? "bg-[#DF6347] text-[#FAF7F0] shadow-[2px_2px_0_#1A202C] scale-105"
                                : "bg-[#FFFFFF] text-[#1A202C] shadow-[1.5px_1.5px_0_#1A202C] hover:bg-[#F1ECE1]"
                            }`}
                          >
                            <span className="font-mono text-[9px] uppercase opacity-75">#{idx + 1}</span>
                            <span className="font-display text-sm font-bold">CYL {cyl}</span>
                            <span className="font-mono text-[9px]">{idx * 80}°</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 3: Planetary Cam Kinematics */}
                {currentStep === 3 && (
                  <div className="flex flex-col gap-4 text-sm text-[#4A5260] leading-relaxed">
                    <div className="flex items-center gap-2">
                      <span className="rounded-sm border border-[#1A202C] bg-[#FAF7F0] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1A202C]">
                        § 2.1.3
                      </span>
                      <h2 className="font-display text-lg font-bold text-[#1A202C]">
                        Planetary 4-Lobe Cam Ring Reduction
                      </h2>
                    </div>

                    <p>
                      Because the cylinders radiate in a circle, a standard inline camshaft cannot be used. Instead, radial engines utilize a compact <strong>coaxial cam ring</strong> geared to the crankshaft.
                    </p>

                    <div className="rounded-md border-[1.5px] border-[#1A202C] bg-[#1F242D] p-3.5 text-[#FAF7F0] shadow-[2px_2px_0_#1A202C] font-mono text-xs">
                      <span className="text-[#A6C8F0]">// Reverse Cam Speed Equation</span>
                      <div className="mt-1 text-sm text-[#B8DFB0]">
                        {"N_cam = -N_crank / (2 × L_lobes) = -N_crank / 8"}
                      </div>
                      <div className="text-[11px] text-[#A6C8F0] mt-2">
                        At 2,400 Crankshaft RPM: Cam Ring turns in REVERSE at exactly 300 RPM.
                      </div>
                    </div>

                    <div className="rounded-md border-[1.5px] border-[#1A202C] bg-[#FAF7F0] p-3.5 shadow-[2px_2px_0_#1A202C] flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#1A202C]">
                          HOW A 4-LOBE RING FIRES 9 CYLINDERS
                        </span>
                        <button
                          onClick={() => {
                            playMechanicalClick()
                            setHighlightedPartId("cam-ring")
                          }}
                          className="font-mono text-[10px] text-[#DF6347] font-bold hover:underline"
                        >
                          [Inspect Cam in 3D →]
                        </button>
                      </div>
                      <p className="text-xs text-[#7C776B]">
                        With 4 cam lobes rotating in the opposite direction at 1/8 speed, the relative velocity between the cam ring and the cylinder pushrod lifters is 1 + 1/8 = 9/8. Over one crankshaft revolution (360°), 4 × (9/8) = 4.5 lobe encounters occur. Over the complete two-revolution cycle (720°), exactly 2 × 4.5 = 9 valve activations occur, actuating each cylinder once per cycle with zero missed strokes.
                      </p>
                    </div>
                  </div>
                )}

                {/* STEP 4: Thermodynamic Otto Cycle */}
                {currentStep === 4 && (
                  <div className="flex flex-col gap-4 text-sm text-[#4A5260] leading-relaxed">
                    <div className="flex items-center gap-2">
                      <span className="rounded-sm border border-[#1A202C] bg-[#FAF7F0] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1A202C]">
                        § 2.1.4
                      </span>
                      <h2 className="font-display text-lg font-bold text-[#1A202C]">
                        Thermodynamic Otto Cycle & BHP Solver
                      </h2>
                    </div>

                    <p>
                      Each cylinder operates on the four-stroke internal combustion Otto cycle. The total brake horsepower (BHP) delivered to the propeller shaft is derived from brake mean effective pressure (BMEP), bore area, stroke, and rotational speed.
                    </p>

                    <div className="rounded-md border-[1.5px] border-[#1A202C] bg-[#1F242D] p-3.5 text-[#FAF7F0] shadow-[2px_2px_0_#1A202C] font-mono text-xs">
                      <span className="text-[#A6C8F0]">// Four-Stroke BHP Formula [ (BMEP × L × A × N × n) / 66,000 ]</span>
                      <div className="mt-1 text-sm text-[#F5C378]">
                        {"BHP = (BMEP · L · A · N · n) / (33,000 × 2)"}
                      </div>
                      <div className="text-[11px] text-[#A6C8F0] mt-2">
                        P: {calculatedBMEP} psi · L: 0.50 ft · A: 24.85 in² · N: {rpm} RPM · n: 9 cyl
                        <br />
                        <span className="text-[#FAF7F0] font-bold">Solved Output: {calculatedBHP} BHP</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center rounded-md border-[1.5px] border-[#1A202C] bg-[#FAF7F0] p-3 shadow-[1.5px_1.5px_0_#1A202C]">
                      <span className="font-mono text-xs font-bold">Want to inspect the P-V Indicator Loop?</span>
                      <button
                        onClick={() => {
                          playModeSwitch()
                          setActiveTab("timing")
                        }}
                        className="btn-tactile btn-tactile-primary py-1 px-3 text-xs"
                      >
                        View P-V Diagram →
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ===============================================================
                TAB 2: FIGURE PLATES & ANATOMICAL EXPLORER
                =============================================================== */}
            {activeTab === "plates" && (
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-1 border-b-[1.5px] border-[#1A202C] pb-3">
                  <span className="font-mono text-xs font-bold tracking-widest uppercase text-[#DF6347]">
                    PLATE CATALOG · STRUCTURAL BREAKDOWN
                  </span>
                  <h2 className="font-display text-xl font-bold text-[#1A202C]">
                    Anatomical Components & Engineering Tolerances
                  </h2>
                  <p className="text-xs text-[#7C776B]">
                    Click any numbered plate tag below to highlight its geometry in the 3D model on the left.
                  </p>
                </div>

                {/* Part Selection Grid */}
                <div className="grid grid-cols-1 gap-2.5">
                  {PART_CATALOG.map((part) => {
                    const isSelected = highlightedPartId === part.id
                    return (
                      <div
                        key={part.id}
                        onClick={() => {
                          playMechanicalClick()
                          setHighlightedPartId(part.id)
                        }}
                        className={`cursor-pointer rounded-md border-[1.5px] border-[#1A202C] p-3.5 transition-all ${
                          isSelected
                            ? "bg-[#FFFFFF] shadow-[3px_3px_0_#1A202C] ring-2 ring-[#0F827D]"
                            : "bg-[#FAF7F0] shadow-[1.5px_1.5px_0_#1A202C] hover:bg-[#FFFFFF]"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5">
                            <span className="flex size-6 items-center justify-center rounded-sm bg-[#1A202C] font-mono text-xs font-bold text-[#FAF7F0]">
                              {part.number}
                            </span>
                            <span className="font-display text-sm font-bold text-[#1A202C]">{part.name}</span>
                          </div>
                          <span className="font-mono text-[10px] text-[#7C776B] uppercase">{part.category}</span>
                        </div>

                        {isSelected && (
                          <div className="mt-3 flex flex-col gap-2 pt-2 border-t border-[#E2DACB] text-xs">
                            <p className="text-[#4A5260] leading-relaxed">{part.description}</p>
                            <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px]">
                              <div className="rounded-sm bg-[#F1ECE1] p-2">
                                <span className="text-[#7C776B] block text-[9px] uppercase">Alloy Spec</span>
                                <span className="font-bold text-[#1A202C]">{part.material}</span>
                              </div>
                              <div className="rounded-sm bg-[#F1ECE1] p-2">
                                <span className="text-[#7C776B] block text-[9px] uppercase">Tolerance</span>
                                <span className="font-bold text-[#1A202C]">{part.tolerance}</span>
                              </div>
                            </div>
                            {part.equation && (
                              <div className="rounded-sm bg-[#1F242D] p-2 text-[#A6C8F0] font-mono text-[11px]">
                                <span className="text-[#7C776B] block text-[9px] uppercase">Governing Equation</span>
                                <span className="text-[#F5C378] font-bold">{part.equation}</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ===============================================================
                TAB 3: THERMODYNAMIC P-V DIAGRAM & 720° TIMING WHEEL
                =============================================================== */}
            {activeTab === "timing" && (
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-1 border-b-[1.5px] border-[#1A202C] pb-3">
                  <span className="font-mono text-xs font-bold tracking-widest uppercase text-[#DF6347]">
                    THERMODYNAMICS & KINEMATIC TIMING
                  </span>
                  <h2 className="font-display text-xl font-bold text-[#1A202C]">
                    Pressure-Volume (P-V) Indicator & 720° Scrubber
                  </h2>
                  <p className="text-xs text-[#7C776B]">
                    Drag the degree slider or step through key events to observe the mechanical and thermodynamic state in real-time.
                  </p>
                </div>

                {/* Interactive SVG P-V Indicator Diagram */}
                <div className="flex flex-col gap-2 rounded-md border-[1.5px] border-[#1A202C] bg-[#FAF7F0] p-4 shadow-[2px_2px_0_#1A202C]">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#1A202C]">
                      P-V INDICATOR DIAGRAM (OTTO CYCLE)
                    </span>
                    <span className="font-mono text-[10px] text-[#DF6347] font-bold">
                      {currentStrokeName}
                    </span>
                  </div>

                  {/* SVG Canvas for P-V curve */}
                  <div className="relative w-full h-48 bg-[#FFFFFF] rounded-sm border border-[#1A202C] overflow-hidden">
                    <svg viewBox="0 0 320 180" className="w-full h-full">
                      {/* Grid Lines */}
                      <line x1="30" y1="20" x2="30" y2="155" stroke="#E2DACB" strokeWidth="1" />
                      <line x1="30" y1="155" x2="305" y2="155" stroke="#E2DACB" strokeWidth="1" />
                      <line x1="30" y1="90" x2="305" y2="90" stroke="#E2DACB" strokeWidth="1" strokeDasharray="3 3" />
                      <line x1="160" y1="20" x2="160" y2="155" stroke="#E2DACB" strokeWidth="1" strokeDasharray="3 3" />

                      {/* Axis Labels */}
                      <text x="15" y="25" fill="#7C776B" fontSize="9" fontFamily="JetBrains Mono" fontWeight="bold">P (psi)</text>
                      <text x="260" y="170" fill="#7C776B" fontSize="9" fontFamily="JetBrains Mono" fontWeight="bold">V (cu in)</text>
                      <text x="50" y="168" fill="#7C776B" fontSize="8" fontFamily="JetBrains Mono">TDC (Vc)</text>
                      <text x="260" y="148" fill="#7C776B" fontSize="8" fontFamily="JetBrains Mono">BDC (Vd)</text>

                      {/* Closed Otto Cycle Path */}
                      {/* 1: Intake BDC (270, 150) -> Compression to TDC (60, 95) -> Spark peak (60, 30) -> Expansion (270, 120) -> Blowdown */}
                      <path
                        d="M 60 150 L 270 150 C 240 145 140 130 60 95 L 60 30 C 120 40 220 80 270 120 L 270 150"
                        fill="rgba(166, 200, 240, 0.25)"
                        stroke="#1A202C"
                        strokeWidth="2"
                      />

                      {/* Key State Points */}
                      <circle cx="270" cy="150" r="3.5" fill="#A6C8F0" stroke="#1A202C" strokeWidth="1.5" />
                      <text x="278" y="153" fill="#1A202C" fontSize="8" fontFamily="JetBrains Mono">① 14.7 psi</text>

                      <circle cx="60" cy="95" r="3.5" fill="#F5C378" stroke="#1A202C" strokeWidth="1.5" />
                      <text x="15" y="98" fill="#1A202C" fontSize="8" fontFamily="JetBrains Mono">② 190 psi</text>

                      <circle cx="60" cy="30" r="4" fill="#DF6347" stroke="#1A202C" strokeWidth="1.5" />
                      <text x="15" y="32" fill="#DF6347" fontSize="8" fontFamily="JetBrains Mono" fontWeight="bold">③ 680 psi (SPARK)</text>

                      <circle cx="270" cy="120" r="3.5" fill="#B8DFB0" stroke="#1A202C" strokeWidth="1.5" />
                      <text x="278" y="122" fill="#1A202C" fontSize="8" fontFamily="JetBrains Mono">④ 65 psi</text>

                      {/* Live Synchronized Indicator Bead */}
                      {(() => {
                        // Approximate X, Y based on cycle degree
                        let beadX: number
                        let beadY: number
                        if (cycleDegree >= 0 && cycleDegree < 180) {
                          // Power expansion
                          const p = cycleDegree / 180
                          beadX = 60 + p * 210
                          beadY = 30 + Math.pow(p, 0.6) * 90
                        } else if (cycleDegree >= 180 && cycleDegree < 360) {
                          // Exhaust scavenging
                          const p = (cycleDegree - 180) / 180
                          beadX = 270 - p * 210
                          beadY = 150
                        } else if (cycleDegree >= 360 && cycleDegree < 540) {
                          // Intake induction
                          const p = (cycleDegree - 360) / 180
                          beadX = 60 + p * 210
                          beadY = 150
                        } else {
                          // Compression stroke
                          const p = (cycleDegree - 540) / 180
                          beadX = 270 - p * 210
                          beadY = 150 - Math.pow(p, 1.4) * 55
                        }
                        return (
                          <g>
                            <circle cx={beadX} cy={beadY} r="7" fill={strokeColor} fillOpacity="0.4" className="animate-ping" />
                            <circle cx={beadX} cy={beadY} r="5" fill={strokeColor} stroke="#1A202C" strokeWidth="2" />
                          </g>
                        )
                      })()}
                    </svg>
                  </div>
                </div>

                {/* 720° Crankshaft Timing Wheel Scrubber */}
                <div className="flex flex-col gap-3 rounded-md border-[1.5px] border-[#1A202C] bg-[#FAF7F0] p-4 shadow-[2px_2px_0_#1A202C]">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#1A202C]">
                      CRANKSHAFT DEGREE SCRUBBER (0° - 720°)
                    </span>
                    <span className="font-mono text-xs font-bold text-[#DF6347]">
                      {cycleDegree}° / 720°
                    </span>
                  </div>

                  <input
                    type="range"
                    min={0}
                    max={720}
                    step={1}
                    value={cycleDegree}
                    onChange={(e) => {
                      setIsPaused(true)
                      setScrubAngle(Number(e.target.value))
                    }}
                    className="w-full cursor-pointer accent-[#1A202C]"
                  />

                  {/* Preset Instant Event Jump Buttons */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1">
                    <button
                      onClick={() => {
                        playMechanicalClick()
                        setIsPaused(true)
                        setScrubAngle(695) // 25 BTDC spark
                      }}
                      className="btn-tactile py-1 px-1.5 text-[10px] font-mono font-bold"
                    >
                      <Zap className="size-3 text-[#38BDF8]" />
                      <span>Spark (695°)</span>
                    </button>

                    <button
                      onClick={() => {
                        playMechanicalClick()
                        setIsPaused(true)
                        setScrubAngle(0) // TDC Power
                      }}
                      className="btn-tactile py-1 px-1.5 text-[10px] font-mono font-bold"
                    >
                      <Flame className="size-3 text-[#DF6347]" />
                      <span>TDC Fire (0°)</span>
                    </button>

                    <button
                      onClick={() => {
                        playMechanicalClick()
                        setIsPaused(true)
                        setScrubAngle(180) // BDC
                      }}
                      className="btn-tactile py-1 px-1.5 text-[10px] font-mono font-bold"
                    >
                      <span>BDC (180°)</span>
                    </button>

                    <button
                      onClick={() => {
                        playMechanicalClick()
                        setIsPaused(true)
                        setScrubAngle(540) // Intake TDC
                      }}
                      className="btn-tactile py-1 px-1.5 text-[10px] font-mono font-bold"
                    >
                      <span>Intake (540°)</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ===============================================================
                TAB 4: INTERACTIVE 4-QUESTION ENGINEERING QUIZ
                =============================================================== */}
            {activeTab === "quiz" && (
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-1 border-b-[1.5px] border-[#1A202C] pb-3">
                  <span className="font-mono text-xs font-bold tracking-widest uppercase text-[#DF6347]">
                    KNOWLEDGE EXAMINATION · 4 QUESTIONS
                  </span>
                  <h2 className="font-display text-xl font-bold text-[#1A202C]">
                    Radial Engine Mechanical Comprehension
                  </h2>
                  <p className="text-xs text-[#7C776B]">
                    Test your understanding of master rod kinematics, odd-cylinder rules, cam gearing ratios, and knuckle pin trajectories.
                  </p>
                </div>

                <div className="flex flex-col gap-4">
                  {RADIAL_QUIZ.map((q, qIndex) => {
                    const selectedOption = quizAnswers[q.id]
                    const isAnswered = selectedOption !== undefined
                    const isCorrect = isAnswered && selectedOption === q.correctIndex

                    return (
                      <div
                        key={q.id}
                        className={`rounded-md border-[1.5px] border-[#1A202C] p-4 shadow-[2px_2px_0_#1A202C] ${
                          quizSubmitted
                            ? isCorrect
                              ? "bg-[#EBF5E8]"
                              : "bg-[#FDECEC]"
                            : "bg-[#FAF7F0]"
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <span className="flex size-5 shrink-0 items-center justify-center rounded-sm bg-[#1A202C] font-mono text-[10px] font-bold text-[#FAF7F0]">
                            {qIndex + 1}
                          </span>
                          <span className="font-display text-xs font-bold text-[#1A202C] leading-snug">
                            {q.question}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-col gap-2 pl-7">
                          {q.options.map((opt, optIdx) => {
                            const isThisSelected = selectedOption === optIdx
                            let btnStyle = "bg-[#FFFFFF] text-[#1A202C] border-[#1A202C]"
                            if (quizSubmitted) {
                              if (optIdx === q.correctIndex) {
                                btnStyle = "bg-[#B8DFB0] text-[#1A202C] border-[#1A202C] font-bold"
                              } else if (isThisSelected) {
                                btnStyle = "bg-[#F2A8A8] text-[#1A202C] border-[#1A202C]"
                              }
                            } else if (isThisSelected) {
                              btnStyle = "bg-[#1A202C] text-[#FAF7F0] border-[#1A202C]"
                            }

                            return (
                              <button
                                key={optIdx}
                                disabled={quizSubmitted}
                                onClick={() => handleQuizSelect(q.id, optIdx)}
                                className={`text-left text-xs p-2.5 rounded-sm border-[1.5px] transition-all shadow-[1px_1px_0_#1A202C] ${btnStyle}`}
                              >
                                {opt}
                              </button>
                            )
                          })}
                        </div>

                        {quizSubmitted && (
                          <div className="mt-3 ml-7 rounded-sm border border-[#1A202C] bg-[#FFFFFF] p-2.5 text-xs text-[#4A5260] leading-relaxed">
                            <span className="font-mono text-[10px] font-bold text-[#1A202C] uppercase block mb-0.5">
                              Technical Explanation:
                            </span>
                            {q.explanation}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={handleQuizReset}
                    className="btn-tactile py-2 px-4 text-xs font-bold"
                  >
                    <RotateCcw className="size-3.5" />
                    <span>Reset Answers</span>
                  </button>

                  <button
                    disabled={quizSubmitted || Object.keys(quizAnswers).length < RADIAL_QUIZ.length}
                    onClick={handleQuizSubmit}
                    className="btn-tactile btn-tactile-primary py-2 px-5 text-xs font-bold disabled:opacity-40"
                  >
                    <CheckCircle2 className="size-3.5" />
                    <span>Submit & Grade Quiz</span>
                  </button>
                </div>
              </div>
            )}

            {/* ===============================================================
                TAB 5: PARAMETRIC SANDBOX & FAILURE CONTROLS
                =============================================================== */}
            {activeTab === "sandbox" && (
              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-1 border-b-[1.5px] border-[#1A202C] pb-3">
                  <span className="font-mono text-xs font-bold tracking-widest uppercase text-[#DF6347]">
                    PARAMETRIC OPERATING SANDBOX
                  </span>
                  <h2 className="font-display text-xl font-bold text-[#1A202C]">
                    Flight Envelope & Engine Control
                  </h2>
                  <p className="text-xs text-[#7C776B]">
                    Adjust manifold pressure, throttle setting, and propeller speed to observe dynamic performance response.
                  </p>
                </div>

                <div className="flex flex-col gap-4 rounded-md border-[1.5px] border-[#1A202C] bg-[#FAF7F0] p-4 shadow-[2px_2px_0_#1A202C]">
                  {/* RPM Slider */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between font-mono text-xs">
                      <span className="text-[#7C776B] font-bold">Crankshaft Speed (RPM)</span>
                      <span className="font-bold text-[#1A202C]">{inputs["rpm"] ?? 2100} RPM</span>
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
                    <div className="flex justify-between font-mono text-[10px] text-[#7C776B]">
                      <span>Idle (1,000)</span>
                      <span>Cruise (1,800)</span>
                      <span>Takeoff (2,400)</span>
                    </div>
                  </div>

                  {/* Manifold Pressure Slider */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between font-mono text-xs">
                      <span className="text-[#7C776B] font-bold">Supercharger Manifold Pressure (MAP)</span>
                      <span className="font-bold text-[#1A202C]">{inputs["manifold"] ?? 38} inHg</span>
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
                    <div className="flex justify-between font-mono text-[10px] text-[#7C776B]">
                      <span>Ambient (29.92)</span>
                      <span>Max Continuous (38.0)</span>
                      <span>War Emergency (45.0)</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ===============================================================
                TAB 6: BILL OF MATERIALS (BOM)
                =============================================================== */}
            {activeTab === "specs" && (
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1 border-b-[1.5px] border-[#1A202C] pb-3">
                  <span className="font-mono text-xs font-bold tracking-widest uppercase text-[#DF6347]">
                    BILL OF MATERIALS & METALLURGY
                  </span>
                  <h2 className="font-display text-xl font-bold text-[#1A202C]">
                    Component Hardware Specifications
                  </h2>
                </div>

                <div className="overflow-hidden rounded-sm border-[1.5px] border-[#1A202C] bg-[#FFFFFF] shadow-[2px_2px_0_#1A202C]">
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="border-b border-[#1A202C] bg-[#FAF7F0] text-[#7C776B]">
                      <tr>
                        <th className="p-2.5">Subsystem Assembly</th>
                        <th className="p-2.5">Material Spec</th>
                        <th className="p-2.5 text-right">Quantity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2DACB]">
                      {machine.parts.map((p) => (
                        <tr key={p.id} className="hover:bg-[#FAF7F0]">
                          <td className="p-2.5 font-bold text-[#1A202C]">{p.name}</td>
                          <td className="p-2.5 text-[#7C776B] text-[11px]">{p.material}</td>
                          <td className="p-2.5 text-right font-bold text-[#1A202C]">x{p.count}</td>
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
