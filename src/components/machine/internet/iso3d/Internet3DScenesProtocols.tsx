import * as React from "react"
import * as THREE from "three"
import { safeFract } from "@/components/machine/crypto/svg-primitives"
import { Iso3DStage, type Iso3DLabelSpec } from "@/components/machine/crypto/iso3d/Iso3DStage"
import {
  buildIsoCellTower3D,
  buildIsoHubTile3D,
  buildIsoPerson3D,
  buildIsoServerCluster3D,
} from "@/components/machine/crypto/iso3d/meshes"
import {
  buildIsoArrow3D,
  buildIsoBlockCube3D,
  buildIsoPacket3D,
} from "@/components/machine/crypto/iso3d/meshes-extra"
import { buildIsoShield3D } from "@/components/machine/crypto/iso3d/meshes-icons"
import type { Internet3DProps } from "./Internet3DScenesPart1"

/** Page 5 §1: LAN Bootstrapping — DHCP DORA, ARP & ICMP */
export function ProtocolsBootstrap3D({ time, attackMode }: Internet3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "laptop", text: "New Laptop", pos: [-4.0, -0.35, 0.2], icon: "person" },
      { id: "sw", text: "LAN Switch (ARP)", pos: [-0.8, 0.72, 0.2], icon: "network", variant: "accent" },
      { id: "dhcp", text: "DHCP Server", pos: [2.8, -0.35, -1.2], icon: "globe", variant: "safe" },
      ...(attackMode
        ? [{ id: "rogue", text: "ROGUE DHCP!", pos: [2.4, 0.82, 1.8] as [number, number, number], icon: "alert" as const, variant: "danger" as const }]
        : [{ id: "gw", text: "Gateway (ICMP)", pos: [2.8, -0.35, 1.5] as [number, number, number], icon: "shield" as const }]),
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const laptop = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    laptop.group.position.set(-4.0, 0, 0.2)
    const sw = buildIsoHubTile3D({ color: 0xefe8da, accentColor: 0xec8b53, emblem: "network" })
    sw.position.set(-0.8, 0, 0.2)
    const dhcp = buildIsoServerCluster3D(false)
    dhcp.group.position.set(2.8, 0, -1.2)
    const gw = buildIsoBlockCube3D(0x4a8fe7)
    gw.position.set(2.8, 0, 1.5)
    const rogue = buildIsoBlockCube3D(0xe86a5d)
    rogue.position.set(2.4, 0, 1.8)
    scene.add(laptop.group, sw, dhcp.group, gw, rogue)

    scene.add(buildIsoArrow3D([-3.3, 0.05, 0.2], [-1.55, 0.05, 0.2]))
    scene.add(buildIsoArrow3D([-0.05, 0.05, -0.1], [2.05, 0.05, -0.9], 0x2b7a46))
    scene.add(buildIsoArrow3D([-0.05, 0.05, 0.5], [2.05, 0.05, 1.3], 0x4a8fe7))

    const dora = buildIsoPacket3D("envelope")
    const bad = buildIsoPacket3D("conflict")
    scene.add(dora, bad)

    return {
      update(t: number, atk: boolean) {
        gw.visible = !atk
        rogue.visible = atk
        bad.visible = atk
        const u = safeFract(t * 0.34)
        const x = u < 0.5 ? -3.6 + (u / 0.5) * 6.0 : 2.4 - ((u - 0.5) / 0.5) * 6.0
        dora.position.set(x, 0.5 + Math.sin(u * Math.PI * 2) * 0.16, u < 0.5 ? 0.2 - (u / 0.5) * 1.2 : -1.0 + ((u - 0.5) / 0.5) * 1.2)
        if (atk) {
          const bu = safeFract(t * 0.5)
          bad.position.set(2.2 - bu * 2.8, 0.58 + Math.sin(bu * Math.PI) * 0.2, 1.7 - bu * 1.4)
        }
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={290}
      frustumSize={6.8}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="LAN BOOTSTRAP · DHCP DORA, ARP & ICMP"
      narrative={
        attackMode
          ? { step: "SNOOPING", text: "Rogue DHCP replies faster with a fake gateway IP — switch DHCP Snooping blocks untrusted port!", tone: "danger" }
          : { step: "DORA", text: "Client broadcasts Discover → receives IP lease Offer/Ack, then ARP maps gateway IP to its MAC.", tone: "safe" }
      }
      buildScene={buildScene}
      ariaLabel="3D DHCP ARP and ICMP Bootstrap Diorama"
    />
  )
}

