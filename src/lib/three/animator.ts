import * as THREE from "three"
import type { FailureMode } from "@/types/machine"
import type { MovingPartsState } from "./types"
import { updateFluidWindWaves } from "./components/wind-waves"
import { updateAcousticSoundWaves } from "./components/sound-waves"
import { updateFailureVfx } from "./components/failure-vfx"
import { applyMachineInputVisuals } from "./input-visuals"

export interface AnimationTickParams {
  scene: THREE.Scene
  parts: MovingPartsState
  machineId: string
  inputs: Record<string, number>
  dt: number
  now: number
  elapsed: number
  rotSpeed: number
  crankAngle: number
  inputFactor: number
  isBroken: boolean
  isExploded?: boolean
  failureMode?: FailureMode | null
  highlightedPartId: string | null
}

export function stepMechanismAnimation({
  scene,
  parts,
  machineId,
  inputs,
  dt,
  now,
  elapsed,
  rotSpeed,
  crankAngle,
  inputFactor,
  isBroken,
  isExploded = false,
  failureMode,
  highlightedPartId,
}: AnimationTickParams) {
  parts.rotorsZ.forEach((r) => (r.rotation.z = -rotSpeed))
  parts.rotorsX.forEach((r) => (r.rotation.x = -rotSpeed * 1.4))
  parts.rotorsY.forEach((r) => (r.rotation.y = -rotSpeed))
  parts.contraRotorsZ.forEach((r) => (r.rotation.z = rotSpeed * 1.65))
  parts.orbitingUprightZ.forEach((o) => (o.rotation.z = rotSpeed))
  parts.camRingsZ.forEach((c) => (c.rotation.z = rotSpeed * 0.125))

  parts.pistons.forEach((p) => {
    const pistonAngle = crankAngle + p.angleOffset
    const firingAngle = ((crankAngle + (p.cylIdx * Math.PI * 4) / 9) % (Math.PI * 4) + Math.PI * 4) % (Math.PI * 4)
    p.mesh.position.y = p.basePos.y + Math.cos(pistonAngle) * 0.14
    const head = parts.cylinderHeads[p.cylIdx]
    if (head) {
      const mat = head.material as THREE.MeshLambertMaterial
      const firing = firingAngle <= 1.35 && !isBroken
      mat.emissive.setHex(firing ? 0xec8b53 : 0x000000)
      mat.emissiveIntensity = firing ? Math.sin((firingAngle / 1.35) * Math.PI) * 1.5 : 0
    }
  })

  const masterRodGroup = parts.masterRodGroup
  if (masterRodGroup && parts.connectingRods.length && !isExploded) {
    masterRodGroup.updateWorldMatrix(true, true)
    for (const rod of parts.connectingRods) {
      const pistonWorld = rod.piston.getWorldPosition(new THREE.Vector3())
      const pistonLocal = masterRodGroup.worldToLocal(pistonWorld)
      const link = new THREE.Vector2(
        pistonLocal.x - rod.pivot.x,
        pistonLocal.y - rod.pivot.y
      )

      rod.mesh.position.copy(rod.pivot)
      rod.mesh.rotation.z = Math.atan2(link.y, link.x) - Math.PI / 2
      rod.mesh.scale.y = Math.max(0.01, link.length())
    }
  }

  parts.rockerArms.forEach((rk) => {
    const deg = ((((crankAngle + (rk.cylIdx * Math.PI * 4) / 9) * 180) / Math.PI) % 720 + 720) % 720
    const inLift = deg >= 700 || deg <= 220 ? 0.18 : 0
    const exLift = deg >= 480 && deg <= 710 ? 0.18 : 0
    rk.rockerIntake.rotation.x = inLift
    rk.rockerExhaust.rotation.x = exLift
    rk.springIntake.scale.y = 1 - inLift * 1.5
    rk.springExhaust.scale.y = 1 - exLift * 1.5
  })

  const sparkShift = (inputs["sparkAdv"] ?? 24) - 24
  parts.sparkFlashes.forEach((s) => {
    const deg = ((((crankAngle + (s.cylIdx * Math.PI * 4) / 9) * 180) / Math.PI) % 720 + 720) % 720
    const startDeg = 692 - sparkShift
    const endDeg = 706 - sparkShift
    s.mesh.visible = deg >= startDeg && deg <= endDeg && !isBroken
  })
  parts.combustionKernels.forEach((f) => {
    const deg = ((((crankAngle + (f.cylIdx * Math.PI * 4) / 9) * 180) / Math.PI) % 720 + 720) % 720
    f.mesh.visible = deg >= 0 && deg <= 125 && !isBroken
  })

  parts.flameRings.forEach((ring, idx) => {
    ring.visible = !isBroken && !isExploded
    if (!ring.visible) return
    const flicker = 0.88 + 0.18 * Math.sin(now * 0.022 + idx * 1.9)
    ring.scale.set(
      ring.userData.baseScaleX ? ring.userData.baseScaleX * (0.94 + 0.1 * Math.cos(now * 0.018 + idx)) : 1,
      ring.userData.baseScaleY ? ring.userData.baseScaleY * flicker : 1,
      ring.userData.baseScaleZ ?? (0.92 + 0.14 * Math.sin(now * 0.02))
    )
  })
  updateFluidWindWaves(parts.windWaves, elapsed, inputFactor, !isBroken && !isExploded)
  updateAcousticSoundWaves(parts.soundWaves, elapsed, inputFactor, !isBroken && !isExploded)
  parts.droplets.forEach((d) => {
    d.mesh.visible = !isBroken && !isExploded
    if (!d.mesh.visible) return
    d.mesh.position.y = d.basePos.y - ((elapsed * 0.65 + d.phase) % 1) * d.fallDist
  })
  parts.algoNodes.forEach((n) => {
    n.mesh.scale.y = 0.75 + (0.5 + 0.5 * Math.sin(elapsed * 3.0 - n.idx * 0.55)) * 0.75
  })
  parts.algoPointers.forEach((pt) => {
    if (pt.role === "left") pt.mesh.position.x = pt.baseX + Math.sin(elapsed * 1.8) * 0.55
    if (pt.role === "right") pt.mesh.position.x = pt.baseX - Math.sin(elapsed * 1.8) * 0.55
  })

  const pulse = 0.5 + 0.5 * Math.sin(now * 0.007)
  Object.entries(parts.highlightGroups).forEach(([key, objs]) => {
    const active = key === highlightedPartId
    objs.forEach((obj) => {
      obj.traverse((child) => {
        if (!(child instanceof THREE.Mesh) || parts.cylinderHeads.includes(child)) return
        const mats = Array.isArray(child.material) ? child.material : [child.material]
        for (const mat of mats) {
          if (
            mat instanceof THREE.MeshLambertMaterial ||
            mat instanceof THREE.MeshStandardMaterial ||
            mat instanceof THREE.MeshPhysicalMaterial
          ) {
            mat.emissive.setHex(active ? 0xec8b53 : 0x000000)
            mat.emissiveIntensity = active ? 0.35 + pulse * 0.5 : 0
          }
        }
      })
    })
  })

  applyMachineInputVisuals({
    machineId,
    parts,
    inputs,
    elapsed,
    dt,
    isBroken,
    isExploded,
    highlightedPartId,
  })

  updateFailureVfx(parts, dt, isBroken, failureMode)
  scene.position.set(
    isBroken ? (Math.random() - 0.5) * 0.028 : 0,
    isBroken ? (Math.random() - 0.5) * 0.028 : 0,
    0
  )
}
