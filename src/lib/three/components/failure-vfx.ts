import * as THREE from "three"
import type { FailureParticle, MovingPartsState } from "../types"

/**
 * Reusable Multi-Effect Catastrophic Failure VFX system:
 * - Buoyant rising dark charcoal smoke clouds
 * - Flickering orange/crimson fire flames
 * - Ballistic electrical/metallic sparks
 */
export function attachFailureVfx(
  scene: THREE.Scene,
  partsState: MovingPartsState,
  epicenter: THREE.Vector3
) {
  partsState.failureEpicenter.copy(epicenter)

  const smokeGeo = new THREE.IcosahedronGeometry(0.16, 1)
  const fireGeo = new THREE.ConeGeometry(0.11, 0.34, 7)
  const sparkGeo = new THREE.BoxGeometry(0.035, 0.035, 0.14)

  const addParticle = (kind: FailureParticle["kind"], idx: number) => {
    let mat: THREE.MeshBasicMaterial
    let geo: THREE.BufferGeometry
    if (kind === "smoke") {
      mat = new THREE.MeshBasicMaterial({ color: 0x3b3f48, transparent: true, opacity: 0.0, depthWrite: false })
      geo = smokeGeo
    } else if (kind === "fire") {
      mat = new THREE.MeshBasicMaterial({
        color: idx % 2 === 0 ? 0xff6b2b : 0xffb732,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
      })
      geo = fireGeo
    } else {
      mat = new THREE.MeshBasicMaterial({
        color: idx % 2 === 0 ? 0x38bdf8 : 0xfef08a,
        transparent: true,
        opacity: 0.0,
      })
      geo = sparkGeo
    }

    const mesh = new THREE.Mesh(geo, mat)
    mesh.visible = false
    mesh.raycast = () => {}
    scene.add(mesh)

    partsState.failureParticles.push({
      mesh,
      origin: epicenter.clone(),
      velocity: new THREE.Vector3(),
      life: (idx * 0.19) % 1.0,
      maxLife: kind === "smoke" ? 1.8 : kind === "fire" ? 0.55 : 0.75,
      kind,
    })
  }

  for (let i = 0; i < 14; i++) addParticle("smoke", i)
  for (let i = 0; i < 10; i++) addParticle("fire", i)
  for (let i = 0; i < 14; i++) addParticle("spark", i)
}

export function updateFailureVfx(partsState: MovingPartsState, dt: number, isBroken: boolean) {
  // Toggle icy frost crystals on failure (e.g. AC evaporator freeze-up)
  for (const frost of partsState.frostMeshes) {
    frost.visible = isBroken
  }

  // Physically tilt/break fractured parts when broken
  for (const bp of partsState.brokenTiltParts) {
    const target = isBroken ? bp.brokenRot : bp.baseRot
    bp.obj.rotation.x = THREE.MathUtils.lerp(bp.obj.rotation.x, target.x, 0.14)
    bp.obj.rotation.y = THREE.MathUtils.lerp(bp.obj.rotation.y, target.y, 0.14)
    bp.obj.rotation.z = THREE.MathUtils.lerp(bp.obj.rotation.z, target.z, 0.14)
  }

  for (const p of partsState.failureParticles) {
    p.mesh.visible = isBroken
    if (!isBroken) continue

    p.life += dt / p.maxLife
    if (p.life >= 1) {
      p.life = 0
      p.mesh.position.copy(p.origin).add(
        new THREE.Vector3(
          (Math.random() - 0.5) * 0.28,
          (Math.random() - 0.5) * 0.15,
          (Math.random() - 0.5) * 0.28
        )
      )
      if (p.kind === "smoke") {
        p.velocity.set((Math.random() - 0.5) * 0.35, 0.85 + Math.random() * 0.55, (Math.random() - 0.5) * 0.35)
      } else if (p.kind === "fire") {
        p.velocity.set((Math.random() - 0.5) * 0.25, 0.65 + Math.random() * 0.45, (Math.random() - 0.5) * 0.25)
      } else {
        p.velocity.set((Math.random() - 0.5) * 3.4, 1.2 + Math.random() * 2.2, (Math.random() - 0.5) * 3.4)
      }
    }

    p.mesh.position.addScaledVector(p.velocity, dt)
    if (p.kind === "spark") {
      p.velocity.y -= 5.8 * dt // ballistic gravity
      p.mesh.lookAt(p.mesh.position.clone().add(p.velocity))
    }

    const mat = p.mesh.material as THREE.MeshBasicMaterial
    if (p.kind === "smoke") {
      const s = 0.6 + p.life * 2.2
      p.mesh.scale.set(s, s, s)
      mat.opacity = Math.sin(p.life * Math.PI) * 0.52
    } else if (p.kind === "fire") {
      const s = 1.25 - p.life * 0.85
      p.mesh.scale.set(s, s * 1.4, s)
      mat.opacity = (1 - p.life) * 0.92
    } else {
      mat.opacity = 1 - p.life
    }
  }
}
