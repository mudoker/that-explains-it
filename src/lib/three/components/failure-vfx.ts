import * as THREE from "three"
import type { FailureMode } from "@/types/machine"
import type { FailureParticle, MovingPartsState } from "../types"

export function createFireSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext("2d")
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128)
    // Outer soft crimson-orange flame halo (shifted slightly upward for teardrop tongue)
    const outer = ctx.createRadialGradient(64, 72, 6, 64, 62, 58)
    outer.addColorStop(0.0, "rgba(255, 251, 235, 1.0)")
    outer.addColorStop(0.22, "rgba(254, 240, 138, 0.95)")
    outer.addColorStop(0.48, "rgba(249, 115, 22, 0.78)")
    outer.addColorStop(0.76, "rgba(220, 38, 38, 0.35)")
    outer.addColorStop(1.0, "rgba(185, 28, 28, 0.0)")
    ctx.fillStyle = outer
    ctx.beginPath()
    ctx.ellipse(64, 66, 42, 56, 0, 0, Math.PI * 2)
    ctx.fill()

    // Upper flickering flame tip
    const tip = ctx.createRadialGradient(64, 34, 2, 64, 38, 28)
    tip.addColorStop(0.0, "rgba(253, 186, 116, 0.85)")
    tip.addColorStop(0.55, "rgba(234, 88, 12, 0.45)")
    tip.addColorStop(1.0, "rgba(220, 38, 38, 0.0)")
    ctx.fillStyle = tip
    ctx.fillRect(0, 0, 128, 128)
  }
  return new THREE.CanvasTexture(canvas)
}

function createSmokeSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext("2d")
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128)
    const puffs: [number, number, number][] = [
      [64, 64, 48],
      [46, 56, 34],
      [82, 58, 34],
      [58, 78, 34],
      [74, 46, 30],
    ]
    for (const [x, y, r] of puffs) {
      const g = ctx.createRadialGradient(x, y, 4, x, y, r)
      g.addColorStop(0.0, "rgba(255, 255, 255, 0.55)")
      g.addColorStop(0.55, "rgba(255, 255, 255, 0.25)")
      g.addColorStop(1.0, "rgba(255, 255, 255, 0.0)")
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  return new THREE.CanvasTexture(canvas)
}

function createSparkSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext("2d")
  if (ctx) {
    ctx.clearRect(0, 0, 64, 64)
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 28)
    g.addColorStop(0.0, "rgba(255, 255, 255, 1.0)")
    g.addColorStop(0.32, "rgba(254, 240, 138, 0.95)")
    g.addColorStop(0.68, "rgba(249, 115, 22, 0.45)")
    g.addColorStop(1.0, "rgba(249, 115, 22, 0.0)")
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 64, 64)
  }
  return new THREE.CanvasTexture(canvas)
}

/**
 * Reusable Multi-Effect Catastrophic Failure VFX system (Soft Glowing Sprites!):
 * - Flickering incandescent fire tongues (AdditiveBlending, white-hot core -> orange -> crimson)
 * - Soft billowy rising charcoal smoke clouds (or sinking cold frost mist on freeze faults)
 * - Glowing ballistic sparks with gravity
 */
