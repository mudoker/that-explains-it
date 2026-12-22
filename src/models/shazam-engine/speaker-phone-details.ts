import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"
import { createLiveInstrumentPanel, type LiveInstrumentPanel } from "@/lib/three/components/canvas-panel"
import { createHardwarePalette, createSilkscreenPlate } from "@/lib/three/components/hardware-label"

/**
 * Realistic Matte-Charcoal Reference Studio Monitor + Slim Dark-Titanium Smartphone
 */
export function buildSpeakerAndPhoneHardware(
  root: THREE.Group,
  parts: MovingPartsState
): { wooferGroup: THREE.Group; panel: LiveInstrumentPanel } {
  const hw = createHardwarePalette(parts)

  // === 1. MATTE-CHARCOAL & COPPER 2-WAY REFERENCE MONITOR (x = -2.28) ===
  const speakerRoot = new THREE.Group()
  speakerRoot.position.set(-2.28, -0.34, 0)
  root.add(speakerRoot)

  const spkFoot = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.56), hw.charcoal)
  spkFoot.position.set(0, -0.46, 0)
  attachInkOutline(spkFoot, 18)
  speakerRoot.add(spkFoot)
  for (const sx of [-0.21, 0.21]) {
    for (const sz of [-0.21, 0.21]) {
      const spike = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.018, 0.04, 12), hw.brass)
      spike.position.set(sx, -0.42, sz)
      attachInkOutline(spike, 20)
      speakerRoot.add(spike)
    }
  }

  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.78, 0.46), hw.graphite)
  cabinet.position.set(0, -0.01, 0)
  attachInkOutline(cabinet, 18)
  speakerRoot.add(cabinet)
  const trimBand = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.028, 0.48), hw.copper)
  trimBand.position.set(0, 0.365, 0)
  attachInkOutline(trimBand, 18)
  speakerRoot.add(trimBand)
  const frontBaffle = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.72, 0.40), hw.charcoal)
  frontBaffle.position.set(0.23, -0.01, 0)
  attachInkOutline(frontBaffle, 18)
  speakerRoot.add(frontBaffle)

  // Woven-graphite woofer cone + 6 stainless hex bolts + copper phase plug
  const wooferGroup = new THREE.Group()
  wooferGroup.position.set(0.258, -0.12, 0)
  speakerRoot.add(wooferGroup)
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.018, 28), hw.brushedSteel)
  basket.rotation.z = Math.PI / 2
  basket.position.x = -0.008
  attachInkOutline(basket, 20)
  wooferGroup.add(basket)
  for (let b = 0; b < 6; b++) {
    const a = (b / 6) * Math.PI * 2
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.022, 6), hw.charcoal)
    bolt.rotation.z = Math.PI / 2
    bolt.position.set(0.002, Math.sin(a) * 0.148, Math.cos(a) * 0.148)
    wooferGroup.add(bolt)
  }
  const surround = new THREE.Mesh(new THREE.TorusGeometry(0.126, 0.022, 10, 28), hw.charcoal)
  surround.rotation.y = Math.PI / 2
  wooferGroup.add(surround)
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.042, 0.055, 24), hw.silicon)
  cone.rotation.z = -Math.PI / 2
  cone.position.x = -0.016
  attachInkOutline(cone, 22)
  wooferGroup.add(cone)
  const phasePlug = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.065, 16), hw.copper)
  phasePlug.rotation.z = -Math.PI / 2
  phasePlug.position.x = 0.016
  attachInkOutline(phasePlug, 20)
  wooferGroup.add(phasePlug)

  // Brushed-steel horn tweeter waveguide + silk dome
  const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.052, 0.032, 20), hw.brushedSteel)
  horn.rotation.z = -Math.PI / 2
  horn.position.set(0.256, 0.18, 0)
  attachInkOutline(horn, 20)
  speakerRoot.add(horn)
  const tweeterDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.04, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    hw.copper
  )
  tweeterDome.rotation.z = -Math.PI / 2
  tweeterDome.position.set(0.252, 0.18, 0)
  speakerRoot.add(tweeterDome)

  for (const rz of [-0.10, 0.10]) {
    const port = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 8, 18), hw.brushedSteel)
    port.rotation.y = Math.PI / 2
    port.position.set(0.258, -0.32, rz)
    speakerRoot.add(port)
    const cavity = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 12), hw.charcoal)
    cavity.rotation.z = Math.PI / 2
    cavity.position.set(0.25, -0.32, rz)
    speakerRoot.add(cavity)
  }

  // Removable slatted acoustic grille (cutaway)
  const grilleGroup = new THREE.Group()
  const grilleFrame = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.70, 0.38), hw.aluminum)
  grilleFrame.position.set(0.285, -0.01, 0)
  attachInkOutline(grilleFrame, 18)
  grilleGroup.add(grilleFrame)
  for (let s = -4; s <= 4; s++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.014, 0.32), hw.graphite)
    slat.position.set(0.289, s * 0.068, 0)
    grilleGroup.add(slat)
  }
  speakerRoot.add(grilleGroup)
  parts.cutawayShells.push(grilleGroup)

  const spkBadge = createSilkscreenPlate(parts, "REF MONITOR", { width: 0.32, height: 0.056 })
  spkBadge.rotation.y = Math.PI / 2
  spkBadge.position.set(0.24, -0.455, 0)
  speakerRoot.add(spkBadge)

  const xoverPlate = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.20, 0.18), hw.brass)
  xoverPlate.position.set(-0.238, -0.24, 0)
  attachInkOutline(xoverPlate, 18)
  speakerRoot.add(xoverPlate)
  speakerRoot.add(
    buildCurvedConduit({
      points: [new THREE.Vector3(-0.255, -0.26, 0), new THREE.Vector3(-0.42, -0.29, 0), new THREE.Vector3(-0.50, -0.45, -0.14)],
      radius: 0.016,
      material: hw.charcoal,
      nutMat: hw.brushedSteel,
      addEndNuts: true,
      tubularSegments: 16,
    })
  )

  tagPart(parts, "speaker-source", speakerRoot)
  parts.explodables.push({
    mesh: speakerRoot,
    basePos: speakerRoot.position.clone(),
    explodeDir: new THREE.Vector3(-0.62, 0.0, 0.0),
  })

  // === 2. SLIM DARK-TITANIUM SMARTPHONE + MEMS/ADC PCB (x = -1.24) ===
  const phoneAnchor = new THREE.Group()
  phoneAnchor.position.set(-1.24, -0.34, 0.04)
  root.add(phoneAnchor)

  const dock = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.075, 0.46), hw.graphite)
  dock.position.set(0, -0.42, 0)
  attachInkOutline(dock, 18)
  phoneAnchor.add(dock)
  const dockCollar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.36), hw.aluminum)
  dockCollar.position.set(0, -0.36, 0)
  attachInkOutline(dockCollar, 18)
  phoneAnchor.add(dockCollar)

  const internalGroup = new THREE.Group()
  internalGroup.position.set(0, -0.01, 0)
  phoneAnchor.add(internalGroup)
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.58, 0.29), hw.pcbGreen)
  attachInkOutline(pcb, 18)
  internalGroup.add(pcb)
  for (const sy of [-0.24, 0.24]) {
    for (const sz of [-0.11, 0.11]) {
      const so = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.055, 8), hw.brass)
      so.rotation.z = Math.PI / 2
      so.position.set(0.02, sy, sz)
      internalGroup.add(so)
    }
  }
  const battery = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.24, 0.20), hw.charcoal)
  battery.position.set(-0.034, -0.11, 0)
  attachInkOutline(battery, 18)
  internalGroup.add(battery)
  const memsMic = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.075, 0.075), hw.copper)
  memsMic.position.set(-0.030, -0.22, -0.06)
  attachInkOutline(memsMic, 18)
  internalGroup.add(memsMic)
  const adcChip = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.09, 0.09), hw.silicon)
  adcChip.position.set(-0.028, 0.09, -0.055)
  attachInkOutline(adcChip, 18)
  internalGroup.add(adcChip)
  const dspSoc = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.14, 0.12), hw.brushedSteel)
  dspSoc.position.set(-0.030, 0.16, 0.055)
  attachInkOutline(dspSoc, 18)
  internalGroup.add(dspSoc)
  internalGroup.add(
    buildCurvedConduit({
      points: [new THREE.Vector3(-0.036, 0.02, 0.04), new THREE.Vector3(-0.068, 0.08, 0.08), new THREE.Vector3(-0.034, 0.14, 0.06)],
      radius: 0.008,
      material: hw.copper,
      tubularSegments: 10,
    }),
    buildCurvedConduit({
      points: [new THREE.Vector3(-0.036, -0.21, -0.05), new THREE.Vector3(-0.066, -0.06, -0.09), new THREE.Vector3(-0.028, 0.06, -0.06)],
      radius: 0.007,
      material: hw.charcoal,
      tubularSegments: 10,
    })
  )
  tagPart(parts, "mems-adc", internalGroup)
  parts.explodables.push({
    mesh: internalGroup,
    basePos: internalGroup.position.clone(),
    explodeDir: new THREE.Vector3(-0.08, 0.18, -0.46),
  })

  // Slim dark-titanium smartphone shell + triple-camera ring + OLED
  const shellGroup = new THREE.Group()
  shellGroup.position.set(0.015, 0, 0)
  phoneAnchor.add(shellGroup)
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.72, 0.36), hw.graphite)
  attachInkOutline(frame, 16)
  shellGroup.add(frame)
  const sideBtn = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.09, 0.018), hw.brushedSteel)
  sideBtn.position.set(0, 0.12, 0.184)
  shellGroup.add(sideBtn)
  const camBump = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.15, 0.13), hw.charcoal)
  camBump.position.set(-0.048, 0.22, -0.08)
  shellGroup.add(camBump)
  for (const [ly, lz] of [[0.25, -0.10], [0.19, -0.10], [0.22, -0.05]]) {
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.016, 12), hw.opticBlue)
    lens.rotation.z = Math.PI / 2
    lens.position.set(-0.062, ly, lz)
    shellGroup.add(lens)
  }
  const panel = createLiveInstrumentPanel(parts, {
    width: 0.30,
    height: 0.60,
    pxW: 200,
    pxH: 360,
    bezelMat: hw.charcoal,
  })
  panel.group.rotation.y = Math.PI / 2
  panel.group.position.set(0.038, 0, 0)
  shellGroup.add(panel.group)

  parts.cutawayShells.push(shellGroup)
  tagPart(parts, "smartphone-dsp", shellGroup)
  parts.explodables.push({
    mesh: shellGroup,
    basePos: shellGroup.position.clone(),
    explodeDir: new THREE.Vector3(0.06, 0.56, 0.54),
  })

  root.add(
    buildCurvedConduit({
      points: [new THREE.Vector3(-1.05, -0.71, 0.04), new THREE.Vector3(-0.88, -0.71, 0.04), new THREE.Vector3(-0.76, -0.66, 0), new THREE.Vector3(-0.63, -0.66, 0)],
      radius: 0.017,
      material: hw.tealOptic,
      nutMat: hw.copper,
      addEndNuts: true,
      tubularSegments: 16,
    })
  )

  return { wooferGroup, panel }
}
