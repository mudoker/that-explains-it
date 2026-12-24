import { safeFract } from "@/components/machine/crypto/svg-primitives"

interface DiagramProps {
  time: number
  attackMode: boolean
}

/** 2D Diagram 4: MCP USB-C Analogy (Spaghetti M×N vs Unified M+N + 3 Primitives) */
export function AgentMcpPrimitives2D({ time }: DiagramProps) {
  const active = Math.floor(safeFract(time * 0.25) * 3)
  return (
    <div className="space-y-2">
      <div className="grid gap-2 md:grid-cols-2">
        <div className="rounded-sm border border-red-600/50 bg-[var(--bg-stage)] p-2.5">
          <div className="mb-1 font-mono text-[9.5px] font-bold text-red-700 dark:text-red-300">BEFORE MCP · Spaghetti M × N Glue</div>
          <svg viewBox="0 0 240 94" className="h-[92px] w-full">
            {[16, 46, 76].map((ly) => [16, 46, 76].map((ry) => (
              <line key={`${ly}-${ry}`} x1="58" y1={ly} x2="182" y2={ry} stroke="#DF6347" strokeWidth="1.3" opacity="0.7" />
            )))}
            {["IDE", "CLI", "Chat"].map((t, i) => (
              <g key={t}><rect x="8" y={6 + i * 30} width="50" height="20" rx="3" fill="#FFFDF9" stroke="#1A202C" /><text x="33" y={19 + i * 30} textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="bold" fill="#1A202C">{t}</text></g>
            ))}
            {["GitHub", "SQL", "Slack"].map((t, i) => (
              <g key={t}><rect x="182" y={6 + i * 30} width="50" height="20" rx="3" fill="#FFFDF9" stroke="#1A202C" /><text x="207" y={19 + i * 30} textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="bold" fill="#1A202C">{t}</text></g>
            ))}
          </svg>
        </div>

        <div className="rounded-sm border border-emerald-600/60 bg-[var(--bg-stage)] p-2.5">
          <div className="mb-1 font-mono text-[9.5px] font-bold text-emerald-700 dark:text-emerald-300">WITH MCP · Universal USB-C Hub (M + N)</div>
          <svg viewBox="0 0 240 94" className="h-[92px] w-full">
            {[16, 46, 76].map((y) => (
              <g key={y}>
                <line x1="58" y1={y} x2="96" y2="46" stroke="#10B981" strokeWidth="1.6" />
                <line x1="144" y1="46" x2="182" y2={y} stroke="#10B981" strokeWidth="1.6" />
              </g>
            ))}
            <rect x="96" y="28" width="48" height="36" rx="4" fill="#EC8B53" stroke="#1A202C" strokeWidth="1.5" />
            <text x="120" y="49" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="bold" fill="#1A202C">MCP</text>
            {["IDE", "CLI", "Chat"].map((t, i) => (
              <g key={t}><rect x="8" y={6 + i * 30} width="50" height="20" rx="3" fill="#EBF7E8" stroke="#1A202C" /><text x="33" y={19 + i * 30} textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="bold" fill="#1A202C">{t}</text></g>
            ))}
            {["GitHub", "SQL", "Slack"].map((t, i) => (
              <g key={t}><rect x="182" y={6 + i * 30} width="50" height="20" rx="3" fill="#EBF7E8" stroke="#1A202C" /><text x="207" y={19 + i * 30} textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="bold" fill="#1A202C">{t}</text></g>
            ))}
          </svg>
        </div>
      </div>

      <div className="grid gap-1.5 sm:grid-cols-3">
        {[
          { name: "Tools", owner: "Agent calls", ex: "run_sql, create_pr (can change state)" },
          { name: "Resources", owner: "App attaches", ex: "README.md, logs (read-only data)" },
          { name: "Prompts", owner: "User triggers", ex: "/review-pr (reusable templates)" },
        ].map((p, i) => (
          <div key={p.name} className={`rounded-xs border px-2.5 py-2 text-[10px] ${i === active ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]" : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-primary)]"}`}>
            <div className="font-mono font-bold">{p.name} <span className="font-normal opacity-80">· {p.owner}</span></div>
            <div className={`mt-0.5 ${i === active ? "text-[#1A202C]/90" : "text-[var(--ink-secondary)]"}`}>{p.ex}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

/** 2D Diagram 5: Beginner Decision Flowchart — Single Agent vs Multi-Agent */
export function AgentSingleVsSwarm2D({ time }: DiagramProps) {
  const step = Math.floor(safeFract(time * 0.22) * 4)
  const nodes = [
    { q: "Small task (<10 steps)?", yes: "Use 1 Single Agent", desc: "Fastest, cheapest & easiest to debug." },
    { q: "Predictable A → B → C?", yes: "Use a Pipeline", desc: "Deterministic stages without chatter." },
    { q: "Independent parallel slices?", yes: "Parallel Fan-Out", desc: "Spawn isolated workers + merge once." },
    { q: "Open-ended big discovery?", yes: "Peer Swarm + Monitor", desc: "Shared board with reactive @mentions." },
  ]
  return (
    <div className="space-y-2">
      <div className="font-mono text-[10px] font-bold text-[var(--ink-primary)]">
        Beginner Decision Rule: Always Pick the Simplest Pattern That Works
      </div>
      <div className="grid gap-1.5 sm:grid-cols-4">
        {nodes.map((n, i) => (
          <div key={n.yes} className={`rounded-sm border p-2.5 ${i === step ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]" : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-primary)]"}`}>
            <div className={`font-mono text-[9px] font-bold uppercase ${i === step ? "text-[#1A202C]/80" : "text-[var(--iso-claude-orange-hover)]"}`}>
              Step {i + 1} · {n.q}
            </div>
            <div className="mt-1 font-display text-xs font-bold">→ {n.yes}</div>
            <p className={`mt-1 text-[10px] leading-snug ${i === step ? "text-[#1A202C]/90" : "text-[var(--ink-secondary)]"}`}>{n.desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
