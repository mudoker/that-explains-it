import { INTERNET_DEFAULT_INPUTS, solveInternetNetwork } from "@/data/internet-solver"
import type { InternetVisualSlot } from "@/data/internet/types"
import { InternetHandshakeLadder } from "./InternetHandshakeLadder"
import { InternetPacketInspector } from "./InternetPacketInspector"
import {
  OverviewFiberRtt3D,
  OverviewMacro3D,
  OverviewPacketSwitching3D,
} from "./iso3d/Internet3DScenesPart1"
import { DnsHierarchy3D } from "./iso3d/Internet3DScenesDns"
import {
  BgpAnycast3D,
  ConnCongestion3D,
  ConnHandshake3D,
  DnsRpkiShield3D,
} from "./iso3d/Internet3DScenesPart2"
import {
  ConnMigration3D,
  HttpEdgeOrigin3D,
  HttpLoadBalancer3D,
  HttpTls3D,
} from "./iso3d/Internet3DScenesPart3"
import {
  ProtocolsApi3D,
  ProtocolsBootstrap3D,
  ProtocolsRealtime3D,
} from "./iso3d/Internet3DScenesProtocols"

export function renderInternetVisualSlot(
  slot: InternetVisualSlot,
  time: number,
  attackMode: boolean
) {
  const defaultSolved = solveInternetNetwork(INTERNET_DEFAULT_INPUTS, attackMode)
  switch (slot) {
    case "overview-packet-switching-3d":
      return <OverviewPacketSwitching3D time={time} attackMode={attackMode} />
    case "overview-macro-3d":
      return <OverviewMacro3D time={time} attackMode={attackMode} />
    case "overview-pdu-layers":
      return <InternetPacketInspector solved={defaultSolved} isBroken={attackMode} />
    case "overview-fiber-rtt-3d":
      return <OverviewFiberRtt3D time={time} attackMode={attackMode} />
    case "dns-hierarchy-3d":
      return <DnsHierarchy3D time={time} attackMode={attackMode} />
    case "bgp-anycast-3d":
      return <BgpAnycast3D time={time} attackMode={attackMode} />
    case "dns-rpki-shield-3d":
      return <DnsRpkiShield3D time={time} attackMode={attackMode} />
    case "conn-handshake-3d":
      return <ConnHandshake3D time={time} attackMode={attackMode} />
    case "conn-ladder-2d":
      return <InternetHandshakeLadder solved={defaultSolved} isBroken={attackMode} />
    case "conn-congestion-3d":
      return <ConnCongestion3D time={time} attackMode={attackMode} />
    case "conn-migration-3d":
      return <ConnMigration3D time={time} attackMode={attackMode} />
    case "http-tls-3d":
      return <HttpTls3D time={time} attackMode={attackMode} />
    case "http-inspector-2d":
      return <InternetPacketInspector solved={defaultSolved} isBroken={attackMode} />
    case "http-edge-origin-3d":
      return <HttpEdgeOrigin3D time={time} attackMode={attackMode} />
    case "http-lb-3d":
      return <HttpLoadBalancer3D time={time} attackMode={attackMode} />
    case "protocols-bootstrap-3d":
      return <ProtocolsBootstrap3D time={time} attackMode={attackMode} />
    case "protocols-api-3d":
      return <ProtocolsApi3D time={time} attackMode={attackMode} />
    case "protocols-realtime-3d":
      return <ProtocolsRealtime3D time={time} attackMode={attackMode} />
  }
}
