import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { createLigneClairePalette } from "@/lib/three/materials"
import { buildFluidWindWaves } from "@/lib/three/components/wind-waves"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"
import { buildPurifierHousingAndFilters } from "./housing-filters"
import { buildPurifierFanAndSensor } from "./fan-sensor"

/**
 * HEPA Air Purifier Master Assembly:
 *   - 3-Stage Concentric Filtration (Pre-Filter -> 18-Pleat H13 HEPA -> Activated Carbon Core)
 *   - Upper Centrifugal Impeller Fan + Laser PM2.5 Sensor + AQI Status Ring
 *   - Dusty Warm Intake Airflow -> Clean Purified Sky-Blue Top Exhaust Wisps
 */
export function buildAirPurifierModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const root = new THREE.Group()
  scene.add(root)

  buildPurifierHousingAndFilters(root, parts, pal)
  buildPurifierFanAndSensor(root, parts, pal)

  // Unfiltered Dusty Room Air Drawn Into Lower 360° Intake Grille (Amber/Orange)
  for (const sign of [-1, 1]) {
    buildFluidWindWaves(root, parts, {
      count: 4,
      length: 1.05,
      width: 0.032,
      amplitude: 0.065,
      wavelength: 0.78,
      speed: 2.0,
      colorHex: 0xd97706,
      origin: new THREE.Vector3(sign * 1.65, -0.95, 0),
      direction: new THREE.Vector3(-sign, 0.14, 0).normalize(),
      spreadY: 0.55,
      spreadZ: 0.45,
      opacity: 0.62,
    })
  }

  // Clean 99.97% HEPA-Purified Air Rising Out Top Spiral Grille (Crisp Sky-Blue)
  buildFluidWindWaves(root, parts, {
    count: 7,
    length: 1.55,
    width: 0.036,
    amplitude: 0.085,
    wavelength: 0.88,
    speed: 2.9,
    colorHex: 0x38bdf8,
    origin: new THREE.Vector3(0, 1.44, 0),
    direction: new THREE.Vector3(0, 1, 0),
    spreadY: 0.55,
    spreadZ: 0.55,
    opacity: 0.76,
  })

  attachFailureVfx(scene, parts, new THREE.Vector3(0, 0.58, 0.15))
}
