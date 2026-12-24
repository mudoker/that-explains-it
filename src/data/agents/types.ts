export type AgentTopicId =
  | "agent-architecture"
  | "agent-context-memory"
  | "agent-mcp-tools"
  | "agent-orchestrator"

export type AgentVisualSlot =
  | "agent-loop-3d"
  | "agent-harness-3d"
  | "agent-context-window-3d"
  | "agent-memory-tiers-3d"
  | "agent-mcp-hub-3d"
  | "agent-tool-lifecycle-3d"
  | "agent-sandbox-3d"
  | "agent-orchestrator-3d"
  | "agent-plan-execute-3d"
  | "agent-eval-guard-3d"
  | "agent-swarm-board-3d"
  | "agent-workspace-iso-3d"
  | "agent-dag-scheduler-2d"
  | "agent-reliability-curve-2d"
  | "agent-autonomy-ladder-2d"
  | "agent-compaction-cache-2d"
  | "agent-mcp-primitives-2d"
  | "agent-single-vs-swarm-2d"

export interface AgentEntity {
  id: string
  name: string
  role: string
  detail: string
  badge: string
  tone: "primary" | "accent" | "safe" | "warn" | "neutral"
}

export interface AgentInteractionStep {
  phase: string
  actor: string
  target: string
  artifact: string
  detail: string
}

export interface AgentEquation {
  name: string
  latex: string
  meaning: string
}

export interface AgentThreatCard {
  attack: string
  mechanism: string
  defense: string
}

export interface AgentCrossLink {
  targetId: AgentTopicId | "internet-protocols"
  label: string
  reason: string
}

export interface AgentCallout {
  kind: "origin" | "why" | "detail" | "warning"
  title: string
  body: string
}

export interface AgentComparisonTable {
  caption: string
  headers: string[]
  rows: string[][]
}

export interface AgentWikiSection {
  id: string
  number: string
  title: string
  lead: string
  paragraphs: string[]
  visualSlot?: AgentVisualSlot
  visualCaption?: string
  equation?: AgentEquation
  callout?: AgentCallout
  table?: AgentComparisonTable
  links?: AgentCrossLink[]
}

export interface AgentInfoboxRow {
  label: string
  value: string
}

export interface AgentLesson {
  id: AgentTopicId
  name: string
  shortName: string
  family: string
  tagline: string
  summary: string
  attackLabel: string
  attackDescription: string
  infobox: AgentInfoboxRow[]
  keyMetrics: { label: string; value: string; note: string }[]
  sections: AgentWikiSection[]
  entities: AgentEntity[]
  interactions: AgentInteractionStep[]
  equations: AgentEquation[]
  threats: AgentThreatCard[]
  seeAlso: AgentCrossLink[]
  realWorldUses: string[]
}
