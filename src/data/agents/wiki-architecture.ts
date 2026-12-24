import type { AgentLesson } from "./types"

export const WIKI_AGENT_ARCHITECTURE: AgentLesson = {
  id: "agent-architecture",
  name: "AI Agent Architecture & Control Loops",
  shortName: "Agent Architecture",
  family: "Runtime Harness & Autonomy",
  tagline:
    "How a stateless reasoning model becomes a reliable autonomous software agent when wrapped inside a control loop, tool harness, state store, and safety guardrails.",
  summary:
    "By itself, a reasoning model can only read input and return text. An AI agent pairs that black-box reasoning engine with a deterministic software harness that executes tools, feeds observations back into the loop, tracks checkpoints, verifies outcomes, and enforces stop conditions—without needing to peek inside neural weights.",
  attackLabel: "Runaway Retry Loop",
  attackDescription:
    "A broken tool repeatedly returns confusing errors. Without a step budget and cycle detector, the agent loops forever burning tokens and mutating state. Watch the Step Guard interrupt the loop safely.",
  infobox: [
    { label: "Core Pattern", value: "ReAct: Observe → Reason → Act → Observe" },
    { label: "Key Distinction", value: "Workflow (fixed DAG) vs Agent (dynamic loop)" },
    { label: "Harness Parts", value: "Prompt, Tool Registry, State, Loop, Guardrails" },
    { label: "Failure Law", value: "Multi-step success compounds exponentially (pᵏ)" },
    { label: "Scope", value: "High-level system architecture (model-agnostic)" },
  ],
  keyMetrics: [
    { label: "Loop Limit", value: "10–40 steps", note: "Hard cap stops runaway loops" },
    { label: "Compounding", value: "P = pᵏ", note: "95% × 20 steps = 35.8%!" },
    { label: "Best Lever", value: "Verification", note: "Checks raise effective p drastically" },
  ],
  sections: [
    {
      id: "react-loop",
      number: "1",
      title: "The Perceive–Think–Act (ReAct) Control Loop",
      lead: "An AI agent turns one-shot chat into goal-directed execution by looping: read the current world state, decide the next action, execute a real tool, observe the result, and repeat until verified done.",
      paragraphs: [
        "Every iteration hands the reasoning engine the current goal, available tools, and prior observations. Rather than guessing blindly in a single pass, the agent can inspect files, query APIs, read error logs, revise its plan, and retry with concrete evidence from the environment.",
        "This architecture treats the reasoning model strictly as an interchangeable decision policy inside a classic control system—you can upgrade or swap models without redesigning the surrounding loop, state store, or verification layer.",
      ],
      visualSlot: "agent-loop-3d",
      visualCaption: "FIG 1.1 — 3D ReAct loop linking User Goal, Agent Runtime, Reasoning Engine, and External Tools. Fault mode simulates an infinite error loop halted by the Step Guard.",
      callout: {
        kind: "origin",
        title: "Workflow vs. Agent (Anthropic's Practical Split)",
        body: "Use a deterministic Workflow when steps are known ahead of time (fixed code orchestration). Choose an Agent only when the path depends dynamically on intermediate tool outputs that cannot be hardcoded.",
      },
    },
    {
      id: "agent-harness",
      number: "2",
      title: "Inside the Agent Harness (Everything Around the Model)",
      lead: "In production, 80% of agent reliability comes from the harness surrounding the reasoning engine—not from prompt wording tricks.",
      paragraphs: [
        "A mature harness manages five deterministic responsibilities: (1) assembling system instructions and scoped context, (2) validating tool arguments against strict schemas before execution, (3) persisting checkpoints and undo state, (4) running automated tests or policy checks after edits, and (5) enforcing permissions, rate limits, and token budgets.",
      ],
      visualSlot: "agent-harness-3d",
      visualCaption: "FIG 1.2 — 3D diagram of the Agent Harness wrapping the black-box Reasoning Engine with Registry, State Store, Verification, and Guardrail Shield.",
      links: [
        { targetId: "agent-context-memory", label: "Context & Memory", reason: "See how the harness budgets, compacts, and caches active working context." },
        { targetId: "agent-mcp-tools", label: "MCP & Tool Use", reason: "See how external tools plug in through a standardized protocol." },
      ],
    },
    {
      id: "autonomy-spectrum",
      number: "3",
      title: "The Autonomy Spectrum & When to Use Each",
      lead: "Higher autonomy boosts capability on open-ended tasks but increases latency, cost, and blast radius—so production systems match autonomy strictly to task risk.",
      paragraphs: [
        "Simple routing or prompt chains stay predictable and cheap. Fully autonomous coding or research loops shine only when paired with fast, deterministic feedback signals (compilers, unit tests, linters, typecheckers, or sandboxed previews) that ground every step in reality.",
      ],
      table: {
        caption: "Spectrum of Agentic Architectures",
        headers: ["Level", "Control Flow", "Predictability", "Ideal Workload"],
        rows: [
          ["Augmented Call", "Single model + 1 tool lookup", "Very High", "Q&A with docs or calculator"],
          ["Fixed Workflow", "Code DAG (A → B → C)", "High", "ETL, triage, PR summarization"],
          ["Bounded Agent", "ReAct loop + step cap", "Medium", "Bug fixing, repo exploration"],
          ["Multi-Agent Team", "Orchestrator + specialist workers", "Tuned via evals", "Large refactors, deep research"],
        ],
      },
    },
    {
      id: "reliability-math",
      number: "4",
      title: "The Compounding Reliability Law (pᵏ)",
      lead: "Why do agents that look '95% accurate' in demos fail on real 20-step tasks? Because independent step errors multiply exponentially.",
      paragraphs: [
        "At 95% accuracy per step, a 20-step chain succeeds only 0.95²⁰ = 35.8% of the time! Introducing deterministic verification (tests, schema checks) and bounded retries pushes effective per-step reliability from 0.95 to 0.995—lifting 20-step success past 90%.",
      ],
      equation: {
        name: "Multi-Step Task Success Probability",
        latex: "P_{\\text{task}} = p^{k}, \\qquad P_{\\text{with retry}} = \\big(1 - (1 - p)^r\\big)^{k}",
        meaning: "Adding verification plus up to r retries transforms fragile long chains into reliable production workflows.",
      },
    },
    {
      id: "verification-self-correction",
      number: "5",
      title: "Verification, Grounding & Human-in-the-Loop",
      lead: "Agents rarely recover by merely asking themselves 'are you sure?'. They recover reliably when an external deterministic verifier reports concrete errors.",
      paragraphs: [
        "High-stakes irreversible actions—pushing to production, sending emails, dropping database tables, or charging cards—always pause at a Human Approval Gate or require dry-run previews with rollback handles.",
      ],
      callout: {
        kind: "warning",
        title: "Avoid Infinite Self-Doubt Loops",
        body: "Always pair retries with a max-attempt counter and cycle detector comparing repeated identical tool calls. When stuck twice, escalate back to a human or stronger planner model.",
      },
    },
    {
      id: "handoff-to-orchestration",
      number: "6",
      title: "Scaling Up: From Single Loop to Multi-Agent Teams",
      lead: "When one agent's context window clogs or tasks split cleanly into independent tracks, teams promote the single loop into an orchestrator delegating to focused subagents.",
      paragraphs: [
        "Each subagent runs its own clean loop, narrow toolset, and isolated workspace—returning only a distilled summary to the coordinator.",
      ],
      links: [
        { targetId: "agent-orchestrator", label: "Orchestrators & Swarms", reason: "Explore fan-out workers, model tiering, and workspace isolation." },
      ],
    },
  ],
  entities: [
    { id: "goal", name: "User Goal", role: "Task Spec", detail: "Defines objective, constraints, and acceptance criteria.", badge: "IN", tone: "primary" },
    { id: "runtime", name: "Agent Harness", role: "Control Loop", detail: "Runs loop, manages state, timeouts, and retries.", badge: "LOOP", tone: "accent" },
    { id: "engine", name: "Reasoning Engine", role: "Black-Box Policy", detail: "Decides next action from structured context & observations.", badge: "LLM", tone: "neutral" },
    { id: "tools", name: "Tool Execution Layer", role: "Environment", detail: "Executes shell, API, DB, and file calls safely.", badge: "ACT", tone: "safe" },
    { id: "guard", name: "Verifier & Guardrails", role: "Safety", detail: "Checks schemas, tests, step caps, and approvals.", badge: "CHK", tone: "warn" },
  ],
  interactions: [
    { phase: "1. Frame", actor: "Harness", target: "Reasoning Engine", artifact: "Goal + State", detail: "Packages objective, tool specs, and recent observations." },
    { phase: "2. Decide", actor: "Reasoning Engine", target: "Harness", artifact: "Tool Call / Reply", detail: "Emits structured next action or final completion answer." },
    { phase: "3. Execute", actor: "Harness", target: "Tools", artifact: "Validated Call", detail: "Checks permissions/schema, executes action, captures output." },
    { phase: "4. Verify", actor: "Verifier", target: "Harness", artifact: "Pass / Error", detail: "Feeds errors back for self-correction or terminates cleanly." },
  ],
  equations: [
    { name: "Compounding Reliability", latex: "P_{\\text{task}} = p^{k}", meaning: "End-to-end success falls exponentially with step count k." },
    { name: "Retry Amplification", latex: "P_r = \\big(1 - (1-p)^r\\big)^{k}", meaning: "Verified retries dramatically lift long-horizon reliability." },
  ],
  threats: [
    { attack: "Runaway Loop", mechanism: "Agent repeats failing tool calls indefinitely.", defense: "Enforce hard step caps, token budgets, and duplicate-call detectors." },
    { attack: "Unintended Side Effects", mechanism: "Hallucinated parameters trigger destructive commands.", defense: "Use least-privilege tokens, dry-runs, and human approval gates." },
  ],
  seeAlso: [
    { targetId: "agent-context-memory", label: "Context & Memory", reason: "Context window RAM, compaction, RAG, and prompt caching." },
    { targetId: "agent-mcp-tools", label: "MCP & Tool Use", reason: "Standardized JSON-RPC tool servers and sandboxing." },
    { targetId: "agent-orchestrator", label: "Orchestrators & Swarms", reason: "Parallel fan-out, model tiering, and evals." },
  ],
  realWorldUses: ["Coding Agents", "Research Assistants", "Support Automation", "DevOps Incident Bots"],
}
