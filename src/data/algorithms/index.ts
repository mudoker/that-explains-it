import type { MachineDefinition } from "@/types/machine"
import type { AlgorithmLesson } from "./types"
import binarySearch from "./binary-search"
import quickSort from "./quick-sort"
import mergeSort from "./merge-sort"
import bfs from "./breadth-first-search"
import dijkstra from "./dijkstra"
import aStar from "./a-star"

export const DSA_LESSONS: AlgorithmLesson[] = [binarySearch, quickSort, mergeSort, bfs, dijkstra, aStar]

export const DSA_MACHINES: MachineDefinition[] = DSA_LESSONS.map((lesson) => ({
  id: lesson.id,
  name: lesson.name,
  shortName: lesson.shortName,
  category: "Algorithms",
  tagline: lesson.summary,
  description: `${lesson.summary} Preconditions: ${lesson.preconditions.join(" ")} Invariant: ${lesson.invariant}`,
  dimensions: { length: "Interactive lesson", weight: "Algorithm analysis", scale: lesson.family, diameter: lesson.time },
  operatingPoint: `${lesson.family} · ${lesson.time}`,
  breakScenario: {
    title: "Break an algorithm precondition",
    consequence: lesson.preconditions[0] ?? "The algorithm's assumptions are not met.",
    solverImpact: "The guarantee may fail or the result may be incorrect.",
  },
  failureModes: [
    {
      id: `${lesson.id}-precondition`,
      title: "Precondition Violation",
      shortName: "Bad Precond",
      cause: lesson.preconditions[0] ?? "Input violates required algorithm precondition.",
      consequence: lesson.caveats[0] ?? "Correctness or optimality guarantee breaks down.",
      solverImpact: "Complexity degrades or output path/order becomes non-optimal.",
      affectedPartId: `${lesson.id}-use-0`,
      effect: "mechanical",
      origin: [0, 0.3, 0],
    },
  ],
  heroMetric: {
    label: "Trace Steps", unit: "steps", max: lesson.trace.length, initial: lesson.trace.length,
    compute: () => ({ value: lesson.trace.length, formatted: String(lesson.trace.length), state: "Guided Trace", subText: lesson.family }),
  },
  equations: [
    { name: "Time Complexity", formula: `T(n) = ${lesson.time}`, description: "Growth in work as input size increases." },
    { name: "Space Complexity", formula: `S(n) = ${lesson.space}`, description: "Additional memory required by the implementation." },
    { name: "Correctness Invariant", formula: "I_{k} \\implies I_{k+1}", description: lesson.invariant },
  ],
  parts: lesson.uses.map((use, index) => ({ id: `${lesson.id}-use-${index}`, name: use, material: "Application", count: 1, role: "Common use case" })),
  inputs: [],
  colorAccent: "text-orange-500",
}))

export function getDsaLesson(machineId: string) {
  return DSA_LESSONS.find((lesson) => lesson.id === machineId)
}
