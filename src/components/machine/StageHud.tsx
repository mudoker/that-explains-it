import { Play, Pause, Scissors, Layers, Eye, Box, AlertTriangle, RotateCcw, X } from "lucide-react"
import type { AssemblyMode, FailureEffect, MachineDefinition, ViewMode } from "@/types/machine"
import { playMechanicalClick, playFailureWarning } from "@/lib/audio"
import { StageCameraBar, type CameraPresetId } from "./StageCameraBar"
import { useEffect, useState } from "react"

interface StageHudProps {
  machine: MachineDefinition
  inputs: Record<string, number>
  viewMode: ViewMode
  assemblyMode: AssemblyMode
  isPaused: boolean
  speedMultiplier: number
  activeFailureId: string | null
  scrubAngle: number | null
  cycleDegree: number
  highlightedPartId: string | null
  metricResult: { formatted: string; state: string; subText: string; isWarning?: boolean }
  cameraPreset?: CameraPresetId | null
  autoRotate?: boolean
  onViewModeChange: (m: ViewMode) => void
  onAssemblyModeChange: (m: AssemblyMode) => void
  onTogglePause: () => void
  onSpeedChange: (s: number) => void
  onClearScrub: () => void
  onSelectFailure: (failureId: string | null) => void
  onClearHighlight: () => void
  onSelectPreset?: (preset: CameraPresetId) => void
  onToggleAutoRotate?: () => void
}

const FAILURE_COLOR_TOKEN: Record<FailureEffect, string> = {
  fire: "var(--status-fire)",
  smoke: "var(--status-smoke)",
  mechanical: "var(--status-mechanical)",
  mist: "var(--status-mist)",
}

function getFailureIconColor(effect: FailureEffect) {
  return FAILURE_COLOR_TOKEN[effect]
}

