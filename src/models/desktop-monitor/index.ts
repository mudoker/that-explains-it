import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { createLigneClairePalette } from "@/lib/three/materials"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"
import { buildMonitorStandAndElectronics } from "./stand-electronics"
import { buildMonitorDisplayLayers } from "./display-layers"

/**
 * 4K IPS / LED Desktop Monitor Master Assembly (~150+ Discrete Sub-Meshes):
 *   - Articulated VESA 100x100 Stand + Counterbalance Spring
 *   - PSU Power Board (Toroid + 6 Caps + Finned Heatsink) + Main Scaler/T-CON PCB + FPC Ribbons
 *   - 6-Layer Explodable Optical Stack (24 LEDs -> LGP Diffuser -> TFT + 36 RGB Sub-Pixels -> Polarizer)
 */
export function buildDesktopMonitorModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const root = new THREE.Group()
  scene.add(root)

  buildMonitorStandAndElectronics(root, parts, pal)
  buildMonitorDisplayLayers(root, parts, pal)

  attachFailureVfx(scene, parts, new THREE.Vector3(-0.76, 0.25, -0.22))
}
