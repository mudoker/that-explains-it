import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { createLigneClairePalette } from "@/lib/three/materials"
import { buildFluidWindWaves } from "@/lib/three/components/wind-waves"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"
import { buildDiffuserReservoirAndTransducer } from "./reservoir-transducer"
import { buildDiffuserMistChimney } from "./mist-chimney"

/**
 * Ultrasonic Humidifier & Essential Oil Diffuser Master Assembly:
 *   - Wood Base, 1.7 MHz Piezo Ceramic Disc, Oscillator PCB, Mini Blower & Water/Oil Tank
 *   - Matte Ceramic Teardrop Dome (complete in Solid; open in Section!) & Mist Chimney
 *   - Cool Rising Ultrasonic Micro-Mist Plume (Domain-appropriate mist!)
 */
export function buildUltrasonicDiffuserModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const root = new THREE.Group()
  scene.add(root)

  buildDiffuserReservoirAndTransducer(root, parts, pal)
  buildDiffuserMistChimney(root, parts, pal)

  // Delicate Cool Ultrasonic Mist Plume Drifting Upward Out of Top Chimney
  buildFluidWindWaves(root, parts, {
    count: 6,
    length: 1.55,
    width: 0.052,
    amplitude: 0.11,
    wavelength: 0.85,
    speed: 1.45,
    colorHex: 0xbae6fd,
    origin: new THREE.Vector3(0, 1.08, 0),
    direction: new THREE.Vector3(0, 1, 0),
    spreadY: 0.24,
    spreadZ: 0.24,
    opacity: 0.72,
  })

  attachFailureVfx(scene, parts, new THREE.Vector3(0, -0.65, 0.12))
}
