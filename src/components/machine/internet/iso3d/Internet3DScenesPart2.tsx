import * as React from "react"
import * as THREE from "three"
import { safeFract } from "@/components/machine/crypto/svg-primitives"
import { Iso3DStage, type Iso3DLabelSpec } from "@/components/machine/crypto/iso3d/Iso3DStage"
import {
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

/** Page 2 §2: Anycast BGP AS-Path Routing vs Route Hijack */
export function BgpAnycast3D({ time, attackMode }: Internet3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "isp", text: "AS7922 ISP", pos: [-4.2, -0.35, 0.2], icon: "person" },
      { id: "ixp", text: "IXP Exchange", pos: [-1.4, -0.35, 0.2], icon: "network", variant: "accent" },
      { id: "pop1", text: "AS13335 FRA", pos: [2.2, -0.35, -1.6], icon: "globe", variant: "safe" },
      { id: "pop2", text: "AS13335 NYC", pos: [3.2, -0.35, 1.4], icon: "globe" },
      ...(attackMode ? [{ id: "rogue", text: "ROGUE AS /24!", pos: [0.4, 0.85, 2.3] as [number, number, number], icon: "alert" as const, variant: "danger" as const }] : []),
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const client = buildIsoPerson3D({ tunicColor: 0x4a8fe7, discColor: 0x86b6f6 })
    client.group.position.set(-4.2, 0, 0.2)
    const ixp = buildIsoHubTile3D({ color: 0xefe8da, accentColor: 0xec8b53, emblem: "network" })
    ixp.position.set(-1.4, 0, 0.2)
    const pop1 = buildIsoServerCluster3D(false)
    pop1.group.position.set(2.2, 0, -1.6)
    const pop2 = buildIsoServerCluster3D(false)
    pop2.group.position.set(3.2, 0, 1.4)
    const rogue = buildIsoBlockCube3D(0xe86a5d)
    rogue.position.set(0.4, 0, 2.3)
    scene.add(client.group, ixp, pop1.group, pop2.group, rogue)

    scene.add(buildIsoArrow3D([-3.5, 0.05, 0.2], [-2.15, 0.05, 0.2]))
    scene.add(buildIsoArrow3D([-0.7, 0.05, -0.15], [1.45, 0.05, -1.25], 0x2b7a46))
    scene.add(buildIsoArrow3D([-0.65, 0.05, 0.45], [2.4, 0.05, 1.2], 0x94a3b8))
    const hijackArrow = buildIsoArrow3D([-0.9, 0.05, 0.7], [0.05, 0.05, 1.85], 0xc43b2e)
    scene.add(hijackArrow)

    const pkt = buildIsoPacket3D("envelope")
    const atkPkt = buildIsoPacket3D("conflict")
    scene.add(pkt, atkPkt)

    return {
      update(t: number, atk: boolean) {
        rogue.visible = atk
        hijackArrow.visible = atk
        atkPkt.visible = atk
        const u = safeFract(t * 0.3)
        if (u < 0.45) {
          const f = u / 0.45
          pkt.position.set(-3.9 + f * 2.5, 0.42 + Math.sin(f * Math.PI) * 0.16, 0.2)
        } else {
          const f = (u - 0.45) / 0.55
          pkt.position.set(-1.4 + f * 3.4, 0.42 + Math.sin(f * Math.PI) * 0.16, 0.2 - f * 1.8)
        }
        if (atk) {
          const au = safeFract(t * 0.42)
          atkPkt.position.set(-1.4 + au * 1.8, 0.5 + Math.sin(au * Math.PI) * 0.22, 0.2 + au * 2.1)
        }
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
      banner="BGP ANYCAST · AS-PATH SELECTION"
      narrative={
        attackMode
          ? { step: "HIJACK", text: "Rogue AS advertises a more specific /24 prefix to lure traffic away from legitimate AS13335 PoPs!", tone: "danger" }
          : { step: "ANYCAST", text: "Both PoPs announce the same IP; BGP steers traffic along the shortest AS path to FRA.", tone: "safe" }
      }
      buildScene={buildScene}
      ariaLabel="3D BGP Anycast Routing Diorama"
    />
  )
}

/** Page 2 §4: RPKI & DNSSEC Cryptographic Control-Plane Shield */
export function DnsRpkiShield3D({ time, attackMode }: Internet3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "auth", text: "Valid AS13335", pos: [-3.4, -0.35, -0.4], icon: "key", variant: "safe" },
      { id: "shield", text: "RPKI / DNSSEC", pos: [0.0, 0.85, 0], icon: "shield", variant: "accent" },
      { id: "router", text: "Transit FIB", pos: [3.4, -0.35, 0], icon: "network" },
      ...(attackMode ? [{ id: "bad", text: "FORGED ROA", pos: [-2.6, -0.35, 2.0] as [number, number, number], icon: "alert" as const, variant: "danger" as const }] : []),
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const auth = buildIsoBlockCube3D(0x66c282)
    auth.position.set(-3.4, 0, -0.4)
    const shield = buildIsoShield3D({ color: 0xec8b53, accentColor: 0xfffdf9 })
    shield.position.set(0, 0, 0)
    const router = buildIsoHubTile3D({ color: 0xefe8da, accentColor: 0x4a8fe7, emblem: "network" })
    router.position.set(3.4, 0, 0)
    const rogue = buildIsoPerson3D({ tunicColor: 0xe86a5d, discColor: 0xf7a69e })
    rogue.group.position.set(-2.6, 0, 2.0)
    scene.add(auth, shield, router, rogue.group)

    scene.add(buildIsoArrow3D([-2.7, 0.05, -0.3], [-0.7, 0.05, -0.05], 0x2b7a46))
    scene.add(buildIsoArrow3D([0.7, 0.05, 0], [2.65, 0.05, 0], 0x2b7a46))
    const badArrow = buildIsoArrow3D([-2.0, 0.05, 1.55], [-0.65, 0.05, 0.4], 0xc43b2e)
    scene.add(badArrow)

    const good = buildIsoPacket3D("envelope")
    const bad = buildIsoPacket3D("conflict")
    scene.add(good, bad)

    return {
      update(t: number, atk: boolean) {
        rogue.group.visible = atk
        badArrow.visible = atk
        bad.visible = atk
        const u = safeFract(t * 0.28)
        good.position.set(-3.1 + u * 6.2, 0.48 + Math.sin(u * Math.PI) * 0.16, -0.35 * (1 - u))
        if (atk) {
          const bu = safeFract(t * 0.48)
          bad.position.set(-2.3 + bu * 1.6, 0.48 + Math.sin(bu * Math.PI) * 0.2, 1.75 - bu * 1.45)
        }
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={280}
      frustumSize={6.8}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="RPKI & DNSSEC · CRYPTOGRAPHIC VALIDATION"
      narrative={
        attackMode
          ? { step: "REJECTED", text: "Invalid signature / mismatched origin ASN blocked by the RPKI ROA shield before entering routing tables.", tone: "danger" }
          : { step: "VERIFIED", text: "Signed announcements pass cryptographic validation and populate global forwarding tables.", tone: "safe" }
      }
      buildScene={buildScene}
      ariaLabel="3D RPKI and DNSSEC Shield Diorama"
    />
  )
}

/** Page 3 §1: TCP 3-Way Handshake vs QUIC 1-RTT Setup */
export function ConnHandshake3D({ time, attackMode }: Internet3DProps) {
  const [quic, setQuic] = React.useState(true)
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "client", text: "Client", pos: [-3.4, -0.35, 0], icon: "person" },
      { id: "proto", text: quic ? "QUIC 1-RTT" : "TCP + TLS 1.3", pos: [0, 0.72, 0], icon: quic ? "bolt" : "network", variant: "accent" },
      { id: "server", text: "Edge Server", pos: [3.4, -0.35, 0], icon: "globe", variant: "safe" },
    ],
    [quic]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const client = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    client.group.position.set(-3.4, 0, 0)
    const hub = buildIsoHubTile3D({ color: 0xefe8da, accentColor: 0xec8b53, emblem: "bolt" })
    hub.position.set(0, 0, 0)
    const server = buildIsoServerCluster3D(false)
    server.group.position.set(3.4, 0, 0)
    scene.add(client.group, hub, server.group)
    scene.add(buildIsoArrow3D([-2.7, 0.05, 0], [-0.8, 0.05, 0]))
    scene.add(buildIsoArrow3D([0.8, 0.05, 0], [2.6, 0.05, 0]))

    const req = buildIsoPacket3D("envelope")
    const ack = buildIsoPacket3D("coin")
    scene.add(req, ack)

    return {
      update(t: number, atk: boolean) {
        const u = safeFract(t * (quic ? 0.42 : 0.25))
        req.position.set(-3.0 + u * 6.0, 0.52 + Math.sin(u * Math.PI) * 0.24, -0.35)
        const v = safeFract(t * (quic ? 0.42 : 0.25) + 0.5)
        ack.position.set(3.0 - v * 6.0, 0.52 + Math.sin(v * Math.PI) * 0.24, 0.35)
        ack.visible = !(atk && v > 0.35 && v < 0.65)
      },
    }
  }, [quic])

  return (
    <div className="space-y-2">
      <div className="flex gap-1.5">
        <button type="button" onClick={() => setQuic(false)} className={`rounded-sm border px-2.5 py-1 font-mono text-[10px] font-bold cursor-pointer ${!quic ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]" : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-primary)]"}`}>
          TCP 3-Way (2–3 RTT)
        </button>
        <button type="button" onClick={() => setQuic(true)} className={`rounded-sm border px-2.5 py-1 font-mono text-[10px] font-bold cursor-pointer ${quic ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]" : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-primary)]"}`}>
          QUIC Unified (1-RTT)
        </button>
      </div>
      <Iso3DStage
        height={270}
        frustumSize={6.8}
        time={time}
        attackMode={attackMode}
        labels={labels}
        banner={quic ? "QUIC / HTTP/3 · 1-RTT HANDSHAKE" : "CLASSIC TCP + TLS HANDSHAKE"}
        narrative={
          attackMode
            ? { step: "DROP", text: quic ? "Single lost UDP frame stalls only its own stream; handshake recovers fast." : "Dropped SYN/ACK forces retransmission timeout across the entire socket!", tone: "danger" }
            : { step: quic ? "1-RTT" : "2-RTT", text: quic ? "QUIC fuses transport setup and TLS 1.3 keys into one single round-trip flight." : "TCP completes SYN/SYN-ACK/ACK before TLS 1.3 begins key negotiation.", tone: "safe" }
        }
        buildScene={buildScene}
        ariaLabel="3D TCP vs QUIC Handshake Diorama"
      />
    </div>
  )
}

