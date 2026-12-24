import { safeFract } from "@/components/machine/crypto/svg-primitives"

interface DagNode {
  id: string
  x: number
  y: number
  label: string
  tier: "Planner" | "Executor" | "Verify"
  wave: number
  critical?: boolean
}

const NODES: DagNode[] = [
  { id: "goal", x: 18, y: 80, label: "Goal / Brief", tier: "Planner", wave: 0, critical: true },
  { id: "spec", x: 138, y: 36, label: "API Contract", tier: "Planner", wave: 1, critical: true },
  { id: "schema", x: 138, y: 124, label: "DB Schema", tier: "Executor", wave: 1 },
  { id: "api", x: 274, y: 26, label: "Backend API", tier: "Executor", wave: 2, critical: true },
  { id: "ui", x: 274, y: 80, label: "Frontend UI", tier: "Executor", wave: 2 },
  { id: "test", x: 274, y: 134, label: "Unit Tests", tier: "Executor", wave: 2 },
  { id: "verify", x: 410, y: 80, label: "Merge & Verify", tier: "Verify", wave: 3, critical: true },
]

const EDGES: [string, string, boolean][] = [
  ["goal", "spec", true],
  ["goal", "schema", false],
  ["spec", "api", true],
  ["spec", "ui", false],
  ["schema", "api", false],
  ["schema", "test", false],
  ["api", "verify", true],
  ["ui", "verify", false],
  ["test", "verify", false],
]

export function AgentDagSchedulerVisual({
  time,
  attackMode,
}: {
  time: number
  attackMode: boolean
}) {
  const wavePhase = Math.floor(safeFract(time * 0.22) * 4)
  const byId = Object.fromEntries(NODES.map((n) => [n.id, n]))

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
        <span className="font-bold text-[var(--ink-primary)]">
          Task Dependency DAG · Active Wave {wavePhase + 1} / 4
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1"><span className="inline-block size-2 rounded-full bg-[#EC8B53]" /> Critical Path</span>
          <span className="inline-flex items-center gap-1"><span className="inline-block size-2 rounded-full bg-[#66C282]" /> Parallel Ready</span>
          <span className="inline-flex items-center gap-1"><span className="inline-block size-2 rounded-full bg-[#4A8FE7]" /> Verifier</span>
        </div>
      </div>

      <svg
        viewBox="0 0 532 178"
        className="h-[196px] w-full rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)]"
        role="img"
        aria-label="Multi-Agent Task Dependency DAG and Critical Path"
      >
        {/* Wave Background Bands */}
        {[0, 1, 2, 3].map((w) => {
          const xs = [10, 128, 264, 400]
          const widths = [106, 118, 118, 122]
          const active = wavePhase === w
          return (
            <g key={w}>
              <rect
                x={xs[w]}
                y={10}
                width={widths[w]}
                height={156}
                rx={4}
                fill={active ? "#EC8B53" : "#EAE3D4"}
                fillOpacity={active ? 0.14 : 0.25}
                stroke={active ? "#EC8B53" : "transparent"}
                strokeDasharray="3 2"
              />
              <text x={xs[w] + widths[w] / 2} y={162} textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="#8C887F" fontWeight="bold">
                WAVE {w + 1}
              </text>
            </g>
          )
        })}

        {/* Edges */}
        {EDGES.map(([from, to, isCrit]) => {
          const a = byId[from]
          const b = byId[to]
          const brokenEdge = attackMode && from === "api" && to === "verify"
          return (
            <line
              key={`${from}-${to}`}
              x1={a.x + 92}
              y1={a.y + 2}
              x2={b.x}
              y2={b.y + 2}
              stroke={brokenEdge ? "#DF6347" : isCrit ? "#EC8B53" : "#8C887F"}
              strokeWidth={isCrit || brokenEdge ? 2.4 : 1.4}
              strokeDasharray={brokenEdge ? "4 3" : undefined}
            />
          )
        })}

        {/* Escalation Retry Loop on Fault */}
        {attackMode && (
          <path
            d="M 456 64 Q 300 -2 184 20"
            fill="none"
            stroke="#DF6347"
            strokeWidth="2"
            strokeDasharray="5 3"
          />
        )}

        {/* Nodes */}
        {NODES.map((n) => {
          const active = wavePhase === n.wave
          const failed = attackMode && n.id === "api"
          const fill = failed
            ? "#FDECEB"
            : active
              ? "#EC8B53"
              : n.tier === "Verify"
                ? "#E6F0FD"
                : n.tier === "Planner"
                  ? "#FDF0E6"
                  : "#EBF7E8"
          const textCol = failed ? "#9E2A22" : "#1A202C"
          return (
            <g key={n.id}>
              <rect
                x={n.x}
                y={n.y - 16}
                width={94}
                height={34}
                rx={4}
                fill={fill}
                stroke={failed ? "#C43B2E" : n.critical ? "#1A202C" : "#64748B"}
                strokeWidth={n.critical || active ? 1.8 : 1.1}
              />
              <text x={n.x + 47} y={n.y - 1} textAnchor="middle" fontSize="8.5" fontFamily="monospace" fontWeight="bold" fill={textCol}>
                {n.label}
              </text>
              <text x={n.x + 47} y={n.y + 10} textAnchor="middle" fontSize="7" fontFamily="monospace" fill={failed ? "#C43B2E" : "#475569"}>
                {failed ? "FAILED ×2 → ESCALATE" : n.tier.toUpperCase()}
              </text>
            </g>
          )
        })}
      </svg>

      <div className={`rounded-xs border px-2.5 py-1.5 font-mono text-[10px] ${
        attackMode
          ? "border-red-600 bg-red-50 text-red-950 dark:bg-red-950/50 dark:text-red-100"
          : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-secondary)]"
      }`}>
        {attackMode
          ? "Wave 3 Backend API failed verification twice — Orchestrator escalates back to Wave 2 API Contract Planner while UI & Tests stay cached!"
          : "Critical Path = Goal → API Contract → Backend API → Merge & Verify (4 serial waves even with 3 parallel workers in Wave 3)."}
      </div>
    </div>
  )
}
