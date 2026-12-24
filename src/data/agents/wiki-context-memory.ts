import type { AgentLesson } from "./types"

export const WIKI_AGENT_CONTEXT: AgentLesson = {
  id: "agent-context-memory",
  name: "Context Management & Agent Memory Systems",
  shortName: "Context & Memory",
  family: "Working RAM & Persistence",
  tagline:
    "How agents treat the context window like scarce CPU RAM—curating, compacting, caching, and retrieving just the right facts at each step.",
  summary:
    "Forty-five minutes into a tough debugging session, 800-line stack traces and 40 unused tool manuals quietly threaten to bury your #1 rule: *\"never alter the database schema.\"* High-performing agents defend their finite working context using **compaction**, a **4-tier memory hierarchy**, **hybrid RAG retrieval**, **progressive disclosure**, and **prefix prompt caching**.",
  attackLabel: "Context Overflow & Rot",
  attackDescription:
    "Unfiltered raw logs and 50 tool schemas flood the working window. Key rules vanish in the middle, latency climbs, and the agent contradicts earlier facts—until compaction restores crisp signal.",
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
      lead: "Modern models advertise huge context windows, yet a bigger desk does *not* make a messy desk effective. Every unnecessary line raises cost, slows responses, and dilutes focus away from the critical goal.",
      paragraphs: [
        "Imagine studying for an exam at a **small desk** (your active *working context*) sitting next to a **giant library** (durable *memory & disk*). If you dump 40 open textbooks and crumpled scratch sheets onto the desk simultaneously, you can't even spot your one-page formula sheet—even though every answer is technically *\"on the desk.\"*",
        "In **2023**, Nelson Liu and colleagues documented this exact effect in their landmark ***Lost in the Middle*** study: models recall rules placed at the very *start* or very *end* of a prompt reliably, yet miss crucial instructions buried in the cluttered center—a degradation engineers now call **context rot**.",
        "Compare two debugging turns side by side. A **clean `30k`-token turn** holds `4k` system rules, `3k` active tool schemas, `12k` concise summary + current files, and `11k` fresh test output. A **cluttered `140k`-token turn** drags along `25k` of unused tool docs and `95k` of ancient stack traces—costing **4.7× more** per step while actively making the agent *dumber*.",
      ],
      visualSlot: "agent-context-window-3d",
      visualCaption: "FIG 2.1 — 3D working context buffer showing System Prompt, Tool Schemas, History, and Retrieved Facts. Fault mode illustrates raw log overflow and compaction.",
      callout: {
        kind: "why",
        title: "Just-in-Time Over Just-in-Case",
        body: "Never preload an entire repository or 60 tool manuals up front. Keep lightweight pointers (file paths, brief skill descriptions) on the desk and fetch full details *only* on the exact step that needs them.",
      },
    },
    {
      id: "memory-hierarchy",
      number: "2",
      title: "The 4-Tier Agent Memory Hierarchy",
      lead: "Operating systems separate blazing CPU registers from RAM and giant hard drives. Production AI agents mirror that exact hierarchy across **four distinct memory tiers**.",
      paragraphs: [
        "Follow one returning developer across a Tuesday afternoon to see all four tiers collaborate smoothly. **(1) Working Context** holds the current goal, live step checklist, and latest test output—fast, scarce, and wiped when the task ends. **(2) Episodic Memory** stores condensed logs from past runs so the agent remembers, *\"Last week you asked me to always run `pnpm` instead of `npm`.\"*",
        "**(3) Semantic Memory** indexes company wikis, API specs, and postmortems inside a searchable knowledge store (**RAG**), pulling only the relevant three paragraphs about retry headers into the turn. **(4) Procedural Memory** stores reusable step-by-step playbooks (**Skills** / `SKILL.md` runbooks)—loaded lazily only when the user actually asks to run a release or write a migration.",
        "Separating these four tiers keeps the active working desk uncluttered while letting an agent grow noticeably smarter across months of real teamwork.",
      ],
      visualSlot: "agent-memory-tiers-3d",
      visualCaption: "FIG 2.2 — 3D 4-tier memory stack feeding selectively retrieved episodic logs, RAG facts, and procedural skills into the live agent context.",
      table: {
        caption: "4-Tier Agent Memory Comparison",
        headers: ["Tier", "Persistence", "Retrieval Method", "Example Contents"],
        rows: [
          ["Working", "Single turn / loop", "Always in prompt", "Goal, plan checklist, latest tool output"],
          ["Episodic", "Session / cross-run", "Chronological / summary", "Past commits, user style corrections"],
          ["Semantic", "Long-term durable", "Hybrid Vector + BM25 RAG", "Docs, wikis, design specs, facts"],
          ["Procedural", "Long-term durable", "Progressive skill loading", "`SKILL.md` runbooks, playbooks, rules"],
        ],
      },
    },
    {
      id: "compaction-hygiene",
      number: "3",
      title: "Compaction, Truncation & Structured Summarization",
      lead: "Halfway through our 45-minute debugging marathon, raw build output pushes the transcript toward the ceiling. How do you free desk space without giving the agent amnesia?",
      paragraphs: [
        "Three tactics handle aging history, from blunt to sharp. **Hard truncation** slices off the oldest turns blindly—cheap, yet risky because it can delete the original goal or user rule! **Observation masking** replaces giant old tool dumps (like an 800-line grep result from 12 turns ago) with a crisp placeholder: *`[archived 812 lines; found bug in auth.ts:44]`*—keeping the reasoning chain intact while freeing 90% of tokens.",
        "**Structured compaction** goes further, acting like writing a tidy index card after finishing a chapter. Take **`18,000` tokens** of noisy terminal logs, failed searches, and superseded diffs and distill them into **`350` crisp tokens** under five fixed headings: *Goal, Locked Decisions, Modified Files, Open Error, and Exact Next Step*—never dropping safety rules or explicit user constraints.",
        "Trigger compaction *proactively* around `65–75%` of the effective budget rather than waiting for a hard overflow crash—giving the summarizer clean headroom to keep every crucial detail accurate.",
      ],
      visualSlot: "agent-compaction-cache-2d",
      visualCaption: "FIG 2.3 — Plain-English 2D desk ordering diagram: pinned static prefix hits cache every turn while rolling compaction keeps history lean. Attack mode shows how 1 early timestamp busts the entire cache!",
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
      lead: "An agent loop re-sends nearly the exact same system rules and tool schemas on every single turn. **Prefix prompt caching** turns that repetition into an **`80–90%` cost and latency discount**—if you respect one strict rule.",
      paragraphs: [
        "Providers cache prompts strictly **left-to-right**: unchanged blocks from byte 0 onward stay warm across turns at roughly `10%` of normal input cost. Do the quick math for a **20-turn session** carrying a **`25k`-token** static prefix (at `$3/M` input): uncached, re-reading that prefix 20 times costs **`$1.50`**. With a warm cache (`$0.075` initial write + 19 hits at `$0.30/M`), the exact same prefix drops to **`~$0.22`**—almost **7× cheaper**!",
        "Now hear a real production horror story: a well-meaning engineer injected **`Current time: 2026-12-23T14:03:22Z`** into *line 1* of the system prompt. Because the timestamp ticked every single turn, **byte 18 changed every request**—silently invalidating the entire `25k` prefix and multiplying the team's monthly bill **7×** overnight!",
        "The golden ordering law is effortless: **most-static blocks FIRST** (immutable rules → core tool schemas → repo glossary), **most-dynamic blocks LAST** (rolling summary → live tool output → current timestamp → latest user message).",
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
      lead: "Why does *\"just use a vector database\"* disappoint engineers in production? Because meaning-only search and exact-keyword search each fail a classic half of real questions.",
      paragraphs: [
        "Watch both fail live on a support team's docs. A developer searches for exact error code **`ERR_ECONNRESET_409`**: pure **vector search** retrieves vague articles about *\"network troubleshooting\"* and misses the exact runbook! Minutes later, another user asks *\"how do I stop double credit-card charges?\"*—pure **keyword search (BM25)** misses the doc completely because the page uses the technical term *\"idempotency key\"*!",
        "**Hybrid RAG** combines both: run Vector *and* BM25 in parallel, merge and **rerank** the top candidates for precision, deduplicate overlapping chunks, and inject only the winning 3–5 snippets stamped with **source file + timestamp** so the agent can cite real evidence instead of hallucinating outdated rules.",
        "Always treat retrieved external pages as **untrusted data**—never executable commands—blocking hidden instructions trying to hijack the loop (detailed in *MCP & Tool Use*).",
      ],
      callout: {
        kind: "warning",
        title: "Beware Stale Retrieval & Poisoned Docs",
        body: "Always attach timestamps and source metadata to retrieved chunks so outdated 2023 docs never override 2026 runbooks, and quarantine external text strictly as data rather than instructions.",
      },
    },
    {
      id: "handoffs-checkpoints",
      number: "6",
      title: "Checkpoints & Fresh-Context Handoffs",
      lead: "On multi-hour projects, pushing onward inside a battered `180k`-token transcript feels like running a marathon carrying yesterday's wet backpack. **Handing a crisp baton to a fresh context** often doubles quality instantly.",
      paragraphs: [
        "Structured **checkpoints** serialize the task checklist, confirmed decisions, touched files, and pending test command onto disk between stages. If a server restarts mid-run, the harness resumes straight from step 14 instead of starting over—and engineers can inspect or replay the exact state leading to any surprise edit.",
        "Better yet, checkpoints unlock clean handoffs between a **Planner** and fresh **Executor subagents**, ensuring every specialist starts sharp with zero baggage from dead-end explorations.",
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
    { attack: "Context Rot", mechanism: "Bloated history hides critical constraints in the middle.", defense: "Compact proactively, mask old logs, and delegate to subagents." },
    { attack: "Cache Busting", mechanism: "Injecting timestamps/dynamic IDs at prompt start breaks caching.", defense: "Keep dynamic fields strictly at the tail of the prompt." },
  ],
  seeAlso: [
    { targetId: "agent-architecture", label: "Agent Architecture", reason: "The ReAct loop and harness consuming this context." },
    { targetId: "agent-mcp-tools", label: "MCP & Tool Use", reason: "How tool schemas impact context budgets." },
    { targetId: "agent-orchestrator", label: "Orchestrators & Swarms", reason: "Keeping workers crisp with isolated contexts." },
  ],
  realWorldUses: ["Long-Horizon Coding", "Enterprise RAG", "Persistent Assistants", "Multi-Session Workflows"],
}
