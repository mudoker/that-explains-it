import type { MachineDefinition } from "@/types/machine"
import type { CryptoLesson } from "./types"
import { WIKI_FOUNDATIONS } from "./wiki-foundations"
import { WIKI_SYMMETRIC } from "./wiki-symmetric"
import { WIKI_ASYMMETRIC } from "./wiki-asymmetric"
import { WIKI_BLOCKCHAIN } from "./wiki-blockchain"
import { WIKI_CRYPTOCURRENCY } from "./wiki-cryptocurrency"
import { WIKI_POST_QUANTUM } from "./wiki-post-quantum"

export const CRYPTO_LESSONS: CryptoLesson[] = [
  WIKI_FOUNDATIONS,
  WIKI_SYMMETRIC,
  WIKI_ASYMMETRIC,
  WIKI_BLOCKCHAIN,
  WIKI_CRYPTOCURRENCY,
  WIKI_POST_QUANTUM,
]

export const CRYPTO_MACHINES: MachineDefinition[] = CRYPTO_LESSONS.map((lesson) => ({
  id: lesson.id,
  name: lesson.name,
  shortName: lesson.shortName,
  category: "Cryptography",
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
    solverImpact: "Cryptographic verification detects and rejects tampered or conflicting state.",
  },
  failureModes: [
    {
      id: `${lesson.id}-attack`,
      title: lesson.attackLabel,
      shortName: lesson.attackLabel,
      cause: lesson.threats[0]?.mechanism ?? "Adversarial tampering on untrusted channel.",
      consequence: lesson.attackDescription,
      solverImpact: lesson.threats[0]?.defense ?? "Verification rejects invalid state.",
      affectedPartId: lesson.entities[0]?.id ?? "entity-0",
      effect: "mechanical",
      origin: [0, 0.3, 0],
    },
  ],
  heroMetric: {
    label: lesson.keyMetrics[0]?.label ?? "Security",
    unit: "",
    max: 100,
    initial: 100,
    compute: (_inputs, isBroken) => ({
      value: isBroken ? 0 : 100,
      formatted: isBroken ? "REJECT" : lesson.keyMetrics[0]?.value ?? "256-bit",
      state: isBroken ? lesson.attackLabel : "Verified",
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
  colorAccent: "text-amber-600",
}))

export function getCryptoLesson(machineId: string): CryptoLesson | undefined {
  return CRYPTO_LESSONS.find((lesson) => lesson.id === machineId)
}
