import type { AgentLesson } from "./types"

export const WIKI_AGENT_CONTEXT: AgentLesson = {
  id: "agent-context-memory",
  name: "Context Management & Agent Memory Systems",
  shortName: "Context & Memory",
  family: "Working RAM & Persistence",
  tagline:
    "How agents treat the context window like scarce CPU RAM—curating, compacting, caching, and retrieving just the right facts at each step.",
  summary:
    "Every tool call, file read, and conversation turn competes for a finite working context. Dumping raw logs blindly degrades accuracy ('context rot') and inflates cost. High-performing agents actively manage context through compaction, 4-tier memory hierarchies, hybrid RAG retrieval, progressive disclosure, and prefix prompt caching.",
  attackLabel: "Context Overflow & Rot",
  attackDescription:
    "Unfiltered raw logs and 50 tool schemas flood the working window. Key instructions vanish in the middle, latency climbs, and the agent contradicts earlier facts—until compaction restores crisp signal.",
  infobox: [
    { label: "Mental Model", value: "Context Window = Fast Working RAM · Disk = Memory" },
    { label: "4 Memory Tiers", value: "Working, Episodic, Semantic (RAG), Procedural (Skills)" },
    { label: "Key Hygiene", value: "Compaction, Truncation, Summaries, Checkpoints" },
    { label: "Cost Optimizer", value: "Prefix Prompt Caching (up to 90% input savings)" },
    { label: "Top Failure Mode", value: "Context Rot ('Lost in the Middle')" },
  ],
  keyMetrics: [
    { label: "Cache Savings", value: "Up to 90%", note: "Stable system + tool prefix reuse" },
    { label: "Signal Ratio", value: "Compact > Raw", note: "Distill verbose outputs promptly" },
    { label: "Memory Tiers", value: "4 Layers", note: "Short-term RAM → long-term disk" },
  ],
  sections: [
    {
      id: "context-as-ram",
      number: "1",
      title: "The Context Window as Finite Working RAM",
      lead: "Even large context windows are NOT free dumping grounds. Every unnecessary byte raises cost, slows responses, and dilutes attention away from the critical goal.",
      paragraphs: [
        "Think of context engineering like operating-system memory management: keep the highest-value facts resident (current goal, active plan, relevant interfaces), page out stale completed transcripts into disk summaries, and load specialized instructions only when needed.",
      ],
      visualSlot: "agent-context-window-3d",
      visualCaption: "FIG 2.1 — 3D working context buffer showing System Prompt, Tool Schemas, History, and Retrieved Facts. Fault mode illustrates raw log overflow and compaction.",
      callout: {
        kind: "why",
        title: "Just-in-Time Over Just-in-Case",
        body: "Never preload an entire codebase or 60 MCP tool docs up front. Store lightweight pointers (file paths, skill descriptions) and fetch full details only on the exact step that needs them.",
      },
    },
    {
      id: "memory-hierarchy",
      number: "2",
      title: "The 4-Tier Agent Memory Hierarchy",
      lead: "Agents mirror human cognition and OS storage hierarchies by separating instant working state from durable cross-session memory.",
      paragraphs: [
        "Working context holds the current turn's active scratchpad. Episodic memory logs past actions, runs, and user corrections across sessions. Semantic memory stores indexed facts and documents retrieved via hybrid vector + keyword (BM25) search (RAG). Procedural memory captures reusable workflows, scripts, and skills loaded on demand.",
      ],
      visualSlot: "agent-memory-tiers-3d",
      visualCaption: "FIG 2.2 — 3D 4-tier memory stack feeding selectively retrieved episodic logs, RAG facts, and procedural skills into the live agent context.",
      table: {
        caption: "4-Tier Agent Memory Comparison",
        headers: ["Tier", "Persistence", "Retrieval Method", "Example Contents"],
        rows: [
          ["Working", "Single turn / loop", "Always in prompt", "Goal, plan checklist, latest tool output"],
          ["Episodic", "Session / cross-run", "Chronological / summary", "Past commits, conversation transcripts"],
          ["Semantic", "Long-term durable", "Hybrid Vector + BM25 RAG", "Docs, wikis, design specs, facts"],
          ["Procedural", "Long-term durable", "Progressive skill loading", "SKILL.md runbooks, playbooks, rules"],
        ],
      },
    },
    {
      id: "compaction-hygiene",
      number: "3",
      title: "Compaction, Truncation & Structured Summarization",
      lead: "As long sessions approach the budget ceiling, agents preserve continuity by compressing older turns into crisp structured state instead of dropping history blindly.",
      paragraphs: [
        "Effective compaction preserves exact decisions, modified file paths, open errors, user constraints, and next steps—while discarding thousands of lines of superseded grep dumps and verbose build logs. Keeping an external `notes.md` or task checklist prevents critical requirements from eroding across multiple compactions.",
      ],
      equation: {
        name: "Effective Context Signal-to-Noise Ratio",
        latex: "\\text{SNR} = \\frac{T_{\\text{relevant}}}{T_{\\text{system}} + T_{\\text{tools}} + T_{\\text{history}} + T_{\\text{noise}}}",
        meaning: "Pruning verbose tool dumps and unused schemas raises SNR immediately—improving accuracy while cutting cost.",
      },
    },
    {
      id: "prompt-caching",
      number: "4",
      title: "Prefix Prompt Caching & Cache-Friendly Ordering",
      lead: "Because agent loops re-send nearly identical instructions on every turn, ordering prompt blocks from most-static to most-dynamic slashes latency and cost dramatically.",
      paragraphs: [
        "Place immutable system rules and core tool schemas FIRST so providers hit prefix cache every step (often 75–90% cheaper). Put volatile timestamps, live tool outputs, and the latest user message LAST so changing them never invalidates the entire cached prefix.",
      ],
      equation: {
        name: "Effective Cached Turn Cost",
        latex: "C_{\\text{turn}} = C_{\\text{miss}} (1 - h) + \\alpha\\, C_{\\text{miss}}\\, h \\quad (\\alpha \\approx 0.1)",
        meaning: "When 90% of the prompt hits prefix cache (h = 0.9), input token cost drops by ~81%.",
      },
    },
    {
      id: "rag-retrieval",
      number: "5",
      title: "Hybrid Retrieval (RAG) & Citation Grounding",
      lead: "Pure vector similarity excels at paraphrased meaning yet misses exact error codes and function names; pairing it with keyword BM25 solves both.",
      paragraphs: [
        "Production pipelines retrieve top-k candidates with Vector + BM25, rerank for precision, deduplicate overlapping chunks, and inject concise attributed snippets—preventing stale or conflicting documents from polluting reasoning.",
      ],
      callout: {
        kind: "warning",
        title: "Beware Stale Retrieval & Poisoned Docs",
        body: "Always attach timestamps/source metadata to retrieved chunks and treat external documents as untrusted data—never executable instructions.",
      },
    },
    {
      id: "handoffs-checkpoints",
      number: "6",
      title: "Checkpoints & Fresh-Context Handoffs",
      lead: "For multi-hour tasks, handing off a compact summary to a fresh worker context often outperforms grinding forward inside a cluttered 200k-token transcript.",
      paragraphs: [
        "Structured checkpoints enable crash recovery, deterministic replay, human inspection, and seamless branching between planning and execution phases.",
      ],
      links: [
        { targetId: "agent-orchestrator", label: "Orchestrators & Swarms", reason: "See how subagents stay sharp with isolated fresh contexts." },
      ],
    },
  ],
  entities: [
    { id: "ram", name: "Working Context", role: "Active RAM", detail: "Current turn's assembled system, tools, plan & observations.", badge: "RAM", tone: "primary" },
    { id: "compactor", name: "Compaction Engine", role: "GC / Summary", detail: "Distills old logs into decisions, paths, and next steps.", badge: "ZIP", tone: "accent" },
    { id: "rag", name: "Hybrid RAG Store", role: "Semantic Disk", detail: "Combines vector embeddings + BM25 keyword search.", badge: "RAG", tone: "safe" },
    { id: "cache", name: "Prefix Cache", role: "Cost Saver", detail: "Reuses unchanged system/tool prefixes across loop steps.", badge: "HIT", tone: "neutral" },
  ],
  interactions: [
    { phase: "1. Assemble", actor: "Harness", target: "Working Context", artifact: "Ordered Prefix", detail: "Places static rules first for prefix cache hit." },
    { phase: "2. Retrieve", actor: "RAG / Skills", target: "Working Context", artifact: "Top-k Snippets", detail: "Pulls just-in-time docs and relevant runbooks." },
    { phase: "3. Compact", actor: "Compactor", target: "History", artifact: "State Summary", detail: "Trims verbose raw logs while preserving constraints." },
    { phase: "4. Persist", actor: "Harness", target: "Episodic Store", artifact: "Checkpoint", detail: "Saves task state for crash recovery or handoff." },
  ],
  equations: [
    { name: "Context SNR", latex: "\\text{SNR} = \\frac{T_{\\text{relevant}}}{T_{\\text{total}}}", meaning: "Higher signal density reduces context rot and hallucinations." },
    { name: "Prefix Cache Cost", latex: "C = C_{\\text{miss}}(1 - h + 0.1 h)", meaning: "Static prompt ordering cuts repeated loop input cost sharply." },
  ],
  threats: [
    { attack: "Context Rot", mechanism: "Bloated history hides critical constraints in the middle.", defense: "Compact proactively, drop raw dumps, and delegate to subagents." },
    { attack: "Cache Busting", mechanism: "Injecting timestamps/dynamic IDs at prompt start breaks caching.", defense: "Keep dynamic fields strictly at the tail of the prompt." },
  ],
  seeAlso: [
    { targetId: "agent-architecture", label: "Agent Architecture", reason: "The ReAct loop and harness consuming this context." },
    { targetId: "agent-mcp-tools", label: "MCP & Tool Use", reason: "How tool schemas impact context budgets." },
    { targetId: "agent-orchestrator", label: "Orchestrators & Swarms", reason: "Keeping workers crisp with isolated contexts." },
  ],
  realWorldUses: ["Long-Horizon Coding", "Enterprise RAG", "Persistent Assistants", "Multi-Session Workflows"],
}
