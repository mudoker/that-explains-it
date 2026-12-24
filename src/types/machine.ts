export type MachineCategory =
  | "Aerospace"
  | "HVAC / Thermal"
  | "Home Appliances"
  | "Consumer Electronics"
  | "Audio"
  | "Everyday Mechanics"
  | "Algorithms"
  | "Horology"
  | "Biomedical"
  | "Automotive"
  | "Hydraulics"
  | "Robotics"
  | "Deep Learning"
  | "Distributed Systems"
  | "Networking"
  | "Cryptography"
  | "AI Agents"

export type ExplainerDomain =
  | "all"
  | "machines"
  | "ai"
  | "systems"
  | "networks"
  | "dsa"
  | "cloud"
  | "crypto"

export type ViewMode = "solid" | "cutaway" | "xray"
export type AssemblyMode = "assembled" | "exploded"

export interface MachineEquation {
  name: string
  formula: string
  description: string
  evaluateLatex?: (inputs: Record<string, number>, isBroken?: boolean) => string
}

export interface MachinePart {
  id: string
  name: string
  material: string
  count: number
  role: string
  massKg?: number
}

export interface SolverInput {
  id: string
  label: string
  min: number
  max: number
  defaultVal: number
  unit: string
  step: number
}

export interface HeroMetric {
  label: string
  unit: string
  max: number
  initial: number
  compute: (inputs: Record<string, number>, isBroken?: boolean) => {
    value: number
    formatted: string
    state: string
    subText: string
    isWarning?: boolean
  }
}

export type FailureEffect = "fire" | "smoke" | "mechanical" | "mist"

export interface FailureMode {
  id: string
  title: string
  shortName: string
  cause: string
  consequence: string
  solverImpact: string
  affectedPartId: string
  effect: FailureEffect
  origin: [number, number, number]
}

export interface MachineDefinition {
  id: string
  name: string
  shortName: string
  category: MachineCategory
  tagline: string
  description: string
  dimensions: {
    length: string
    diameter?: string
    height?: string
    weight: string
    scale: string
  }
  heroMetric: HeroMetric
  operatingPoint: string
  breakScenario: {
    title: string
    consequence: string
    solverImpact: string
  }
  failureModes?: FailureMode[]
  equations: MachineEquation[]
  parts: MachinePart[]
  inputs: SolverInput[]
  colorAccent: string
}