export function attachFailureVfx(
  scene: THREE.Scene,
  partsState: MovingPartsState,
  epicenter: THREE.Vector3
) {
  partsState.failureEpicenter.copy(epicenter)

  const fireTex = createFireSpriteTexture()
  const smokeTex = createSmokeSpriteTexture()
  const sparkTex = createSparkSpriteTexture()

  const addParticle = (kind: FailureParticle["kind"], idx: number) => {
    const mat =
      kind === "fire"
        ? new THREE.SpriteMaterial({
            map: fireTex,
            color: 0xffffff,
            transparent: true,
            opacity: 0,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        : kind === "smoke"
          ? new THREE.SpriteMaterial({
              map: smokeTex,
              color: 0x333740,
              transparent: true,
              opacity: 0,
              depthWrite: false,
            })
          : new THREE.SpriteMaterial({
              map: sparkTex,
              color: 0xfef08a,
              transparent: true,
              opacity: 0,
              blending: THREE.AdditiveBlending,
              depthWrite: false,
            })

    const sprite = new THREE.Sprite(mat)
    sprite.visible = false
    sprite.raycast = () => {}
    scene.add(sprite)

    partsState.failureParticles.push({
      mesh: sprite,
      origin: epicenter.clone(),
      velocity: new THREE.Vector3(),
      life: (idx * 0.13) % 1.0,
      maxLife: kind === "smoke" ? 1.85 : kind === "fire" ? 0.62 : 0.78,
      seed: idx * 2.17,
      kind,
    })
  }

  for (let i = 0; i < 16; i++) addParticle("smoke", i)
  for (let i = 0; i < 18; i++) addParticle("fire", i)
  for (let i = 0; i < 14; i++) addParticle("spark", i)
}

export function updateFailureVfx(
  partsState: MovingPartsState,
  dt: number,
  isBroken: boolean,
  failureMode?: FailureMode | null
) {
  const isMist = failureMode?.effect === "mist"
  const activeOrigin = failureMode?.origin
    ? new THREE.Vector3(...failureMode.origin)
    : partsState.failureEpicenter

  for (const frost of partsState.frostMeshes) {
    frost.visible = isBroken && (isMist || !failureMode)
  }

  for (const bp of partsState.brokenTiltParts) {
    const target = isBroken && !isMist ? bp.brokenRot : bp.baseRot
    bp.obj.rotation.x = THREE.MathUtils.lerp(bp.obj.rotation.x, target.x, 0.14)
    bp.obj.rotation.y = THREE.MathUtils.lerp(bp.obj.rotation.y, target.y, 0.14)
    bp.obj.rotation.z = THREE.MathUtils.lerp(bp.obj.rotation.z, target.z, 0.14)
  }

  for (const p of partsState.failureParticles) {
    const showParticle = isBroken && (!isMist || p.kind === "smoke")
    p.mesh.visible = showParticle
    if (!showParticle) continue

    const mat = p.mesh.material
    if (p.kind === "smoke") {
      mat.color.setHex(isMist ? 0xdbeafe : 0x333740)
    }

    p.life += dt / p.maxLife
    if (p.life >= 1) {
      p.life = 0
      const spread = p.kind === "fire" ? 0.18 : 0.28
      p.mesh.position.copy(activeOrigin).add(
        new THREE.Vector3(
          (Math.random() - 0.5) * spread,
          (Math.random() - 0.5) * 0.12,
          (Math.random() - 0.5) * spread
        )
      )
      if (p.kind === "smoke") {
        p.velocity.set(
          (Math.random() - 0.5) * 0.36,
          isMist ? -0.35 - Math.random() * 0.22 : 0.85 + Math.random() * 0.55,
          (Math.random() - 0.5) * 0.36
        )
      } else if (p.kind === "fire") {
        p.velocity.set(
          (Math.random() - 0.5) * 0.24,
          0.78 + Math.random() * 0.55,
          (Math.random() - 0.5) * 0.24
        )
      } else {
        p.velocity.set((Math.random() - 0.5) * 3.2, 1.3 + Math.random() * 2.1, (Math.random() - 0.5) * 3.2)
      }
    }

    p.mesh.position.addScaledVector(p.velocity, dt)
    if (p.kind === "fire") {
      // Turbulent lateral flame lick sway
      p.mesh.position.x += Math.sin(p.life * 11 + p.seed) * 0.008
      p.mesh.position.z += Math.cos(p.life * 9 + p.seed) * 0.008
      const sx = (0.36 + Math.sin(p.life * Math.PI) * 0.22) * (1 - p.life * 0.45)
      const sy = sx * (1.35 + p.life * 0.55)
      p.mesh.scale.set(sx, sy, 1)
      mat.opacity = Math.sin(p.life * Math.PI) * 0.92
      // Color temperature shift: white-yellow -> vivid orange -> deep crimson ember
      mat.color.setHex(p.life < 0.28 ? 0xfffbeb : p.life < 0.65 ? 0xff9238 : 0xe03e2d)
    } else if (p.kind === "smoke") {
      const s = 0.38 + p.life * 0.95
      p.mesh.scale.set(s, s, 1)
      mat.opacity = Math.sin(p.life * Math.PI) * (isMist ? 0.55 : 0.62)
    } else {
      p.velocity.y -= 5.6 * dt
      const s = 0.13 * (1 - p.life * 0.6)
      p.mesh.scale.set(s, s, 1)
      mat.opacity = 1 - p.life
    }
  }
}
