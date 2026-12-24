import type { AgentTopicId } from "@/data/agents/types"

interface Pioneer {
  name: string
  years: string
  contribution: string
  initials: string
}

const AGENT_PIONEERS: Record<AgentTopicId, Pioneer[]> = {
  "agent-architecture": [
    { name: "Stuart Russell", years: "1962–", contribution: "Co-authored AI: A Modern Approach, defining rational agent architectures.", initials: "SR" },
    { name: "Peter Norvig", years: "1956–", contribution: "Co-authored AI: A Modern Approach; pioneered practical software AI systems.", initials: "PN" },
    { name: "Shunyu Yao", years: "1998–", contribution: "Lead author of ReAct (2022), unifying reasoning traces with tool actions.", initials: "SY" },
  ],
  "agent-context-memory": [
    { name: "Patrick Lewis", years: "1990s–", contribution: "Lead author of Retrieval-Augmented Generation (RAG, 2020).", initials: "PL" },
    { name: "Stephen Robertson", years: "1946–", contribution: "Co-creator of BM25 lexical ranking, still paired with vectors in hybrid RAG.", initials: "SR" },
    { name: "Richard Sutton", years: "1958–", contribution: "Co-author of RL foundations: experience, state, and sequential feedback.", initials: "RS" },
  ],
  "agent-mcp-tools": [
    { name: "MCP Open Spec", years: "2024–", contribution: "Standardized JSON-RPC 2.0 tool, resource & prompt connectivity across hosts.", initials: "MC" },
    { name: "Timo Schick", years: "1990s–", contribution: "Co-author of Toolformer (2023), showing models calling APIs autonomously.", initials: "TS" },
    { name: "Simon Willison", years: "1981–", contribution: "Popularized prompt injection threat modeling & the lethal trifecta rule.", initials: "SW" },
  ],
  "agent-orchestrator": [
    { name: "Gene Amdahl", years: "1922–2016", contribution: "Formulated Amdahl's Law bounding speedup of parallel worker systems.", initials: "GA" },
    { name: "Leslie Lamport", years: "1941–", contribution: "Foundational distributed coordination, state machines, and fault tolerance.", initials: "LL" },
    { name: "Carl Hewitt", years: "1944–2022", contribution: "Invented the Actor Model for asynchronous message-passing agents.", initials: "CH" },
  ],
}

export function AgentPioneerGallery({ topicId }: { topicId: AgentTopicId }) {
  const list = AGENT_PIONEERS[topicId]
  return (
    <div className="my-4 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)] p-3.5">
      <div className="mb-2.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
        Foundational Architects &amp; Key Papers
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {list.map((p) => (
          <div key={p.name} className="flex items-start gap-2.5 rounded-sm border border-[var(--border-medium)] bg-[var(--bg-surface)] p-2.5">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-sm border border-[var(--ink-primary)] bg-[#EC8B53] font-mono text-xs font-bold text-[#1A202C]">
              {p.initials}
            </div>
            <div className="min-w-0">
              <div className="truncate font-display text-xs font-bold text-[var(--ink-primary)]">{p.name}</div>
              <div className="font-mono text-[9.5px] text-[var(--iso-claude-orange-hover)]">{p.years}</div>
              <p className="mt-0.5 text-[10.5px] leading-snug text-[var(--ink-secondary)]">{p.contribution}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