/** Page 3 §3: Bottleneck Router Queue & AIMD Tail Drop */
export function ConnCongestion3D({ time, attackMode }: Internet3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "tx", text: "Sender (cwnd)", pos: [-3.8, -0.35, 0], icon: "person" },
      { id: "q", text: attackMode ? "QUEUE FULL!" : "Router Queue", pos: [0, 0.85, 0], icon: attackMode ? "alert" : "block", variant: attackMode ? "danger" : "accent" },
      { id: "rx", text: "Receiver ACK", pos: [3.8, -0.35, 0], icon: "globe", variant: "safe" },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const tx = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    tx.group.position.set(-3.8, 0, 0)
    const qHub = buildIsoHubTile3D({ color: 0x2b3442, accentColor: 0xec8b53, emblem: "network" })
    qHub.position.set(0, 0, 0)
    const rx = buildIsoServerCluster3D(false)
    rx.group.position.set(3.8, 0, 0)
    scene.add(tx.group, qHub, rx.group)
    scene.add(buildIsoArrow3D([-3.1, 0.05, 0], [-0.85, 0.05, 0]))
    scene.add(buildIsoArrow3D([0.85, 0.05, 0], [3.0, 0.05, 0]))

    const stack = [0, 1, 2, 3].map((i) => {
      const b = buildIsoBlockCube3D(i === 3 ? 0xe86a5d : 0xec8b53)
      b.scale.setScalar(0.55)
      b.position.set(0, 0.4 + i * 0.42, 0)
      scene.add(b)
      return b
    })

    const drop = buildIsoPacket3D("conflict")
    scene.add(drop)

    return {
      update(t: number, atk: boolean) {
        const count = atk ? 4 : 1 + Math.floor(safeFract(t * 0.25) * 2.5)
        stack.forEach((b, i) => {
          b.visible = i < count
        })
        drop.visible = atk
        if (atk) {
          const du = safeFract(t * 0.7)
          drop.position.set(du * 0.9, 1.85 - du * 1.6, 0.6 + du * 0.9)
          drop.rotation.z = du * 3
        }
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={280}
      frustumSize={6.8}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="BOTTLENECK QUEUE · TAIL DROP & AIMD"
      narrative={
        attackMode
          ? { step: "cwnd ÷ 2", text: "Queue overflows and tail-drops a packet! Sender immediately cuts cwnd in half (Multiplicative Decrease).", tone: "danger" }
          : { step: "AIMD +1", text: "Buffer absorbs minor bursts while TCP probes linearly for spare link bandwidth.", tone: "default" }
      }
      buildScene={buildScene}
      ariaLabel="3D Bottleneck Router Queue and AIMD Diorama"
    />
  )
}
