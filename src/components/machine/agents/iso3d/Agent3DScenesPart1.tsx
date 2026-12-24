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

export interface Agent3DProps {
  time: number
  attackMode: boolean
}

/** Page 1 §1: ReAct Control Loop (Goal → Harness ↔ Engine ↔ Tools) */
export function AgentLoop3D({ time, attackMode }: Agent3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "user", text: "User Goal", pos: [-4.0, -0.35, 0.2], icon: "person" },
      { id: "harness", text: attackMode ? "STEP GUARD!" : "Agent Harness", pos: [-0.8, 0.72, 0.2], icon: attackMode ? "alert" : "network", variant: attackMode ? "danger" : "accent" },
      { id: "engine", text: "Reasoning Engine", pos: [2.2, -0.35, -1.5], icon: "bolt", variant: "safe" },
      { id: "tools", text: "External Tools", pos: [2.4, -0.35, 1.7], icon: "globe" },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const user = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    user.group.position.set(-4.0, 0, 0.2)
    const harness = buildIsoHubTile3D({ color: 0xefe8da, accentColor: 0xec8b53, emblem: "network" })
    harness.position.set(-0.8, 0, 0.2)
    const engine = buildIsoBlockCube3D(0x66c282)
    engine.position.set(2.2, 0, -1.5)
    const tools = buildIsoServerCluster3D(false)
    tools.group.position.set(2.4, 0, 1.7)
    scene.add(user.group, harness, engine, tools.group)

    scene.add(buildIsoArrow3D([-3.3, 0.05, 0.2], [-1.55, 0.05, 0.2]))
    scene.add(buildIsoArrow3D([-0.05, 0.05, -0.25], [1.5, 0.05, -1.2], 0x2b7a46))
    scene.add(buildIsoArrow3D([-0.05, 0.05, 0.6], [1.65, 0.05, 1.45], 0xec8b53))

    const p = buildIsoPacket3D("envelope")
    const err = buildIsoPacket3D("conflict")
    scene.add(p, err)

    const loop = [
      new THREE.Vector3(-0.8, 0.5, 0.2),
      new THREE.Vector3(2.2, 0.6, -1.5),
      new THREE.Vector3(-0.8, 0.5, 0.2),
      new THREE.Vector3(2.4, 0.6, 1.7),
    ]

    return {
      update(t: number, atk: boolean) {
        const u = safeFract(t * (atk ? 0.52 : 0.26)) * loop.length
        const seg = Math.floor(u) % loop.length
        const nxt = (seg + 1) % loop.length
        p.position.lerpVectors(loop[seg], loop[nxt], u - Math.floor(u))
        p.position.y += Math.sin((u - Math.floor(u)) * Math.PI) * 0.2
        err.visible = atk
        if (atk) err.position.set(-0.8, 1.25 + Math.sin(t * 6) * 0.08, 0.2)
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
      banner="REACT CONTROL LOOP · THINK → ACT → OBSERVE"
      narrative={
        attackMode
          ? { step: "HALTED", text: "Repeated failing tool calls tripped the Step Guard circuit breaker before draining budget!", tone: "danger" }
          : { step: "LOOPING", text: "Harness feeds observations to the Reasoning Engine, executes validated tool calls, and verifies results.", tone: "safe" }
      }
      buildScene={buildScene}
      ariaLabel="3D AI Agent ReAct Loop Diorama"
    />
  )
}

/** Page 1 §2: Agent Harness wrapping black-box Reasoning Engine */
export function AgentHarness3D({ time, attackMode }: Agent3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "prompt", text: "Prompt & Rules", pos: [-3.2, -0.35, -1.2], icon: "key" },
      { id: "state", text: "State Store", pos: [-3.2, -0.35, 1.4], icon: "block" },
      { id: "engine", text: "Black-Box Model", pos: [0, 0.85, 0], icon: "bolt", variant: "accent" },
      { id: "guard", text: "Guardrail Shield", pos: [3.2, 0.78, 0], icon: "shield", variant: attackMode ? "danger" : "safe" },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const pBox = buildIsoBlockCube3D(0x4a8fe7)
    pBox.position.set(-3.2, 0, -1.2)
    const sBox = buildIsoBlockCube3D(0xf4b852)
    sBox.position.set(-3.2, 0, 1.4)
    const eng = buildIsoHubTile3D({ color: 0x2b3442, accentColor: 0xec8b53, emblem: "bolt" })
    eng.position.set(0, 0, 0)
    const shield = buildIsoShield3D({ color: 0x66c282, accentColor: 0xfffdf9 })
    shield.position.set(3.2, 0, 0)
    scene.add(pBox, sBox, eng, shield)

    scene.add(buildIsoArrow3D([-2.5, 0.05, -0.9], [-0.75, 0.05, -0.2]))
    scene.add(buildIsoArrow3D([-2.5, 0.05, 1.1], [-0.75, 0.05, 0.2]))
    scene.add(buildIsoArrow3D([0.75, 0.05, 0], [2.45, 0.05, 0], 0x2b7a46))

    const pkt = buildIsoPacket3D("envelope")
    scene.add(pkt)

    return {
      update(t: number, atk: boolean) {
        const u = safeFract(t * 0.34)
        pkt.position.set(-2.9 + u * 5.8, 0.52 + Math.sin(u * Math.PI) * 0.16, atk && u > 0.6 ? 0.5 : 0)
        shield.scale.setScalar(atk ? 1.12 + Math.sin(t * 8) * 0.04 : 1.0)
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
      banner="AGENT HARNESS · PROMPT, STATE & GUARDRAILS"
      narrative={
        attackMode
          ? { step: "BLOCKED", text: "Guardrail Shield intercepts an unsafe action proposed by the Reasoning Engine.", tone: "danger" }
          : { step: "WRAPPED", text: "Deterministic harness software supplies rules, memory state, and policy checks around any model.", tone: "safe" }
      }
      buildScene={buildScene}
      ariaLabel="3D Agent Harness Architecture Diorama"
    />
  )
}

