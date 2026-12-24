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
import { buildIsoPadlock3D, buildIsoShield3D } from "@/components/machine/crypto/iso3d/meshes-icons"
import type { Internet3DProps } from "./Internet3DScenesPart1"

/** Page 3 §5: Seamless QUIC Connection ID Migration across Wi-Fi → 5G */
export function ConnMigration3D({ time, attackMode }: Internet3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "alice", text: attackMode ? "TCP RESET!" : "QUIC ConnID #9A", pos: [-1.4, 2.35, 1.3], icon: attackMode ? "alert" : "phone", variant: attackMode ? "danger" : "accent" },
      { id: "wifi", text: "Home Wi-Fi", pos: [-3.4, -0.35, -1.2], icon: "signal" },
      { id: "g5", text: "5G Tower", pos: [-0.2, -0.35, -1.2], icon: "signal", variant: "safe" },
      { id: "srv", text: "Cloud Server", pos: [3.6, -0.35, -0.2], icon: "globe" },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const alice = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    alice.group.position.set(-3.2, 0, 1.3)
    const wifi = buildIsoCellTower3D(0x4a8fe7)
    wifi.group.position.set(-3.4, 0, -1.2)
    const g5 = buildIsoCellTower3D(0x66c282)
    g5.group.position.set(-0.2, 0, -1.2)
    const srv = buildIsoServerCluster3D(false)
    srv.group.position.set(3.6, 0, -0.2)
    scene.add(alice.group, wifi.group, g5.group, srv.group)

    scene.add(buildIsoArrow3D([-2.6, 0.05, -1.0], [2.8, 0.05, -0.35], 0x94a3b8))
    scene.add(buildIsoArrow3D([0.5, 0.05, -1.0], [2.8, 0.05, -0.25], 0x2b7a46))

    const pkt = buildIsoPacket3D("envelope")
    scene.add(pkt)

    return {
      update(t: number, atk: boolean) {
        const walk = safeFract(t * 0.16)
        const ax = -3.2 + walk * 3.0
        alice.group.position.x = ax
        const on5g = ax > -1.6
        const tx = on5g ? -0.2 : -3.4
        const u = safeFract(t * 0.45)
        pkt.position.set(tx + (3.4 - tx) * u, 0.48 + Math.sin(u * Math.PI) * 0.2, -1.1 + u * 0.9)
        pkt.visible = !(atk && on5g)
        wifi.waves.forEach((w, i) => {
          const p = safeFract(t * 0.6 + i * 0.33)
          w.scale.setScalar(0.6 + p * 1.4)
          ;(w.material as THREE.MeshBasicMaterial).opacity = on5g ? 0.18 : (1 - p) * 0.85
        })
        g5.waves.forEach((w, i) => {
          const p = safeFract(t * 0.6 + i * 0.33)
          w.scale.setScalar(0.6 + p * 1.4)
          ;(w.material as THREE.MeshBasicMaterial).opacity = on5g ? (1 - p) * 0.85 : 0.18
        })
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={285}
      frustumSize={7.0}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="MOBILITY · QUIC CONNECTION ID MIGRATION"
      narrative={
        attackMode
          ? { step: "TCP DROP", text: "IP address changed on handoff to 5G — classic TCP tears down the socket immediately!", tone: "danger" }
          : { step: "SEAMLESS", text: "QUIC tracks the cryptographic Connection ID instead of IP, keeping the session alive across Wi-Fi → 5G.", tone: "safe" }
      }
      buildScene={buildScene}
      ariaLabel="3D QUIC Connection Migration Diorama"
    />
  )
}

