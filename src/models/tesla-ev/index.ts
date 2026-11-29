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
 * V12 Gasoline Performance SUV Assembly (4,973 x 2,028 x 1,589 mm proportions):
 *   - Aluminum Spaceframe, Front-Mid 65° V12 with Red Intake Plenums & 12 Headers
 *   - Central Carbon Torque Tube, Rear 8-Speed F1 DCT Transaxle & Front 2-Speed PTU AWD
 *   - 48V Active Suspension, Performance Calipers & 22"/23" 5-Spoke Wheels
 *   - Sculpted Crimson Body + Carbon Roof & Wheel Arches
 *   - LIVE MECHANICAL TORQUE & THERMAL ENERGY FLOW (V12 -> Torque Tube -> Rear DCT + Front PTU!)
 */
export function buildTeslaEvModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const root = new THREE.Group()
  scene.add(root)

  buildTeslaChassisAndBattery(root, parts, pal)
  buildTeslaMotorsAndWheels(root, parts, pal)
  buildTeslaBodyAndCabin(root, parts, pal)

  // 1. LIVE MECHANICAL POWER FLOW (6.5L V12 -> Central Carbon Torque Tube -> Rear 8-Speed DCT!)
  buildFluidWindWaves(root, parts, {
    count: 4,
    length: 1.95,
    width: 0.044,
    amplitude: 0.028,
    wavelength: 0.62,
    speed: 4.8,
    colorHex: 0xf59e0b,
    origin: new THREE.Vector3(0.62, -0.26, 0),
    direction: new THREE.Vector3(-1, 0, 0),
    spreadY: 0.06,
    spreadZ: 0.08,
    opacity: 0.92,
  })

  // 2. LIVE FRONT AWD PTU TORQUE TRANSFER (V12 Nose -> Front 2-Speed Power Transfer Unit!)
  buildFluidWindWaves(root, parts, {
    count: 3,
    length: 0.55,
    width: 0.042,
    amplitude: 0.022,
    wavelength: 0.48,
    speed: 5.0,
    colorHex: 0xec8b53,
    origin: new THREE.Vector3(1.12, -0.26, 0),
    direction: new THREE.Vector3(1, 0, 0),
    spreadY: 0.05,
    spreadZ: 0.08,
    opacity: 0.92,
  })

  // 3. 4RM-S AWD Torque Pulses Radiating Outward Along Front & Rear Half-Shafts
  for (const xAxle of [-1.42, 1.40]) {
    for (const signZ of [-1, 1]) {
      buildAcousticSoundWaves(root, parts, {
        origin: new THREE.Vector3(xAxle, -0.28, signZ * 0.24),
        direction: new THREE.Vector3(0, 0, signZ),
        count: 3,
        maxDist: 0.60,
        baseRadius: 0.14,
        maxScale: 1.42,
        colorHex: 0x38bdf8,
        speed: 1.4,
        tubeRadius: 0.014,
      })
    }
  }

  attachFailureVfx(scene, parts, new THREE.Vector3(0.96, -0.05, 0))
}
