import { safeFract } from "@/components/machine/crypto/svg-primitives"

interface DiagramProps {
  time: number
  attackMode: boolean
}

/** 2D Diagram 1: Exponential Reliability Curve (p^k vs Verified Retry) */
export function AgentReliabilityCurve2D({ time, attackMode }: DiagramProps) {
  const kSteps = Array.from({ length: 25 }, (_, i) => i + 1)
  const w = 520
  const h = 158
  const padL = 38
  const padR = 16
  const padT = 18
  const padB = 26
  const xOf = (k: number) => padL + ((k - 1) / 24) * (w - padL - padR)
  const yOf = (pct: number) => h - padB - (pct / 100) * (h - padT - padB)
  const makePath = (fn: (k: number) => number) =>
    kSteps.map((k, i) => `${i === 0 ? "M" : "L"}${xOf(k).toFixed(1)},${yOf(fn(k) * 100).toFixed(1)}`).join(" ")

  const probeK = 1 + Math.floor(safeFract(time * 0.14) * 24)
  const p95 = (k: number) => Math.pow(0.95, k)
  const p90 = (k: number) => Math.pow(0.9, k)
  const pRetry = (k: number) => Math.pow(1 - Math.pow(0.05, 2), k)

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
        <span className="font-bold text-[var(--ink-primary)]">
          Why Long Tasks Need Checks: Success Rate After {probeK} Steps
        </span>
        <span className="text-[var(--ink-secondary)]">
          Raw 95%: <strong>{(p95(probeK) * 100).toFixed(0)}%</strong> · With 1 Retry: <strong>{(pRetry(probeK) * 100).toFixed(0)}%</strong>
        </span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="h-[176px] w-full rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)]" role="img" aria-label="Agent reliability curve p to the k">
        {[0, 25, 50, 75, 100].map((v) => (
          <g key={v}>
            <line x1={padL} y1={yOf(v)} x2={w - padR} y2={yOf(v)} stroke="#EAE3D4" strokeWidth="0.9" />
            <text x={padL - 5} y={yOf(v) + 3} textAnchor="end" fontSize="8" fontFamily="monospace" fill="#64748B">{v}%</text>
          </g>
        ))}
        <path d={makePath(p90)} fill="none" stroke="#DF6347" strokeWidth="2" strokeDasharray="4 3" />
        <path d={makePath(p95)} fill="none" stroke="#EC8B53" strokeWidth="2.4" />
        <path d={makePath(pRetry)} fill="none" stroke="#10B981" strokeWidth="2.6" />
        <line x1={xOf(probeK)} y1={padT} x2={xOf(probeK)} y2={h - padB} stroke="#1A202C" strokeWidth="1" strokeDasharray="2 2" />
        <circle cx={xOf(probeK)} cy={yOf(p95(probeK) * 100)} r="3.5" fill="#EC8B53" stroke="#1A202C" />
        <circle cx={xOf(probeK)} cy={yOf(pRetry(probeK) * 100)} r="3.5" fill="#10B981" stroke="#1A202C" />
        <text x={w - padR - 4} y={yOf(pRetry(25) * 100) - 6} textAnchor="end" fontSize="8" fontFamily="monospace" fontWeight="bold" fill="#10B981">95% + 1 verified retry</text>
        <text x={w - padR - 4} y={yOf(p95(25) * 100) - 6} textAnchor="end" fontSize="8" fontFamily="monospace" fontWeight="bold" fill="#D96D36">95% raw (no checks)</text>
        <text x={w - padR - 4} y={yOf(p90(25) * 100) - 4} textAnchor="end" fontSize="7.5" fontFamily="monospace" fill="#DF6347">{attackMode ? "90% collapses fast!" : "90% raw"}</text>
        <text x={w / 2} y={h - 6} textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#64748B">Number of Sequential Steps (k = 1 → 25)</text>
      </svg>
    </div>
  )
}