/** Page 4 §1: TLS 1.3 Encrypted Tunnel vs Eve eavesdropper */
export function HttpTls3D({ time, attackMode }: Internet3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "alice", text: "Browser", pos: [-3.8, -0.35, 0], icon: "person" },
      { id: "lock", text: "TLS 1.3 AEAD", pos: [0, 0.82, 0], icon: "key", variant: "safe" },
      { id: "eve", text: attackMode ? "TAMPER BLOCKED" : "Eve (Ciphertext)", pos: [0, -0.35, 2.2], icon: "alert", variant: attackMode ? "danger" : "default" },
      { id: "srv", text: "HTTPS Server", pos: [3.8, -0.35, 0], icon: "globe", variant: "accent" },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const alice = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    alice.group.position.set(-3.8, 0, 0)
    const lock = buildIsoPadlock3D({ bodyColor: 0x66c282, unlocked: false })
    lock.position.set(0, 0, 0)
    const eve = buildIsoPerson3D({ tunicColor: 0xe86a5d, discColor: 0xf7a69e })
    eve.group.position.set(0, 0, 2.2)
    const srv = buildIsoServerCluster3D(false)
    srv.group.position.set(3.8, 0, 0)
    scene.add(alice.group, lock, eve.group, srv.group)

    scene.add(buildIsoArrow3D([-3.1, 0.05, 0], [-0.75, 0.05, 0], 0x2b7a46))
    scene.add(buildIsoArrow3D([0.75, 0.05, 0], [3.0, 0.05, 0], 0x2b7a46))
    scene.add(buildIsoArrow3D([0, 0.05, 1.55], [0, 0.05, 0.72], 0xc43b2e))

    const env = buildIsoPacket3D("envelope")
    const atk = buildIsoPacket3D("conflict")
    scene.add(env, atk)

    return {
      update(t: number, isAtk: boolean) {
        const u = safeFract(t * 0.28)
        env.position.set(-3.4 + u * 6.8, 0.55 + Math.sin(u * Math.PI) * 0.25, 0)
        atk.visible = isAtk
        if (isAtk) {
          const v = safeFract(t * 0.55)
          atk.position.set(0, 0.45 + Math.sin(v * Math.PI) * 0.2, 1.75 - v * 1.15)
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
      banner="HTTPS · TLS 1.3 ENCRYPTED TUNNEL"
      narrative={
        attackMode
          ? { step: "GCM REJECT", text: "1-bit tamper on wire fails AES-128-GCM authentication tag — server drops packet before parsing HTTP!", tone: "danger" }
          : { step: "ENCRYPTED", text: "Ephemeral X25519 keys protect headers and body end-to-end; Eve sees only opaque ciphertext.", tone: "safe" }
      }
      buildScene={buildScene}
      ariaLabel="3D TLS 1.3 Encrypted Tunnel Diorama"
    />
  )
}

/** Page 4 §3: Edge CDN PoP HIT vs Origin Backhaul MISS + SWR Survival */
export function HttpEdgeOrigin3D({ time, attackMode }: Internet3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "alice", text: "Browser", pos: [-4.2, -0.35, 0.2], icon: "person" },
      { id: "edge", text: attackMode ? "Edge SWR (200!)" : "Edge CDN (18ms)", pos: [-0.4, 0.78, 0.2], icon: "shield", variant: "safe" },
      { id: "origin", text: attackMode ? "ORIGIN 503 DOWN" : "Origin DB (220ms)", pos: [3.8, -0.35, -0.3], icon: attackMode ? "alert" : "block", variant: attackMode ? "danger" : "accent" },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const alice = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    alice.group.position.set(-4.2, 0, 0.2)
    const edge = buildIsoShield3D({ color: 0x4a8fe7, accentColor: 0xfffdf9 })
    edge.position.set(-0.4, 0, 0.2)
    const origin = buildIsoServerCluster3D(false)
    origin.group.position.set(3.8, 0, -0.3)
    scene.add(alice.group, edge, origin.group)

    scene.add(buildIsoArrow3D([-3.5, 0.05, 0.2], [-1.15, 0.05, 0.2], 0x2b7a46))
    scene.add(buildIsoArrow3D([0.35, 0.05, 0.1], [3.0, 0.05, -0.2], 0xec8b53))

    const hitPkt = buildIsoPacket3D("coin")
    const missPkt = buildIsoPacket3D("envelope")
    scene.add(hitPkt, missPkt)

    return {
      update(t: number, atk: boolean) {
        const hu = safeFract(t * 0.45)
        const hx = hu < 0.5 ? -3.8 + (hu / 0.5) * 3.1 : -0.7 - ((hu - 0.5) / 0.5) * 3.1
        hitPkt.position.set(hx, 0.48 + Math.sin(hu * Math.PI * 2) * 0.15, 0.2)

        const mu = safeFract(t * 0.24)
        missPkt.visible = !atk
        missPkt.position.set(-0.4 + mu * 4.0, 0.52 + Math.sin(mu * Math.PI) * 0.18, 0.2 - mu * 0.5)
        origin.leds.forEach((led, i) => {
          ;(led.material as THREE.MeshBasicMaterial).color.setHex(atk ? 0xf87171 : Math.sin(t * 4 + i) > -0.2 ? 0x42e3a4 : 0x1a4736)
        })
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
      banner="EDGE CDN PoP vs. ORIGIN VPC"
      narrative={
        attackMode
          ? { step: "SWR SAVE", text: "Origin database is offline! Edge CDN serves `stale-if-error` cached pages with zero user outage.", tone: "safe" }
          : { step: "HIT / MISS", text: "Cache HITs bounce straight back from Edge in ~18 ms; only dynamic MISSes cross backhaul fiber to Origin.", tone: "default" }
      }
      buildScene={buildScene}
      ariaLabel="3D Edge CDN vs Origin Diorama"
    />
  )
}

/** Page 4 §4: L7 Reverse Proxy & Load Balancer fanning out across App Nodes */
export function HttpLoadBalancer3D({ time, attackMode }: Internet3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "lb", text: "L7 Load Balancer", pos: [-3.0, 0.72, 0], icon: "network", variant: "accent" },
      { id: "a1", text: attackMode ? "App #1 DOWN" : "App #1", pos: [0.6, -0.35, -1.6], icon: attackMode ? "alert" : "globe", variant: attackMode ? "danger" : "safe" },
      { id: "a2", text: "App #2", pos: [0.6, -0.35, 0.1], icon: "globe", variant: "safe" },
      { id: "a3", text: "App #3", pos: [0.6, -0.35, 1.8], icon: "globe", variant: "safe" },
      { id: "db", text: "SQL Primary", pos: [3.8, -0.35, 0.1], icon: "block" },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const lb = buildIsoHubTile3D({ color: 0xefe8da, accentColor: 0xec8b53, emblem: "network" })
    lb.position.set(-3.0, 0, 0)
    const apps = [-1.6, 0.1, 1.8].map((z) => {
      const a = buildIsoBlockCube3D(0x4a8fe7)
      a.position.set(0.6, 0, z)
      scene.add(a)
      return a
    })
    const db = buildIsoServerCluster3D(false)
    db.group.position.set(3.8, 0, 0.1)
    scene.add(lb, db.group)
    for (const z of [-1.6, 0.1, 1.8]) {
      scene.add(buildIsoArrow3D([-2.25, 0.05, 0], [-0.15, 0.05, z]))
      scene.add(buildIsoArrow3D([1.3, 0.05, z], [3.0, 0.05, 0.1]))
    }

    const pkts = [0, 1, 2].map(() => {
      const p = buildIsoPacket3D("envelope")
      scene.add(p)
      return p
    })

    return {
      update(t: number, atk: boolean) {
        const targets = atk ? [0.1, 1.8] : [-1.6, 0.1, 1.8]
        apps[0].rotation.z = atk ? 0.25 : 0
        pkts.forEach((p, i) => {
          const z = targets[i % targets.length]
          const u = safeFract(t * 0.34 + i / 3)
          if (u < 0.5) {
            const f = u / 0.5
            p.position.set(-2.7 + f * 3.3, 0.45 + Math.sin(f * Math.PI) * 0.14, f * z)
          } else {
            const f = (u - 0.5) / 0.5
            p.position.set(0.6 + f * 3.0, 0.45 + Math.sin(f * Math.PI) * 0.14, z + (0.1 - z) * f)
          }
        })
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
      banner="L7 LOAD BALANCER · HEALTH-CHECK FAILOVER"
      narrative={
        attackMode
          ? { step: "DRAINED", text: "App #1 failed active health checks! L7 proxy automatically drains it and routes 100% of load to #2 & #3.", tone: "danger" }
          : { step: "BALANCED", text: "Incoming dynamic API calls fan out evenly across stateless App #1–#3 sharing one pooled SQL cluster.", tone: "safe" }
      }
      buildScene={buildScene}
      ariaLabel="3D L7 Load Balancer Failover Diorama"
    />
  )
}
