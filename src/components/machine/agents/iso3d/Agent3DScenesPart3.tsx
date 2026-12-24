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

/** Page 4 §1: Hierarchical Orchestrator fanning out to specialist workers */
export function AgentOrchestrator3D({ time, attackMode }: Agent3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "lead", text: "Orchestrator", pos: [-3.4, 0.72, 0], icon: "network", variant: "accent" },
      { id: "w1", text: attackMode ? "Coder STALLED" : "Researcher", pos: [0.6, -0.35, -1.7], icon: "person", variant: "safe" },
      { id: "w2", text: attackMode ? "Coder ISOLATED" : "Coder (Branch)", pos: [0.6, -0.35, 0.1], icon: attackMode ? "alert" : "bolt", variant: attackMode ? "danger" : "safe" },
      { id: "w3", text: "Verifier", pos: [0.6, -0.35, 1.9], icon: "shield", variant: "safe" },
      { id: "out", text: "Merged Result", pos: [3.8, -0.35, 0.1], icon: "globe" },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const lead = buildIsoHubTile3D({ color: 0xefe8da, accentColor: 0xec8b53, emblem: "network" })
    lead.position.set(-3.4, 0, 0)
    const w1 = buildIsoPerson3D({ tunicColor: 0x4a8fe7, discColor: 0x86b6f6 })
    w1.group.position.set(0.6, 0, -1.7)
    const w2 = buildIsoBlockCube3D(0xec8b53)
    w2.position.set(0.6, 0, 0.1)
    const w3 = buildIsoShield3D({ color: 0x66c282, accentColor: 0xfffdf9 })
    w3.position.set(0.6, 0, 1.9)
    const out = buildIsoServerCluster3D(false)
    out.group.position.set(3.8, 0, 0.1)
    scene.add(lead, w1.group, w2, w3, out.group)

    for (const z of [-1.7, 0.1, 1.9]) {
      scene.add(buildIsoArrow3D([-2.65, 0.05, 0], [-0.15, 0.05, z]))
      scene.add(buildIsoArrow3D([1.3, 0.05, z], [3.0, 0.05, 0.1], 0x2b7a46))
    }

    const pkts = [0, 1, 2].map(() => {
      const p = buildIsoPacket3D("envelope")
      scene.add(p)
      return p
    })

    return {
      update(t: number, atk: boolean) {
        const zs = [-1.7, 0.1, 1.9]
        w2.rotation.z = atk ? 0.28 : 0
        pkts.forEach((p, i) => {
          const z = zs[i]
          p.visible = !(atk && i === 1)
          const u = safeFract(t * 0.34 + i / 3)
          p.position.set(-2.9 + u * 6.5, 0.52 + Math.sin(u * Math.PI) * 0.15, u < 0.5 ? (u / 0.5) * z : z * (1 - (u - 0.5) / 0.5))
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
      banner="ORCHESTRATOR · PARALLEL ISOLATED SUBAGENTS"
      narrative={
        attackMode
          ? { step: "ISOLATED", text: "Worker #2 stalled inside its branched workspace — other workers finish cleanly without corruption.", tone: "danger" }
          : { step: "FAN-OUT", text: "Orchestrator dispatches independent briefs in parallel and merges concise verified summaries.", tone: "safe" }
      }
      buildScene={buildScene}
      ariaLabel="3D Hierarchical Agent Orchestrator Diorama"
    />
  )
}

/** Page 4 §2: Plan–Execute Model Tiering */
export function AgentPlanExecute3D({ time, attackMode }: Agent3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "plan", text: "Strong Planner", pos: [-3.4, 0.72, 0], icon: "key", variant: "accent" },
      { id: "exec", text: "Fast Executor", pos: [0.2, -0.35, 0], icon: "bolt", variant: "safe" },
      { id: "chk", text: attackMode ? "ESCALATE BACK!" : "Verify Tests", pos: [3.6, -0.35, 0], icon: attackMode ? "alert" : "shield", variant: attackMode ? "danger" : "safe" },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const planner = buildIsoBlockCube3D(0xec8b53)
    planner.position.set(-3.4, 0, 0)
    const executor = buildIsoHubTile3D({ color: 0xefe8da, accentColor: 0x66c282, emblem: "bolt" })
    executor.position.set(0.2, 0, 0)
    const chk = buildIsoShield3D({ color: 0x4a8fe7, accentColor: 0xfffdf9 })
    chk.position.set(3.6, 0, 0)
    scene.add(planner, executor, chk)

    scene.add(buildIsoArrow3D([-2.7, 0.05, 0], [-0.55, 0.05, 0]))
    scene.add(buildIsoArrow3D([0.95, 0.05, 0], [2.85, 0.05, 0], 0x2b7a46))

    const p = buildIsoPacket3D("envelope")
    scene.add(p)

    return {
      update(t: number, atk: boolean) {
        const u = safeFract(t * 0.35)
        const x = atk && u > 0.5 ? 3.2 - ((u - 0.5) / 0.5) * 6.4 : -3.2 + u * 6.4
        p.position.set(x, 0.56 + Math.sin(u * Math.PI) * 0.25, atk && u > 0.5 ? 0.65 : 0)
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={270}
      frustumSize={6.6}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="PLAN–EXECUTE · TIERED MODEL ESCALATION"
      narrative={
        attackMode
          ? { step: "HAND-BACK", text: "Execution failed verification twice — control automatically escalates back to the Strong Planner.", tone: "danger" }
          : { step: "TIERED", text: "Strong Planner drafts checklist once; Fast Executor executes cheaply at high speed.", tone: "safe" }
      }
      buildScene={buildScene}
      ariaLabel="3D Plan-Execute Model Tiering Diorama"
    />
  )
}

/** Page 4 §5: Observability Traces, Eval Judge & Budget Circuit Breaker */
export function AgentEvalGuard3D({ time, attackMode }: Agent3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "run", text: "Agent Trace", pos: [-3.6, -0.35, 0], icon: "network" },
      { id: "eval", text: attackMode ? "BUDGET TRIPPED" : "Eval & Budget", pos: [0, 0.85, 0], icon: attackMode ? "alert" : "shield", variant: attackMode ? "danger" : "accent" },
      { id: "ship", text: "Ship / Report", pos: [3.6, -0.35, 0], icon: "globe", variant: "safe" },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const run = buildIsoServerCluster3D(false)
    run.group.position.set(-3.6, 0, 0)
    const guard = buildIsoShield3D({ color: 0xec8b53, accentColor: 0xfffdf9 })
    guard.position.set(0, 0, 0)
    const ship = buildIsoBlockCube3D(0x66c282)
    ship.position.set(3.6, 0, 0)
    scene.add(run.group, guard, ship)
    scene.add(buildIsoArrow3D([-2.8, 0.05, 0], [-0.75, 0.05, 0]))
    scene.add(buildIsoArrow3D([0.75, 0.05, 0], [2.9, 0.05, 0], 0x2b7a46))

    const p = buildIsoPacket3D("coin")
    scene.add(p)

    return {
      update(t: number, atk: boolean) {
        const u = safeFract(t * 0.34)
        p.position.set(atk ? Math.min(-0.35, -3.2 + u * 6.4) : -3.2 + u * 6.4, 0.56 + Math.sin(u * Math.PI) * 0.16, 0)
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={270}
      frustumSize={6.6}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="OBSERVABILITY · EVAL JUDGE & CIRCUIT BREAKER"
      narrative={
        attackMode
          ? { step: "STOPPED", text: "Spend ceiling / eval threshold tripped! Circuit breaker halts runaway execution cleanly.", tone: "danger" }
          : { step: "AUDITED", text: "Every tool span, latency metric, and eval score passes audit before shipping output.", tone: "safe" }
      }
      buildScene={buildScene}
      ariaLabel="3D Agent Eval and Budget Guard Diorama"
    />
  )
}
