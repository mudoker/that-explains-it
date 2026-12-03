import type { MechanismStageProps } from "@/components/machine/MechanismStage"
import { TurbofanPage } from "./TurbofanPage"
import { RadialEnginePage } from "./RadialEnginePage"
import { SplitAcPage } from "./SplitAcPage"
import { AStarPage } from "./AStarPage"
import { QuickSortPage } from "./QuickSortPage"
import { DijkstraPage } from "./DijkstraPage"

const PAGE_REGISTRY: Record<string, React.ComponentType<MechanismStageProps>> = {
  turbofan: TurbofanPage,
  "radial-engine": RadialEnginePage,
  "split-air-conditioner": SplitAcPage,
  "a-star-pathfinding": AStarPage,
  "quicksort-partition": QuickSortPage,
  "dijkstra-graph": DijkstraPage,
}

export function MachinePageRouter(props: MechanismStageProps) {
  const PageComponent = PAGE_REGISTRY[props.machine.id] ?? TurbofanPage
  return <PageComponent key={props.machine.id} {...props} />
}