/** Page 2 §1: Working Context Buffer (RAM) & Compaction */
export function AgentContextWindow3D({ time, attackMode }: Agent3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "sys", text: "System (Cached)", pos: [-2.8, -0.35, 0], icon: "key", variant: "safe" },
      { id: "buf", text: attackMode ? "OVERFLOW / ROT" : "Working Context", pos: [0, 0.9, 0], icon: attackMode ? "alert" : "block", variant: attackMode ? "danger" : "accent" },
      { id: "zip", text: "Compactor", pos: [3.2, -0.35, 0], icon: "shield", variant: "safe" },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const sys = buildIsoBlockCube3D(0x66c282)
    sys.position.set(-2.8, 0, 0)
    const zip = buildIsoShield3D({ color: 0x4a8fe7, accentColor: 0xfffdf9 })
    zip.position.set(3.2, 0, 0)
    scene.add(sys, zip)

    const blocks = [0, 1, 2, 3, 4].map((i) => {
      const c = i === 0 ? 0x66c282 : i >= 3 ? 0xe86a5d : 0xec8b53
      const b = buildIsoBlockCube3D(c)
      b.scale.set(0.75, 0.48, 0.75)
      b.position.set(0, i * 0.36, 0)
      scene.add(b)
      return b
    })

    scene.add(buildIsoArrow3D([-2.0, 0.05, 0], [-0.6, 0.05, 0]))
    scene.add(buildIsoArrow3D([0.65, 0.05, 0], [2.4, 0.05, 0]))

    return {
      update(t: number, atk: boolean) {
        const active = atk ? 5 : 2 + Math.floor(safeFract(t * 0.25) * 2)
        blocks.forEach((b, i) => {
          b.visible = i < active
          b.rotation.y = atk && i >= 3 ? Math.sin(t * 5 + i) * 0.12 : 0
        })
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={280}
      frustumSize={6.6}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="WORKING CONTEXT BUFFER · RAM & COMPACTION"
      narrative={
        attackMode
          ? { step: "ROT", text: "Unfiltered raw logs flood working context — Compactor must summarize and evict stale dumps!", tone: "danger" }
          : { step: "LEAN", text: "Cached system prefix stays pinned while stale logs compact into concise structured state.", tone: "safe" }
      }
      buildScene={buildScene}
      ariaLabel="3D Working Context Buffer Diorama"
    />
  )
}

/** Page 2 §2: 4-Tier Agent Memory Hierarchy */
export function AgentMemoryTiers3D({ time, attackMode }: Agent3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "work", text: "Working RAM", pos: [-3.4, -0.35, -1.3], icon: "bolt", variant: "accent" },
      { id: "epi", text: "Episodic Logs", pos: [-3.4, -0.35, 1.3], icon: "block" },
      { id: "rag", text: "Semantic RAG", pos: [0.2, -0.35, -1.3], icon: "globe", variant: "safe" },
      { id: "skill", text: "Procedural Skills", pos: [0.2, -0.35, 1.3], icon: "key" },
      { id: "agent", text: "Active Turn", pos: [3.6, 0.72, 0], icon: "person", variant: "accent" },
    ],
    []
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const coords: [number, number, number][] = [
      [-3.4, -1.3, 0xec8b53],
      [-3.4, 1.3, 0xf4b852],
      [0.2, -1.3, 0x66c282],
      [0.2, 1.3, 0x4a8fe7],
    ]
    coords.forEach(([x, z, col]) => {
      const b = buildIsoBlockCube3D(col)
      b.position.set(x, 0, z)
      scene.add(b)
      scene.add(buildIsoArrow3D([x + 0.65, 0.05, z], [2.9, 0.05, 0]))
    })
    const agent = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    agent.group.position.set(3.6, 0, 0)
    scene.add(agent.group)

    const p = buildIsoPacket3D("coin")
    scene.add(p)

    return {
      update(t: number, atk: boolean) {
        const idx = Math.floor(safeFract(t * 0.2) * coords.length)
        const f = safeFract(t * 0.8)
        const [sx, sz] = coords[idx]
        p.position.set(sx + (3.3 - sx) * f, 0.55 + Math.sin(f * Math.PI) * 0.2, sz * (1 - f))
        p.visible = !(atk && idx === 2 && f > 0.45)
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
      banner="4-TIER MEMORY · WORKING, EPISODIC, RAG & SKILLS"
      narrative={
        attackMode
          ? { step: "STALE RAG", text: "Outdated or conflicting semantic retrieval filtered out before polluting the active turn.", tone: "danger" }
          : { step: "JUST-IN-TIME", text: "Selective retrieval pulls only relevant snippets and skills into the live agent turn.", tone: "safe" }
      }
      buildScene={buildScene}
      ariaLabel="3D 4-Tier Agent Memory Hierarchy Diorama"
    />
  )
}
