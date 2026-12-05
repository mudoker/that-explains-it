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
      className="pointer-events-auto absolute top-[56px] right-4 z-20 flex items-center gap-1 rounded-sm border-[1.5px] border-[#1A202C] bg-[#FAF7F0]/95 p-1 shadow-[2px_2px_0_#1A202C]"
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
              ? "border-[#1A202C] bg-[#EC8B53] text-[#1A202C]"
              : "border-transparent text-[#4A5260] hover:border-[#1A202C] hover:bg-[#FDF0E6] hover:text-[#1A202C]"
          }`}
          title={`Snap camera to ${p.label} view`}
        >
          {p.label}
        </button>
      ))}

      <div className="mx-0.5 h-4 w-px bg-[#C8BDA9]" />

      <button
        type="button"
        onClick={() => {
          playMechanicalClick()
          onToggleAutoRotate()
        }}
        className={`flex items-center gap-1 rounded-xs border px-2 py-0.5 font-mono text-[10px] font-bold transition-colors cursor-pointer ${
          autoRotate
            ? "border-[#1A202C] bg-[#EC8B53] text-[#1A202C]"
            : "border-[#1A202C]/40 bg-white text-[#1A202C] hover:bg-[#FDF0E6]"
        }`}
        title="Toggle smooth 360° turntable rotation"
      >
        <RotateCw className={`size-3 ${autoRotate ? "animate-spin" : ""}`} />
        <span>360°</span>
      </button>
    </div>
  )
}
