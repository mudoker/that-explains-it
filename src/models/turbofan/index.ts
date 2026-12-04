import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { createLigneClairePalette } from "@/lib/three/materials"
import { buildFluidWindWaves } from "@/lib/three/components/wind-waves"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"
import { buildTurbofanNacelleAndFan } from "./nacelle-fan"
import { buildTurbofanCoreTurbomachinery } from "./core-turbomachinery"

/**
 * GE9X High-Bypass Turbofan Master Assembly
 * Strictly Disjoint Axial Z-Stack (Zero Collisions):
 *   +1.52 Inlet Lip | +1.12 Fan Rotor | +0.68 OGVs | +0.46..+0.16 LPC
 *   -0.02..-0.59 HPC | -0.88 Combustor | -1.18..-1.31 HPT | -1.46..-1.85 LPT | -2.18 Chevron Nozzle
 */
export function buildTurbofanModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const root = new THREE.Group()
  scene.add(root)

  buildTurbofanNacelleAndFan(root, parts, pal)
  buildTurbofanCoreTurbomachinery(root, parts, pal)

  // Cold Bypass Duct Aerodynamic Wind-Wave Wisps (Silky tapered swirling wind!)
  buildFluidWindWaves(root, parts, {
    count: 8,
    length: 2.35,
    width: 0.038,
    amplitude: 0.09,
    wavelength: 0.95,
    speed: 3.1,
    colorHex: 0x38bdf8,
    origin: new THREE.Vector3(0, 0.72, 1.32),
    direction: new THREE.Vector3(0, 0, -1),
    spreadY: 0.55,
    spreadZ: 0.85,
    opacity: 0.72,
  })

  // Hot High-Velocity Core Exhaust Plume Wisps
  buildFluidWindWaves(root, parts, {
    count: 7,
    length: 2.05,
    width: 0.044,
    amplitude: 0.10,
    wavelength: 0.82,
    speed: 4.4,
    colorHex: 0xec8b53,
    origin: new THREE.Vector3(0, 0, -2.25),
    direction: new THREE.Vector3(0, 0, -1),
    spreadY: 0.36,
    spreadZ: 0.36,
    opacity: 0.82,
  })

  // Multi-Effect Failure VFX (Default epicenter on Fan/Case; dynamically tracks active fault!)
  attachFailureVfx(scene, parts, new THREE.Vector3(0.45, 0.85, 1.12))
}
