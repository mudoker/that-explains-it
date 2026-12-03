import * as THREE from "three"
import type { MovingPartsState, WindWaveStrip } from "../types"

export interface WindWaveOptions {
  count: number
  length: number
  width: number
  colorHex: number
  opacity?: number
  origin: THREE.Vector3
  spread: THREE.Vector3
  directionAxis: "x" | "y" | "z"
  waveAxis: "x" | "y" | "z"
  amplitude?: number
  wavelength?: number
  speed?: number
}

/**
 * Builds silky, translucent, dynamically undulating aerodynamic wind wave ribbons
 * (NOT stiff rigid worms/capsules). Vertex positions ripple continuously in real time.
 */
export function buildFluidWindWaves(
  parent: THREE.Object3D,
  partsState: MovingPartsState,
  opts: WindWaveOptions
) {
  const segsLen = 22
  const amp = opts.amplitude ?? 0.08
  const wl = opts.wavelength ?? 2.6
  const speed = opts.speed ?? 4.2

  // Build soft gradient alpha texture on an offscreen canvas so leading & trailing edges fade smoothly!
  const canvas = document.createElement("canvas")
  canvas.width = 128
  canvas.height = 16
  const ctx = canvas.getContext("2d")
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 128, 0)
    grad.addColorStop(0.0, "rgba(255,255,255,0.0)")
    grad.addColorStop(0.22, "rgba(255,255,255,0.85)")
    grad.addColorStop(0.55, "rgba(255,255,255,1.0)")
    grad.addColorStop(0.85, "rgba(255,255,255,0.55)")
    grad.addColorStop(1.0, "rgba(255,255,255,0.0)")
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 128, 16)
  }
  const alphaTex = new THREE.CanvasTexture(canvas)

  for (let i = 0; i < opts.count; i++) {
    const frac = opts.count > 1 ? i / (opts.count - 1) - 0.5 : 0
    const geo = new THREE.PlaneGeometry(opts.length, opts.width, segsLen, 1)

    // Orient plane geometry along directionAxis cleanly before saving base positions
    if (opts.directionAxis === "z") {
      geo.rotateY(Math.PI / 2)
    } else if (opts.directionAxis === "y") {
      geo.rotateZ(Math.PI / 2)
    }

    const posAttr = geo.attributes.position as THREE.BufferAttribute
    const basePositions = new Float32Array(posAttr.array.length)
    basePositions.set(posAttr.array as Float32Array)

    const mat = new THREE.MeshBasicMaterial({
      color: opts.colorHex,
      alphaMap: alphaTex,
      transparent: true,
      opacity: opts.opacity ?? 0.62,
      side: THREE.DoubleSide,
      depthWrite: false,
    })

    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(
      opts.origin.x + opts.spread.x * frac,
      opts.origin.y + opts.spread.y * frac,
      opts.origin.z + opts.spread.z * frac
    )
    mesh.raycast = () => {}
    parent.add(mesh)

    const strip: WindWaveStrip = {
      mesh,
      basePositions,
      phase: i * 1.35,
      amplitude: amp * (0.85 + (i % 3) * 0.12),
      wavelength: wl,
      speed,
      axis: opts.directionAxis,
      waveAxis: opts.waveAxis,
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
  for (const w of windWaves) {
    w.mesh.visible = visible
    if (!visible) continue
    const pos = w.mesh.geometry.attributes.position as THREE.BufferAttribute
    const arr = pos.array as Float32Array
    const base = w.basePositions
    const axisIdx = w.axis === "x" ? 0 : w.axis === "y" ? 1 : 2
    const waveIdx = w.waveAxis === "x" ? 0 : w.waveAxis === "y" ? 1 : 2
    const t = elapsedSec * w.speed * Math.max(0.25, flowMultiplier) + w.phase

    for (let i = 0; i < arr.length; i += 3) {
      const coord = base[i + axisIdx]
      const ripple = Math.sin(coord * w.wavelength - t) * w.amplitude
      arr[i] = base[i]
      arr[i + 1] = base[i + 1]
      arr[i + 2] = base[i + 2]
      arr[i + waveIdx] += ripple
    }
    pos.needsUpdate = true
  }
}
