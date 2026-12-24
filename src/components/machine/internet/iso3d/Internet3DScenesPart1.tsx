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

export interface Internet3DProps {
  time: number
  attackMode: boolean
}

/** Page 1 §1: Packet Switching Mesh rerouting around a subsea fiber cut */
export function OverviewPacketSwitching3D({ time, attackMode }: Internet3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "alice", text: "Alice", pos: [-4.4, -0.35, -0.2], icon: "person" },
      { id: "r1", text: "Router A", pos: [-1.8, -0.35, -1.2], icon: "network" },
      { id: "r2", text: "Backup B", pos: [0.0, -0.35, 2.0], icon: "network", variant: attackMode ? "safe" : "default" },
      { id: "r3", text: "Router C", pos: [1.8, -0.35, -1.2], icon: "network" },
      { id: "srv", text: "Server", pos: [4.4, -0.35, -0.2], icon: "globe", variant: "accent" },
      ...(attackMode ? [{ id: "cut", text: "✂ FIBER CUT", pos: [0.0, 0.85, -1.2] as [number, number, number], icon: "alert" as const, variant: "danger" as const }] : []),
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const alice = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    alice.group.position.set(-4.4, 0, -0.2)
    scene.add(alice.group)

    const r1 = buildIsoHubTile3D({ color: 0xefe8da, accentColor: 0x4a8fe7, emblem: "network" })
    r1.position.set(-1.8, 0, -1.2)
    const r2 = buildIsoHubTile3D({ color: 0xefe8da, accentColor: 0x66c282, emblem: "network" })
    r2.position.set(0.0, 0, 2.0)
    const r3 = buildIsoHubTile3D({ color: 0xefe8da, accentColor: 0x4a8fe7, emblem: "network" })
    r3.position.set(1.8, 0, -1.2)
    scene.add(r1, r2, r3)

    const srv = buildIsoServerCluster3D(false)
    srv.group.position.set(4.4, 0, -0.2)
    scene.add(srv.group)

    scene.add(buildIsoArrow3D([-3.7, 0.05, -0.4], [-2.55, 0.05, -0.9]))
    const primaryLine = buildIsoArrow3D([-1.05, 0.05, -1.2], [1.05, 0.05, -1.2], 0x2b7a46)
    scene.add(primaryLine)
    scene.add(buildIsoArrow3D([2.55, 0.05, -0.9], [3.65, 0.05, -0.4]))
    scene.add(buildIsoArrow3D([-1.4, 0.05, -0.5], [-0.5, 0.05, 1.3], 0xec8b53))
    scene.add(buildIsoArrow3D([0.5, 0.05, 1.3], [1.4, 0.05, -0.5], 0xec8b53))

    const cutMark = buildIsoPacket3D("conflict")
    cutMark.position.set(0, 0.36, -1.2)
    scene.add(cutMark)

    const packets = [0, 1, 2].map(() => {
      const p = buildIsoPacket3D("envelope")
      scene.add(p)
      return p
    })

    const primaryPts = [new THREE.Vector3(-4.0, 0.42, -0.2), new THREE.Vector3(-1.8, 0.42, -1.2), new THREE.Vector3(1.8, 0.42, -1.2), new THREE.Vector3(4.0, 0.42, -0.2)]
    const detourPts = [new THREE.Vector3(-4.0, 0.42, -0.2), new THREE.Vector3(-1.8, 0.42, -1.2), new THREE.Vector3(0.0, 0.42, 2.0), new THREE.Vector3(1.8, 0.42, -1.2), new THREE.Vector3(4.0, 0.42, -0.2)]

    return {
      update(t: number, atk: boolean) {
        alice.body.position.y = Math.sin(t * 2.5) * 0.04
        primaryLine.visible = !atk
        cutMark.visible = atk
        cutMark.rotation.y = atk ? t * 2.2 : 0
        const path = atk ? detourPts : primaryPts
        packets.forEach((p, idx) => {
          const prog = safeFract(t * 0.24 + idx / packets.length) * (path.length - 1)
          const seg = Math.min(path.length - 2, Math.floor(prog))
          const frac = prog - seg
          p.position.lerpVectors(path[seg], path[seg + 1], frac)
          p.position.y += Math.sin(frac * Math.PI) * 0.18
        })
        srv.leds.forEach((led, i) => {
          ;(led.material as THREE.MeshBasicMaterial).color.setHex(Math.sin(t * 5 + i) > -0.1 ? 0x42e3a4 : 0x1a4736)
        })
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={310}
      frustumSize={7.2}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="PACKET SWITCHING · DYNAMIC REROUTING"
      narrative={
        attackMode
          ? { step: "REROUTE", text: "Primary link cut! Routers immediately steer packets across Backup Path B with zero session rebuild.", tone: "danger" }
          : { step: "NORMAL", text: "Packets flow independently over the shortest healthy fiber hop from Router A → Router C.", tone: "safe" }
      }
      buildScene={buildScene}
      ariaLabel="3D Packet Switching and Fiber Cut Rerouting Diorama"
    />
  )
}

