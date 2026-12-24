import type { MachineDefinition } from "@/types/machine"
import type { InternetLesson } from "./types"
import { WIKI_INTERNET_OVERVIEW } from "./wiki-overview"
import { WIKI_INTERNET_DNS_BGP } from "./wiki-dns-bgp"
import { WIKI_INTERNET_CONNECTIONS } from "./wiki-connections"
import { WIKI_INTERNET_HTTP_EDGE } from "./wiki-http-edge"
import { WIKI_INTERNET_PROTOCOLS } from "./wiki-protocols"

export const INTERNET_LESSONS: InternetLesson[] = [
  WIKI_INTERNET_OVERVIEW,
  WIKI_INTERNET_DNS_BGP,
  WIKI_INTERNET_CONNECTIONS,
  WIKI_INTERNET_HTTP_EDGE,
  WIKI_INTERNET_PROTOCOLS,
]

export const INTERNET_MACHINES: MachineDefinition[] = INTERNET_LESSONS.map((lesson) => ({
  id: lesson.id,
  name: lesson.name,
  shortName: lesson.shortName,
  category: "Networking",
  tagline: lesson.tagline,
  description: lesson.summary,
  dimensions: {
    length: "Interactive Wiki",
    weight: `${lesson.entities.length} Live Entities`,
    scale: lesson.family,
    diameter: lesson.keyMetrics[0]?.value,
  },
  operatingPoint: `${lesson.family} · ${lesson.sections.length} wiki sections`,
  breakScenario: {
    title: lesson.attackLabel,
    consequence: lesson.attackDescription,
    solverImpact: "Routing failover, QUIC isolation, or Edge SWR preserves availability.",
  },
  failureModes: [
    {
      id: `${lesson.id}-fault`,
      title: lesson.attackLabel,
      shortName: lesson.attackLabel,
      cause: lesson.threats[0]?.mechanism ?? "Link or node disruption in transit.",
      consequence: lesson.attackDescription,
      solverImpact: lesson.threats[0]?.defense ?? "Protocol resilience reroutes or falls back cleanly.",
      affectedPartId: lesson.entities[0]?.id ?? "entity-0",
      effect: "mechanical",
      origin: [0, 0.3, 0],
    },
  ],
  heroMetric: {
    label: lesson.keyMetrics[0]?.label ?? "Latency",
    unit: "",
    max: 100,
    initial: 100,
    compute: (_inputs, isBroken) => ({
      value: isBroken ? 0 : 100,
      formatted: isBroken ? "DEGRADED" : lesson.keyMetrics[0]?.value ?? "OK",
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
  colorAccent: "text-sky-500",
}))

export function getInternetLesson(machineId: string): InternetLesson | undefined {
  return INTERNET_LESSONS.find((lesson) => lesson.id === machineId)
}
