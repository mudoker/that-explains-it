import type { MachineDefinition } from "@/types/machine"
import type { AgentLesson } from "./types"
import { WIKI_AGENT_ARCHITECTURE } from "./wiki-architecture"
import { WIKI_AGENT_CONTEXT } from "./wiki-context-memory"
import { WIKI_AGENT_MCP } from "./wiki-mcp-tools"
import { WIKI_AGENT_ORCHESTRATOR } from "./wiki-orchestrator"

export const AGENT_LESSONS: AgentLesson[] = [
  WIKI_AGENT_ARCHITECTURE,
  WIKI_AGENT_CONTEXT,
  WIKI_AGENT_MCP,
  WIKI_AGENT_ORCHESTRATOR,
]

export const AGENT_MACHINES: MachineDefinition[] = AGENT_LESSONS.map((lesson) => ({
  id: lesson.id,
  name: lesson.name,
  shortName: lesson.shortName,
  category: "AI Agents",
  tagline: lesson.tagline,
  description: lesson.summary,
  dimensions: {
    length: "Interactive Wiki",
    weight: `${lesson.entities.length} Core Entities`,
    scale: lesson.family,
    diameter: lesson.keyMetrics[0]?.value,
  },
  operatingPoint: `${lesson.family} · ${lesson.sections.length} wiki sections`,
  breakScenario: {
    title: lesson.attackLabel,
    consequence: lesson.attackDescription,
    solverImpact: "Guardrails, compaction, sandboxing, or circuit breakers contain failures safely.",
  },
  failureModes: [
    {
      id: `${lesson.id}-fault`,
      title: lesson.attackLabel,
      shortName: lesson.attackLabel,
      cause: lesson.threats[0]?.mechanism ?? "Unexpected runtime failure.",
      consequence: lesson.attackDescription,
      solverImpact: lesson.threats[0]?.defense ?? "Harness guardrails halt unsafe actions.",
      affectedPartId: lesson.entities[0]?.id ?? "entity-0",
      effect: "mechanical",
      origin: [0, 0.3, 0],
    },
  ],
  heroMetric: {
    label: lesson.keyMetrics[0]?.label ?? "Reliability",
    unit: "",
    max: 100,
    initial: 100,
    compute: (_inputs, isBroken) => ({
      value: isBroken ? 0 : 100,
      formatted: isBroken ? "GUARDED" : lesson.keyMetrics[0]?.value ?? "OK",
      state: isBroken ? lesson.attackLabel : "Healthy",
      subText: lesson.keyMetrics[0]?.note ?? lesson.family,
      isWarning: Boolean(isBroken),
    }),
  },
  equations: lesson.equations.map((eq) => ({
    name: eq.name,
    formula: eq.latex,
    description: eq.meaning,
  })),
  parts: lesson.entities.map((entity) => ({
    id: entity.id,
    name: entity.name,
    material: entity.role,
    count: 1,
    role: entity.detail,
  })),
  inputs: [],
  colorAccent: "text-orange-500",
}))

export function getAgentLesson(machineId: string): AgentLesson | undefined {
  return AGENT_LESSONS.find((lesson) => lesson.id === machineId)
}
