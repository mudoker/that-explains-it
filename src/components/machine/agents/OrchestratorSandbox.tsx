import * as React from "react"
import { playMechanicalClick } from "@/lib/audio"

type TopoId = "single" | "pipeline" | "fanout" | "swarm"
type ContractId = "brief" | "return" | "verify" | "escalate"

const TOPOS: {
  id: TopoId
  label: string
  serialBias: number
  coordPerWorker: number
  costMult: number
  ctxLoad: string
  blast: string
}[] = [
  { id: "single", label: "Single Agent", serialBias: 1.0, coordPerWorker: 0, costMult: 1.0, ctxLoad: "HIGH (120k+)", blast: "Single repo" },
  { id: "pipeline", label: "Sequential Pipeline", serialBias: 0.9, coordPerWorker: 0.03, costMult: 1.15, ctxLoad: "MEDIUM", blast: "Stage-gated" },
  { id: "fanout", label: "Parallel Fan-Out", serialBias: 0.0, coordPerWorker: 0.025, costMult: 1.25, ctxLoad: "LOW (Isolated)", blast: "Branch clone" },
  { id: "swarm", label: "Peer Swarm", serialBias: 0.08, coordPerWorker: 0.065, costMult: 1.65, ctxLoad: "LOW (Sleeping)", blast: "Monitor guard" },
]

const CONTRACTS: Record<ContractId, { label: string; title: string; body: string }> = {
  brief: {
    label: "Delegation Brief",
    title: "Orchestrator → Worker (Zero-Ambiguity Spec)",
    body: `{\n  "role": "Backend API Author",\n  "workspace": "share (isolated clone)",\n  "owns": ["src/api/orders.ts", "tests/orders.test.ts"],\n  "doneWhen": "npm test passes with 0 errors",\n  "return": "changed paths, test summary, open risks (<200 words)"\n}`,
  },
  return: {
    label: "Worker Return",
    title: "Worker → Orchestrator (Distilled Summary)",
    body: `{\n  "status": "done",\n  "files": ["src/api/orders.ts (+48/-6)"],\n  "tests": "14 passed, 0 failed (1.2s)",\n  "openRisks": ["No rate-limit header on POST /orders yet"]\n}`,
  },
  verify: {
    label: "Verifier Gate",
    title: "Verifier → Orchestrator (Skeptical Review)",
    body: `{\n  "verdict": "approve_with_note",\n  "checks": { "typecheck": "ok", "lint": "ok", "diffScope": "clean" },\n  "blocker": null,\n  "note": "Suggest adding idempotency test before merge."\n}`,
  },
  escalate: {
    label: "Re-Plan Escalation",
    title: "Executor → Planner (2-Failure Hand-Back)",
    body: `{\n  "reason": "verification_failed_twice",\n  "assumed": "DB migration uses SQLite ALTER COLUMN",\n  "actual": "Engine rejects drop-constraint in place",\n  "options": ["Rebuild temp table", "Add nullable v2 column"]\n}`,
  },
}

