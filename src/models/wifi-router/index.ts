import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { createLigneClairePalette } from "@/lib/three/materials"
import { buildAcousticSoundWaves } from "@/lib/three/components/sound-waves"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"
import { buildModemAndWifiRouter } from "./modem-router"
import { buildConnectedLaptop } from "./client-laptop"

/**
 * Wi-Fi 6E Mesh Router + Fiber ONT Modem + Connected Laptop Master Assembly:
 *   - Left   (x = -1.78): Fiber ONT Modem + Optical Line + Cat6 Ethernet WAN Cable
 *   - Center (x = -0.15): Wi-Fi 6E Tri-Band Router + Quad-Core SoC + 4 MIMO Dipole Antennas
 *   - Right  (x = +1.72): Connected Aluminum Laptop Receiving 5 GHz / 6 GHz RF Network Waves
 */
export function buildWifiRouterModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const root = new THREE.Group()
  scene.add(root)

  buildModemAndWifiRouter(root, parts, pal)
  buildConnectedLaptop(root, parts, pal)

  // 5 GHz & 6 GHz Beamforming RF Network Wavefront Rings Propagating Router -> Laptop!
  const beamDir = new THREE.Vector3(1.55, -0.18, 0.32).normalize()
  buildAcousticSoundWaves(root, parts, {
    origin: new THREE.Vector3(0.36, 0.22, -0.18),
    direction: beamDir,
    count: 5,
    maxDist: 1.48,
    baseRadius: 0.24,
    maxScale: 1.95,
    colorHex: 0xec8b53,
    speed: 1.15,
    tubeRadius: 0.015,
  })

  buildAcousticSoundWaves(root, parts, {
    origin: new THREE.Vector3(0.28, -0.05, -0.10),
    direction: beamDir,
    count: 4,
    maxDist: 1.45,
    baseRadius: 0.18,
    maxScale: 1.65,
    colorHex: 0x38bdf8,
    speed: 1.45,
    tubeRadius: 0.013,
  })

  attachFailureVfx(scene, parts, new THREE.Vector3(-0.15, -0.35, 0.05))
}
