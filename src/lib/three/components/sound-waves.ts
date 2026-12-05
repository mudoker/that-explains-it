import * as THREE from "three"
import type { MovingPartsState, SoundWaveRing } from "../types"

export interface SoundWaveOptions {
  origin: THREE.Vector3
  direction: THREE.Vector3
  count: number
  maxDist: number
  baseRadius: number
  maxScale: number
  colorHex: number
  speed?: number
  tubeRadius?: number
}

/**
 * Reusable Concentric Acoustic Sound Wavefront Rings (for speakers, transducers, sonar).
 * Rings expand smoothly outward along the propagation axis and fade cleanly to zero.
 */
export function buildAcousticSoundWaves(
  parent: THREE.Object3D,
  partsState: MovingPartsState,
  opts: SoundWaveOptions
) {
  const dir = opts.direction.clone().normalize()
  const group = new THREE.Group()
  group.userData.frameEffect = true
  group.position.copy(opts.origin)
  // Align local +Z along the sound propagation direction
  group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir)
  parent.add(group)

  const geo = new THREE.TorusGeometry(opts.baseRadius, opts.tubeRadius ?? 0.016, 8, 36)
  const speed = opts.speed ?? 0.95

  for (let i = 0; i < opts.count; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: opts.colorHex,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.raycast = () => {}
    group.add(mesh)

    const ring: SoundWaveRing = {
      mesh,
      phase: i / opts.count,
      speed,
      maxDist: opts.maxDist,
      maxScale: opts.maxScale,
    }
    partsState.soundWaves.push(ring)
  }
}

export function updateAcousticSoundWaves(
  soundWaves: SoundWaveRing[],
  elapsedSec: number,
  intensityMultiplier: number,
  visible = true
) {
  const rate = Math.max(0.35, intensityMultiplier)
  for (const w of soundWaves) {
    w.mesh.visible = visible
    if (!visible) continue

    const t = (elapsedSec * w.speed * rate + w.phase) % 1.0
    w.mesh.position.z = t * w.maxDist
    const scale = 0.55 + t * (w.maxScale - 0.55)
    w.mesh.scale.set(scale, scale, 1)

    const mat = w.mesh.material as THREE.MeshBasicMaterial
    // Fade in smoothly right off the cone, peak mid-air, dissolve softly at maxDist
    mat.opacity = Math.sin(t * Math.PI) * 0.72 * (1 - t * 0.25)
  }
}