export function OrchestratorSandbox() {
  const [topoId, setTopoId] = React.useState<TopoId>("fanout")
  const [parallelPct, setParallelPct] = React.useState(75)
  const [workers, setWorkers] = React.useState(4)
  const [tiered, setTiered] = React.useState(true)
  const [contract, setContract] = React.useState<ContractId>("brief")

  const topo = TOPOS.find((t) => t.id === topoId) ?? TOPOS[2]
  const f = parallelPct / 100
  const effectiveN = topoId === "single" || topoId === "pipeline" ? 1 : workers
  const planFrac = Math.max(0.08, (1 - f) * 0.55)
  const verifyFrac = Math.max(0.08, (1 - f) * 0.45)
  const coordFrac = topoId === "swarm"
    ? topo.coordPerWorker * ((workers * (workers - 1)) / 8)
    : topo.coordPerWorker * (effectiveN - 1)
  const execFrac = topoId === "single" || topoId === "pipeline"
    ? f
    : f / Math.max(1, effectiveN)

  const totalRel = planFrac + execFrac + coordFrac + verifyFrac
  const speedup = 1 / totalRel
  const ceilSpeedup = 1 / Math.max(0.05, 1 - f)
  const rawCost = topo.costMult * (1 + (effectiveN - 1) * (topoId === "swarm" ? 0.16 : 0.08))
  const finalCost = tiered ? rawCost * 0.46 : rawCost
  const activeContract = CONTRACTS[contract]

  const barScale = Math.max(1.0, totalRel)
  const pct = (v: number) => `${Math.max(4, (v / barScale) * 100).toFixed(1)}%`

  return (
    <div className="space-y-3 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 shadow-[3px_3px_0_var(--ink-primary)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold uppercase text-[var(--iso-claude-orange-hover)]">
          ⚡ Interactive Lab · Multi-Agent Topology, Gantt &amp; Handoff Simulator
        </span>
        <span className="rounded-xs border border-[var(--ink-primary)] bg-[#EC8B53] px-2 py-0.5 font-mono text-[10px] font-bold text-[#1A202C]">
          {speedup.toFixed(2)}× Speedup · {finalCost.toFixed(2)}× Cost
        </span>
      </div>

      {/* Topology Switcher + Model Tiering */}
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex flex-wrap gap-1.5">
          {TOPOS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                playMechanicalClick()
                setTopoId(t.id)
              }}
              className={`rounded-sm border px-2.5 py-1 font-mono text-[10px] font-bold cursor-pointer ${
                topoId === t.id
                  ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C] shadow-[1.5px_1.5px_0_var(--ink-primary)]"
                  : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-primary)] hover:bg-[var(--tint-sand-orange)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            playMechanicalClick()
            setTiered((v) => !v)
          }}
          className={`rounded-sm border px-2.5 py-1 font-mono text-[10px] font-bold cursor-pointer ${
            tiered
              ? "border-emerald-700 bg-emerald-100 text-emerald-950 dark:bg-emerald-950/60 dark:text-emerald-100"
              : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-primary)]"
          }`}
        >
          Plan–Execute Tiering: {tiered ? "ON (−54%)" : "OFF"}
        </button>
      </div>

      {/* Sliders */}
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2.5 py-2 font-mono text-[10px]">
          <div className="flex justify-between font-bold">
            <span>Parallelizable Fraction (f)</span>
            <span className="text-[var(--iso-claude-orange-hover)]">{parallelPct}%</span>
          </div>
          <input type="range" min={20} max={95} value={parallelPct} onChange={(e) => setParallelPct(Number(e.target.value))} className="mt-1 w-full accent-[#EC8B53]" />
        </label>
        <label className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2.5 py-2 font-mono text-[10px]">
          <div className="flex justify-between font-bold">
            <span>Worker Subagents (N)</span>
            <span className="text-[var(--iso-claude-orange-hover)]">{workers}</span>
          </div>
          <input type="range" min={1} max={12} value={workers} onChange={(e) => setWorkers(Number(e.target.value))} className="mt-1 w-full accent-[#EC8B53]" />
        </label>
      </div>

      {/* Wall-Clock Gantt Comparison */}
      <div className="space-y-1.5 rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] p-2.5">
        <div className="flex items-center justify-between font-mono text-[9.5px] text-[var(--ink-secondary)]">
          <span>Baseline Single Agent (100% wall time)</span>
          <span>Amdahl Ceiling: <strong>{ceilSpeedup.toFixed(2)}×</strong></span>
        </div>
        <div className="flex h-4 w-full overflow-hidden rounded-xs border border-[var(--ink-primary)]/40 bg-[var(--bg-surface)]">
          <div className="h-full bg-[#94A3B8]" style={{ width: pct(1.0) }} />
        </div>

        <div className="flex items-center justify-between pt-1 font-mono text-[9.5px] text-[var(--ink-primary)]">
          <strong>{topo.label} ({Math.round(totalRel * 100)}% wall time)</strong>
          <span className="text-[var(--ink-muted)]">Plan · Exec · Coord · Verify</span>
        </div>
        <div className="flex h-5 w-full overflow-hidden rounded-xs border border-[var(--ink-primary)] bg-[var(--bg-surface)] font-mono text-[8.5px] font-bold text-[#1A202C]">
          <div className="flex items-center justify-center bg-[#F4B852]" style={{ width: pct(planFrac) }}>P</div>
          <div className="flex items-center justify-center bg-[#66C282]" style={{ width: pct(execFrac) }}>{effectiveN}×</div>
          {coordFrac > 0.01 && <div className="flex items-center justify-center bg-[#DF6347] text-white" style={{ width: pct(coordFrac) }}>C</div>}
          <div className="flex items-center justify-center bg-[#7DD3FC]" style={{ width: pct(verifyFrac) }}>V</div>
        </div>
      </div>

      {/* KPI Chips */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { k: "Speedup", v: `${speedup.toFixed(2)}×` },
          { k: "Relative Cost", v: `${finalCost.toFixed(2)}×` },
          { k: "Context Load", v: topo.ctxLoad },
          { k: "Blast Radius", v: topo.blast },
        ].map((m) => (
          <div key={m.k} className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2.5 py-1.5">
            <div className="font-mono text-[9.5px] uppercase text-[var(--ink-muted)]">{m.k}</div>
            <div className="font-mono text-xs font-bold text-[var(--ink-primary)]">{m.v}</div>
          </div>
        ))}
      </div>

      {/* Handoff Contract Inspector */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap gap-1">
          {(["brief", "return", "verify", "escalate"] as ContractId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                playMechanicalClick()
                setContract(id)
              }}
              className={`rounded-xs border px-2 py-0.5 font-mono text-[9.5px] font-bold cursor-pointer ${
                contract === id
                  ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]"
                  : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-secondary)]"
              }`}
            >
              {CONTRACTS[id].label}
            </button>
          ))}
        </div>
        <div className="rounded-sm border border-[var(--border-medium)] bg-[#161B26] p-2.5 text-[#E2E8F0]">
          <div className="mb-1 font-mono text-[9.5px] font-bold text-[#EC8B53]">{activeContract.title}</div>
          <pre className="overflow-auto font-mono text-[9.5px] leading-relaxed">{activeContract.body}</pre>
        </div>
      </div>
    </div>
  )
}
