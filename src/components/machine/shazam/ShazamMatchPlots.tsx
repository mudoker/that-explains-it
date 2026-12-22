import { BarChart3 } from "lucide-react"
import type { ShazamSolveResult, ShazamTrack } from "@/data/shazam-solver"

const SCATTER_NOISE: [number, number][] = [
  [1.2, 8.4], [1.9, 2.2], [2.4, 9.1], [3.1, 1.5], [3.8, 7.6],
  [4.5, 3.0], [5.1, 8.8], [5.8, 2.6], [6.4, 7.9], [7.2, 1.8],
  [7.9, 9.3], [8.6, 3.4], [9.1, 6.2], [2.0, 6.1], [4.2, 5.7],
  [6.9, 4.9], [8.2, 2.1], [1.4, 4.5],
]

interface ShazamMatchPlotsProps {
  track: ShazamTrack
  res: ShazamSolveResult
  maxBin: number
}

export function ShazamMatchPlots({ track, res, maxBin }: ShazamMatchPlotsProps) {
  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      <div className="rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-stage)] p-2">
        <div className="mb-1 font-mono text-[9.5px] font-bold text-[var(--ink-primary)]">
          (t_db vs t_sample) SCATTER
        </div>
        <svg viewBox="0 0 180 96" className="h-[96px] w-full rounded-xs bg-[#161B26]">
          {SCATTER_NOISE.map(([x, y], i) => (
            <circle key={i} cx={12 + x * 16} cy={88 - y * 8} r={2} fill="#64748B" opacity={0.75} />
          ))}
          {res.isMatched &&
            Array.from({ length: Math.min(12, Math.max(4, res.fanOut + 2)) }).map((_, i) => (
              <circle
                key={`d-${i}`}
                cx={18 + i * 12.5}
                cy={82 - i * 6.0}
                r={2.8}
                fill="#EC8B53"
                stroke="#FFFDF9"
                strokeWidth={0.6}
              />
            ))}
          <text x="6" y="12" fill="#94A3B8" fontSize="7" fontFamily="monospace">
            t_db (+{track.trueOffsetSec}s)
          </text>
        </svg>
      </div>

      <div className="rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-stage)] p-2">
        <div className="mb-1 flex items-center justify-between font-mono text-[9.5px] font-bold text-[var(--ink-primary)]">
          <span className="inline-flex items-center gap-1">
            <BarChart3 className="size-3 text-[var(--iso-claude-orange-hover)]" />
            Δt COHERENCY HISTOGRAM
          </span>
          <span className="text-[var(--iso-claude-orange-hover)]">{res.confidencePct.toFixed(1)}%</span>
        </div>
        <svg viewBox="0 0 180 96" className="h-[96px] w-full rounded-xs bg-[#161B26]">
          {res.histogramBins.map((val, idx) => {
            const barH = Math.max(4, Math.round((val / maxBin) * 72))
            const isPeak = idx === 6
            return (
              <rect
                key={idx}
                x={10 + idx * 12.5}
                y={84 - barH}
                width={9}
                height={barH}
                rx={1}
                fill={isPeak ? (res.isMatched ? "#EC8B53" : "#DF6347") : "#64748B"}
              />
            )
          })}
          <text x="8" y="93" fill="#94A3B8" fontSize="7" fontFamily="monospace">
            τ* = {track.trueOffsetSec}s · {res.matchedPairs} aligned vs {res.noiseFloorMax} noise
          </text>
        </svg>
      </div>
    </div>
  )
}
