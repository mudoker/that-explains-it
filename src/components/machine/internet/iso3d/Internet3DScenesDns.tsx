import * as React from "react"
import * as THREE from "three"
import { safeFract } from "@/components/machine/crypto/svg-primitives"
import { Iso3DStage, type Iso3DLabelSpec } from "@/components/machine/crypto/iso3d/Iso3DStage"
import {
  buildIsoHubTile3D,
  buildIsoPerson3D,
} from "@/components/machine/crypto/iso3d/meshes"
import {
  buildIsoArrow3D,
  buildIsoBlockCube3D,
  buildIsoPacket3D,
} from "@/components/machine/crypto/iso3d/meshes-extra"
import type { Internet3DProps } from "./Internet3DScenesPart1"

/** Page 2 §1: Recursive DNS Tree (Browser → Resolver → Root → TLD → Auth) */
export function DnsHierarchy3D({ time, attackMode }: Internet3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "alice", text: "Browser", pos: [-4.2, -0.35, 0.6], icon: "person" },
      { id: "res", text: "Resolver 1.1.1.1", pos: [-1.4, -0.35, 0.6], icon: "network", variant: "accent" },
      { id: "root", text: "Root (.)", pos: [1.5, 0.72, -1.6], icon: "globe" },
      { id: "tld", text: "TLD (.com)", pos: [2.8, 0.72, 0.3], icon: "globe" },
      { id: "auth", text: attackMode ? "SPOOFED NS!" : "Auth NS", pos: [1.6, 0.72, 2.2], icon: attackMode ? "alert" : "key", variant: attackMode ? "danger" : "safe" },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const alice = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    alice.group.position.set(-4.2, 0, 0.6)
    const res = buildIsoHubTile3D({ color: 0xefe8da, accentColor: 0xec8b53, emblem: "network" })
    res.position.set(-1.4, 0, 0.6)
    const rootT = buildIsoBlockCube3D(0x4a8fe7)
    rootT.position.set(1.5, 0, -1.6)
    const tldT = buildIsoBlockCube3D(0x52c7bb)
    tldT.position.set(2.8, 0, 0.3)
    const authT = buildIsoBlockCube3D(0x66c282)
    authT.position.set(1.6, 0, 2.2)
    scene.add(alice.group, res, rootT, tldT, authT)

    scene.add(buildIsoArrow3D([-3.5, 0.05, 0.6], [-2.15, 0.05, 0.6]))
    scene.add(buildIsoArrow3D([-0.7, 0.05, 0.1], [1.0, 0.05, -1.2]))
    scene.add(buildIsoArrow3D([-0.65, 0.05, 0.55], [2.15, 0.05, 0.32]))
    scene.add(buildIsoArrow3D([-0.7, 0.05, 1.0], [1.05, 0.05, 1.95]))

    const q = buildIsoPacket3D("envelope")
    const spoof = buildIsoPacket3D("conflict")
    scene.add(q, spoof)

    const seq = [
      new THREE.Vector3(-4.0, 0.45, 0.6),
      new THREE.Vector3(-1.4, 0.45, 0.6),
      new THREE.Vector3(1.5, 0.85, -1.6),
      new THREE.Vector3(-1.4, 0.45, 0.6),
      new THREE.Vector3(2.8, 0.85, 0.3),
      new THREE.Vector3(-1.4, 0.45, 0.6),
      new THREE.Vector3(1.6, 0.85, 2.2),
    ]

    return {
      update(t: number, atk: boolean) {
        const u = safeFract(t * 0.18) * (seq.length - 1)
        const seg = Math.min(seq.length - 2, Math.floor(u))
        q.position.lerpVectors(seq[seg], seq[seg + 1], u - seg)
        q.position.y += Math.sin((u - seg) * Math.PI) * 0.25
        spoof.visible = atk
        if (atk) {
          const su = safeFract(t * 0.45)
          spoof.position.set(1.6 - su * 3.0, 0.65 + Math.sin(su * Math.PI) * 0.3, 2.2 - su * 1.6)
        }
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={320}
      frustumSize={7.2}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="RECURSIVE DNS · ROOT (.) → TLD → AUTH NS"
      narrative={
        attackMode
          ? { step: "POISON", text: "Spoofed DNS reply tries to inject a rogue IP into the resolver cache before Auth NS answers!", tone: "danger" }
          : { step: "RESOLVE", text: "Resolver iteratively walks Root (.) → .com TLD → Authoritative NS to cache the final A/AAAA IP.", tone: "safe" }
      }
      buildScene={buildScene}
      ariaLabel="3D Recursive DNS Hierarchy Diorama"
    />
  )
}