/** 2D Diagram 2: 4-Rung Autonomy Ladder (Control vs Flexibility) */
export function AgentAutonomyLadder2D({ time }: DiagramProps) {
  const active = Math.floor(safeFract(time * 0.2) * 4)
  const rungs = [
    { name: "1. Single Chat", ctrl: "95%", auto: "5%", desc: "You ask, it answers once." },
    { name: "2. Fixed Workflow", ctrl: "75%", auto: "25%", desc: "Code runs A → B → C reliably." },
    { name: "3. Bounded Agent", ctrl: "45%", auto: "55%", desc: "Loops with tools & step cap." },
    { name: "4. Agent Team", ctrl: "25%", auto: "75%", desc: "Specialists collaborate in parallel." },
  ]
  return (
    <div className="space-y-1.5">
      <div className="font-mono text-[10px] font-bold text-[var(--ink-primary)]">
        The Autonomy Ladder: Start Low, Climb Only When Needed
      </div>
      <div className="grid gap-1.5 sm:grid-cols-4">
        {rungs.map((r, i) => (
          <div key={r.name} className={`rounded-sm border p-2.5 transition-colors ${i === active ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]" : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-primary)]"}`}>
            <div className="font-mono text-[10px] font-bold">{r.name}</div>
            <p className={`mt-1 text-[10.5px] leading-snug ${i === active ? "text-[#1A202C]/90" : "text-[var(--ink-secondary)]"}`}>{r.desc}</p>
            <div className="mt-2 flex h-2 w-full overflow-hidden rounded-xs bg-black/15">
              <div className="h-full bg-[#4A8FE7]" style={{ width: r.ctrl }} />
              <div className="h-full bg-[#10B981]" style={{ width: r.auto }} />
            </div>
            <div className={`mt-1 flex justify-between font-mono text-[8.5px] ${i === active ? "text-[#1A202C]" : "text-[var(--ink-muted)]"}`}>
              <span>Control {r.ctrl}</span>
              <span>Auto {r.auto}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/** 2D Diagram 3: Prefix Prompt Caching & Rolling Compaction */
export function AgentCompactionCache2D({ time, attackMode }: DiagramProps) {
  const pulse = Math.sin(time * 3.5) > 0
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
        <span className="font-bold text-[var(--ink-primary)]">
          Smart Desk Ordering: Pin Static Rules First, Put New Output Last
        </span>
        <span className={attackMode ? "font-bold text-red-600 dark:text-red-400" : "font-bold text-emerald-700 dark:text-emerald-400"}>
          {attackMode ? "Cache BUSTED (timestamp at start!)" : "Prefix Cache HIT (−81% input cost)"}
        </span>
      </div>
      <svg viewBox="0 0 560 116" className="h-[132px] w-full rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)]" role="img" aria-label="Prompt caching and rolling compaction 2D strip">
        <rect x="14" y="22" width="110" height="44" rx="4" fill={attackMode ? "#FDECEB" : "#66C282"} stroke="#1A202C" strokeWidth="1.4" />
        <text x="69" y="42" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="bold" fill="#1A202C">{attackMode ? "12:04:01 TIME" : "SYSTEM RULES"}</text>
        <text x="69" y="55" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="#1A202C">{attackMode ? "CHANGES!" : "CACHED (10%)"}</text>

        <rect x="130" y="22" width="102" height="44" rx="4" fill={attackMode ? "#FDECEB" : "#7DD3FC"} stroke="#1A202C" strokeWidth="1.4" />
        <text x="181" y="42" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="bold" fill="#1A202C">TOOL SCHEMAS</text>
        <text x="181" y="55" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="#1A202C">{attackMode ? "RE-BILLED!" : "CACHED (10%)"}</text>

        <rect x="238" y="22" width="150" height="44" rx="4" fill="#F4B852" stroke="#1A202C" strokeWidth="1.4" />
        <text x="313" y="42" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="bold" fill="#1A202C">COMPACT SUMMARY</text>
        <text x="313" y="55" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="#1A202C">Old 40k logs → 2k notes</text>

        <rect x="394" y="22" width="152" height="44" rx="4" fill={pulse ? "#EC8B53" : "#FDF0E6"} stroke="#1A202C" strokeWidth="1.4" />
        <text x="470" y="42" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="bold" fill="#1A202C">LATEST TURN</text>
        <text x="470" y="55" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="#1A202C">Fresh tool output (100%)</text>

        <text x="123" y="84" textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="bold" fill={attackMode ? "#C43B2E" : "#1E462A"}>
          {attackMode ? "✕ Changing byte #1 invalidates ALL cached blocks!" : "✓ Frozen left prefix reused every loop step"}
        </text>
        <text x="420" y="84" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#475569">Volatile tail changes freely</text>
        <text x="280" y="106" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#64748B">
          Think of compaction as cleaning your desk after each chapter: keep the summary card, file the scratch paper.
        </text>
      </svg>
    </div>
  )
}
