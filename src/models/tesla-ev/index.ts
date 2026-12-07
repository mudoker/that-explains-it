import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { createLigneClairePalette } from "@/lib/three/materials"
import { buildFluidWindWaves } from "@/lib/three/components/wind-waves"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"
import { buildTeslaChassisAndBattery } from "./chassis-battery"
import { buildTeslaMotorsAndWheels } from "./motors-wheels"
import { buildTeslaBodyAndCabin } from "./body-cabin"

/**
 * Tesla Dual-Motor AWD Electric Vehicle Master Assembly (~220+ Discrete Sub-Meshes):
 *   - Skateboard Chassis, 48-Cell 4680 Battery Pack, Cooling Ribbons, BMS & 400 V HV Busbars
 *   - Front & Rear Drive Units + SiC Inverters, 4 Helical Coilovers, Red Calipers & 4 Spinning Wheels
 *   - Fastback Body Shell (Complete in Solid; opens in Section!), Glass Roof & Minimalist Cabin
 *   - Cd 0.219 Aerodynamic Slipstream Wisps Gliding Over Roofline
 */
export function buildTeslaEvModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const root = new THREE.Group()
  scene.add(root)

  buildTeslaChassisAndBattery(root, parts, pal)
  buildTeslaMotorsAndWheels(root, parts, pal)
  buildTeslaBodyAndCabin(root, parts, pal)

  // Low-Drag Cd 0.219 Aerodynamic Slipstream Wisps Flowing Front -> Rear Over Fastback
  buildFluidWindWaves(root, parts, {
    count: 6,
    length: 4.4,
    width: 0.036,
    amplitude: 0.08,
    wavelength: 1.45,
    speed: 3.6,
    colorHex: 0x38bdf8,
    origin: new THREE.Vector3(2.35, 0.72, 0),
    direction: new THREE.Vector3(-1, 0, 0),
    spreadY: 0.35,
    spreadZ: 1.25,
    opacity: 0.62,
  })

  attachFailureVfx(scene, parts, new THREE.Vector3(-0.35, -0.35, 0.15))
}
