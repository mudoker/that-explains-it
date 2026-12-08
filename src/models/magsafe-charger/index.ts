import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { createLigneClairePalette } from "@/lib/three/materials"
import { buildAcousticSoundWaves } from "@/lib/three/components/sound-waves"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"
import { buildMagSafeStandAndCoils } from "./stand-coils"
import { buildMagSafePhoneReceiver } from "./phone-receiver"

/**
 * MagSafe Qi2 Wireless Charging Stand Master Assembly:
 *   - Aluminum Stand + GaN PCB + 18 Neodymium Alignment Magnets + Copper Tx Coil
 *   - Magnetically Snapped Smartphone + Copper Rx Coil + Rectifier + Li-Ion Battery
 *   - Pulsing Electromagnetic Inductive Flux Rings Coupling Tx -> Rx (Zero irrelevant wind!)
 */
export function buildMagSafeChargerModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const root = new THREE.Group()
  scene.add(root)

  buildMagSafeStandAndCoils(root, parts, pal)
  buildMagSafePhoneReceiver(root, parts, pal)

  // Subtle High-Frequency Inductive Flux Rings Tightly Inside the Coil Interface!
  const fluxDir = new THREE.Vector3(0, Math.sin(0.22), Math.cos(0.22)).normalize()
  buildAcousticSoundWaves(root, parts, {
    origin: new THREE.Vector3(0, 0.22, 0.03),
    direction: fluxDir,
    count: 4,
    maxDist: 0.14,
    baseRadius: 0.42,
    maxScale: 1.28,
    colorHex: 0xec8b53,
    speed: 1.65,
    tubeRadius: 0.014,
  })

  attachFailureVfx(scene, parts, new THREE.Vector3(0, 0.18, 0.20))
}