/** Page 1 §2: Full 6-actor Internet Request–Response Journey */
export function OverviewMacro3D({ time, attackMode }: Internet3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "alice", text: "Browser", pos: [-4.8, -0.35, 0.2], icon: "person" },
      { id: "nat", text: "Wi-Fi / NAT", pos: [-2.8, -0.35, 0.6], icon: "signal" },
      { id: "dns", text: "DNS & BGP", pos: [-0.9, 0.72, -0.5], icon: "network", variant: "accent" },
      { id: "tls", text: "TLS 1.3", pos: [0.95, 0.78, 0.45], icon: "shield", variant: "safe" },
      { id: "edge", text: "Edge CDN", pos: [2.85, -0.35, 0.2], icon: "globe" },
      { id: "origin", text: "Origin DB", pos: [4.75, -0.35, -0.4], icon: "block" },
    ],
    []
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const alice = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    alice.group.position.set(-4.8, 0, 0.2)
    const tower = buildIsoCellTower3D(0x52c7bb)
    tower.group.position.set(-2.8, 0, 0.6)
    const dns = buildIsoHubTile3D({ color: 0xefe8da, accentColor: 0xec8b53, emblem: "network" })
    dns.position.set(-0.9, 0, -0.5)
    const tls = buildIsoShield3D({ color: 0x66c282, accentColor: 0xfffdf9 })
    tls.position.set(0.95, 0, 0.45)
    const edge = buildIsoBlockCube3D(0x4a8fe7)
    edge.position.set(2.85, 0, 0.2)
    const origin = buildIsoServerCluster3D(false)
    origin.group.position.set(4.75, 0, -0.4)
    scene.add(alice.group, tower.group, dns, tls, edge, origin.group)

    const pts = [
      new THREE.Vector3(-4.2, 0.35, 0.2),
      new THREE.Vector3(-2.8, 0.35, 0.6),
      new THREE.Vector3(-0.9, 0.35, -0.5),
      new THREE.Vector3(0.95, 0.35, 0.45),
      new THREE.Vector3(2.85, 0.35, 0.2),
      new THREE.Vector3(4.5, 0.35, -0.4),
    ]
    for (let i = 0; i < pts.length - 1; i++) {
      scene.add(buildIsoArrow3D([pts[i].x, 0.05, pts[i].z], [pts[i + 1].x, 0.05, pts[i + 1].z]))
    }

    const req = buildIsoPacket3D("envelope")
    const resp = buildIsoPacket3D("coin")
    scene.add(req, resp)

    return {
      update(t: number, atk: boolean) {
        alice.body.position.y = Math.sin(t * 2.4) * 0.04
        tower.waves.forEach((w, i) => {
          const p = safeFract(t * 0.6 + i * 0.33)
          w.scale.setScalar(0.6 + p * 1.7)
          ;(w.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.8
        })
        const maxSeg = atk ? pts.length - 1 : pts.length - 1
        const u = safeFract(t * 0.22) * maxSeg
        const seg = Math.min(pts.length - 2, Math.floor(u))
        req.position.lerpVectors(pts[seg], pts[seg + 1], u - seg)
        req.position.y += 0.22 + Math.sin((u - seg) * Math.PI) * 0.16

        const rPts = [...pts].reverse()
        const ru = safeFract(t * 0.22 + 0.5) * (rPts.length - 1)
        const rSeg = Math.min(rPts.length - 2, Math.floor(ru))
        resp.position.lerpVectors(rPts[rSeg], rPts[rSeg + 1], ru - rSeg)
        resp.position.y += 0.22 + Math.sin((ru - rSeg) * Math.PI) * 0.16
        resp.rotation.y = t * 2.4

        origin.leds.forEach((led, i) => {
          ;(led.material as THREE.MeshBasicMaterial).color.setHex(atk ? 0xf87171 : Math.sin(t * 5 + i) > -0.2 ? 0x42e3a4 : 0x1a4736)
        })
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={320}
      frustumSize={7.8}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="END-TO-END REQUEST–RESPONSE PIPELINE"
      narrative={
        attackMode
          ? { step: "DEGRADED", text: "Subsea backhaul disruption triggers retries; Edge CDN continues terminating TLS and serving cached hits.", tone: "danger" }
          : { step: "LIVE FLOW", text: "Request envelope travels URL → NAT → DNS/BGP → TLS → Edge → Origin, returning compressed HTTP response.", tone: "safe" }
      }
      buildScene={buildScene}
      ariaLabel="3D End-to-End Internet Request Response Journey"
    />
  )
}

/** Page 1 §4: Subsea optical fiber trunk with BDP packets in flight */
export function OverviewFiberRtt3D({ time, attackMode }: Internet3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "nyc", text: "NYC Landing", pos: [-4.2, -0.35, 0], icon: "globe" },
      { id: "rep1", text: "Optical Amp", pos: [-1.4, -0.35, 0.2], icon: "bolt" },
      { id: "rep2", text: "Optical Amp", pos: [1.4, -0.35, -0.2], icon: "bolt" },
      { id: "lon", text: "London PoP", pos: [4.2, -0.35, 0], icon: "globe", variant: "accent" },
    ],
    []
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const nyc = buildIsoServerCluster3D(false)
    nyc.group.position.set(-4.2, 0, 0)
    const lon = buildIsoServerCluster3D(false)
    lon.group.position.set(4.2, 0, 0)
    const amp1 = buildIsoHubTile3D({ color: 0x2b3442, accentColor: 0x38bdf8, emblem: "bolt" })
    amp1.position.set(-1.4, 0, 0.2)
    const amp2 = buildIsoHubTile3D({ color: 0x2b3442, accentColor: 0x38bdf8, emblem: "bolt" })
    amp2.position.set(1.4, 0, -0.2)
    scene.add(nyc.group, lon.group, amp1, amp2)

    scene.add(buildIsoArrow3D([-3.4, 0.08, 0.0], [-2.15, 0.08, 0.14], 0x1b7470))
    scene.add(buildIsoArrow3D([-0.65, 0.08, 0.14], [0.65, 0.08, -0.14], 0x1b7470))
    scene.add(buildIsoArrow3D([2.15, 0.08, -0.14], [3.4, 0.08, 0.0], 0x1b7470))

    const cubes = [0, 1, 2, 3, 4].map(() => {
      const c = buildIsoPacket3D("bolt")
      scene.add(c)
      return c
    })

    return {
      update(t: number, atk: boolean) {
        cubes.forEach((c, i) => {
          const u = safeFract(t * (atk ? 0.12 : 0.32) + i / cubes.length)
          c.position.set(-3.4 + u * 6.8, 0.52 + Math.sin(u * Math.PI * 2) * 0.08, Math.sin(u * Math.PI * 2) * 0.16)
          c.visible = !(atk && i === 2)
        })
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
      banner="SUBSEA OPTICAL FIBER · BDP = BW × RTT"
      narrative={
        attackMode
          ? { step: "CUT/LOSS", text: "Damaged optical span drops in-flight packets; TCP shrinks its window while BDP stays huge.", tone: "danger" }
          : { step: "200 km/ms", text: "Multiple packet pulses travel simultaneously along the glass core, filling the 6,000 km Bandwidth-Delay Product.", tone: "default" }
      }
      buildScene={buildScene}
      ariaLabel="3D Subsea Optical Fiber and BDP Diorama"
    />
  )
}

