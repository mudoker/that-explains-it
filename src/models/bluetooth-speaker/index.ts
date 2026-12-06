import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { createLigneClairePalette } from "@/lib/three/materials"
import { buildAcousticSoundWaves } from "@/lib/three/components/sound-waves"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"
import { buildSpeakerEnclosureAndElectronics } from "./enclosure-electronics"
import { buildSpeakerAcousticDrivers } from "./acoustic-drivers"

/**
 * Portable Bluetooth Speaker Master Assembly:
 *   - Sealed Acoustic Enclosure + Removable Front Woven Grille (complete in Solid, open in Section!)
 *   - Dual 18650 Li-Ion Pack + Bluetooth 5.3 SoC & Class-D DSP Amplifier PCB
 *   - Dual Neodymium Full-Range Drivers + Twin Side Passive Bass Radiators
 *   - Concentric Expanding Acoustic Sound Wavefront Rings (Zero irrelevant wind!)
 */
export function buildBluetoothSpeakerModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const root = new THREE.Group()
  scene.add(root)

  buildSpeakerEnclosureAndElectronics(root, parts, pal)
  buildSpeakerAcousticDrivers(root, parts, pal)

  // Concentric Expanding Acoustic Sound Wavefront Rings radiating forward from both drivers
  for (const xDrv of [-0.60, 0.60]) {
    buildAcousticSoundWaves(root, parts, {
      origin: new THREE.Vector3(xDrv, 0, 0.78),
      direction: new THREE.Vector3(0, 0, 1),
      count: 4,
      maxDist: 1.55,
      baseRadius: 0.36,
      maxScale: 1.85,
      colorHex: 0xec8b53,
      speed: 0.95,
      tubeRadius: 0.015,
    })
  }

  // Low-Frequency Sub-Bass Acoustic Wavefront Rings radiating from both side passive radiators
  for (const sign of [-1, 1]) {
    buildAcousticSoundWaves(root, parts, {
      origin: new THREE.Vector3(sign * 1.44, 0, 0),
      direction: new THREE.Vector3(sign, 0, 0),
      count: 3,
      maxDist: 1.15,
      baseRadius: 0.44,
      maxScale: 1.65,
      colorHex: 0x38bdf8,
      speed: 0.62,
      tubeRadius: 0.018,
    })
  }

  attachFailureVfx(scene, parts, new THREE.Vector3(-0.60, 0.05, 0.30))
}
