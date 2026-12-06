export interface HoverCalloutInfo {
  partId: string
  partName: string
  role: string
  material: string
  x: number
  y: number
  containerWidth: number
}

/**
 * Ligne Claire Technical Callout Annotation with SVG angled leader line
 * anchored directly to the hovered 3D hit point (flips left near right edge).
 */
export function PartCalloutOverlay({ info }: { info: HoverCalloutInfo | null }) {
  if (!info) return null

  const flipLeft = info.x > info.containerWidth * 0.56
  const dx = flipLeft ? -44 : 44
  const dy = info.y < 140 ? 34 : -38
  const elbowX = info.x + dx
  const elbowY = info.y + dy
  const endX = elbowX + (flipLeft ? -18 : 18)

  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      {/* Angled SVG Leader Line + Target Anchor Dot */}
      <svg className="absolute inset-0 size-full overflow-visible">
        <polyline
          points={`${info.x},${info.y} ${elbowX},${elbowY} ${endX},${elbowY}`}
          fill="none"
          stroke="var(--ink-primary)"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <circle cx={info.x} cy={info.y} r="6.5" fill="rgba(236, 139, 83, 0.28)" />
        <circle cx={info.x} cy={info.y} r="3.5" fill="var(--iso-claude-orange)" stroke="var(--ink-primary)" strokeWidth="1.5" />
        <circle cx={endX} cy={elbowY} r="2.2" fill="var(--ink-primary)" />
      </svg>

      {/* Bordered Ligne Claire Drafting Callout Plate */}
      <div
        className="absolute w-60 rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)]/96 p-2.5 shadow-[2.5px_2.5px_0_var(--ink-primary)]"
        style={{
          left: flipLeft ? `${Math.max(12, endX - 242)}px` : `${endX + 2}px`,
          top: `${Math.max(12, elbowY - 26)}px`,
        }}
      >
        <div className="flex items-center justify-between gap-1.5 border-b border-[var(--border-medium)] pb-1">
          <span className="flex items-center gap-1.5 font-display text-xs font-bold text-[var(--ink-primary)] leading-tight">
            <span className="size-2 rounded-full bg-[var(--iso-claude-orange)] border border-[var(--ink-primary)] shrink-0" />
            {info.partName}
          </span>
        </div>
        <p className="mt-1 text-[11px] leading-snug text-[var(--ink-primary)]">{info.role}</p>
        <div className="mt-1.5 flex items-center justify-between gap-2 font-mono text-[9.5px] text-[var(--ink-secondary)]">
          <span className="truncate rounded-xs border border-[var(--border-medium)] bg-[var(--bg-surface)] px-1.5 py-0.5">
            {info.material}
          </span>
          <span className="shrink-0 font-bold text-[var(--iso-claude-orange-hover)]">Click to pin</span>
        </div>
      </div>
    </div>
  )
}
