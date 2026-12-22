import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { attachInkOutline } from "@/lib/three/materials"

export interface HardwarePalette {
  graphite: THREE.MeshLambertMaterial
  charcoal: THREE.MeshLambertMaterial
  aluminum: THREE.MeshLambertMaterial
  brushedSteel: THREE.MeshLambertMaterial
  pcbGreen: THREE.MeshLambertMaterial
  silicon: THREE.MeshLambertMaterial
  copper: THREE.MeshLambertMaterial
  brass: THREE.MeshLambertMaterial
  opticBlue: THREE.MeshLambertMaterial
  signalOrange: THREE.MeshLambertMaterial
  ceramicWhite: THREE.MeshLambertMaterial
  tealOptic: THREE.MeshLambertMaterial
}

/**
 * Strict 60-30-10 Realistic Industrial Hardware Palette (zero pastel toy cubes!)
 * Matte graphite / brushed aluminum / dark-emerald PCB / obsidian silicon bases,
 * with copper/brass accents and #EC8B53 reserved strictly for active focal signals.
 */
export function createHardwarePalette(parts: MovingPartsState): HardwarePalette {
  const make = (hex: number) => {
    const mat = new THREE.MeshLambertMaterial({ color: hex, side: THREE.DoubleSide })
    parts.materials.push(mat)
    return mat
  }
  return {
    graphite: make(0x2c3340),
    charcoal: make(0x1b2029),
    aluminum: make(0xd6d1c7),
    brushedSteel: make(0x8e98a6),
    pcbGreen: make(0x1e5643),
    silicon: make(0x181d26),
    copper: make(0xb86428),
    brass: make(0xc99a45),
    opticBlue: make(0x3f7ca8),
    signalOrange: make(0xec8b53),
    ceramicWhite: make(0xf0ece3),
    tealOptic: make(0x1b7470),
  }
}

/**
 * Crisp silkscreened hardware nameplate (dark graphite or brushed aluminum plaque + CanvasTexture).
 */
export function createSilkscreenPlate(
  parts: MovingPartsState,
  text: string,
  opts?: { width?: number; height?: number; bg?: string; fg?: string; accent?: string }
): THREE.Group {
  const w = opts?.width ?? 0.42
  const h = opts?.height ?? 0.08
  const bg = opts?.bg ?? "#1B2029"
  const fg = opts?.fg ?? "#F3EFE6"
  const group = new THREE.Group()

  const canvas = document.createElement("canvas")
  canvas.width = 256
  canvas.height = 64
  const ctx = canvas.getContext("2d")
  if (ctx) {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 256, 64)
    ctx.strokeStyle = opts?.accent ?? "#EC8B53"
    ctx.lineWidth = 4
    ctx.strokeRect(3, 3, 250, 58)
    ctx.fillStyle = fg
    ctx.font = "bold 28px monospace"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(text, 128, 34)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  const faceMat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide })
  const bodyMat = new THREE.MeshLambertMaterial({ color: 0x1b2029, side: THREE.DoubleSide })
  parts.materials.push(faceMat, bodyMat)

  const plaque = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.016), bodyMat)
  attachInkOutline(plaque, 22)
  group.add(plaque)

  const face = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.012, h - 0.012), faceMat)
  face.position.z = 0.009
  group.add(face)
  return group
}
