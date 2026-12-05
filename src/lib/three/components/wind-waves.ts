import * as THREE from "three"
import type { MovingPartsState, WindWaveStrip } from "../types"

export interface WindWaveOptions {
  count: number
  length: number
  width: number
  colorHex: number
  opacity?: number
  origin: THREE.Vector3
  direction?: THREE.Vector3
  spread?: THREE.Vector3
  spreadY?: number
  spreadZ?: number
  amplitude?: number
  wavelength?: number
  speed?: number
}

/**
 * Generates a proper grayscale alphaMap texture (solid #000000 background so Three.js
 * alphaMap luminance channel fades 100% smoothly to invisible at all 4 edges!)
 * with a wispy traveling wind-gust streak profile.
 */
function createWindGustAlphaTexture(seed: number): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = 256
  canvas.height = 32
  const ctx = canvas.getContext("2d")
  if (ctx) {
    // Solid black base = 0% alpha everywhere outside the wispy streak
    ctx.fillStyle = "#000000"
    ctx.fillRect(0, 0, 256, 32)

    // Draw 2 staggered feathered gust pulses along the horizontal U axis
    for (let g = 0; g < 2; g++) {
      const cx = ((g * 128 + seed * 47) % 256)
      const gradX = ctx.createLinearGradient(cx - 58, 0, cx + 58, 0)
      gradX.addColorStop(0.0, "rgba(255,255,255,0.0)")
      gradX.addColorStop(0.25, "rgba(255,255,255,0.55)")
      gradX.addColorStop(0.55, "rgba(255,255,255,1.0)")
      gradX.addColorStop(0.85, "rgba(255,255,255,0.45)")
      gradX.addColorStop(1.0, "rgba(255,255,255,0.0)")
      ctx.fillStyle = gradX
      ctx.fillRect(cx - 58, 4, 116, 24)
    }

    // Soft vertical edge feathering (top & bottom fade cleanly to black)
    const maskY = ctx.createLinearGradient(0, 0, 0, 32)
    maskY.addColorStop(0.0, "rgba(0,0,0,1.0)")
    maskY.addColorStop(0.28, "rgba(0,0,0,0.0)")
    maskY.addColorStop(0.72, "rgba(0,0,0,0.0)")
    maskY.addColorStop(1.0, "rgba(0,0,0,1.0)")
    ctx.fillStyle = maskY
    ctx.fillRect(0, 0, 256, 32)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  return tex
}

/**
 * Builds silky, needle-tapered, 3D swirling aerodynamic wind wisps that flow
 * along any arbitrary 3D direction vector with traveling gust pulses.
 */
export function buildFluidWindWaves(
  parent: THREE.Object3D,
  partsState: MovingPartsState,
  opts: WindWaveOptions
) {
  const segsLen = 32
  const amp = opts.amplitude ?? 0.085
  const wl = opts.wavelength ?? 1.15
  const speed = opts.speed ?? 3.2
  const dir = (opts.direction ?? new THREE.Vector3(0, 0, -1)).clone().normalize()

  const flowGroup = new THREE.Group()
  flowGroup.userData.frameEffect = true
  flowGroup.position.copy(opts.origin)
  flowGroup.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir)
  parent.add(flowGroup)

  const spreadY = opts.spread?.y ?? opts.spreadY ?? 0.35
  const spreadZ = opts.spread?.z ?? opts.spreadZ ?? 0.35

  for (let i = 0; i < opts.count; i++) {
    const frac = opts.count > 1 ? i / (opts.count - 1) - 0.5 : 0
    const wispLen = opts.length * (0.82 + (i % 3) * 0.14)
    const wispW = opts.width * (0.75 + (i % 2) * 0.35)

    // Crossed tapered ribbon geometry (PlaneGeometry shifted to x in [0, wispLen])
    const geo = new THREE.PlaneGeometry(wispLen, wispW, segsLen, 1)
    geo.translate(wispLen * 0.5, 0, 0)

    // Taper both leading and trailing ends to silky needle points: sin(u * PI)^1.2
    const posAttr = geo.attributes.position as THREE.BufferAttribute
    const arr = posAttr.array as Float32Array
    for (let v = 0; v < arr.length; v += 3) {
      const u = THREE.MathUtils.clamp(arr[v] / wispLen, 0, 1)
      const taper = Math.pow(Math.sin(u * Math.PI), 1.15)
      arr[v + 1] *= taper
    }

    const basePositions = new Float32Array(arr.length)
    basePositions.set(arr)

    const alphaTex = createWindGustAlphaTexture(i + 1)
    const mat = new THREE.MeshBasicMaterial({
      color: opts.colorHex,
      alphaMap: alphaTex,
      transparent: true,
      opacity: opts.opacity ?? 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    })

    const mesh = new THREE.Mesh(geo, mat)
    // Organic staggered offset perpendicular to flow + slight axial stagger
    const angle = (i / Math.max(1, opts.count)) * Math.PI * 2 + 0.4
    mesh.position.set(
      (i % 3) * 0.12 - 0.12,
      Math.sin(angle) * spreadY * 0.55 + frac * spreadY * 0.35,
      Math.cos(angle) * spreadZ * 0.55
    )
    // Slight roll angle per wisp so ribbons catch the camera from every orbit angle
    mesh.rotation.x = (i * 0.65) % Math.PI
    mesh.raycast = () => {}
    flowGroup.add(mesh)

    const strip: WindWaveStrip = {
      mesh,
      basePositions,
      length: wispLen,
      phase: i * 1.47,
      amplitude: amp * (0.85 + (i % 3) * 0.18),
      wavelength: wl,
      speed,
      texture: alphaTex,
    }
    partsState.windWaves.push(strip)
  }
}

export function updateFluidWindWaves(
  windWaves: WindWaveStrip[],
  elapsedSec: number,
  flowMultiplier: number,
  visible = true
) {
  const rate = Math.max(0.25, flowMultiplier)
  for (const w of windWaves) {
    w.mesh.visible = visible
    if (!visible) continue

    // Scroll gust texture smoothly forward along +X (direction of airflow!)
    w.texture.offset.x = -(elapsedSec * w.speed * rate * 0.24 + w.phase * 0.15)

    const pos = w.mesh.geometry.attributes.position as THREE.BufferAttribute
    const arr = pos.array as Float32Array
    const base = w.basePositions
    const k = (Math.PI * 2) / Math.max(0.35, w.wavelength)
    const t = elapsedSec * w.speed * rate * 1.85 + w.phase

    for (let i = 0; i < arr.length; i += 3) {
      const x = base[i]
      const u = THREE.MathUtils.clamp(x / w.length, 0, 1)
      // Gentle emergence envelope: starts calm near nozzle/fan, curls gracefully downstream
      const env = Math.sin(u * Math.PI) * (0.35 + u * 0.95)
      const waveY = Math.sin(x * k - t) * w.amplitude * env
      const swirlZ = Math.cos(x * k * 1.35 - t * 1.1) * w.amplitude * 0.52 * env

      arr[i] = base[i]
      arr[i + 1] = base[i + 1] + waveY
      arr[i + 2] = base[i + 2] + swirlZ
    }
    pos.needsUpdate = true
  }
}
