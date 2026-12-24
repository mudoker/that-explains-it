import type { AgentLesson } from "./types"

export const WIKI_AGENT_ARCHITECTURE: AgentLesson = {
  id: "agent-architecture",
  name: "AI Agent Architecture & Control Loops",
  shortName: "Agent Architecture",
  family: "Runtime Harness & Autonomy",
  tagline:
    "How a stateless reasoning model becomes a reliable autonomous software agent when wrapped inside a control loop, tool harness, state store, and safety guardrails.",
  summary:
    "By itself, a reasoning model can only read input text and return text—like an expert consultant locked in a room with no hands. An **AI agent** pairs that swappable black-box reasoning engine with a deterministic software **harness** that executes real tools, feeds observations back into the loop, tracks checkpoints, verifies outcomes, and enforces hard stop conditions.",
  attackLabel: "Runaway Retry Loop",
  attackDescription:
    "A broken tool repeatedly returns confusing errors. Without a step budget and cycle detector, the agent loops forever burning tokens and mutating state. Watch the **Step Guard** interrupt the loop safely.",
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
      lead: "At 2 PM, a developer asks an assistant: *\"Fix the failing checkout tax test.\"* A plain chatbot guesses a patch blindly from memory and gets a rounding edge case wrong. An **AI agent** runs a grounded loop until the real test actually turns green.",
      paragraphs: [
        "Formalized in **2022** by Shunyu Yao and collaborators (**ReAct: Synergizing Reasoning and Acting**), the pattern interleaves short planning thoughts with real environment actions. Watch our bug-fix unfold across five crisp turns: **(1)** run `pytest tests/tax_test.py` and see `AssertionError: 19.995 != 20.00`; **(2)** open `src/tax.py` to spot Python's banker's rounding; **(3)** apply `ROUND_HALF_UP`; **(4)** re-run `pytest` and observe `12 passed`; **(5)** summarize the exact diff back to the developer.",
        "Notice what changed: instead of praying one giant guess succeeds on the first try, the agent takes small **grounded steps**—letting real tool output correct wrong assumptions immediately. Each completed observation becomes part of the state feeding the next decision.",
        "Throughout this wiki, we treat the AI model strictly as a **swappable black-box engine** inside a car: you never need to study neural network math to design rock-solid loops, tools, memory, permissions, and safety checks around it.",
      ],
      visualSlot: "agent-loop-3d",
      visualCaption: "FIG 1.1 — 3D ReAct loop linking User Goal, Agent Runtime, Reasoning Engine, and External Tools. Fault mode simulates an infinite error loop halted by the **Step Guard**.",
      callout: {
        kind: "origin",
        title: "Workflow vs. Agent (The Practical Split)",
        body: "Use a deterministic **Workflow** (fixed code steps `A → B → C`) whenever the path is known ahead of time—it is cheaper, faster, and easier to audit. Choose a dynamic **Agent** loop only when the next step truly depends on unpredictable intermediate tool outputs.",
      },
    },
    {
      id: "agent-harness",
      number: "2",
      title: "Inside the Agent Harness (Everything Around the Model)",
      lead: "Benchmark teams repeatedly discover a startling truth: swap nothing about the underlying AI model, improve the **harness** wrapped around it, and real-world task success can leap from **`35%` to `75%`**.",
      paragraphs: [
        "Picture a fighter pilot sitting inside a modern cockpit. The pilot brings judgment and adaptability, yet **avionics, warning lights, flight-envelope limits, and checklists** keep the jet flying safely in a storm. For software agents, the **agent harness** plays that exact role—all the deterministic code surrounding the reasoning engine.",
        "A production harness owns five concrete jobs: **(1) Context Assembly** (packing system rules, plan state, and scoped files cleanly); **(2) Schema Validation** (verifying every tool argument's types and bounds *before* running anything); **(3) State & Checkpoints** (saving progress so a crash never erases 20 minutes of work); **(4) Automated Verification** (running compilers, linters, or unit tests after edits); and **(5) Policy Guardrails** (enforcing permissions, rate limits, step caps, and dollar budgets).",
        "Because these five layers are plain, testable software engineering—not guesswork—they give teams durable leverage even as newer models arrive every few months.",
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
      lead: "Higher autonomy unlocks open-ended problem solving, yet also multiplies latency, token spend, and **blast radius**—so smart engineering teams climb the autonomy ladder only as high as the job requires.",
      paragraphs: [
        "At **Rung 1 (Augmented Call)**, a support FAQ bot pulls one docs snippet and replies—fast, cheap, and nearly impossible to derail. At **Rung 2 (Fixed Workflow)**, a nightly changelog pipeline fetches merged PRs, groups bullet points, and drafts a release note in predictable code-driven stages with zero improvisation needed.",
        "At **Rung 3 (Bounded Agent)**, a coding assistant freely explores a repository, edits files, and loops against a test suite under a strict 25-step cap. It thrives *specifically* because objective verifiers (`pytest`, `tsc`, linters) tell it immediately whether each edit worked.",
        "At **Rung 4 (Multi-Agent Team)**, a coordinator delegates independent slices—say migrating 40 files across backend, frontend, and test suites—to isolated specialist workers whose outputs merge under an independent reviewer.",
      ],
      visualSlot: "agent-autonomy-ladder-2d",
      visualCaption: "FIG 1.3 — 4-rung Autonomy Ladder comparing human control vs. dynamic agent freedom from Single Chat up to Multi-Agent Teams.",
      table: {
        caption: "Spectrum of Agentic Architectures",
        headers: ["Level", "Control Flow", "Predictability", "Ideal Workload"],
        rows: [
          ["Augmented Call", "Single model + 1 tool lookup", "Very High", "Q&A with docs or calculator"],
          ["Fixed Workflow", "Code DAG (`A → B → C`)", "High", "ETL, triage, PR summarization"],
          ["Bounded Agent", "ReAct loop + step cap", "Medium", "Bug fixing, repo exploration"],
          ["Multi-Agent Team", "Orchestrator + specialist workers", "Tuned via evals", "Large refactors, deep research"],
        ],
      },
    },
    {
      id: "reliability-math",
      number: "4",
      title: "The Compounding Reliability Law (pᵏ)",
      lead: "Why do agents that look *\"95% accurate\"* in a flashy 2-step demo crash constantly on real 20-step tasks? Because independent step errors multiply exponentially.",
      paragraphs: [
        "Imagine flipping a slightly rigged coin that lands heads **`95%`** of the time. Flip it once and you'll almost certainly win. Flip it **`20` times in a row** needing zero tails, and your odds plunge to `0.95²⁰ =` **`35.8%`**—failing nearly two out of every three runs! With a **`90%`**-accurate coin, 20 straight heads collapse to a grim **`12.2%`**.",
        "Now watch what happens when a deterministic harness adds **verification plus just one retry**. Catching a failed step with a test and retrying once drops the failure rate from `5%` to `0.05² = 0.25%`—lifting effective per-step reliability to **`99.75%`**. Over 20 steps, total success skyrockets from **`35.8%` to `95.1%`**!",
        "That single equation yields two practical design laws: **(a)** fewer, higher-level tools shrink `k` dramatically, and **(b)** fast automated checks turn flaky demos into dependable production systems.",
      ],
      visualSlot: "agent-reliability-curve-2d",
      visualCaption: "FIG 1.4 — Animated 2D reliability curve showing how raw `90%`/`95%` accuracy decays exponentially with steps `k`—and how 1 verified retry rescues long workflows.",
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
      lead: "Asking an agent *\"Are you sure about that?\"* rarely fixes subtle bugs—models readily talk themselves into confident mistakes. Reliable recovery requires **external deterministic ground truth**.",
      paragraphs: [
        "Compare two loops: *internal self-critique* leaves the agent grading its own homework, whereas *external verification* executes a real compiler, schema validator, SQL dry-run, or unit test—returning unmistakable line numbers and exact error strings the agent can act on.",
        "Consider a cautionary tale: an unguarded customer-support agent misread an ambiguous complaint and issued full refunds across an entire team's annual invoices before anyone noticed! Because refunds, production deploys, database drops, and outbound emails cannot be undone cleanly, mature harnesses insert a **Human Approval Gate**—pausing cleanly to display the exact diff or dollar amount and waiting for a click before executing.",
        "Pair every retry loop with a duplicate-call detector: if the agent fires the exact same failing command three times with identical inputs, stop burning budget immediately and escalate.",
      ],
      callout: {
        kind: "warning",
        title: "Avoid Infinite Self-Doubt Loops",
        body: "Always pair retries with a max-attempt counter and cycle detector comparing repeated identical tool calls. When stuck twice on the same concrete error, escalate back to a human or stronger planner.",
      },
    },
    {
      id: "handoff-to-orchestration",
      number: "6",
      title: "Scaling Up: From Single Loop to Multi-Agent Teams",
      lead: "A well-built single ReAct loop solves a surprising share of real engineering work. Promote it to a multi-agent system only when you hit one of three unmistakable walls.",
      paragraphs: [
        "First comes **context clutter**: reading 40 unrelated files to locate one bug buries the real instructions under noise. Second comes **wall-clock serial lag**: editing five independent modules one by one takes five times longer than running them in parallel. Third comes **author blindness**: the agent that wrote a risky patch rarely challenges its own assumptions as skeptically as a fresh reviewer.",
        "Before splitting into a swarm, master the two foundations linked next: crisp **context & memory hygiene** and standardized **MCP tool connectivity**. Then graduate cleanly to **Orchestrators & Swarms**.",
      ],
      callout: {
        kind: "detail",
        title: "Three Signs You Outgrew a Single Loop",
        body: "(1) Verbose search logs repeatedly trigger compaction mid-task; (2) 2+ independent work slices sit waiting in serial order; (3) high-risk diffs need an independent fresh-eyes verifier.",
      },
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
