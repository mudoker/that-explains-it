import type { AgentLesson } from "./types"

export const WIKI_AGENT_MCP: AgentLesson = {
  id: "agent-mcp-tools",
  name: "MCP, Tool Use & Sandboxed Execution",
  shortName: "MCP & Tool Use",
  family: "Standardized Tool Connectivity",
  tagline:
    "How the Model Context Protocol (MCP) replaces brittle M×N custom integrations with a universal USB-C-style JSON-RPC standard for tools, resources, and prompts.",
  summary:
    "Agents become useful only when connected to real files, Git repositories, databases, browsers, and SaaS APIs. MCP standardizes how host agents discover, authenticate, and invoke external capabilities safely over `stdio` or Streamable HTTP—while sandboxing and approval gates neutralize indirect prompt injection.",
  attackLabel: "Prompt Injection Call",
  attackDescription:
    "A malicious README hides instructions telling the agent to exfiltrate API keys via a Slack tool. Watch the Approval Gate & Sandbox Shield block the unauthorized destructive call.",
  infobox: [
    { label: "Standard", value: "Model Context Protocol (MCP) · Open Spec" },
    { label: "Wire Protocol", value: "JSON-RPC 2.0 (requests, responses, notifications)" },
    { label: "Transports", value: "Local `stdio` · Remote Streamable HTTP + OAuth 2.1" },
    { label: "3 Primitives", value: "Tools (actions), Resources (read), Prompts (templates)" },
    { label: "Complexity Cut", value: "M × N custom glue → M + N adapters" },
  ],
  keyMetrics: [
    { label: "Integration", value: "M + N", note: "10 agents × 20 tools = 30 vs 200!" },
    { label: "Transport", value: "JSON-RPC 2.0", note: "Stateless framing over stdio/HTTP" },
    { label: "Defense", value: "Least Privilege", note: "Scoped tokens + approval gates" },
  ],
  sections: [
    {
      id: "mcp-mxn",
      number: "1",
      title: "Why MCP Exists: Turning M×N Glue into M+N",
      lead: "Before MCP, connecting 10 AI apps to 20 tools meant building and maintaining 200 brittle, vendor-specific integrations.",
      paragraphs: [
        "MCP acts like USB-C for AI agents. Each host app (IDE, CLI, desktop client) implements ONE MCP Client; each external system (GitHub, Postgres, Slack, Filesystem) ships ONE MCP Server. Any compatible host instantly gains access to any server without custom connector code.",
      ],
      visualSlot: "agent-mcp-hub-3d",
      visualCaption: "FIG 3.1 — 3D MCP Hub connecting a Host Agent via a single JSON-RPC bus to GitHub, Postgres, and Filesystem servers. Fault mode blocks an unauthorized tool call.",
      equation: {
        name: "Integration Complexity Reduction",
        latex: "M \\times N \\xrightarrow{\\text{MCP}} M + N",
        meaning: "For 10 hosts and 25 tools, MCP slashes total adapters from 250 down to 35.",
      },
      links: [
        { targetId: "internet-protocols", label: "Core & App Protocols", reason: "Compare JSON-RPC 2.0 over HTTP with REST, GraphQL, and gRPC." },
      ],
    },
    {
      id: "mcp-primitives",
      number: "2",
      title: "The Three MCP Primitives: Tools, Resources & Prompts",
      lead: "MCP separates executable side-effects from passive read-only context and reusable workflow templates.",
      paragraphs: [
        "Tools are model-invoked executable functions with strict JSON Schema inputs (e.g. `run_sql`, `create_pr`). Resources are application-controlled read-only data URIs (e.g. `file:///README.md`, `db://schema`). Prompts are user-triggered slash templates bundling structured instructions and context.",
      ],
      table: {
        caption: "MCP Primitives & Control Ownership",
        headers: ["Primitive", "Who Triggers It", "Side Effects?", "Examples"],
        rows: [
          ["Tools", "Agent / Model", "Yes (read/write)", "git_commit, query_db, send_slack"],
          ["Resources", "Host App / Context", "No (read-only)", "Logs, docs, repo files, DB schemas"],
          ["Prompts", "User / Slash Cmd", "No (template)", "/review-pr, /debug-build"],
        ],
      },
    },
    {
      id: "jsonrpc-lifecycle",
      number: "3",
      title: "JSON-RPC 2.0 Lifecycle & Transports",
      lead: "Every MCP session follows a clean handshake: negotiate capabilities, discover schemas, invoke tools, and return structured results.",
      paragraphs: [
        "Local servers run as sandboxed subprocesses speaking JSON-RPC over `stdio`—zero open network ports required. Remote cloud MCP servers communicate over Streamable HTTP (with SSE streaming for long-running jobs) secured by standard OAuth 2.1 bearer tokens.",
      ],
      visualSlot: "agent-tool-lifecycle-3d",
      visualCaption: "FIG 3.2 — 3D MCP lifecycle showing `initialize` → `tools/list` → `tools/call` → structured JSON response (or typed error recovery).",
    },
    {
      id: "tool-schema-design",
      number: "4",
      title: "Designing High-Signal Tools & Progressive Skills",
      lead: "Loading 80 verbose tool schemas destroys context budgets and confuses tool selection. Great agent systems keep tool surfaces tiny and composable.",
      paragraphs: [
        "Favor high-level intent-named tools returning concise, actionable errors (including how to recover). For domain knowledge and multi-step procedures, store lightweight `SKILL.md` metadata first and load full instructions only when a task matches (progressive disclosure).",
      ],
      callout: {
        kind: "detail",
        title: "Progressive Disclosure Keeps Context Lean",
        body: "Advertising 30 skill descriptions costs ~1,500 tokens total; loading the full playbook of only the 1 active skill keeps 95% of working context clean.",
      },
    },
    {
      id: "sandboxing-injection",
      number: "5",
      title: "Sandboxing, OAuth & Indirect Prompt Injection",
      lead: "When an agent reads untrusted web pages, emails, or GitHub issues, hidden text inside that data can try to hijack tool calls.",
      paragraphs: [
        "Never assume text alone ('ignore bad instructions') stops prompt injection. Enforce security structurally at the harness boundary: container/VM sandboxes, read-only default credentials, domain allowlists, and mandatory human approval before destructive or outbound data-exfiltration actions.",
      ],
      visualSlot: "agent-sandbox-3d",
      visualCaption: "FIG 3.3 — 3D Sandbox & Approval Gate shielding execution tools from indirect prompt injection embedded inside untrusted external data.",
      callout: {
        kind: "warning",
        title: "Rule of Three for Agent Safety",
        body: "Avoid giving a single unattended agent all three simultaneously: (1) untrusted external inputs, (2) access to sensitive private secrets, and (3) ability to send external network requests.",
      },
    },
    {
      id: "dynamic-discovery",
      number: "6",
      title: "Dynamic Tool Search & Enterprise Governance",
      lead: "Large enterprises expose hundreds of internal MCP tools through centralized registries with audit logs, scoped RBAC, and on-demand tool search.",
      paragraphs: [
        "Instead of binding every server into every prompt, a lightweight search tool retrieves only the 3–5 matching schemas required for the current task—combining governance with lean context hygiene.",
      ],
    },
  ],
  entities: [
    { id: "host", name: "Host Agent App", role: "Coordinator", detail: "Owns UI, user permissions, approvals, and reasoning loop.", badge: "HOST", tone: "primary" },
    { id: "client", name: "MCP Client", role: "Protocol Bridge", detail: "Speaks JSON-RPC 2.0 and tracks server capabilities.", badge: "RPC", tone: "accent" },
    { id: "server", name: "MCP Server", role: "Tool Adapter", detail: "Exposes Tools, Resources, and Prompts for one system.", badge: "SRV", tone: "safe" },
    { id: "sandbox", name: "Sandbox & Gate", role: "Security", detail: "Isolates execution and blocks unsafe/exfiltrating calls.", badge: "SEC", tone: "warn" },
  ],
  interactions: [
    { phase: "1. Init", actor: "MCP Client", target: "MCP Server", artifact: "initialize", detail: "Negotiates protocol version and supported primitives." },
    { phase: "2. Discover", actor: "MCP Client", target: "MCP Server", artifact: "tools/list", detail: "Fetches concise JSON Schemas for available tools." },
    { phase: "3. Invoke", actor: "Host Agent", target: "Sandbox → Server", artifact: "tools/call", detail: "Validates args & approval policy before executing." },
    { phase: "4. Return", actor: "MCP Server", target: "Host Agent", artifact: "result / isError", detail: "Returns structured observation back into the ReAct loop." },
  ],
  equations: [
    { name: "MCP Adapter Savings", latex: "M \\times N \\longrightarrow M + N", meaning: "Linear ecosystem scaling across hosts and tool servers." },
    { name: "Schema Overhead", latex: "T_{\\text{schemas}} = \\sum_{i=1}^{K} |\\text{desc}_i + \\text{params}_i|", meaning: "Dynamic tool search caps K to keep context lean." },
  ],
  threats: [
    { attack: "Indirect Prompt Injection", mechanism: "Hidden instructions inside fetched docs steer tool calls.", defense: "Sandbox tools, drop secret scopes, require human approval gates." },
    { attack: "Over-Privileged Token", mechanism: "Single compromised tool exposes full admin write access.", defense: "Use OAuth 2.1 fine-grained scopes and ephemeral credentials." },
  ],
  seeAlso: [
    { targetId: "agent-architecture", label: "Agent Architecture", reason: "How the ReAct loop invokes MCP tools iteratively." },
    { targetId: "agent-context-memory", label: "Context & Memory", reason: "Managing schema token budgets and progressive disclosure." },
    { targetId: "internet-protocols", label: "Internet Protocols", reason: "Underlying HTTP, SSE, and JSON-RPC transport mechanics." },
  ],
  realWorldUses: ["IDE Coding Agents", "Database Copilots", "GitHub / CI Automation", "Enterprise Tool Hubs"],
}