/** Page 5 §2: API Protocols — REST JSON vs GraphQL vs gRPC Protobuf */
export function ProtocolsApi3D({ time, attackMode }: Internet3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "client", text: "App Client", pos: [-4.2, -0.35, 0], icon: "person" },
      { id: "rest", text: "REST / JSON", pos: [0.2, 0.72, -1.7], icon: "globe" },
      { id: "gql", text: "GraphQL", pos: [0.2, 0.72, 0.1], icon: "network", variant: "accent" },
      { id: "grpc", text: "gRPC Protobuf", pos: [0.2, 0.72, 1.9], icon: "bolt", variant: "safe" },
      { id: "db", text: "Microservices", pos: [3.8, -0.35, 0], icon: "block" },
    ],
    []
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const client = buildIsoPerson3D({ tunicColor: 0x4a8fe7, discColor: 0x86b6f6 })
    client.group.position.set(-4.2, 0, 0)
    const rest = buildIsoBlockCube3D(0xf4b852)
    rest.position.set(0.2, 0, -1.7)
    const gql = buildIsoBlockCube3D(0xec8b53)
    gql.position.set(0.2, 0, 0.1)
    const grpc = buildIsoBlockCube3D(0x66c282)
    grpc.position.set(0.2, 0, 1.9)
    const db = buildIsoServerCluster3D(false)
    db.group.position.set(3.8, 0, 0)
    scene.add(client.group, rest, gql, grpc, db.group)

    for (const z of [-1.7, 0.1, 1.9]) {
      scene.add(buildIsoArrow3D([-3.4, 0.05, 0], [-0.55, 0.05, z]))
      scene.add(buildIsoArrow3D([0.95, 0.05, z], [3.0, 0.05, 0]))
    }

    const pRest = buildIsoPacket3D("envelope")
    const pGql = buildIsoPacket3D("coin")
    const pGrpc = buildIsoPacket3D("bolt")
    scene.add(pRest, pGql, pGrpc)

    return {
      update(t: number, atk: boolean) {
        pRest.scale.setScalar(atk ? 1.55 : 1.0)
        const u1 = safeFract(t * (atk ? 0.16 : 0.28))
        pRest.position.set(-3.8 + u1 * 7.2, 0.5, u1 < 0.5 ? -u1 * 3.4 : -1.7 + (u1 - 0.5) * 3.4)
        const u2 = safeFract(t * 0.34 + 0.33)
        pGql.position.set(-3.8 + u2 * 7.2, 0.5, 0.1)
        const u3 = safeFract(t * 0.52 + 0.66)
        pGrpc.position.set(-3.8 + u3 * 7.2, 0.5, u3 < 0.5 ? u3 * 3.8 : 1.9 - (u3 - 0.5) * 3.8)
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={285}
      frustumSize={6.8}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="API STYLES · REST vs. GRAPHQL vs. gRPC"
      narrative={
        attackMode
          ? { step: "OVER-FETCH", text: "Unbounded REST JSON balloons payload size; GraphQL trims fields while gRPC stays compact binary.", tone: "danger" }
          : { step: "COMPARE", text: "gRPC binary frames race fastest across internal RPC meshes while REST excels at Edge-cached GETs.", tone: "safe" }
      }
      buildScene={buildScene}
      ariaLabel="3D REST GraphQL and gRPC Comparison Diorama"
    />
  )
}

/** Page 5 §3: Real-Time — WebRTC P2P (STUN) vs TURN Relay Firewall Fallback */
export function ProtocolsRealtime3D({ time, attackMode }: Internet3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "a", text: "Peer A", pos: [-3.8, -0.35, 0.4], icon: "person" },
      { id: "stun", text: attackMode ? "TURN Relay" : "STUN Helper", pos: [0, 0.85, -1.5], icon: attackMode ? "shield" : "signal", variant: attackMode ? "accent" : "safe" },
      { id: "b", text: "Peer B", pos: [3.8, -0.35, 0.4], icon: "person" },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const a = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    a.group.position.set(-3.8, 0, 0.4)
    const b = buildIsoPerson3D({ tunicColor: 0x4a8fe7, discColor: 0x86b6f6 })
    b.group.position.set(3.8, 0, 0.4)
    const tower = buildIsoCellTower3D(0x52c7bb)
    tower.group.position.set(0, 0, -1.5)
    const wall = buildIsoShield3D({ color: 0xe86a5d, accentColor: 0xfffdf9 })
    wall.position.set(0, 0, 0.55)
    scene.add(a.group, b.group, tower.group, wall)

    const p2pArrow = buildIsoArrow3D([-3.0, 0.05, 0.4], [3.0, 0.05, 0.4], 0x2b7a46)
    scene.add(p2pArrow)
    scene.add(buildIsoArrow3D([-3.1, 0.05, 0.0], [-0.65, 0.05, -1.2], 0xec8b53))
    scene.add(buildIsoArrow3D([0.65, 0.05, -1.2], [3.1, 0.05, 0.0], 0xec8b53))

    const pkt = buildIsoPacket3D("bolt")
    scene.add(pkt)

    return {
      update(t: number, atk: boolean) {
        wall.visible = atk
        p2pArrow.visible = !atk
        tower.waves.forEach((w, i) => {
          const p = safeFract(t * 0.65 + i * 0.33)
          w.scale.setScalar(0.6 + p * 1.5)
          ;(w.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.85
        })
        const u = safeFract(t * 0.44)
        if (!atk) {
          pkt.position.set(-3.4 + u * 6.8, 0.56 + Math.sin(u * Math.PI) * 0.14, 0.4)
        } else {
          pkt.position.set(-3.4 + u * 6.8, 0.62 + Math.sin(u * Math.PI) * 0.25, u < 0.5 ? 0.4 - (u / 0.5) * 1.9 : -1.5 + ((u - 0.5) / 0.5) * 1.9)
        }
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={285}
      frustumSize={6.8}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="WEBRTC · STUN P2P vs. TURN RELAY"
      narrative={
        attackMode
          ? { step: "TURN RELAY", text: "Strict symmetric NAT blocks direct UDP! Media detours through encrypted TURN relay server.", tone: "danger" }
          : { step: "DIRECT P2P", text: "STUN discovers public IP:port mappings so SRTP video/audio flows directly Peer A ↔ Peer B.", tone: "safe" }
      }
      buildScene={buildScene}
      ariaLabel="3D WebRTC STUN and TURN Relay Diorama"
    />
  )
}
