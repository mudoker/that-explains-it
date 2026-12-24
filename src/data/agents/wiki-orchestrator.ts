import type { AgentLesson } from "./types"

export const WIKI_AGENT_ORCHESTRATOR: AgentLesson = {
  id: "agent-orchestrator",
  name: "Orchestrators, Subagents & Multi-Agent Swarms",
  shortName: "Orchestrators & Swarms",
  family: "Coordination & Scale",
  tagline:
    "How an orchestrator decomposes complex objectives into parallel, isolated worker subagents—combining strong planning with fast execution, evals, and budget guards.",
  summary:
    "A single agent struggles when a task mixes planning, deep codebase exploration, parallel edits, and rigorous verification. Orchestration patterns split work across focused specialists with clean fresh contexts, isolated workspaces, tiered model budgets, and continuous observability traces.",
  attackLabel: "Worker Stall & Drift",
  attackDescription:
    "One parallel subagent stalls or conflicts on shared files while costs climb. Watch workspace isolation, timeout fallbacks, and the Budget Circuit Breaker protect the overall run.",
  infobox: [
    { label: "Topologies", value: "Pipeline, Parallel Fan-Out, Hierarchical, Swarm" },
    { label: "Cost Pattern", value: "Strong Planner → Fast Executor (Plan–Execute)" },
    { label: "Isolation", value: "Fresh Context + Git Branch / Share Workspaces" },
    { label: "Parallel Law", value: "Amdahl's Law: S = 1 / ((1 − f) + f / N)" },
    { label: "Safety Net", value: "Traces, Offline Evals & Budget Circuit Breakers" },
  ],
  keyMetrics: [
    { label: "Speedup", value: "Amdahl Bound", note: "Serial planning limits infinite N" },
    { label: "Cost Drop", value: "3–6× cheaper", note: "Tiered Planner vs Executor models" },
    { label: "Isolation", value: "Branch/Share", note: "Zero conflicting concurrent edits" },
  ],
  sections: [
    {
      id: "topologies",
      number: "1",
      title: "Multi-Agent Topologies: Pipelines, Fan-Out & Swarms",
      lead: "There is no universal 'best' multi-agent pattern—choose the simplest coordination topology that cleanly fits task dependencies.",
      paragraphs: [
        "Sequential Pipelines chain fixed stages (Draft → Review → Format). Parallel Fan-Out dispatches independent read/edit slices simultaneously and aggregates results. Hierarchical Orchestrators own the global plan while delegating to specialist subagents (Researcher, Coder, Verifier). Peer Swarms collaborate asynchronously around a shared message board when discovery is open-ended.",
      ],
      visualSlot: "agent-orchestrator-3d",
      visualCaption: "FIG 4.1 — 3D Hierarchical Orchestrator fanning out independent tasks to Researcher, Coder, and Verifier subagents. Fault mode isolates a stalled worker.",
      table: {
        caption: "Multi-Agent Orchestration Patterns",
        headers: ["Pattern", "Communication", "Strength", "Main Risk"],
        rows: [
          ["Pipeline", "A → B → C", "Predictable & debuggable", "Slow serial wall-clock time"],
          ["Fan-Out / Gather", "Parent ↔ N Workers", "Fast parallel throughput", "Merge / aggregation conflicts"],
          ["Hierarchical", "Orchestrator ↔ Specialists", "Clean isolated contexts", "Coordinator bottleneck"],
          ["Peer Swarm", "Shared message board", "Adaptive emergent work", "Token spend & chatter loops"],
        ],
      },
    },
    {
      id: "plan-execute-tiering",
      number: "2",
      title: "Plan–Execute Model Tiering",
      lead: "Not every step requires your smartest, most expensive reasoning model. Splitting planning from execution unlocks frontier quality at a fraction of the cost.",
      paragraphs: [
        "A strong Planner model analyzes requirements once, makes design decisions, and writes an explicit checklist with verification criteria. A faster, cheaper Executor model carries out each concrete edit/command step—handing control back to the Planner immediately whenever a step fails twice or hits an unexpected design fork.",
      ],
      visualSlot: "agent-plan-execute-3d",
      visualCaption: "FIG 4.2 — 3D Plan–Execute architecture pairing a Strong Planner with a Fast Executor and automatic hand-back escalation on repeated failures.",
    },
    {
      id: "amdahl-speedup",
      number: "3",
      title: "Parallel Speedup Limits (Amdahl's Law)",
      lead: "Spawning 20 parallel subagents rarely finishes 20× faster—because serial planning, dependency waits, and final merge/verification always take nonzero time.",
      paragraphs: [
        "If 75% of a task is parallelizable (f = 0.75) and 25% is serial coordination, adding 4 workers delivers 2.29× speedup—yet jumping to 100 workers only reaches ~3.88× while exploding token spend and merge complexity.",
      ],
      equation: {
        name: "Amdahl's Law for Parallel Agents",
        latex: "S(N) = \\frac{1}{(1 - f) + \\frac{f}{N}}",
        meaning: "Maximum wall-clock speedup S with N parallel workers and parallelizable fraction f.",
      },
    },
    {
      id: "workspace-isolation",
      number: "4",
      title: "Workspace Isolation & Structured Handoffs",
      lead: "Two coding agents editing the same directory simultaneously overwrite each other's changes instantly. Safe parallelism requires isolated working copies.",
      paragraphs: [
        "Read-only workers (`research`, reviewers) safely share the parent workspace. Authoring workers receive isolated branched/shared clones (`git worktree` style), commit clean diffs, and return structured summaries containing exact paths, test results, and open risks—never raw 50 KB logs.",
      ],
      callout: {
        kind: "detail",
        title: "Keep Subagent Contracts Narrow",
        body: "Always specify three fields in every delegation brief: (1) exact scope/ownership, (2) what 'done' + verification look like, and (3) concise return format.",
      },
    },
    {
      id: "evals-observability",
      number: "5",
      title: "Observability Traces, Evals & Budget Circuit Breakers",
      lead: "Multi-agent failures happen silently in intermediate handoffs unless every step emits structured spans and cost metrics.",
      paragraphs: [
        "Production platforms record OpenTelemetry-style traces (tool calls, latency, tokens, retries per agent), score trajectories continuously against automated eval suites (pass@k, regression tests, rubric judges), and trip Budget Circuit Breakers before runaway swarms drain spending limits.",
      ],
      visualSlot: "agent-eval-guard-3d",
      visualCaption: "FIG 4.3 — 3D Observability, Eval Judge & Budget Circuit Breaker auditing every agent trajectory before shipping final results.",
      callout: {
        kind: "warning",
        title: "Measure Cost per Solved Task, Not Token Price",
        body: "A cheap worker that fails 4 times and triggers rework often costs MORE than a slightly smarter planner getting the architecture right on pass one.",
      },
    },
    {
      id: "when-not-multi",
      number: "6",
      title: "When a Single Well-Equipped Agent Wins",
      lead: "Don't add multi-agent complexity by default. A single focused loop with crisp tools, compaction, and automated tests solves the majority of tasks faster and cheaper.",
      paragraphs: [
        "Promote to multiple agents only when you hit one of three real walls: (1) context pollution from noisy subtasks, (2) independent parallel slices worth speeding up, or (3) conflicting incentives where a separate skeptical verifier improves quality.",
      ],
      links: [
        { targetId: "agent-architecture", label: "Agent Architecture", reason: "Review single-agent harness foundations first." },
      ],
    },
  ],
  entities: [
    { id: "orch", name: "Orchestrator", role: "Planner / Lead", detail: "Decomposes goals, assigns slices, merges verified results.", badge: "LEAD", tone: "primary" },
    { id: "worker", name: "Specialist Workers", role: "Executors", detail: "Run isolated loops (Research, Code, Review, Test).", badge: "N×", tone: "accent" },
    { id: "ws", name: "Isolated Workspaces", role: "Sandboxes", detail: "Prevents concurrent write conflicts via branched clones.", badge: "GIT", tone: "safe" },
    { id: "eval", name: "Eval & Budget Guard", role: "Governance", detail: "Traces spans, scores quality, trips cost circuit breakers.", badge: "EVAL", tone: "warn" },
  ],
  interactions: [
    { phase: "1. Plan", actor: "Orchestrator", target: "Task DAG", artifact: "Checklist", detail: "Splits goal into independent slices with clear acceptance tests." },
    { phase: "2. Fan-Out", actor: "Orchestrator", target: "Workers", artifact: "Scoped Briefs", detail: "Dispatches isolated subagents in parallel workspaces." },
    { phase: "3. Review", actor: "Verifier", target: "Orchestrator", artifact: "Test Report", detail: "Validates diffs, checks regressions, flags edge cases." },
    { phase: "4. Merge", actor: "Orchestrator", target: "User", artifact: "Verified Result", detail: "Integrates winning changes and reports cost + status." },
  ],
  equations: [
    { name: "Amdahl's Law", latex: "S(N) = \\frac{1}{(1-f) + f/N}", meaning: "Serial planning caps total parallel agent speedup." },
    { name: "Cost per Solved Task", latex: "C_{\\text{solved}} = \\frac{\\mathbb{E}[\\text{cost per run}]}{P_{\\text{pass}}}", meaning: "Reliability matters as much as raw token price." },
  ],
  threats: [
    { attack: "Coordination Chatter", mechanism: "Workers loop sending redundant messages without progress.", defense: "Limit turn count, enforce clear ownership, use structured returns." },
    { attack: "Merge Conflict Storm", mechanism: "Parallel writers modify the same shared file blindly.", defense: "Assign disjoint file ownership and isolate in branched clones." },
  ],
  seeAlso: [
    { targetId: "agent-architecture", label: "Agent Architecture", reason: "ReAct loops and harnesses powering every worker." },
    { targetId: "agent-context-memory", label: "Context & Memory", reason: "Why isolated subagent contexts beat bloated monoliths." },
    { targetId: "agent-mcp-tools", label: "MCP & Tool Use", reason: "Connecting specialist agents to real tools safely." },
  ],
  realWorldUses: ["Autonomous Coding Teams", "Deep Research Pipelines", "CI Security Sweeps", "Data Ops Workflows"],
}
