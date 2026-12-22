import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { createLigneClairePalette } from "@/lib/three/materials"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"
import { buildAudioFrontend } from "./audio-frontend"
import { buildSpectrogramStage } from "./spectrogram-stage"
import { buildCloudMatcher } from "./cloud-matcher"

/**
 * Shazam Audio Fingerprinting Engine — 3-Station Master Assembly:
 *   - Left   (x = -1.72): 2-Way Studio Speaker -> Acoustic Wavefronts -> Smartphone & MEMS/DSP
 *   - Center (x = +0.05): 3D 10×6 STFT Spectrogram -> Constellation Stars -> Target-Zone Hasher
 *   - Right  (x = +1.84): 3U Sharded Hash Server Rack -> RAM Blades -> Δt Coherency Histogram
 */
export function buildShazamEngineModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const root = new THREE.Group()
  scene.add(root)

  buildAudioFrontend(root, parts, pal)
  buildSpectrogramStage(root, parts, pal)
  buildCloudMatcher(root, parts, pal)

  attachFailureVfx(scene, parts, new THREE.Vector3(0.05, -0.05, 0))
}
