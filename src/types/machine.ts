export type MachineCategory =
  | "Aerospace"
  | "Horology"
  | "Biomedical"
  | "Automotive"
  | "Hydraulics"
  | "Robotics"
  | "Deep Learning"
  | "Distributed Systems"
  | "Networking"
  | "Algorithms"

export type ExplainerDomain =
  | "all"
  | "machines"
  | "ai"
  | "systems"
  | "networks"
  | "dsa"
  | "cloud"

export type ViewMode = "solid" | "cutaway" | "exploded" | "xray"

export interface MachineEquation {
  name: string
  formula: string
  description: string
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
  equations: MachineEquation[]
  parts: MachinePart[]
  inputs: SolverInput[]
  colorAccent: string
}
