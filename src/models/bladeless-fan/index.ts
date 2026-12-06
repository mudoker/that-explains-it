import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { createLigneClairePalette } from "@/lib/three/materials"
import { buildFluidWindWaves } from "@/lib/three/components/wind-waves"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"
import { buildBladelessBaseAndImpeller } from "./base-impeller"
import { buildBladelessAirfoilLoop } from "./airfoil-loop"

/**
 * Bladeless (Wingless) Air Multiplier Fan Master Assembly:
 *   - Lower Pedestal (y = -1.25): 360° Intake, Brushless Motor, 9-Blade Turbo Impeller & Silencer
 *   - Upper Hoop     (y = +0.68): Hollow Airfoil Loop, 1.3 mm Coandă Slit & 15× Entrained Wind
 */
export function buildBladelessFanModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const root = new THREE.Group()
  scene.add(root)

  buildBladelessBaseAndImpeller(root, parts, pal)
  buildBladelessAirfoilLoop(root, parts, pal)

  // 1. Rear Ambient Air Being Entrained Straight Through the Open Hoop (15× Multiplication!)
  buildFluidWindWaves(root, parts, {
    count: 9,
    length: 2.65,
    width: 0.038,
    amplitude: 0.095,
    wavelength: 0.95,
    speed: 3.0,
    colorHex: 0x38bdf8,
    origin: new THREE.Vector3(0, 0.68, -0.85),
    direction: new THREE.Vector3(0, 0, 1),
    spreadY: 1.45,
    spreadZ: 0.85,
    opacity: 0.78,
  })

  // 2. High-Velocity Thin Coandă Jet Sheet Emerging Forward from the 1.3 mm Annular Slit
  buildFluidWindWaves(root, parts, {
    count: 6,
    length: 1.95,
    width: 0.030,
    amplitude: 0.065,
    wavelength: 0.75,
    speed: 4.2,
    colorHex: 0xec8b53,
    origin: new THREE.Vector3(0, 0.68, 0.22),
    direction: new THREE.Vector3(0, 0, 1),
    spreadY: 1.65,
    spreadZ: 0.92,
    opacity: 0.68,
  })

  // 3. Base Ambient Intake Wisps Drawn Into Pedestal Perforations
  buildFluidWindWaves(root, parts, {
    count: 4,
    length: 0.95,
    width: 0.028,
    amplitude: 0.055,
    wavelength: 0.72,
    speed: 1.9,
    colorHex: 0x60a5fa,
    origin: new THREE.Vector3(-1.35, -1.45, 0),
    direction: new THREE.Vector3(1, 0.12, 0).normalize(),
    spreadY: 0.35,
    spreadZ: 0.45,
    opacity: 0.56,
  })

  attachFailureVfx(scene, parts, new THREE.Vector3(0, -1.15, 0.12))
}
