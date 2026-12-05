import type { ScaleBarMetrics } from "@/lib/three/scale-utils"

interface StageScaleBarProps {
  scaleInfo: ScaleBarMetrics
  onZoomIn: () => void
  onZoomOut: () => void
  onResetZoom: () => void
}

export function StageScaleBar({ scaleInfo, onZoomIn, onZoomOut, onResetZoom }: StageScaleBarProps) {
  return (
    <div className="pointer-events-auto absolute bottom-[68px] right-4 z-20 flex items-end gap-2 rounded-sm border-[1.5px] border-[#1A202C] bg-[#FAF7F0]/95 px-2.5 py-1.5 shadow-[2px_2px_0_#1A202C]">
      <div className="flex flex-col gap-1">
        <div
          className="flex items-center justify-between font-mono text-[9.5px] font-bold text-[#1A202C] leading-none"
          style={{ width: `${scaleInfo.barPx}px` }}
        >
          <span>0</span>
          <span className="text-[#7C776B]">{scaleInfo.halfLabel}</span>
          <span className="text-[#D96D36]">{scaleInfo.label}</span>
        </div>
        <div
          className="flex h-2 overflow-hidden border-[1.5px] border-[#1A202C] bg-[#FFFFFF]"
          style={{ width: `${scaleInfo.barPx}px` }}
        >
          <div className="h-full w-1/4 bg-[#1A202C]" />
          <div className="h-full w-1/4 bg-[#FAF7F0] border-r border-[#1A202C]" />
          <div className="h-full w-1/4 bg-[#EC8B53] border-r border-[#1A202C]" />
          <div className="h-full w-1/4 bg-[#FAF7F0]" />
        </div>
      </div>

      <div className="h-6 w-px bg-[#C8BDA9]" />

      <div className="flex items-center gap-1 font-mono text-[10px] font-bold">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onZoomOut()
          }}
          className="flex size-5 items-center justify-center rounded-xs border border-[#1A202C] bg-[#FFFFFF] hover:bg-[#FDF0E6] cursor-pointer"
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
          className="rounded-xs border border-[#1A202C] bg-[#FDF0E6] px-1.5 py-0.5 text-[#1A202C] hover:bg-[#EC8B53] transition-colors cursor-pointer"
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
          className="flex size-5 items-center justify-center rounded-xs border border-[#1A202C] bg-[#FFFFFF] hover:bg-[#FDF0E6] cursor-pointer"
          title="Zoom In"
        >
          +
        </button>
      </div>
    </div>
  )
}
