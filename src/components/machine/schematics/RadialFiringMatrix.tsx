import { playMechanicalClick } from "@/lib/audio"

const CYLINDER_ORDER = [1, 3, 5, 7, 9, 2, 4, 6, 8]

interface RadialFiringMatrixProps {
  cycleDegree: number
  onSeekAngle: (deg: number) => void
}

/**
 * Live Synchronized 9-Cylinder Firing Matrix:
 * Automatically advances active sandy-orange firing card 1 -> 3 -> 5 -> 7 -> 9 -> 2 -> 4 -> 6 -> 8
 * in lockstep with live crankshaft rotation!
 */
export function RadialFiringMatrix({ cycleDegree, onSeekAngle }: RadialFiringMatrixProps) {
  const activeStepIdx = Math.floor((((cycleDegree % 720) + 720) % 720) / 80) % 9
  const liveFiringCyl = CYLINDER_ORDER[activeStepIdx]

  return (
    <div className="flex flex-col gap-3 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)] p-4 shadow-[2px_2px_0_var(--ink-primary)]">
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs font-bold uppercase text-[var(--ink-primary)]">
          FIG. 1.1 — LIVE FIRING MATRIX (FIRING: CYL {liveFiringCyl})
        </span>
        <span className="font-mono text-[10px] font-bold text-[var(--iso-claude-orange-hover)]">
          {cycleDegree}° / 720° · Click to Seek
        </span>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
        {CYLINDER_ORDER.map((cyl, idx) => {
          const isFiringNow = idx === activeStepIdx
          return (
            <button
              key={cyl}
              onClick={() => {
                playMechanicalClick()
                onSeekAngle(idx * 80)
              }}
              className={`flex flex-col items-center justify-center p-2 rounded-sm border-[1.5px] border-[var(--ink-primary)] transition-all cursor-pointer ${
                isFiringNow
                  ? "bg-[var(--iso-claude-orange)] text-[var(--ink-primary)] shadow-[2px_2px_0_var(--ink-primary)] scale-[1.03]"
                  : "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[1.5px_1.5px_0_var(--ink-primary)] hover:bg-[var(--tint-sand-orange)]"
              }`}
            >
              <span className="font-mono text-[9px] uppercase opacity-75">#{idx + 1}</span>
              <span className="font-display text-sm font-bold">CYL {cyl}</span>
              <span className="font-mono text-[9px]">{idx * 80}°</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
