import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { attachInkOutline } from "@/lib/three/materials"

export interface LiveInstrumentPanel {
  group: THREE.Group
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D | null
  texture: THREE.CanvasTexture
}

/**
 * Creates a crisp Ligne Claire 3D reference instrument screen (thermometer, hygrometer,
 * SPL meter, anemometer readout, or piezo droplet microscope) backed by a live CanvasTexture.
 */
export function createLiveInstrumentPanel(
  parts: MovingPartsState,
  opts: { width: number; height: number; pxW?: number; pxH?: number; bezelMat: THREE.Material }
): LiveInstrumentPanel {
  const { width, height, pxW = 320, pxH = 200, bezelMat } = opts
  const group = new THREE.Group()

  const housing = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, height + 0.08, 0.06), bezelMat)
  attachInkOutline(housing, 18)
  group.add(housing)

  const canvas = document.createElement("canvas")
  canvas.width = pxW
  canvas.height = pxH
  const ctx = canvas.getContext("2d")
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace

  const screenMat = new THREE.MeshBasicMaterial({ map: texture, side: THREE.FrontSide })
  parts.materials.push(screenMat)

  const screen = new THREE.Mesh(new THREE.PlaneGeometry(width, height), screenMat)
  screen.position.z = 0.032
  group.add(screen)

  return { group, canvas, ctx, texture }
}
