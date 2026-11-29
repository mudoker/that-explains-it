import type { ScaleBarMetrics } from "@/lib/three/scale-utils"

interface StageScaleBarProps {
  scaleInfo: ScaleBarMetrics
  onZoomIn: () => void
  onZoomOut: () => void
  onResetZoom: () => void
}

export function StageScaleBar({ scaleInfo, onZoomIn, onZoomOut, onResetZoom }: StageScaleBarProps) {
  return (
    <div className="hidden min-[1500px]:flex pointer-events-auto absolute bottom-[68px] right-4 z-20 flex items-end gap-2 rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)]/95 px-2.5 py-1.5 shadow-[2px_2px_0_var(--ink-primary)]">
      <div className="flex flex-col gap-1">
        <div
          className="flex items-center justify-between font-mono text-[9.5px] font-bold text-[var(--ink-primary)] leading-none"
          style={{ width: `${scaleInfo.barPx}px` }}
        >
          <span>0</span>
          <span className="text-[var(--ink-muted)]">{scaleInfo.halfLabel}</span>
          <span className="text-[var(--iso-claude-orange-hover)]">{scaleInfo.label}</span>
        </div>
        <div
          className="flex h-2 overflow-hidden border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)]"
          style={{ width: `${scaleInfo.barPx}px` }}
        >
          <div className="h-full w-1/4 bg-[var(--ink-primary)]" />
          <div className="h-full w-1/4 bg-[var(--bg-stage)] border-r border-[var(--ink-primary)]" />
          <div className="h-full w-1/4 bg-[var(--iso-claude-orange)] border-r border-[var(--ink-primary)]" />
          <div className="h-full w-1/4 bg-[var(--bg-stage)]" />
        </div>
      </div>

      <div className="h-6 w-px bg-[var(--border-medium)]" />

      <div className="flex items-center gap-1 font-mono text-[10px] font-bold">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onZoomOut()
          }}
          className="flex size-5 items-center justify-center rounded-xs border border-[var(--ink-primary)] bg-[var(--bg-surface)] hover:bg-[var(--tint-sand-orange)] cursor-pointer"
          title="Zoom Out"
        >
          −
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onResetZoom()
          }}
          className="rounded-xs border border-[var(--ink-primary)] bg-[var(--tint-sand-orange)] px-1.5 py-0.5 text-[var(--ink-primary)] hover:bg-[var(--iso-claude-orange)] transition-colors cursor-pointer"
          title="Reset to 1.0× Default Scale"
        >
          {scaleInfo.zoomText}
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onZoomIn()
          }}
          className="flex size-5 items-center justify-center rounded-xs border border-[var(--ink-primary)] bg-[var(--bg-surface)] hover:bg-[var(--tint-sand-orange)] cursor-pointer"
          title="Zoom In"
        >
          +
        </button>
      </div>
    </div>
  )
}
