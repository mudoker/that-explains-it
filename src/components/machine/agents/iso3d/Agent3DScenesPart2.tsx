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

/** Page 3 §1: MCP Hub replacing M×N glue with M+N JSON-RPC adapters */
export function AgentMcpHub3D({ time, attackMode }: Agent3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "host", text: "Host Agent", pos: [-3.8, -0.35, 0], icon: "person" },
      { id: "hub", text: "MCP Client (RPC)", pos: [-0.6, 0.72, 0], icon: "network", variant: "accent" },
      { id: "gh", text: "GitHub MCP", pos: [3.2, -0.35, -1.7], icon: "globe", variant: "safe" },
      { id: "db", text: attackMode ? "BLOCKED DROP!" : "Postgres MCP", pos: [3.2, -0.35, 0.1], icon: attackMode ? "alert" : "block", variant: attackMode ? "danger" : "safe" },
      { id: "fs", text: "Filesystem MCP", pos: [3.2, -0.35, 1.9], icon: "key", variant: "safe" },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const host = buildIsoPerson3D({ tunicColor: 0x1f9e92, discColor: 0x4cc6b8 })
    host.group.position.set(-3.8, 0, 0)
    const hub = buildIsoHubTile3D({ color: 0xefe8da, accentColor: 0xec8b53, emblem: "network" })
    hub.position.set(-0.6, 0, 0)
    const gh = buildIsoBlockCube3D(0x4a8fe7)
    gh.position.set(3.2, 0, -1.7)
    const db = buildIsoServerCluster3D(false)
    db.group.position.set(3.2, 0, 0.1)
    const fs = buildIsoBlockCube3D(0x66c282)
    fs.position.set(3.2, 0, 1.9)
    scene.add(host.group, hub, gh, db.group, fs)

    scene.add(buildIsoArrow3D([-3.1, 0.05, 0], [-1.35, 0.05, 0]))
    for (const z of [-1.7, 0.1, 1.9]) {
      scene.add(buildIsoArrow3D([0.15, 0.05, 0], [2.45, 0.05, z], 0x2b7a46))
    }

    const pkt = buildIsoPacket3D("envelope")
    const blk = buildIsoPacket3D("conflict")
    scene.add(pkt, blk)

    return {
      update(t: number, atk: boolean) {
        const zs = [-1.7, 0.1, 1.9]
        const z = zs[Math.floor(safeFract(t * 0.25) * 3)]
        const u = safeFract(t * 0.75)
        pkt.position.set(-3.2 + u * 5.8, 0.52 + Math.sin(u * Math.PI) * 0.18, u < 0.45 ? 0 : ((u - 0.45) / 0.55) * z)
        blk.visible = atk
        if (atk) blk.position.set(2.2, 0.85 + Math.sin(t * 6) * 0.08, 0.1)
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
      banner="MODEL CONTEXT PROTOCOL · M×N → M+N"
      narrative={
        attackMode
          ? { step: "DENIED", text: "Unauthorized destructive SQL tool call blocked by scoped OAuth permissions!", tone: "danger" }
          : { step: "MCP BUS", text: "One MCP Client speaks JSON-RPC 2.0 uniformly to GitHub, Postgres, and Filesystem servers.", tone: "safe" }
      }
      buildScene={buildScene}
      ariaLabel="3D MCP Hub Diorama"
    />
  )
}

