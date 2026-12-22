import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { buildAcousticSoundWaves } from "@/lib/three/components/sound-waves"
import { solveShazamPipeline } from "@/data/shazam-solver"
import { buildSpeakerAndPhoneHardware } from "./speaker-phone-details"
import { drawShazamPhoneOled } from "./oled-draw"

/**
 * Station 1 Orchestrator (Speaker -> Acoustic Wavefronts -> Smartphone MEMS/ADC -> Coax Bridge)
 */
export function buildAudioFrontend(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  const { wooferGroup, panel } = buildSpeakerAndPhoneHardware(root, parts, pal)

  // Expanding Acoustic Music Wavefronts (Speaker -> Smartphone Mic)
  buildAcousticSoundWaves(root, parts, {
    origin: new THREE.Vector3(-1.98, -0.34, 0.02),
    direction: new THREE.Vector3(1, 0, 0),
    count: 5,
    maxDist: 0.68,
    baseRadius: 0.13,
    maxScale: 1.85,
    colorHex: 0xec8b53,
    speed: 1.25,
    tubeRadius: 0.014,
  })

  // Ambient café/bar noise wavefront rings scaling with low SNR
  const noiseRingMat = new THREE.MeshBasicMaterial({
    color: 0x94a3b8,
    transparent: true,
    opacity: 0.25,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
  parts.materials.push(noiseRingMat)
  const noiseRings: THREE.Mesh[] = []
  for (let i = 0; i < 3; i++) {
    const nr = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.011, 6, 28), noiseRingMat)
    nr.rotation.x = Math.PI / 2
    nr.position.set(-1.62 + i * 0.18, -0.58, 0.18)
    nr.userData.frameEffect = true
    nr.raycast = () => {}
    root.add(nr)
    noiseRings.push(nr)
  }

  let lastDraw = -1
  parts.inputUpdaters.push((inputs, { elapsed, isBroken, isExploded }) => {
    const res = solveShazamPipeline(inputs, isBroken)
    wooferGroup.position.x = 0.258 + (!isBroken && !isExploded ? Math.sin(elapsed * 9.5) * 0.014 : 0)

    const noiseIntensity = Math.max(0.08, Math.min(0.82, (12 - res.snrDb) / 28))
    noiseRings.forEach((nr, i) => {
      nr.visible = !isExploded && res.snrDb < 14
      if (!nr.visible) return
      const phase = (elapsed * 0.85 + i * 0.33) % 1
      nr.position.y = -0.62 + phase * 0.56
      nr.scale.setScalar(0.75 + phase * 0.85)
      noiseRingMat.opacity = Math.sin(phase * Math.PI) * noiseIntensity
    })

    if (panel.ctx && (lastDraw < 0 || elapsed - lastDraw > 0.08)) {
      lastDraw = elapsed
      drawShazamPhoneOled(panel, res, elapsed, isBroken)
    }
  })
}
