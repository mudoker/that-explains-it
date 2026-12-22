import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildAcousticSoundWaves } from "@/lib/three/components/sound-waves"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"
import { createLiveInstrumentPanel } from "@/lib/three/components/canvas-panel"
import { solveShazamPipeline } from "@/data/shazam-solver"
import { drawShazamPhoneOled } from "./oled-draw"

/**
 * Station 1 (Left, x = -1.72 center zone):
 *   - 2-Way Café Studio Speaker (`speaker-source`, x = -2.28)
 *   - Smartphone Chassis & Live OLED Pulse Display (`smartphone-dsp`, x = -1.24)
 *   - Internal MEMS Mic, 11.025 kHz ADC, ARM DSP SoC & Li-Ion Bay (`mems-adc`)
 *   - Expanding Music + Ambient Noise Acoustic Wavefronts
 */
export function buildAudioFrontend(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // === 1. 2-WAY CAFÉ STUDIO SPEAKER (x = -2.28) ===
  const speakerRoot = new THREE.Group()
  speakerRoot.position.set(-2.28, -0.34, 0)
  root.add(speakerRoot)

  const spkFoot = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.05, 0.54), pal.darkInk)
  spkFoot.position.set(0, -0.44, 0)
  attachInkOutline(spkFoot, 18)
  speakerRoot.add(spkFoot)

  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.80, 0.46), pal.slate)
  cabinet.position.set(0, -0.02, 0)
  attachInkOutline(cabinet, 18)
  speakerRoot.add(cabinet)

  const frontBaffle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.72, 0.40), pal.darkInk)
  frontBaffle.position.set(0.23, -0.02, 0)
  attachInkOutline(frontBaffle, 18)
  speakerRoot.add(frontBaffle)

  // Woofer surround, cone & dust cap (pulses along X)
  const wooferGroup = new THREE.Group()
  wooferGroup.position.set(0.255, -0.14, 0)
  speakerRoot.add(wooferGroup)

  const surround = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.02, 10, 28), pal.darkInk)
  surround.rotation.y = Math.PI / 2
  wooferGroup.add(surround)

  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.045, 0.05, 24), pal.amber)
  cone.rotation.z = -Math.PI / 2
  cone.position.x = -0.015
  attachInkOutline(cone, 22)
  wooferGroup.add(cone)

  const dustCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    pal.claudeOrange
  )
  dustCap.rotation.z = -Math.PI / 2
  dustCap.position.x = 0.01
  attachInkOutline(dustCap, 22)
  wooferGroup.add(dustCap)

  // Tweeter dome
  const tweeterRing = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.01, 8, 20), pal.silver)
  tweeterRing.rotation.y = Math.PI / 2
  tweeterRing.position.set(0.255, 0.17, 0)
  speakerRoot.add(tweeterRing)
  const tweeterDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    pal.iceBlue
  )
  tweeterDome.rotation.z = -Math.PI / 2
  tweeterDome.position.set(0.25, 0.17, 0)
  speakerRoot.add(tweeterDome)

  // Bass reflex port
  const portRing = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 8, 18), pal.silver)
  portRing.rotation.y = Math.PI / 2
  portRing.position.set(0.255, -0.32, 0)
  speakerRoot.add(portRing)

  // Removable front fabric grille (cutaway)
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.70, 0.38), pal.cream)
  grille.position.set(0.278, -0.02, 0)
  attachInkOutline(grille, 18)
  speakerRoot.add(grille)
  parts.cutawayShells.push(grille)

  // Rear binding post + port-normal power cable
  const postBlock = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.14), pal.darkInk)
  postBlock.position.set(-0.24, -0.28, 0)
  speakerRoot.add(postBlock)
  const spkCable = buildCurvedConduit({
    points: [
      new THREE.Vector3(-0.26, -0.28, 0),
      new THREE.Vector3(-0.42, -0.30, 0),
      new THREE.Vector3(-0.48, -0.44, -0.14),
    ],
    radius: 0.015,
    material: pal.darkInk,
    tubularSegments: 16,
  })
  speakerRoot.add(spkCable)

  tagPart(parts, "speaker-source", speakerRoot)
  parts.explodables.push({
    mesh: speakerRoot,
    basePos: speakerRoot.position.clone(),
    explodeDir: new THREE.Vector3(-0.62, 0.0, 0.0),
  })

  // === 2. SMARTPHONE DOCK & INTERNAL MEMS / ADC / DSP BAY (x = -1.24) ===
  const phoneAnchor = new THREE.Group()
  phoneAnchor.position.set(-1.24, -0.34, 0.04)
  root.add(phoneAnchor)

  // Weighted dock base
  const dock = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.07, 0.44), pal.darkInk)
  dock.position.set(0, -0.42, 0)
  attachInkOutline(dock, 18)
  phoneAnchor.add(dock)

  // Internal MEMS + Logic PCB + Battery Bay (`mems-adc`, stays anchored on dock)
  const internalGroup = new THREE.Group()
  internalGroup.position.set(0, -0.02, 0)
  phoneAnchor.add(internalGroup)

  const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.56, 0.28), pal.sage)
  pcb.position.set(0, 0.02, 0)
  attachInkOutline(pcb, 18)
  internalGroup.add(pcb)

  // 4 brass standoffs
  for (const sy of [-0.22, 0.24]) {
    for (const sz of [-0.10, 0.10]) {
      const so = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 8), pal.copper)
      so.rotation.z = Math.PI / 2
      so.position.set(0.022, sy, sz)
      internalGroup.add(so)
    }
  }

  // Li-Ion battery in lower cradle
  const battery = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.24, 0.20), pal.slate)
  battery.position.set(-0.034, -0.10, 0)
  attachInkOutline(battery, 18)
  internalGroup.add(battery)
  const batBand = new THREE.Mesh(new THREE.BoxGeometry(0.040, 0.022, 0.21), pal.amber)
  batBand.position.set(-0.034, -0.10, 0)
  internalGroup.add(batBand)

  // MEMS Microphone capsule near bottom-left facing speaker
  const memsMic = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.07, 0.07), pal.copper)
  memsMic.position.set(-0.028, -0.22, -0.06)
  attachInkOutline(memsMic, 18)
  internalGroup.add(memsMic)

  // 11.025 kHz Anti-Aliasing ADC IC
  const adcChip = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.09, 0.09), pal.skyBlue)
  adcChip.position.set(-0.026, 0.09, -0.05)
  attachInkOutline(adcChip, 18)
  internalGroup.add(adcChip)

  // ARM DSP SoC + EMI shield can
  const dspSoc = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.14, 0.12), pal.silver)
  dspSoc.position.set(-0.028, 0.16, 0.05)
  attachInkOutline(dspSoc, 18)
  internalGroup.add(dspSoc)

  // FFC flex ribbon & red/ink power wire harnesses
  const redWire = buildCurvedConduit({
    points: [
      new THREE.Vector3(-0.036, 0.02, 0.04),
      new THREE.Vector3(-0.068, 0.06, 0.08),
      new THREE.Vector3(-0.034, 0.13, 0.06),
    ],
    radius: 0.008,
    material: pal.terracotta,
    tubularSegments: 12,
  })
  internalGroup.add(redWire)

  const blkWire = buildCurvedConduit({
    points: [
      new THREE.Vector3(-0.036, -0.21, -0.05),
      new THREE.Vector3(-0.066, -0.08, -0.09),
      new THREE.Vector3(-0.028, 0.05, -0.06),
    ],
    radius: 0.007,
    material: pal.darkInk,
    tubularSegments: 12,
  })
  internalGroup.add(blkWire)

  tagPart(parts, "mems-adc", internalGroup)
  parts.explodables.push({
    mesh: internalGroup,
    basePos: internalGroup.position.clone(),
    explodeDir: new THREE.Vector3(-0.08, 0.18, -0.45),
  })

  // Smartphone Outer Shell + Live OLED Screen (`smartphone-dsp`)
  const shellGroup = new THREE.Group()
  shellGroup.position.set(0.015, -0.01, 0)
  phoneAnchor.add(shellGroup)

  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.36), pal.whiteShell)
  attachInkOutline(frame, 16)
  shellGroup.add(frame)

  const camBump = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.14, 0.12), pal.darkInk)
  camBump.position.set(-0.058, 0.22, -0.08)
  shellGroup.add(camBump)

  const panel = createLiveInstrumentPanel(parts, {
    width: 0.30,
    height: 0.60,
    pxW: 200,
    pxH: 360,
    bezelMat: pal.darkInk,
  })
  panel.group.rotation.y = Math.PI / 2
  panel.group.position.set(0.048, 0, 0)
  shellGroup.add(panel.group)

  parts.cutawayShells.push(shellGroup)
  tagPart(parts, "smartphone-dsp", shellGroup)
  parts.explodables.push({
    mesh: shellGroup,
    basePos: shellGroup.position.clone(),
    explodeDir: new THREE.Vector3(0.06, 0.56, 0.52),
  })

  // Expanding Acoustic Music Wavefronts (Speaker -> Smartphone Mic)
  buildAcousticSoundWaves(root, parts, {
    origin: new THREE.Vector3(-1.98, -0.34, 0.02),
    direction: new THREE.Vector3(1, 0, 0),
    count: 4,
    maxDist: 0.68,
    baseRadius: 0.13,
    maxScale: 1.85,
    colorHex: 0xec8b53,
    speed: 1.25,
    tubeRadius: 0.014,
  })

  // Ambient café/bar noise wavefront (scales visibility with low SNR)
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
    const nr = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.01, 6, 28), noiseRingMat)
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
    const pulse = !isBroken && !isExploded ? Math.sin(elapsed * 9.5) * 0.014 : 0
    wooferGroup.position.x = 0.255 + pulse

    // Ambient bar noise rings intensify when SNR drops
    const noiseIntensity = Math.max(0.08, Math.min(0.82, (12 - res.snrDb) / 28))
    noiseRings.forEach((nr, i) => {
      nr.visible = !isExploded && res.snrDb < 14
      if (!nr.visible) return
      const phase = (elapsed * 0.85 + i * 0.33) % 1
      nr.position.y = -0.62 + phase * 0.56
      nr.scale.setScalar(0.75 + phase * 0.85)
      noiseRingMat.opacity = Math.sin(phase * Math.PI) * noiseIntensity
    })

    // Throttle live OLED canvas redraw to ~12 Hz
    if (panel.ctx && (lastDraw < 0 || elapsed - lastDraw > 0.08)) {
      lastDraw = elapsed
      drawShazamPhoneOled(panel, res, elapsed, isBroken)
    }
  })
}
