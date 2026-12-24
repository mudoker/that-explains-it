import * as React from "react"
import { playMechanicalClick } from "@/lib/audio"
import type { AgentTopicId } from "@/data/agents/types"

function ArchitectureSandbox() {
  const [accPct, setAccPct] = React.useState(95)
  const [steps, setSteps] = React.useState(12)
  const [retries, setRetries] = React.useState(2)
  const p = accPct / 100
  const noRetry = Math.pow(p, steps) * 100
  const withRetry = Math.pow(1 - Math.pow(1 - p, retries), steps) * 100

  return (
    <div className="space-y-3 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 shadow-[3px_3px_0_var(--ink-primary)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold uppercase text-[var(--iso-claude-orange-hover)]">
          ⚡ Interactive Lab · Multi-Step Reliability (pᵏ) &amp; Verification
        </span>
        <span className="rounded-xs border border-[var(--ink-primary)] bg-[#EC8B53] px-2 py-0.5 font-mono text-[10px] font-bold text-[#1A202C]">
          Verified: {withRetry.toFixed(1)}% vs Raw: {noRetry.toFixed(1)}%
        </span>
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <label className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2.5 py-2 font-mono text-[10px]">
          <div className="flex justify-between font-bold"><span>Step Accuracy (p)</span><span className="text-[var(--iso-claude-orange-hover)]">{accPct}%</span></div>
          <input type="range" min={75} max={99} value={accPct} onChange={(e) => setAccPct(Number(e.target.value))} className="mt-1 w-full accent-[#EC8B53]" />
        </label>
        <label className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2.5 py-2 font-mono text-[10px]">
          <div className="flex justify-between font-bold"><span>Steps (k)</span><span className="text-[var(--iso-claude-orange-hover)]">{steps}</span></div>
          <input type="range" min={1} max={30} value={steps} onChange={(e) => setSteps(Number(e.target.value))} className="mt-1 w-full accent-[#EC8B53]" />
        </label>
        <label className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2.5 py-2 font-mono text-[10px]">
          <div className="flex justify-between font-bold"><span>Verified Attempts (r)</span><span className="text-[var(--iso-claude-orange-hover)]">{retries}×</span></div>
          <input type="range" min={1} max={4} value={retries} onChange={(e) => setRetries(Number(e.target.value))} className="mt-1 w-full accent-[#EC8B53]" />
        </label>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {[{ label: "Without Verification (r=1)", val: noRetry, col: "#DF6347" }, { label: `With Automated Verifier (r=${retries})`, val: withRetry, col: "#10B981" }].map((b) => (
          <div key={b.label} className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] p-2">
            <div className="flex justify-between font-mono text-[10px]"><span>{b.label}</span><strong>{b.val.toFixed(1)}%</strong></div>
            <div className="mt-1 h-2.5 w-full overflow-hidden rounded-xs bg-[var(--bg-surface)]">
              <div className="h-full transition-all" style={{ width: `${Math.min(100, b.val)}%`, backgroundColor: b.col }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ContextSandbox() {
  const [rawLogs, setRawLogs] = React.useState(true)
  const [compact, setCompact] = React.useState(true)
  const [prefixCache, setPrefixCache] = React.useState(true)
  const sys = 4
  const tools = 8
  const history = rawLogs ? (compact ? 12 : 48) : 10
  const docs = 14
  const total = sys + tools + history + docs
  const rotRisk = total > 55 ? "HIGH (Context Rot)" : total > 35 ? "MODERATE" : "LOW (Crisp Signal)"
  const costDrop = prefixCache ? 76 : 0

  return (
    <div className="space-y-3 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 shadow-[3px_3px_0_var(--ink-primary)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold uppercase text-[var(--iso-claude-orange-hover)]">
          ⚡ Interactive Lab · Context Window Budget &amp; Compaction
        </span>
        <span className="rounded-xs border border-[var(--ink-primary)] bg-[#EC8B53] px-2 py-0.5 font-mono text-[10px] font-bold text-[#1A202C]">
          {total}k tok · {rotRisk} · Cache -{costDrop}%
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {[{ label: "Raw Log Dump", on: rawLogs, toggle: () => setRawLogs((v) => !v) }, { label: "Compaction", on: compact, toggle: () => setCompact((v) => !v) }, { label: "Prefix Caching", on: prefixCache, toggle: () => setPrefixCache((v) => !v) }].map((btn) => (
          <button key={btn.label} type="button" onClick={() => { playMechanicalClick(); btn.toggle() }} className={`rounded-sm border px-2.5 py-1 font-mono text-[10px] font-bold cursor-pointer ${btn.on ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]" : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-primary)]"}`}>
            {btn.label}: {btn.on ? "ON" : "OFF"}
          </button>
        ))}
      </div>
      <div className="flex h-6 w-full overflow-hidden rounded-xs border border-[var(--ink-primary)] bg-[var(--bg-stage)] font-mono text-[9px] font-bold text-[#1A202C]">
        <div className="flex items-center justify-center bg-[#66C282]" style={{ width: `${(sys / 80) * 100}%` }}>SYS</div>
        <div className="flex items-center justify-center bg-[#7DD3FC]" style={{ width: `${(tools / 80) * 100}%` }}>MCP</div>
        <div className="flex items-center justify-center bg-[#EC8B53]" style={{ width: `${Math.min(65, (history / 80) * 100)}%` }}>HIST</div>
        <div className="flex items-center justify-center bg-[#F4B852]" style={{ width: `${(docs / 80) * 100}%` }}>RAG</div>
      </div>
    </div>
  )
}

function McpSandbox() {
  const [hosts, setHosts] = React.useState(10)
  const [servers, setServers] = React.useState(20)
  const [gate, setGate] = React.useState(true)
  return (
    <div className="space-y-3 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 shadow-[3px_3px_0_var(--ink-primary)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold uppercase text-[var(--iso-claude-orange-hover)]">
          ⚡ Interactive Lab · MCP Integration Savings &amp; JSON-RPC Call
        </span>
        <span className="rounded-xs border border-[var(--ink-primary)] bg-[#EC8B53] px-2 py-0.5 font-mono text-[10px] font-bold text-[#1A202C]">
          M×N = {hosts * servers} → M+N = {hosts + servers}
        </span>
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <label className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2.5 py-2 font-mono text-[10px]">
          <div className="flex justify-between font-bold"><span>Host Apps (M)</span><span>{hosts}</span></div>
          <input type="range" min={2} max={25} value={hosts} onChange={(e) => setHosts(Number(e.target.value))} className="mt-1 w-full accent-[#EC8B53]" />
        </label>
        <label className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2.5 py-2 font-mono text-[10px]">
          <div className="flex justify-between font-bold"><span>MCP Servers (N)</span><span>{servers}</span></div>
          <input type="range" min={2} max={40} value={servers} onChange={(e) => setServers(Number(e.target.value))} className="mt-1 w-full accent-[#EC8B53]" />
        </label>
        <button type="button" onClick={() => setGate((v) => !v)} className={`rounded-sm border px-2.5 py-2 font-mono text-[10px] font-bold cursor-pointer ${gate ? "border-[var(--ink-primary)] bg-emerald-100 text-emerald-950 dark:bg-emerald-950/60 dark:text-emerald-100" : "border-red-600 bg-red-100 text-red-950 dark:bg-red-950/60 dark:text-red-100"}`}>
          Approval Gate: {gate ? "ON (Safe)" : "OFF (Risky)"}
        </button>
      </div>
      <pre className="overflow-auto rounded-sm bg-[#161B26] p-2.5 font-mono text-[9.5px] leading-relaxed text-[#E2E8F0]">
{`{"jsonrpc":"2.0","id":7,"method":"tools/call","params":{"name":"query_sql","arguments":{"sql":"SELECT id FROM orders LIMIT 5"}}}
→ ${gate ? '{"status":"awaiting_approval","policy":"read_only_scope"}' : '{"result":{"rows":5,"isError":false}}'}`}
      </pre>
    </div>
  )
}

function OrchestratorSandbox() {
  const [parallelPct, setParallelPct] = React.useState(75)
  const [workers, setWorkers] = React.useState(4)
  const f = parallelPct / 100
  const speedup = 1 / ((1 - f) + f / workers)
  return (
    <div className="space-y-3 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 shadow-[3px_3px_0_var(--ink-primary)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold uppercase text-[var(--iso-claude-orange-hover)]">
          ⚡ Interactive Lab · Amdahl&apos;s Law Parallel Worker Speedup
        </span>
        <span className="rounded-xs border border-[var(--ink-primary)] bg-[#EC8B53] px-2 py-0.5 font-mono text-[10px] font-bold text-[#1A202C]">
          Speedup: {speedup.toFixed(2)}× (Ceiling {(1 / Math.max(0.05, 1 - f)).toFixed(2)}×)
        </span>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2.5 py-2 font-mono text-[10px]">
          <div className="flex justify-between font-bold"><span>Parallelizable Fraction (f)</span><span>{parallelPct}%</span></div>
          <input type="range" min={10} max={95} value={parallelPct} onChange={(e) => setParallelPct(Number(e.target.value))} className="mt-1 w-full accent-[#EC8B53]" />
        </label>
        <label className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2.5 py-2 font-mono text-[10px]">
          <div className="flex justify-between font-bold"><span>Parallel Workers (N)</span><span>{workers}</span></div>
          <input type="range" min={1} max={16} value={workers} onChange={(e) => setWorkers(Number(e.target.value))} className="mt-1 w-full accent-[#EC8B53]" />
        </label>
      </div>
    </div>
  )
}

export function renderAgentSandbox(topicId: AgentTopicId) {
  switch (topicId) {
    case "agent-architecture":
      return <ArchitectureSandbox />
    case "agent-context-memory":
      return <ContextSandbox />
    case "agent-mcp-tools":
      return <McpSandbox />
    case "agent-orchestrator":
      return <OrchestratorSandbox />
  }
}
