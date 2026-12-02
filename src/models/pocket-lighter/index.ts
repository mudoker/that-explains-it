import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { createLigneClairePalette } from "@/lib/three/materials"
import { buildFluidWindWaves } from "@/lib/three/components/wind-waves"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"
import { buildLighterTankAndValve } from "./tank-valve"
import { buildLighterFlintAndHood } from "./flint-hood"

/**
 * Windproof Flint & Butane Pocket Lighter Master Assembly (~140+ Discrete Sub-Meshes):
 *   - Pressurized Dual-Chamber Butane Tank, Cotton Dip Tube & Brass Refill Valve
 *   - Threaded Brass Jet Regulator Valve, Knurled Adjuster, Fork Lever & Return Spring
 *   - 16-Tooth Knurled Steel Striker Wheel, Brass Flint Tube, 10-Coil Spring & Flint Rod
 *   - Perforated Stainless Windguard Chimney + Dual-Zone Blue/Orange Jet Flame
 */
export function buildPocketLighterModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const root = new THREE.Group()
  scene.add(root)

  buildLighterTankAndValve(root, parts, pal)
  buildLighterFlintAndHood(root, parts, pal)

  // Horizontal Crosswind Gust Ribbons blowing across the Windguard & Flame (driven by `crosswind`!)
  buildFluidWindWaves(root, parts, {
    count: 5,
    length: 1.65,
    width: 0.028,
    amplitude: 0.04,
    wavelength: 0.72,
    speed: 2.2,
    colorHex: 0x38bdf8,
    origin: new THREE.Vector3(-1.15, 0.98, 0),
    direction: new THREE.Vector3(1, 0.08, 0).normalize(),
    spreadY: 0.36,
    spreadZ: 0.24,
    opacity: 0.52,
  })

  attachFailureVfx(scene, parts, new THREE.Vector3(-0.22, 0.65, 0.12))
}