export function StageHud({
  machine,
  inputs,
  viewMode,
  assemblyMode,
  isPaused,
  speedMultiplier,
  activeFailureId,
  scrubAngle,
  cycleDegree,
  highlightedPartId,
  metricResult,
  cameraPreset,
  autoRotate,
  onViewModeChange,
  onAssemblyModeChange,
  onTogglePause,
  onSpeedChange,
  onClearScrub,
  onSelectFailure,
  onClearHighlight,
  onSelectPreset,
  onToggleAutoRotate,
}: StageHudProps) {
  const activePart = machine.parts.find((p) => p.id === highlightedPartId)
  const failureOptions = machine.failureModes?.length
    ? machine.failureModes
    : [
      {
        id: "default-fault",
        shortName: "Inject Fault",
        title: machine.breakScenario.title,
        affectedPartId: machine.parts[0]?.id ?? "",
        effect: "mechanical" as const,
      },
    ]

  const [pageWidth, setPageWidth] = useState<number>(() =>
    typeof window !== "undefined" ? window.innerWidth : 0
  );

  useEffect(() => {
    const handleResize = () => {
      setPageWidth(window.innerWidth);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const maxVisibleFailures = pageWidth < 1100 ? 1 : pageWidth < 1200 ? 2 : pageWidth < 1200 ? 2 : failureOptions.length;

  console.log(maxVisibleFailures)
  return (
    <>
      {/* TOP UNIFIED ZERO-OVERLAP HUD STACK */}
      <div className="absolute top-3 left-4 right-4 z-20 flex flex-col gap-2 pointer-events-none">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
            <div
              className={`flex items-center gap-2 rounded-sm border-[1.5px] border-[var(--ink-primary)] px-3 py-1 shadow-[2px_2px_0_var(--ink-primary)] ${metricResult.isWarning ? "bg-[#FDECEC]" : "bg-[var(--bg-surface)]"
                }`}
            >
              <span className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">{machine.heroMetric.label}</span>
              <span className="font-mono text-xs font-bold text-[var(--ink-primary)]">
                {metricResult.formatted} {machine.heroMetric.unit}
              </span>
            </div>

            {machine.inputs.slice(0, 2).map((inp) => (
              <div
                key={inp.id}
                className="flex items-center gap-1.5 rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] px-2.5 py-1 shadow-[2px_2px_0_var(--ink-primary)]"
              >
                <span className="font-mono text-[10px] uppercase text-[var(--ink-muted)]">
                  {inp.label.split(" ").slice(-1)[0]}
                </span>
                <span className="font-mono text-xs font-bold text-[var(--ink-primary)]">
                  {inputs[inp.id] ?? inp.defaultVal}
                  {inp.unit}
                </span>
              </div>
            ))}

            <div className="flex items-center gap-1.5 rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--tint-sand-orange)] px-2.5 py-1 shadow-[2px_2px_0_var(--ink-primary)]">
              <span
                className="size-2 rounded-full shrink-0"
                style={{ backgroundColor: metricResult.isWarning ? "#DF6347" : "var(--iso-claude-orange)" }}
              />
              <span className="font-mono text-[11px] font-bold text-[var(--ink-primary)]">
                {machine.id === "radial-engine" ? `${cycleDegree}° · ${metricResult.state}` : metricResult.state}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pointer-events-auto">
            <div className="flex w-fit flex-col items-start gap-1 rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-1 shadow-[2px_2px_0_var(--ink-primary)] xl:flex-row xl:items-center">              <div role="group" aria-label="Model view" className="flex items-center gap-1">
              {[
                { id: "solid" as ViewMode, label: "Solid", icon: Box },
                { id: "cutaway" as ViewMode, label: "Section", icon: Scissors },
                { id: "xray" as ViewMode, label: "X-Ray", icon: Eye },
              ].map((mode) => {
                const Icon = mode.icon
                return (
                  <button
                    key={mode.id}
                    aria-pressed={viewMode === mode.id}
                    onClick={() => {
                      playMechanicalClick()
                      onViewModeChange(mode.id)
                    }}
                    className={`btn-tactile px-2 py-0.5 text-xs whitespace-nowrap ${viewMode === mode.id ? "btn-tactile-primary" : ""}`}
                  >
                    <Icon className="size-3" />
                    <span className="font-mono text-[11px]">{mode.label}</span>
                  </button>
                )
              })}
            </div>
              <span aria-hidden="true" className="hidden xl:flex mx-1 h-5 w-px bg-[var(--border-medium)]" />
              <div role="group" aria-label="Assembly state" className="flex items-center gap-1">
                {[
                  { id: "assembled" as AssemblyMode, label: "Assembled", icon: Box },
                  { id: "exploded" as AssemblyMode, label: "Exploded", icon: Layers },
                ].map((mode) => {
                  const Icon = mode.icon
                  return (
                    <button
                      key={mode.id}
                      aria-pressed={assemblyMode === mode.id}
                      onClick={() => {
                        playMechanicalClick()
                        onAssemblyModeChange(mode.id)
                      }}
                      className={`btn-tactile px-2 py-0.5 text-xs whitespace-nowrap ${assemblyMode === mode.id ? "btn-tactile-primary" : ""}`}
                    >
                      <Icon className="size-3" />
                      <span className="font-mono text-[11px]">{mode.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {onSelectPreset && onToggleAutoRotate && (
              <StageCameraBar
                autoRotate={!!autoRotate}
                activePreset={cameraPreset ?? null}
                onSelectPreset={onSelectPreset}
                onToggleAutoRotate={onToggleAutoRotate}
              />
            )}
          </div>
        </div>

        {/* ROW 1.5: COMPACT LIVE TELEMETRY SUB-BAR (Zero bottom-bar collision!) */}
        {metricResult.subText && (
          <div className="flex items-center">
            <div className="rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)]/95 px-2.5 py-1 font-mono text-[10.5px] text-[var(--ink-secondary)] shadow-[1.5px_1.5px_0_var(--ink-primary)]">
              {metricResult.subText}
            </div>
          </div>
        )}

        {/* ROW 2: CLICKED 3D PART ANNOTATION CARD (Name + Role + Material Spec) */}
        {activePart && (
          <div className="pointer-events-auto max-w-md rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--tint-sand-orange)]/95 p-3 shadow-[2.5px_2.5px_0_var(--ink-primary)]">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-[var(--iso-claude-orange)] border border-[var(--ink-primary)] shrink-0" />
                <span className="font-display text-xs font-bold text-[var(--ink-primary)]">{activePart.name}</span>
              </div>
              <button
                onClick={() => {
                  playMechanicalClick()
                  onClearHighlight()
                }}
                className="rounded-xs p-0.5 hover:bg-[var(--iso-claude-orange)]/40 cursor-pointer"
                title="Close Annotation"
              >
                <X className="size-3.5" />
              </button>
            </div>
            <p className="mt-1 text-[11.5px] text-[var(--ink-primary)] leading-snug">
              <strong>Role:</strong> {activePart.role}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[10px] text-[var(--ink-secondary)]">
              <span className="rounded-xs border border-[var(--ink-primary)]/40 bg-[var(--bg-surface)] px-1.5 py-0.5">
                {activePart.material}
              </span>
              <span className="rounded-xs border border-[var(--ink-primary)]/40 bg-[var(--bg-surface)] px-1.5 py-0.5">
                Qty ×{activePart.count}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM PLAYBACK & CATASTROPHIC FAILURE BAR */}
      <div className="absolute bottom-3 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-1.5 shadow-[2px_2px_0_var(--ink-primary)]">
          <button
            onClick={() => {
              playMechanicalClick()
              onTogglePause()
            }}
            className="btn-tactile py-1 px-3 text-xs"
          >
            {isPaused ? <Play className="size-3.5 fill-current" /> : <Pause className="size-3.5" />}
            <span className="font-mono font-bold hidden lg:flex">{isPaused ? "RESUME" : "PAUSE"}</span>
          </button>

          <div className="h-4 w-px bg-[var(--border-medium)]" />

          {[0.5, 1.0, 2.0].map((s) => (
            <button
              key={s}
              onClick={() => {
                playMechanicalClick()
                onSpeedChange(s)
              }}
              className={`btn-tactile px-2 py-0.5 text-xs font-mono ${speedMultiplier === s ? "btn-tactile-primary" : ""}`}
            >
              {s}x
            </button>
          ))}

          {scrubAngle !== null && (
            <button onClick={onClearScrub} className="btn-tactile btn-tactile-accent px-2 py-0.5 text-xs font-mono">
              <RotateCcw className="size-3" />
              <span>LIVE</span>
            </button>
          )}
        </div>

        {/* 1-CLICK SEGMENTED OPERATING MODE BAR: [● Normal] [Fault 1] [Fault 2] */}
        <div className="pointer-events-auto flex items-center gap-1 rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-1 shadow-[2px_2px_0_var(--ink-primary)]">
          <button
            onClick={() => {
              playMechanicalClick()
              onSelectFailure(null)
            }}
            className={`btn-tactile py-1 px-2.5 text-[11px] font-mono font-bold ${activeFailureId === null ? "btn-tactile-primary" : ""
              }`}
            title="Normal Nominal Operation (No Highlight)"
          >
            <span className="size-2 rounded-full border border-[var(--ink-primary)]" style={{ backgroundColor: "var(--status-normal)" }} />
            <span>Normal Mode</span>
          </button>

          {failureOptions.slice(0, maxVisibleFailures).map((fm) => {
            const isActive = activeFailureId === fm.id
            const failureColor = getFailureIconColor(fm.effect)
            return (
              <button
                key={fm.id}
                onClick={() => {
                  playFailureWarning()
                  onSelectFailure(isActive ? null : fm.id)
                }}
                className="btn-tactile py-1 px-2.5 text-[11px] font-mono font-bold"
                style={isActive ? {
                  backgroundColor: "var(--status-error-bg)",
                  borderColor: "var(--status-error)",
                  boxShadow: "2px 2px 0 var(--status-error)",
                  color: "var(--status-error)",
                } : undefined}
                title={fm.title}
              >
                <AlertTriangle className="size-3" style={{ color: isActive ? "var(--status-error)" : failureColor }} />
                <span>{fm.shortName}</span>
              </button>
            )
          })}
        </div>
      </div>
    </>
  )
}