/** Page 3 §3: MCP Tool Lifecycle (initialize → list → call → result) */
export function AgentToolLifecycle3D({ time, attackMode }: Agent3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "init", text: "1. initialize", pos: [-3.6, -0.35, 0], icon: "key" },
      { id: "list", text: "2. tools/list", pos: [-1.2, -0.35, 0], icon: "network" },
      { id: "call", text: "3. tools/call", pos: [1.2, 0.72, 0], icon: "bolt", variant: "accent" },
      { id: "res", text: attackMode ? "4. isError!" : "4. result", pos: [3.6, -0.35, 0], icon: attackMode ? "alert" : "shield", variant: attackMode ? "danger" : "safe" },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const xs = [-3.6, -1.2, 1.2, 3.6]
    const cols = [0x4a8fe7, 0x52c7bb, 0xec8b53, 0x66c282]
    xs.forEach((x, i) => {
      const b = buildIsoBlockCube3D(cols[i])
      b.position.set(x, 0, 0)
      scene.add(b)
      if (i < xs.length - 1) scene.add(buildIsoArrow3D([x + 0.6, 0.05, 0], [xs[i + 1] - 0.6, 0.05, 0]))
    })
    const pkt = buildIsoPacket3D("coin")
    scene.add(pkt)

    return {
      update(t: number) {
        const u = safeFract(t * 0.36)
        pkt.position.set(-3.6 + u * 7.2, 0.85 + Math.sin(u * Math.PI * 3) * 0.14, 0)
      },
    }
  }, [])

  return (
    <Iso3DStage
      height={265}
      frustumSize={6.6}
      time={time}
      attackMode={attackMode}
      labels={labels}
      banner="JSON-RPC 2.0 · MCP SESSION LIFECYCLE"
      narrative={
        attackMode
          ? { step: "isError: true", text: "Structured error message returns actionable recovery hint directly into the agent loop.", tone: "danger" }
          : { step: "TYPED RPC", text: "Capabilities negotiated once; tool schemas validated strictly on every invocation.", tone: "safe" }
      }
      buildScene={buildScene}
      ariaLabel="3D MCP Tool Lifecycle Diorama"
    />
  )
}

/** Page 3 §5: Sandbox & Approval Gate defeating indirect prompt injection */
export function AgentSandbox3D({ time, attackMode }: Agent3DProps) {
  const labels = React.useMemo<Iso3DLabelSpec[]>(
    () => [
      { id: "doc", text: attackMode ? "Malicious Doc!" : "External Doc", pos: [-3.6, -0.35, 0], icon: attackMode ? "alert" : "globe", variant: attackMode ? "danger" : "default" },
      { id: "gate", text: "Sandbox & Gate", pos: [0, 0.85, 0], icon: "shield", variant: "accent" },
      { id: "safe", text: "Safe Exec", pos: [3.6, -0.35, 0], icon: "key", variant: "safe" },
    ],
    [attackMode]
  )

  const buildScene = React.useCallback((scene: THREE.Scene) => {
    const doc = buildIsoBlockCube3D(0x4a8fe7)
    doc.position.set(-3.6, 0, 0)
    const gate = buildIsoShield3D({ color: 0xec8b53, accentColor: 0xfffdf9 })
    gate.position.set(0, 0, 0)
    const exec = buildIsoServerCluster3D(false)
    exec.group.position.set(3.6, 0, 0)
    scene.add(doc, gate, exec.group)
    scene.add(buildIsoArrow3D([-2.9, 0.05, 0], [-0.75, 0.05, 0]))
    scene.add(buildIsoArrow3D([0.75, 0.05, 0], [2.8, 0.05, 0], 0x2b7a46))

    const safePkt = buildIsoPacket3D("envelope")
    const atkPkt = buildIsoPacket3D("conflict")
    scene.add(safePkt, atkPkt)

    return {
      update(t: number, atk: boolean) {
        safePkt.visible = !atk
        atkPkt.visible = atk
        if (!atk) {
          const u = safeFract(t * 0.32)
          safePkt.position.set(-3.2 + u * 6.4, 0.55 + Math.sin(u * Math.PI) * 0.16, 0)
        } else {
          const v = safeFract(t * 0.5)
          atkPkt.position.set(-3.2 + v * 2.6, 0.58 + Math.sin(v * Math.PI) * 0.22, 0)
        }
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
      banner="SANDBOX & APPROVAL GATE · INJECTION DEFENSE"
      narrative={
        attackMode
          ? { step: "CONTAINED", text: "Indirect prompt injection tries to exfiltrate secrets — Sandbox & Approval Gate block outbound call!", tone: "danger" }
          : { step: "ISOLATED", text: "Least-privilege container boundaries ensure untrusted docs remain inert data.", tone: "safe" }
      }
      buildScene={buildScene}
      ariaLabel="3D Agent Sandbox and Prompt Injection Defense Diorama"
    />
  )
}
