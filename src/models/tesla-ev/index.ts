import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { createLigneClairePalette } from "@/lib/three/materials"
import { buildFluidWindWaves } from "@/lib/three/components/wind-waves"
import { buildAcousticSoundWaves } from "@/lib/three/components/sound-waves"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"
import { buildTeslaChassisAndBattery } from "./chassis-battery"
import { buildTeslaMotorsAndWheels } from "./motors-wheels"
import { buildTeslaBodyAndCabin } from "./body-cabin"

/**
 * Tesla Dual-Motor AWD Sports EV Master Assembly (~230+ Discrete Sub-Meshes):
 *   - Skateboard Chassis, 48-Cell 4680 Battery Pack, Cooling Ribbons, BMS & 400 V HV Busbars
 *   - Front & Rear Drive Units + SiC Inverters, 4 Helical Coilovers, Red Calipers & 4 Spinning Wheels
 *   - Two-Tier Sculpted Fastback Body (Wide Crimson Fenders + Narrower Tapered Panoramic Glasshouse)
 *   - LIVE 400 V ELECTRICAL ENERGY FLOW PULSES (Battery -> BMS -> Front & Rear SiC Inverters -> Motors!)
 */
export function buildTeslaEvModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const root = new THREE.Group()
  scene.add(root)

  buildTeslaChassisAndBattery(root, parts, pal)
  buildTeslaMotorsAndWheels(root, parts, pal)
  buildTeslaBodyAndCabin(root, parts, pal)

  // 1. LIVE 400 V DC -> 3-PHASE AC ELECTRICAL ENERGY FLOW (Battery Pack -> Front Drive Inverter!)
  buildFluidWindWaves(root, parts, {
    count: 4,
    length: 2.05,
    width: 0.044,
    amplitude: 0.032,
    wavelength: 0.65,
    speed: 4.5,
    colorHex: 0xf59e0b,
    origin: new THREE.Vector3(-0.78, -0.24, 0.24),
    direction: new THREE.Vector3(1, 0, -0.05).normalize(),
    spreadY: 0.08,
    spreadZ: 0.14,
    opacity: 0.92,
  })

  // 2. LIVE 400 V ELECTRICAL ENERGY FLOW (BMS Penthouse -> Rear Permanent-Magnet Motor!)
  buildFluidWindWaves(root, parts, {
    count: 3,
    length: 0.65,
    width: 0.046,
    amplitude: 0.025,
    wavelength: 0.55,
    speed: 4.8,
    colorHex: 0xec8b53,
    origin: new THREE.Vector3(-0.88, -0.24, -0.18),
    direction: new THREE.Vector3(-1, 0, 0),
    spreadY: 0.08,
    spreadZ: 0.12,
    opacity: 0.94,
  })

  // 3. 3-Phase Electromagnetic Torque Pulses Radiating Outward Along Front & Rear Drive Axles
  for (const xAxle of [-1.42, 1.42]) {
    for (const signZ of [-1, 1]) {
      buildAcousticSoundWaves(root, parts, {
        origin: new THREE.Vector3(xAxle, -0.26, signZ * 0.22),
        direction: new THREE.Vector3(0, 0, signZ),
        count: 3,
        maxDist: 0.62,
        baseRadius: 0.14,
        maxScale: 1.45,
        colorHex: 0x38bdf8,
        speed: 1.35,
        tubeRadius: 0.014,
      })
    }
  }

  attachFailureVfx(scene, parts, new THREE.Vector3(-0.35, -0.35, 0.15))
}
