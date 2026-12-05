import type { MachineDefinition } from "@/types/machine"
import type { DynamicDomainGroup } from "@/data/domains"

export interface DashboardSiteStats {
  totalModels: number
  totalParts: number
  totalComponentInstances: number
  totalEquations: number
  totalControls: number
  domainCount: number
  categoryCount: number
  inspectionModeCount: number
}

export interface DashboardKpiSparklines {
  /** Cumulative count of registered models [1, 2, ..., totalModels] */
  modelsCumulative: number[]
  /** Cumulative modeled sub-assemblies ending at totalParts */
  partsCumulative: number[]
  /** Cumulative governing equations ending at totalEquations */
  equationsCumulative: number[]
  /** Per-model failure/inspection scenario depth across the catalog */
  faultDepthPerModel: number[]
}

export interface DashboardMetricsBundle {
  siteStats: DashboardSiteStats
  kpiSparklines: DashboardKpiSparklines
}

/**
 * Single source of truth for all Dashboard KPI totals and their aligned sparkline series.
 * Guarantees that every chart endpoint equals the exact KPI number displayed alongside it.
 */
export function computeDashboardMetrics(
  machines: MachineDefinition[],
  domainGroups: DynamicDomainGroup[]
): DashboardMetricsBundle {
  const modelsCumulative: number[] = []
  const partsCumulative: number[] = []
  const equationsCumulative: number[] = []
  const faultDepthPerModel: number[] = []

  let totalParts = 0
  let totalComponentInstances = 0
  let totalEquations = 0
  let totalControls = 0
  const categories = new Set<string>()

  machines.forEach((machine, index) => {
    categories.add(machine.category)
    totalParts += machine.parts.length
    totalComponentInstances += machine.parts.reduce((acc, part) => acc + part.count, 0)
    totalEquations += machine.equations.length
    totalControls += machine.inputs.length

    modelsCumulative.push(index + 1)
    partsCumulative.push(totalParts)
    equationsCumulative.push(totalEquations)
    faultDepthPerModel.push(machine.failureModes?.length ?? 1)
  })

  return {
    siteStats: {
      totalModels: machines.length,
      totalParts,
      totalComponentInstances,
      totalEquations,
      totalControls,
      domainCount: domainGroups.length,
      categoryCount: categories.size,
      inspectionModeCount: 4,
    },
    kpiSparklines: {
      modelsCumulative,
      partsCumulative,
      equationsCumulative,
      faultDepthPerModel,
    },
  }
}
