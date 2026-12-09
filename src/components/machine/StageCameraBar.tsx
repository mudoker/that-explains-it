import { RotateCw } from "lucide-react"
import { playMechanicalClick } from "@/lib/audio"

export type CameraPresetId = "iso" | "front" | "side" | "back" | "top"

export function getPresetAngles(
  preset: CameraPresetId,
  defaultCam: { az: number; el: number }
): { az: number; el: number } {
  if (preset === "front") return { az: 0, el: 8 }
  if (preset === "side") return { az: 90, el: 8 }
  if (preset === "back") return { az: 180, el: 10 }
  if (preset === "top") return { az: 0, el: 78 }
  return { az: defaultCam.az, el: defaultCam.el }
}

interface StageCameraBarProps {
  autoRotate: boolean
  activePreset: CameraPresetId | null
  onSelectPreset: (preset: CameraPresetId) => void
  onToggleAutoRotate: () => void
}

const PRESETS: { id: CameraPresetId; label: string }[] = [
  { id: "iso", label: "Iso" },
  { id: "front", label: "Front" },
  { id: "side", label: "Side" },
  { id: "back", label: "Back" },
  { id: "top", label: "Top" },
]

/**
 * Compact Quick-Rotate Camera View Bar & 360° Turntable Toggle
 * Docked cleanly at top-[56px] right-4 directly beneath the ViewMode bar (zero overlap!)
 */
export function StageCameraBar({
  autoRotate,
  activePreset,
  onSelectPreset,
  onToggleAutoRotate,
}: StageCameraBarProps) {
  return (
    <div
      className="pointer-events-auto absolute top-[56px] right-4 z-20 flex items-center gap-1 rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)]/95 p-1 shadow-[2px_2px_0_var(--ink-primary)]"
      onMouseDown={(e) => e.stopPropagation()}
    >
      {PRESETS.map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={() => {
            playMechanicalClick()
            onSelectPreset(p.id)
          }}
          className={`rounded-xs border px-2 py-0.5 font-mono text-[10px] font-bold transition-colors cursor-pointer ${
            activePreset === p.id
              ? "border-[var(--ink-primary)] bg-[var(--iso-claude-orange)] text-[var(--ink-primary)]"
              : "border-transparent text-[var(--ink-secondary)] hover:border-[var(--ink-primary)] hover:bg-[var(--tint-sand-orange)] hover:text-[var(--ink-primary)]"
          }`}
          title={`Snap camera to ${p.label} view`}
        >
          {p.label}
        </button>
      ))}

      <div className="mx-0.5 h-4 w-px bg-[var(--border-medium)]" />

      <button
        type="button"
        onClick={() => {
          playMechanicalClick()
          onToggleAutoRotate()
        }}
        className={`flex items-center gap-1 rounded-xs border px-2 py-0.5 font-mono text-[10px] font-bold transition-colors cursor-pointer ${
          autoRotate
            ? "border-[var(--ink-primary)] bg-[var(--iso-claude-orange)] text-[var(--ink-primary)]"
            : "border-[var(--ink-primary)]/40 bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:bg-[var(--tint-sand-orange)]"
        }`}
        title="Toggle smooth 360° turntable spin (or press Middle Mouse Button)"
      >
        <RotateCw className={`size-3 ${autoRotate ? "animate-spin" : ""}`} />
        <span>360°</span>
      </button>
    </div>
  )
}
