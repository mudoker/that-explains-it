import type { MechanismStageProps } from "@/components/machine/MechanismStage"
import { TurbofanPage } from "./TurbofanPage"
import { RadialEnginePage } from "./RadialEnginePage"
import { SplitAcPage } from "./SplitAcPage"
import { BladelessFanPage } from "./BladelessFanPage"
import { BluetoothSpeakerPage } from "./BluetoothSpeakerPage"
import { AirPurifierPage } from "./AirPurifierPage"
import { UltrasonicDiffuserPage } from "./UltrasonicDiffuserPage"
import { MagSafeChargerPage } from "./MagSafeChargerPage"
import { WifiRouterPage } from "./WifiRouterPage"
import { PocketLighterPage } from "./PocketLighterPage"
import { DesktopMonitorPage } from "./DesktopMonitorPage"
import { TeslaEvPage } from "./TeslaEvPage"
import { ShazamPage } from "./ShazamPage"
import { LlmPage } from "./LlmPage"
import { InternetPage } from "./InternetPage"
import { AStarPage } from "./AStarPage"
import { QuickSortPage } from "./QuickSortPage"
import { DijkstraPage } from "./DijkstraPage"

const PAGE_REGISTRY: Record<string, React.ComponentType<MechanismStageProps>> = {
  turbofan: TurbofanPage,
  "radial-engine": RadialEnginePage,
  "split-air-conditioner": SplitAcPage,
  "bladeless-fan": BladelessFanPage,
  "bluetooth-speaker": BluetoothSpeakerPage,
  "air-purifier": AirPurifierPage,
  "ultrasonic-diffuser": UltrasonicDiffuserPage,
  "magsafe-charger": MagSafeChargerPage,
  "wifi-router": WifiRouterPage,
  "pocket-lighter": PocketLighterPage,
  "desktop-monitor": DesktopMonitorPage,
  "tesla-ev": TeslaEvPage,
  "shazam-audio-fingerprinting": ShazamPage,
  "llm-transformer-engine": LlmPage,
  "internet-request-response": InternetPage,
  "a-star-pathfinding": AStarPage,
  "quicksort-partition": QuickSortPage,
  "dijkstra-graph": DijkstraPage,
}

export function MachinePageRouter(props: MechanismStageProps) {
  const PageComponent = PAGE_REGISTRY[props.machine.id] ?? TurbofanPage
  return <PageComponent key={props.machine.id} {...props} />
}
