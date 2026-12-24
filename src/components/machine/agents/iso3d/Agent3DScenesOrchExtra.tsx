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
import type { Agent3DProps } from "./Agent3DScenesPart1"

/** Peer Swarm with Shared Message Board, @mentions & Swarm Monitor recovery */
export function AgentSwarmBoard3D({ time, attackMode }: Agent3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "board", text: attackMode ? "STALL DETECTED" : "Message Board", pos: [0, 0.85, 0], icon: attackMode ? "alert" : "network", variant: attackMode ? "danger" : "accent" },
      { id: "arch", text: "Architect", pos: [-3.1, -0.35, -1.6], icon: "key", variant: "safe" },
      { id: "be", text: "Backend", pos: [3.1, -0.35, -1.6], icon: "block", variant: "safe" },
      { id: "fe", text: "Frontend", pos: [-3.1, -0.35, 1.7], icon: "globe", variant: "safe" },
      { id: "mon", text: attackMode ? "Monitor WAKES!" : "Monitor (Asleep)", pos: [3.1, -0.35, 1.7], icon: "shield", variant: attackMode ? "accent" : "default" },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const board = buildIsoHubTile3D({ color: 0xefe8da, accentColor: 0xec8b53, emblem: "network" })
    board.position.set(0, 0, 0)
    const arch = buildIsoPerson3D({ tunicColor: 0x4a8fe7, discColor: 0x86b6f6 })
    arch.group.position.set(-3.1, 0, -1.6)
    const be = buildIsoServerCluster3D(false)
    be.group.position.set(3.1, 0, -1.6)
    const fe = buildIsoBlockCube3D(0x66c282)
    fe.position.set(-3.1, 0, 1.7)
    const mon = buildIsoShield3D({ color: 0xec8b53, accentColor: 0xfffdf9 })
    mon.position.set(3.1, 0, 1.7)
    scene.add(board, arch.group, be.group, fe, mon)

    const corners: [number, number][] = [[-3.1, -1.6], [3.1, -1.6], [-3.1, 1.7], [3.1, 1.7]]
    corners.forEach(([x, z], i) => {
      scene.add(buildIsoArrow3D([x * 0.72, 0.05, z * 0.72], [x * 0.28, 0.05, z * 0.28], i === 3 ? 0xec8b53 : 0x2b7a46))
    })

    const posts = [0, 1, 2].map(() => {
      const p = buildIsoPacket3D("envelope")
      scene.add(p)
      return p
    })
    const alertPkt = buildIsoPacket3D("conflict")
    scene.add(alertPkt)

    return {
      update(t: number, atk: boolean) {
        mon.scale.setScalar(atk ? 1.12 + Math.sin(t * 7) * 0.05 : 0.94)
        alertPkt.visible = atk
        if (atk) {
          const mu = safeFract(t * 0.6)
          alertPkt.position.set(2.8 - mu * 2.8, 0.75 + Math.sin(mu * Math.PI) * 0.25, 1.5 - mu * 1.5)
        }
        posts.forEach((p, i) => {
          const [cx, cz] = corners[i]
          const u = safeFract(t * (atk ? 0.14 : 0.34) + i * 0.33)
          const f = u < 0.5 ? u / 0.5 : (1 - u) / 0.5
          p.position.set(cx * 0.85 * f, 0.56 + Math.sin(f * Math.PI) * 0.18, cz * 0.85 * f)
        })
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={295}
      frustumSize={6.8}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="PEER SWARM · SHARED BOARD & MONITOR WAKEUP"
      narrative={
        attackMode
          ? { step: "UNSTUCK", text: "Peers stopped making progress! Monitor timer wakes up, diagnoses the stall, and @mentions the owner.", tone: "danger" }
          : { step: "WAITING", text: "Idle workers sleep at zero token cost until a board post @mentions their name directly.", tone: "safe" }
      }
      buildScene={buildScene}
      ariaLabel="3D Peer Swarm Shared Message Board Diorama"
    />
  )
}

/** Workspace Isolation (inherit / share / branch) vs Write Collision */
export function AgentWorkspaceIsolation3D({ time, attackMode }: Agent3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "main", text: "Main Repo", pos: [-3.8, -0.35, 0], icon: "block" },
      { id: "brA", text: attackMode ? "COLLISION!" : "Branch A (share)", pos: [0.2, 0.72, -1.6], icon: attackMode ? "alert" : "key", variant: attackMode ? "danger" : "safe" },
      { id: "brB", text: "Branch B (branch)", pos: [0.2, 0.72, 0.2], icon: "key", variant: "safe" },
      { id: "rev", text: "Reviewer (inherit)", pos: [0.2, -0.35, 2.0], icon: "shield" },
      { id: "merge", text: "Clean Merge", pos: [3.8, -0.35, 0], icon: "globe", variant: "accent" },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const main = buildIsoServerCluster3D(false)
    main.group.position.set(-3.8, 0, 0)
    const brA = buildIsoBlockCube3D(0x4a8fe7)
    brA.position.set(0.2, 0, -1.6)
    const brB = buildIsoBlockCube3D(0x66c282)
    brB.position.set(0.2, 0, 0.2)
    const rev = buildIsoShield3D({ color: 0xf4b852, accentColor: 0xfffdf9 })
    rev.position.set(0.2, 0, 2.0)
    const merge = buildIsoHubTile3D({ color: 0xefe8da, accentColor: 0xec8b53, emblem: "network" })
    merge.position.set(3.8, 0, 0)
    scene.add(main.group, brA, brB, rev, merge)

    for (const z of [-1.6, 0.2, 2.0]) {
      scene.add(buildIsoArrow3D([-3.0, 0.05, 0], [-0.55, 0.05, z]))
      scene.add(buildIsoArrow3D([0.95, 0.05, z], [3.0, 0.05, 0], 0x2b7a46))
    }

    const pA = buildIsoPacket3D("envelope")
    const pB = buildIsoPacket3D("coin")
    const hit = buildIsoPacket3D("conflict")
    scene.add(pA, pB, hit)

    return {
      update(t: number, atk: boolean) {
        brA.position.z = atk ? -0.45 : -1.6
        brB.position.z = atk ? -0.1 : 0.2
        hit.visible = atk
        if (atk) hit.position.set(0.2, 0.95 + Math.sin(t * 8) * 0.08, -0.25)

        const u = safeFract(t * 0.34)
        pA.position.set(-3.3 + u * 6.8, 0.52, u < 0.5 ? -1.6 * (u / 0.5) : -1.6 * (1 - (u - 0.5) / 0.5))
        const v = safeFract(t * 0.34 + 0.33)
        pB.position.set(-3.3 + v * 6.8, 0.52, atk ? -0.2 : 0.2)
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
      banner="WORKSPACE ISOLATION · INHERIT, SHARE & BRANCH"
      narrative={
        attackMode
          ? { step: "CONFLICT", text: "Unisolated concurrent writers overwrite the same working directory — diffs corrupt instantly!", tone: "danger" }
          : { step: "ISOLATED", text: "Authors edit separate share/branch clones while read-only reviewers inspect via inherit mode.", tone: "safe" }
      }
      buildScene={buildScene}
      ariaLabel="3D Agent Workspace Isolation Diorama"
    />
  )
}
