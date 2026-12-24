import type { MachineDefinition } from "@/types/machine"

export interface DynamicDomainGroup {
  id: string
  label: string
  color: string
  accentClass: string
  categories: string[]
  machines: MachineDefinition[]
  totalParts: number
  totalEquations: number
  totalInputs: number
}

interface DomainPreset {
  id: string
  label: string
  color: string
  accentClass: string
  categories: string[]
}

const DOMAIN_PRESETS: DomainPreset[] = [
  {
    id: "aerospace",
    label: "Aerospace",
    color: "#f59e0b",
    accentClass: "text-amber-500",
    categories: ["Aerospace"],
  },
  {
    id: "automotive",
    label: "Automotive",
    color: "#ef4444",
    accentClass: "text-red-500",
    categories: ["Automotive"],
  },
  {
    id: "home-hvac",
    label: "Home & HVAC",
    color: "#0ea5e9",
    accentClass: "text-sky-500",
    categories: ["HVAC / Thermal", "Home Appliances"],
  },
  {
    id: "electronics-audio",
    label: "Electronics & Audio",
    color: "#6366f1",
    accentClass: "text-indigo-500",
    categories: ["Consumer Electronics", "Audio"],
  },
  {
    id: "everyday-mechanics",
    label: "Everyday Mechanics",
    color: "#f97316",
    accentClass: "text-orange-500",
    categories: ["Everyday Mechanics", "Horology", "Robotics", "Hydraulics"],
  },
  {
    id: "biomedical",
    label: "Biomedical",
    color: "#10b981",
    accentClass: "text-emerald-500",
    categories: ["Biomedical"],
  },
  {
    id: "ai-systems",
    label: "Networking & Systems",
    color: "#8b5cf6",
    accentClass: "text-violet-500",
    categories: ["Networking", "Distributed Systems", "Deep Learning"],
  },
  {
    id: "ai-agents",
    label: "AI Agents",
    color: "#ec8b53",
    accentClass: "text-orange-500",
    categories: ["AI Agents"],
  },
  {
    id: "dsa",
    label: "DSA",
    color: "#ec8b53",
    accentClass: "text-orange-500",
    categories: ["Algorithms"],
  },
  {
    id: "cryptography",
    label: "Cryptography & Web3",
    color: "#d97706",
    accentClass: "text-amber-600",
    categories: ["Cryptography"],
  },
]

const FALLBACK_COLORS = [
  { color: "#ec4899", accentClass: "text-pink-500" },
  { color: "#14b8a6", accentClass: "text-teal-500" },
  { color: "#f97316", accentClass: "text-orange-500" },
  { color: "#6366f1", accentClass: "text-indigo-500" },
]

/**
 * Dynamically groups any array of MachineDefinition objects into domain buckets.
 * - Automatically reflects newly added models (including brand-new categories).
 * - Automatically omits domains when all of their models are deleted.
 */
export function groupMachinesByDomain(
  machines: MachineDefinition[]
): DynamicDomainGroup[] {
  const bucketMap = new Map<string, DynamicDomainGroup>()
  let fallbackIndex = 0

  for (const machine of machines) {
    const preset = DOMAIN_PRESETS.find((p) =>
      p.categories.includes(machine.category)
    )

    const id = preset
      ? preset.id
      : `domain-${machine.category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`

    let group = bucketMap.get(id)
    if (!group) {
      const fallbackPalette =
        FALLBACK_COLORS[fallbackIndex % FALLBACK_COLORS.length]
      if (!preset) fallbackIndex += 1

      group = {
        id,
        label: preset ? preset.label : machine.category,
        color: preset ? preset.color : fallbackPalette.color,
        accentClass: preset ? preset.accentClass : fallbackPalette.accentClass,
        categories: preset ? [...preset.categories] : [machine.category],
        machines: [],
        totalParts: 0,
        totalEquations: 0,
        totalInputs: 0,
      }
      bucketMap.set(id, group)
    }

    group.machines.push(machine)
    group.totalParts += machine.parts.length
    group.totalEquations += machine.equations.length
    group.totalInputs += machine.inputs.length
  }

  // Keep preset domains in a stable predictable order, followed by any custom domains
  const presetOrder = new Map(DOMAIN_PRESETS.map((p, idx) => [p.id, idx]))
  return Array.from(bucketMap.values()).sort((a, b) => {
    const orderA = presetOrder.get(a.id) ?? 999
    const orderB = presetOrder.get(b.id) ?? 999
    if (orderA !== orderB) return orderA - orderB
    return a.label.localeCompare(b.label)
  })
}
