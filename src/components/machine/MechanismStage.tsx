import * as React from "react"
import { BookOpen, Layers, HelpCircle, SlidersHorizontal, Wrench } from "lucide-react"
import type { AssemblyMode, MachineDefinition, ViewMode } from "@/types/machine"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { MechanismCanvas } from "./MechanismCanvas"
import { StageHud } from "./StageHud"
import type { CameraPresetId } from "./StageCameraBar"
import { TextbookManual } from "./TextbookManual"
import { TextbookTabs } from "./TextbookTabs"
import { getMachineQuiz } from "./quizzes"
import { toast } from "sonner"
import { playMechanicalClick, playModeSwitch } from "@/lib/audio"

export interface MechanismStageProps {
  machine: MachineDefinition
  onNavigateDashboard?: () => void
  onSelectMachine?: (machine: MachineDefinition) => void
}

export function MechanismStage({ machine }: MechanismStageProps) {
  const [viewMode, setViewMode] = React.useState<ViewMode>("solid")
  const [assemblyMode, setAssemblyMode] = React.useState<AssemblyMode>("assembled")
  const [isPaused, setIsPaused] = React.useState(false)
  const [speedMultiplier, setSpeedMultiplier] = React.useState(1.0)
  const [activeFailureId, setActiveFailureId] = React.useState<string | null>(null)
  const [activeTab, setActiveTab] = React.useState<"folio" | "plates" | "quiz" | "sandbox" | "specs">("folio")

  const [cameraPreset, setCameraPreset] = React.useState<CameraPresetId | null>("iso")
  const [autoRotate, setAutoRotate] = React.useState(false)

  const defaultInputs = React.useMemo(() => {
    const map: Record<string, number> = {}
    machine.inputs.forEach((inp) => (map[inp.id] = inp.defaultVal))
    return map
  }, [machine.inputs])

  const [inputs, setInputs] = React.useState<Record<string, number>>(defaultInputs)
  const [highlightedPartId, setHighlightedPartId] = React.useState<string | null>(null)
  const [scrubAngle, setScrubAngle] = React.useState<number | null>(null)
  const [liveCrankAngle, setLiveCrankAngle] = React.useState(0)
  const [quizAnswers, setQuizAnswers] = React.useState<Record<number, number>>({})
  const [quizSubmitted, setQuizSubmitted] = React.useState(false)

  const isBroken = activeFailureId !== null
  const activeFailure = React.useMemo(
    () => machine.failureModes?.find((f) => f.id === activeFailureId) ?? null,
    [machine.failureModes, activeFailureId]
  )

  const metricResult = machine.heroMetric.compute(inputs, isBroken)
  const activeQuiz = React.useMemo(() => getMachineQuiz(machine), [machine])
  const cycleDegree = (((scrubAngle !== null ? scrubAngle : liveCrankAngle) % 720) + 720) % 720

  const handleSelectFailure = (failureId: string | null) => {
    setActiveFailureId(failureId)
    if (failureId === null) {
      setHighlightedPartId(null)
      toast.success("Normal Operating Mode", {
        description: "Nominal envelope restored — all part highlights and faults cleared.",
      })
      return
    }
    const fm = machine.failureModes?.find((f) => f.id === failureId)
    if (fm?.affectedPartId) {
      setHighlightedPartId(fm.affectedPartId)
    }
    toast.warning(`Fault Active: ${fm?.title ?? machine.breakScenario.title}`, {
      description: fm?.consequence ?? machine.breakScenario.consequence,
    })
  }

  const handleQuizSubmit = () => {
    playModeSwitch()
    setQuizSubmitted(true)
    const score = activeQuiz.reduce((acc, q) => (quizAnswers[q.id] === q.correctIndex ? acc + 1 : acc), 0)
    toast.info(`Quiz Score: ${score}/${activeQuiz.length}`, {
      description: score === activeQuiz.length ? "Flawless engineering comprehension!" : "Review the derivations below each question.",
    })
  }

  return (
    <div className="flex h-dvh w-full flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)] overflow-hidden select-none">
      {/* TOP EDITORIAL COMMAND HEADER */}
      <header className="flex h-14 w-full shrink-0 items-center justify-between gap-2 border-b-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)] px-3.5 shadow-[0_2px_0_var(--ink-primary)] z-30">
        <div className="flex items-center gap-2.5 min-w-0">
          <SidebarTrigger className="shrink-0 text-[var(--ink-primary)] hover:bg-[var(--tint-sand-orange)] border border-[var(--ink-primary)] rounded-sm" />
          <div className="h-4 w-px bg-[var(--border-medium)] shrink-0" />
          <div className="flex items-center gap-2 truncate">
            <span className="font-mono text-xs font-bold tracking-wider uppercase text-[var(--iso-claude-orange-hover)] shrink-0">
              {machine.category}
            </span>
            <span className="font-display text-sm font-bold tracking-tight text-[var(--ink-primary)] truncate">
              {machine.name}
            </span>
            <span className="hidden xl:inline rounded-full border border-[var(--ink-primary)] bg-[var(--tint-sand-orange)] px-2 py-0.5 font-mono text-[10px] font-bold shrink-0">
              TEXTBOOK MANUAL
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto py-1 shrink-0">
          {[
            { id: "folio" as const, label: "Manual", icon: BookOpen },
            { id: "plates" as const, label: "Fig Plates", icon: Layers },
            { id: "quiz" as const, label: `Quiz (${activeQuiz.length})`, icon: HelpCircle },
            { id: "sandbox" as const, label: "Sandbox", icon: SlidersHorizontal },
            { id: "specs" as const, label: "BOM", icon: Wrench },
          ].map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => {
                  playModeSwitch()
                  setActiveTab(tab.id)
                }}
                className={`btn-tactile px-2.5 py-1 text-xs font-mono font-bold ${
                  activeTab === tab.id ? "btn-tactile-primary" : ""
                }`}
              >
                <Icon className="size-3.5" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        <div className="hidden lg:flex items-center shrink-0">
          <span className="rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-[11px] font-bold shadow-[1.5px_1.5px_0_var(--ink-primary)]">
            {machine.dimensions.scale}
          </span>
        </div>
      </header>

      {/* TWO-COLUMN WORKBENCH: 3D STAGE (LEFT 56%) + TEXTBOOK FOLIO (RIGHT 44%) */}
      <div className="flex flex-1 overflow-hidden">
        <main className="relative flex flex-1 flex-col overflow-hidden border-r-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)]">
          <StageHud
            machine={machine}
            inputs={inputs}
            viewMode={viewMode}
            assemblyMode={assemblyMode}
            isPaused={isPaused}
            speedMultiplier={speedMultiplier}
            activeFailureId={activeFailureId}
            scrubAngle={scrubAngle}
            cycleDegree={cycleDegree}
            highlightedPartId={highlightedPartId}
            metricResult={metricResult}
            cameraPreset={cameraPreset}
            autoRotate={autoRotate}
            onViewModeChange={setViewMode}
            onAssemblyModeChange={setAssemblyMode}
            onTogglePause={() => {
              setIsPaused((p) => !p)
              if (scrubAngle !== null) setScrubAngle(null)
            }}
            onSpeedChange={setSpeedMultiplier}
            onClearScrub={() => setScrubAngle(null)}
            onSelectFailure={handleSelectFailure}
            onClearHighlight={() => setHighlightedPartId(null)}
            onSelectPreset={(p) => {
              setCameraPreset(p)
              setAutoRotate(false)
            }}
            onToggleAutoRotate={() => {
              setAutoRotate((r) => {
                const next = !r
                if (next) setCameraPreset(null)
                return next
              })
            }}
          />

          <div className="relative flex-1">
            <MechanismCanvas
              machine={machine}
              viewMode={viewMode}
              assemblyMode={assemblyMode}
              inputs={inputs}
              isBroken={isBroken}
              failureMode={activeFailure}
              isPaused={isPaused}
              speedMultiplier={speedMultiplier}
              highlightedPartId={highlightedPartId}
              scrubAngle={scrubAngle}
              cameraPreset={cameraPreset}
              autoRotate={autoRotate}
              onCameraPresetChange={setCameraPreset}
              onToggleAutoRotate={() => {
                setAutoRotate((r) => {
                  const next = !r
                  if (next) setCameraPreset(null)
                  return next
                })
              }}
              onAngleChange={setLiveCrankAngle}
              onSelectPart={(id) => {
                playMechanicalClick()
                setHighlightedPartId(id)
              }}
            />
          </div>
        </main>

        <aside className="flex w-full md:w-[44%] flex-col overflow-y-auto bg-[var(--bg-canvas)] p-6 text-[var(--ink-primary)] select-text">
          <div className="flex flex-col gap-6 max-w-2xl mx-auto w-full pb-20">
            {activeTab === "folio" ? (
              <TextbookManual
                machine={machine}
                inputs={inputs}
                isBroken={isBroken}
                activeFailureId={activeFailureId}
                cycleDegree={cycleDegree}
                highlightedPartId={highlightedPartId}
                metricResult={metricResult}
                onInputChange={(id, val) => setInputs((p) => ({ ...p, [id]: val }))}
                onSelectPart={setHighlightedPartId}
                onSeekAngle={(deg) => {
                  setIsPaused(true)
                  setScrubAngle(deg)
                }}
                onSelectFailure={handleSelectFailure}
                onOpenTab={(tab) => setActiveTab(tab)}
              />
            ) : (
              <TextbookTabs
                activeTab={activeTab}
                machine={machine}
                inputs={inputs}
                highlightedPartId={highlightedPartId}
                quiz={activeQuiz}
                quizAnswers={quizAnswers}
                quizSubmitted={quizSubmitted}
                onSelectPart={setHighlightedPartId}
                onInputChange={(id, val) => setInputs((p) => ({ ...p, [id]: val }))}
                onQuizSelect={(qId, idx) => {
                  if (quizSubmitted) return
                  playMechanicalClick()
                  setQuizAnswers((p) => ({ ...p, [qId]: idx }))
                }}
                onQuizSubmit={handleQuizSubmit}
                onQuizReset={() => {
                  playMechanicalClick()
                  setQuizAnswers({})
                  setQuizSubmitted(false)
                }}
              />
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
