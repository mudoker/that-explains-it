import type { AgentLesson } from "./types"

export const WIKI_AGENT_ORCHESTRATOR: AgentLesson = {
  id: "agent-orchestrator",
  name: "Orchestrators, Subagents & Multi-Agent Swarms",
  shortName: "Orchestrators & Swarms",
  family: "Coordination, Parallelism & Scale",
  tagline:
    "How coordinators decompose complex goals across isolated specialist subagents and peer swarms—balancing parallel speedup, context hygiene, workspace safety, cost tiering, and rigorous evals.",
  summary:
    "A single ReAct loop thrives on focused work, yet degrades when one task mixes deep exploration, conflicting parallel edits, heavy planning, and skeptical verification. Multi-agent orchestration solves this with clean architectural boundaries: explicit delegation contracts, Plan–Execute model tiering, reactive message-board swarms, git-isolated workspaces, Task DAG scheduling, and OpenTelemetry-style observability with budget circuit breakers.",
  attackLabel: "Worker Stall & Drift",
  attackDescription:
    "A parallel worker stalls inside a broken branch or peers enter a noisy chatter loop while spend climbs. Watch workspace isolation, Monitor wakeups, and the Budget Circuit Breaker contain the blast radius.",
  infobox: [
    { label: "Topologies", value: "Single, Pipeline, Fan-Out, Hierarchical, Peer Swarm" },
    { label: "Cost Pattern", value: "Strong Planner → Fast Executor (Plan–Execute)" },
    { label: "Workspace Modes", value: "inherit (read) · share (worktree) · branch (clone)" },
    { label: "Wakeup Model", value: "Reactive @mention wakeups (0 idle token cost)" },
    { label: "Coordination Tax", value: "Hierarchical O(N) vs Peer Mesh O(N²)" },
    { label: "Parallel Bound", value: "Amdahl's Law: S = 1 / ((1 − f) + f / N)" },
    { label: "Safety & Evals", value: "Span Traces, pass@k / pass^k, Circuit Breakers" },
  ],
  keyMetrics: [
    { label: "Speedup", value: "Amdahl Bound", note: "Serial plan/verify caps infinite N" },
    { label: "Cost Drop", value: "3–6× cheaper", note: "Tiered Planner vs Executor models" },
    { label: "Idle Swarm", value: "0 tokens", note: "Sleeping workers cost nothing" },
  ],
  sections: [
    {
      id: "topologies",
      number: "1",
      title: "Why Single Agents Hit Walls & Five Coordination Topologies",
      lead: "There is no universal 'best' multi-agent architecture. Choose the simplest topology that clears the bottleneck—whether that bottleneck is context pollution, wall-clock speed, or skeptical verification.",
      paragraphs: [
        "Every multi-agent system trades coordination overhead against three gains: (1) **Context Isolation** (a noisy search subagent reads 40 files and returns a 10-line summary so the coordinator stays sharp), (2) **Wall-Clock Parallelism** (independent slices finish concurrently), and (3) **Role Separation** (an independent verifier catches blind spots the author rationalized away).",
        "Sequential Pipelines pass artifacts along a deterministic chain (Draft → Review → Format). Parallel Fan-Out dispatches disjoint work items simultaneously and aggregates once. Hierarchical Orchestrators own the global plan while delegating narrow scopes to specialists (Researcher, Coder, Verifier). Peer Swarms remove the central bottleneck entirely, letting autonomous peers coordinate asynchronously via a shared message board.",
      ],
      visualSlot: "agent-orchestrator-3d",
      visualCaption: "FIG 4.1 — 3D Hierarchical Orchestrator fanning out independent briefs to Researcher, Coder, and Verifier subagents. Fault mode isolates a stalled worker without breaking siblings.",
      table: {
        caption: "Comparison of Five Agent Coordination Topologies",
        headers: ["Topology", "Channel", "Overhead", "Best For", "Primary Failure Mode"],
        rows: [
          ["Single Agent", "Self-loop", "None", "Focused edits & small bugs", "Context rot on sprawling tasks"],
          ["Pipeline", "A → B → C", "O(1) / stage", "Repeatable ETL, doc review", "Slow serial wall-clock time"],
          ["Fan-Out / Gather", "Parent ↔ N", "O(N)", "Sharded reads, test sweeps", "Merge/aggregation conflicts"],
          ["Hierarchical", "Lead ↔ Specialists", "O(N)", "Multi-layer feature builds", "Lead becomes bottleneck"],
          ["Peer Swarm", "Shared Board", "O(N²)", "Open-ended large projects", "Chatter loops & drift"],
        ],
      },
      callout: {
        kind: "origin",
        title: "Actor Model & Distributed Systems Roots",
        body: "Modern agent swarms rediscover Carl Hewitt's 1973 Actor Model: isolated stateful workers sharing zero mutable memory, communicating solely through explicit asynchronous messages and supervision trees.",
      },
    },
    {
      id: "plan-execute-tiering",
      number: "2",
      title: "Plan–Execute Model Tiering & Structured Escalation",
      lead: "Not every tool call deserves frontier-tier reasoning cost. Separating architectural planning from concrete step execution cuts spend 3–6× while preserving decision quality.",
      paragraphs: [
        "In a Plan–Execute loop, a **Strong Planner** explores the problem once, resolves trade-offs, and emits a concrete step-by-step plan containing exact file paths, verification commands, and explicit **`Re-plan if:`** triggers. A **Fast Executor** then executes each command and edit mechanically at high speed.",
        "The magic lies in the escalation contract: an Executor fixes its first small mistake itself (missing import, minor typo), yet **hands back immediately** to the Planner on a second failed verification, unexpected repo state, or unmade design choice—preventing weak models from thrashing in expensive blind circles.",
      ],
      visualSlot: "agent-plan-execute-3d",
      visualCaption: "FIG 4.2 — 3D Plan–Execute architecture pairing a Strong Planner with a Fast Executor and automatic 2-failure escalation back to planning.",
      callout: {
        kind: "detail",
        title: "Anatomy of a Zero-Ambiguity Delegation Brief",
        body: "Every strong brief specifies four fields: (1) exact file/module ownership, (2) concrete acceptance & verification command, (3) what must NOT be touched, and (4) a tight structured return format (paths, test output, open risks).",
      },
    },
    {
      id: "peer-swarms-board",
      number: "3",
      title: "Peer Swarms, Shared Message Boards & Reactive Wakeups",
      lead: "Polling workers in tight loops burns huge budgets doing nothing. Production swarms use event-driven message boards where idle peers sleep at zero cost until directly @mentioned.",
      paragraphs: [
        "Each swarm worker holds a distinct roster role (e.g., `architect`, `api-author`, `ui-author`, `verifier`) and reads concise public briefs on a shared board. When a worker finishes a slice, it posts exact results and `@mentions` the next owner—waking only that single worker while others remain dormant.",
        "Because open-ended swarms can occasionally stall (everyone waiting on everyone else), mature teams include a lightweight **Swarm Monitor** running on a timer. The monitor inspects who is waiting vs. stuck, detects deadlocks, and calls on the single peer capable of unblocking the group—keeping coordination crisp instead of chatty.",
      ],
      visualSlot: "agent-swarm-board-3d",
      visualCaption: "FIG 4.3 — 3D Peer Swarm communicating asynchronously around a Shared Message Board. Toggle Fault Mode to watch the Monitor wake up and break a deadlock.",
    },
    {
      id: "workspace-isolation",
      number: "4",
      title: "Workspace Isolation (inherit / share / branch) & Clean Merging",
      lead: "Two editing agents sharing a single working directory will clobber each other's diffs within seconds. Parallel authorship demands explicit filesystem isolation.",
      paragraphs: [
        "Read-only workers (`research`, reviewers, verifiers) safely use **`inherit`** mode to inspect the parent directory with zero copy overhead. Authoring workers editing different slices simultaneously require **`share`** (lightweight linked worktree sharing git object storage) or **`branch`** (full isolated clone).",
        "Before killing any worker or shutting down a swarm, the coordinator **always lands the worker's output first** (cherry-picking, merging its branch, or integrating its diff into the working copy)—because tearing down a `share`/`branch` workspace permanently destroys unmerged edits.",
      ],
      visualSlot: "agent-workspace-iso-3d",
      visualCaption: "FIG 4.4 — 3D Workspace Isolation showing safe parallel branches + read-only reviewer merging cleanly to main. Fault mode simulates an unisolated write collision.",
      table: {
        caption: "Subagent & Swarm Workspace Isolation Modes",
        headers: ["Mode", "Disk / Repo Layout", "Use For", "Cleanup Rule"],
        rows: [
          ["inherit", "Same working copy", "Readers, researchers, verifiers", "Never mutate files concurrently"],
          ["share", "Linked worktree (shared objects)", "Concurrent feature authors", "Merge/cherry-pick before kill"],
          ["branch", "Isolated full clone", "Risky refactors & experiments", "Review diff & integrate first"],
        ],
      },
    },
    {
      id: "dag-amdahl",
      number: "5",
      title: "Task DAGs, Critical Path, Coordination Tax & Amdahl's Law",
      lead: "Adding 12 workers never yields 12× speedup—the longest serial dependency chain (Critical Path) and O(N²) message chatter always set a hard physical ceiling.",
      paragraphs: [
        "Schedulers model work as a Directed Acyclic Graph (DAG): Wave 1 establishes shared contracts and schemas, Wave 2 fans out independent API/UI/Test slices simultaneously, and Wave 3 merges and verifies. Even with infinite workers, wall-clock time can never shrink below the sum of tasks along the longest dependent path.",
        "Likewise, watch coordination topology cost: hierarchical coordinators exchange **O(N)** briefs with workers, while unconstrained peer-to-peer chatter grows as **O(N(N−1)/2) ≈ O(N²)**—quickly drowning progress in duplicated status pings.",
      ],
      visualSlot: "agent-dag-scheduler-2d",
      visualCaption: "FIG 4.5 — Live 2D Task Dependency DAG showing Wave 1→4 scheduling, Critical Path (orange), parallel slices (green), and 2-failure retry escalation.",
      equation: {
        name: "Amdahl's Law & Coordination Overhead",
        latex: "S(N) = \\frac{1}{(1 - f) + \\frac{f}{N}}, \\qquad M_{\\text{hier}} = O(N), \\quad M_{\\text{mesh}} = \\frac{N(N-1)}{2} = O(N^2)",
        meaning: "Parallel speedup S saturates rapidly while peer-to-peer messaging grows quadratically with team size N.",
      },
    },
    {
      id: "evals-observability",
      number: "6",
      title: "Observability Span Trees, Trajectory Evals & Budget Guards",
      lead: "Multi-agent failures hide inside silent intermediate handoffs—a bad summary passed from Worker 1 poisons Worker 2 and Worker 3 downstream.",
      paragraphs: [
        "Production orchestrators emit hierarchical OpenTelemetry-style **span trees** (root run → planner span → worker spans → tool calls, each recording latency, tokens, retries, and exit status). Evaluating only the final answer misses brittle loops; score full **trajectories** against golden tasks using both `pass@k` (can it succeed in k tries?) and `pass^k` (does it succeed reliably ALL k times?).",
        "Always arm three hard runtime breakers: per-worker **step/turn caps**, global **USD/token budget circuit breakers**, and **wall-clock timeouts** returning partial safe status instead of looping silently overnight.",
      ],
      visualSlot: "agent-eval-guard-3d",
      visualCaption: "FIG 4.6 — 3D Observability, Eval Judge & Budget Circuit Breaker auditing trajectories and halting runaway spend cleanly.",
      equation: {
        name: "Cost per Solved Task & Reliability Consistency",
        latex: "C_{\\text{solved}} = \\frac{\\mathbb{E}[\\text{run cost}]}{P_{\\text{pass}}}, \\qquad \\text{pass}^k = (P_{\\text{pass}})^k",
        meaning: "A cheap model with low pass rate often costs MORE per solved task than a stronger planner succeeding on try one.",
      },
      callout: {
        kind: "warning",
        title: "Judge Reliability by pass^k, Not Demo Lucky Runs",
        body: "A 70% reliable workflow looks impressive in a demo (pass@3 = 97.3%), yet fails two out of three unattended production runs (pass^3 = 34.3%).",
      },
    },
    {
      id: "when-not-multi",
      number: "7",
      title: "Decision Matrix: When One Well-Equipped Agent Beats a Swarm",
      lead: "Multi-agent systems carry real debugging, latency, and token-tax overhead. Start with a single bounded loop—promote only when you hit one of three concrete walls.",
      paragraphs: [
        "Promote to multiple agents **only** when: (1) verbose intermediate exploration pollutes your main context window, (2) 2+ genuinely independent slices save significant wall-clock time, or (3) task verification benefits from a fresh skeptical reviewer with zero sunk-cost bias.",
        "If tasks are tightly coupled inside one small file, share heavy mutable state, or complete in under ~10 tool calls, a single well-tooled agent with compaction and automated tests is faster, cheaper, and far easier to debug.",
      ],
      links: [
        { targetId: "agent-architecture", label: "Agent Architecture", reason: "Strengthen single-loop harnesses and verification before scaling out." },
        { targetId: "agent-context-memory", label: "Context & Memory", reason: "Fix context bloat with compaction and caching first." },
      ],
    },
  ],
  entities: [
    { id: "orch", name: "Orchestrator / Planner", role: "Lead Coordinator", detail: "Owns goal decomposition, Task DAG, integration & final report.", badge: "LEAD", tone: "primary" },
    { id: "exec", name: "Fast Executor Workers", role: "Implementers", detail: "Run bounded scoped loops cheaply on assigned file slices.", badge: "N×", tone: "accent" },
    { id: "board", name: "Shared Message Board", role: "Event Bus", detail: "Coordinates async @mentions with zero-cost sleeping workers.", badge: "PUB", tone: "neutral" },
    { id: "ws", name: "Isolated Workspaces", role: "Git Isolation", detail: "Provides inherit / share / branch sandboxes preventing clobbering.", badge: "GIT", tone: "safe" },
    { id: "mon", name: "Swarm Monitor", role: "Watchdog", detail: "Detects deadlocks and wakes the owner able to unblock progress.", badge: "PING", tone: "warn" },
    { id: "eval", name: "Eval & Budget Guard", role: "Governance", detail: "Collects span trees, scores trajectories, trips spend breakers.", badge: "EVAL", tone: "warn" },
  ],
  interactions: [
    { phase: "1. Decompose", actor: "Planner", target: "Task DAG", artifact: "Ordered Checklist", detail: "Splits goal into contracts, parallel waves, and acceptance checks." },
    { phase: "2. Isolate", actor: "Orchestrator", target: "Workspace Mgr", artifact: "share / branch", detail: "Provisions conflict-free working copies per authoring worker." },
    { phase: "3. Delegate", actor: "Orchestrator", target: "Workers", artifact: "Scoped Brief", detail: "Sends exact ownership, verification command, and return format." },
    { phase: "4. Unstick", actor: "Swarm Monitor", target: "Stalled Peer", artifact: "@mention Ping", detail: "Wakes sleeping owner if board goes quiet or loops stall." },
    { phase: "5. Verify", actor: "Verifier", target: "Orchestrator", artifact: "Pass / Blocker", detail: "Independently audits diff, tests, edge cases, and regressions." },
    { phase: "6. Land & Audit", actor: "Orchestrator", target: "Main / User", artifact: "Merged Diff + Span", detail: "Integrates branch outputs before cleanup and logs final cost." },
  ],
  equations: [
    { name: "Amdahl's Law", latex: "S(N) = \\frac{1}{(1-f) + f/N}", meaning: "Serial planning and merge steps bound infinite worker scaling." },
    { name: "Coordination Tax", latex: "M_{\\text{hier}} = O(N), \\quad M_{\\text{mesh}} = \\frac{N(N-1)}{2}", meaning: "Hierarchical delegation scales linearly; mesh chatter grows quadratically." },
    { name: "Cost per Solved Task", latex: "C_{\\text{solved}} = \\frac{\\mathbb{E}[\\text{run cost}]}{P_{\\text{pass}}}", meaning: "Success rate dominates raw per-token pricing in multi-agent ROI." },
  ],
  threats: [
    { attack: "Coordination Chatter Loop", mechanism: "Peers trade verbose ack/status messages burning budget with zero edits.", defense: "Use reactive @mentions, turn caps, and concise structured returns." },
    { attack: "Merge Conflict Storm", mechanism: "Parallel authors edit overlapping shared files blindly.", defense: "Assign disjoint ownership and isolate writers in share/branch clones." },
    { attack: "Silent Handoff Poisoning", mechanism: "A worker omits failed tests or hallucinates success in its summary.", defense: "Require independent verifier spans and raw exit-code evidence." },
    { attack: "Runaway Swarm Spend", mechanism: "Retry cascades multiply cost across N spawned subagents.", defense: "Arm global USD circuit breakers, step caps, and wall-clock timeouts." },
  ],
  seeAlso: [
    { targetId: "agent-architecture", label: "Agent Architecture", reason: "ReAct loops and harnesses powering each individual worker." },
    { targetId: "agent-context-memory", label: "Context & Memory", reason: "Fresh-context handoffs and compaction hygiene." },
    { targetId: "agent-mcp-tools", label: "MCP & Tool Use", reason: "Standardized tools and sandboxes exposed to specialist workers." },
  ],
  realWorldUses: ["Autonomous Coding Teams", "Deep Research Pipelines", "CI Security Sweeps", "Large-Scale Migrations"],
}
