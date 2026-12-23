import * as React from "react"
import { playMechanicalClick } from "@/lib/audio"
import { generateAimdTrace, type InternetSolveResult } from "@/data/internet-solver"

export function InternetCongestionLab({
  solved,
  isBroken,
}: {
  solved: InternetSolveResult
  isBroken: boolean
}) {
  const [injectedDropRtt, setInjectedDropRtt] = React.useState<number | null>(null)
  const points = React.useMemo(
    () => generateAimdTrace(solved.packetLossPct, solved.rttMs, solved.bandwidthMbps, injectedDropRtt),
    [solved.packetLossPct, solved.rttMs, solved.bandwidthMbps, injectedDropRtt]
  )

  const maxCwnd = Math.max(40, ...points.map((p) => Math.max(p.cwnd, p.ssthresh)))
  const w = 420
  const h = 152
  const padL = 34
  const padR = 14
  const padT = 16
  const padB = 22
  const toX = (rtt: number) => padL + ((rtt - 1) / 35) * (w - padL - padR)
  const toY = (val: number) => h - padB - (val / maxCwnd) * (h - padT - padB)

  const cwndPath = points.map((p, i) => `${i === 0 ? "M" : "L"}${toX(p.rtt).toFixed(1)},${toY(p.cwnd).toFixed(1)}`).join(" ")
  const threshPath = points.map((p, i) => `${i === 0 ? "M" : "L"}${toX(p.rtt).toFixed(1)},${toY(p.ssthresh).toFixed(1)}`).join(" ")
  const pipeFillPct = Math.min(100, Math.round((solved.cwndMss / Math.max(1, solved.bdpPackets)) * 100))

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-mono text-[10px] font-bold text-[var(--ink-primary)]">
          TCP AIMD Sawtooth (Slow Start ×2 · Additive +1 · Multiplicative ÷2)
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => {
              playMechanicalClick()
              setInjectedDropRtt(19)
            }}
            className="rounded-sm border border-red-700 bg-red-100 px-2 py-0.5 font-mono text-[9.5px] font-bold text-red-950 dark:bg-red-950/60 dark:text-red-100 cursor-pointer"
          >
            Inject Packet Drop
          </button>
          <button
            type="button"
            onClick={() => {
              playMechanicalClick()
              setInjectedDropRtt(null)
            }}
            className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2 py-0.5 font-mono text-[9.5px] font-bold text-[var(--ink-primary)] cursor-pointer"
          >
            Reset
          </button>
        </div>
      </div>

      {/* AIMD SVG Chart */}
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="h-[168px] w-full rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)]"
        role="img"
        aria-label="TCP AIMD congestion window sawtooth"
      >
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <g key={f}>
            <line x1={padL} y1={toY(maxCwnd * f)} x2={w - padR} y2={toY(maxCwnd * f)} stroke="#EAE3D4" strokeWidth="0.8" />
            <text x={padL - 4} y={toY(maxCwnd * f) + 3} textAnchor="end" fontSize="8" fontFamily="monospace" fill="#8C887F">
              {Math.round(maxCwnd * f)}
            </text>
          </g>
        ))}
        <path d={threshPath} fill="none" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="4 3" />
        <path d={cwndPath} fill="none" stroke={isBroken ? "#DF6347" : "#EC8B53"} strokeWidth="2.4" />
        {points.filter((p) => p.dropped).map((p) => (
          <g key={p.rtt}>
            <circle cx={toX(p.rtt)} cy={toY(p.cwnd)} r="4" fill="#DF6347" stroke="#1A202C" strokeWidth="1" />
            <text x={toX(p.rtt)} y={toY(p.cwnd) - 7} textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="#DF6347" fontWeight="bold">
              DROP
            </text>
          </g>
        ))}
        <text x={w / 2} y={h - 5} textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#8C887F">
          Round-Trip Time Steps (RTT 1 → 36 · each step ≈ {solved.rttMs.toFixed(0)} ms)
        </text>
      </svg>

      {/* BDP Optical Pipe Utilization Gauge */}
      <div className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] p-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
          <span className="font-bold text-[var(--ink-primary)]">
            Optical Pipe Fill (cwnd vs BDP = {Math.round(solved.bdpKb)} KB / {solved.bdpPackets} MSS)
          </span>
          <span className="font-bold text-[var(--iso-claude-orange-hover)]">
            {pipeFillPct}% utilized · {solved.goodputMbps.toFixed(1)} / {solved.bandwidthMbps} Mbps
          </span>
        </div>
        <div className="mt-1.5 h-3 w-full overflow-hidden rounded-xs border border-[var(--ink-primary)] bg-[var(--bg-surface)]">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${isBroken ? 2 : pipeFillPct}%`,
              backgroundColor: isBroken || solved.packetLossPct >= 2 ? "#DF6347" : "#EC8B53",
            }}
          />
        </div>
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1 font-mono text-[9.5px] text-[var(--ink-secondary)]">
          <span>Mathis Ceiling: <strong>{Math.min(9999, Math.round(solved.mathisMbps))} Mbps</strong></span>
          <span>Legend: <span className="text-[#EC8B53] font-bold">― cwnd</span> · <span className="text-sky-600 dark:text-sky-400 font-bold">┈ ssthresh</span></span>
        </div>
      </div>
    </div>
  )
}
