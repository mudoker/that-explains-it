import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"
import { createLiveInstrumentPanel, type LiveInstrumentPanel } from "@/lib/three/components/canvas-panel"

/**
 * High-detail 2-Way Studio Monitor + Beveled Titanium Smartphone + ADC Preamp Bridge
 */
export function buildSpeakerAndPhoneHardware(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
): { wooferGroup: THREE.Group; panel: LiveInstrumentPanel } {
  // === 1. SCULPTED 2-WAY STUDIO MONITOR (x = -2.28) ===
  const speakerRoot = new THREE.Group()
  speakerRoot.position.set(-2.28, -0.34, 0)
  root.add(speakerRoot)

  // Isolation plinth + 4 machined brass isolation spikes
  const spkFoot = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.56), pal.darkInk)
  spkFoot.position.set(0, -0.46, 0)
  attachInkOutline(spkFoot, 18)
  speakerRoot.add(spkFoot)
  for (const sx of [-0.21, 0.21]) {
    for (const sz of [-0.21, 0.21]) {
      const spike = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.018, 0.04, 12), pal.copper)
      spike.position.set(sx, -0.42, sz)
      attachInkOutline(spike, 20)
      speakerRoot.add(spike)
    }
  }

  // Acoustic cabinet with side chamfer trim ribs & top handle bar
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.78, 0.46), pal.slate)
  cabinet.position.set(0, -0.01, 0)
  attachInkOutline(cabinet, 18)
  speakerRoot.add(cabinet)

  const trimBand = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.03, 0.48), pal.copper)
  trimBand.position.set(0, 0.365, 0)
  attachInkOutline(trimBand, 18)
  speakerRoot.add(trimBand)

  const frontBaffle = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.72, 0.40), pal.darkInk)
  frontBaffle.position.set(0.23, -0.01, 0)
  attachInkOutline(frontBaffle, 18)
  speakerRoot.add(frontBaffle)

  // Deep contoured woofer basket + 6 hex mounting bolts + copper phase plug
  const wooferGroup = new THREE.Group()
  wooferGroup.position.set(0.258, -0.12, 0)
  speakerRoot.add(wooferGroup)

  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.018, 28), pal.silver)
  basket.rotation.z = Math.PI / 2
  basket.position.x = -0.008
  attachInkOutline(basket, 20)
  wooferGroup.add(basket)

  for (let b = 0; b < 6; b++) {
    const a = (b / 6) * Math.PI * 2
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.022, 6), pal.darkInk)
    bolt.rotation.z = Math.PI / 2
    bolt.position.set(0.002, Math.sin(a) * 0.148, Math.cos(a) * 0.148)
    wooferGroup.add(bolt)
  }

  const surround = new THREE.Mesh(new THREE.TorusGeometry(0.126, 0.022, 10, 28), pal.darkInk)
  surround.rotation.y = Math.PI / 2
  wooferGroup.add(surround)

  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.042, 0.055, 24), pal.amber)
  cone.rotation.z = -Math.PI / 2
  cone.position.x = -0.016
  attachInkOutline(cone, 22)
  wooferGroup.add(cone)

  const phasePlug = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.065, 16), pal.copper)
  phasePlug.rotation.z = -Math.PI / 2
  phasePlug.position.x = 0.016
  attachInkOutline(phasePlug, 20)
  wooferGroup.add(phasePlug)

  // Flared Horn Tweeter Waveguide + Silk Dome
  const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.052, 0.032, 20), pal.silver)
  horn.rotation.z = -Math.PI / 2
  horn.position.set(0.256, 0.18, 0)
  attachInkOutline(horn, 20)
  speakerRoot.add(horn)
  const tweeterDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.04, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    pal.iceBlue
  )
  tweeterDome.rotation.z = -Math.PI / 2
  tweeterDome.position.set(0.252, 0.18, 0)
  speakerRoot.add(tweeterDome)

  // Twin acoustic bass-reflex tubes
  for (const rz of [-0.10, 0.10]) {
    const port = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.008, 8, 18), pal.silver)
    port.rotation.y = Math.PI / 2
    port.position.set(0.258, -0.32, rz)
    speakerRoot.add(port)
    const cavity = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 12), pal.darkInk)
    cavity.rotation.z = Math.PI / 2
    cavity.position.set(0.25, -0.32, rz)
    speakerRoot.add(cavity)
  }

  // Slatted removable acoustic grille (cutaway)
  const grilleGroup = new THREE.Group()
  const grilleFrame = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.70, 0.38), pal.cream)
  grilleFrame.position.set(0.285, -0.01, 0)
  attachInkOutline(grilleFrame, 18)
  grilleGroup.add(grilleFrame)
  for (let s = -4; s <= 4; s++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.016, 0.32), pal.silver)
    slat.position.set(0.289, s * 0.068, 0)
    grilleGroup.add(slat)
  }
  speakerRoot.add(grilleGroup)
  parts.cutawayShells.push(grilleGroup)

  // Rear brass crossover terminal plate + toggle + braided AC cord
  const xoverPlate = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.20, 0.18), pal.copper)
  xoverPlate.position.set(-0.238, -0.24, 0)
  attachInkOutline(xoverPlate, 18)
  speakerRoot.add(xoverPlate)
  speakerRoot.add(
    buildCurvedConduit({
      points: [
        new THREE.Vector3(-0.255, -0.26, 0),
        new THREE.Vector3(-0.42, -0.29, 0),
        new THREE.Vector3(-0.50, -0.45, -0.14),
      ],
      radius: 0.016,
      material: pal.darkInk,
      nutMat: pal.silver,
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

  // === 2. SMARTPHONE DOCK, POPULATED MEMS/ADC/DSP PCB & PREAMP BRIDGE (x = -1.24) ===
  const phoneAnchor = new THREE.Group()
  phoneAnchor.position.set(-1.24, -0.34, 0.04)
  root.add(phoneAnchor)

  const dock = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.08, 0.46), pal.darkInk)
  dock.position.set(0, -0.42, 0)
  attachInkOutline(dock, 18)
  phoneAnchor.add(dock)
  const dockCollar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.36), pal.silver)
  dockCollar.position.set(0, -0.36, 0)
  attachInkOutline(dockCollar, 18)
  phoneAnchor.add(dockCollar)

  // Internal MEMS + ADC + ARM DSP + Battery Bay (`mems-adc`)
  const internalGroup = new THREE.Group()
  internalGroup.position.set(0, -0.01, 0)
  phoneAnchor.add(internalGroup)

  const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.58, 0.29), pal.sage)
  attachInkOutline(pcb, 18)
  internalGroup.add(pcb)

  for (const sy of [-0.24, 0.24]) {
    for (const sz of [-0.11, 0.11]) {
      const so = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.055, 8), pal.copper)
      so.rotation.z = Math.PI / 2
      so.position.set(0.02, sy, sz)
      internalGroup.add(so)
    }
  }
  const battery = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.24, 0.20), pal.slate)
  battery.position.set(-0.034, -0.11, 0)
  attachInkOutline(battery, 18)
  internalGroup.add(battery)
  const memsMic = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.075, 0.075), pal.copper)
  memsMic.position.set(-0.030, -0.22, -0.06)
  attachInkOutline(memsMic, 18)
  internalGroup.add(memsMic)
  const adcChip = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.09, 0.09), pal.skyBlue)
  adcChip.position.set(-0.028, 0.09, -0.055)
  attachInkOutline(adcChip, 18)
  internalGroup.add(adcChip)
  const dspSoc = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.14, 0.12), pal.silver)
  dspSoc.position.set(-0.030, 0.16, 0.055)
  attachInkOutline(dspSoc, 18)
  internalGroup.add(dspSoc)
  // SMD Electrolytic caps & harness wires
  for (let c = 0; c < 3; c++) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.035, 10), pal.amber)
    cap.rotation.z = Math.PI / 2
    cap.position.set(-0.028, 0.01 + c * 0.035, 0.09)
    internalGroup.add(cap)
  }
  internalGroup.add(
    buildCurvedConduit({
      points: [new THREE.Vector3(-0.036, 0.02, 0.04), new THREE.Vector3(-0.068, 0.08, 0.08), new THREE.Vector3(-0.034, 0.14, 0.06)],
      radius: 0.008,
      material: pal.terracotta,
      tubularSegments: 10,
    }),
    buildCurvedConduit({
      points: [new THREE.Vector3(-0.036, -0.21, -0.05), new THREE.Vector3(-0.066, -0.06, -0.09), new THREE.Vector3(-0.028, 0.06, -0.06)],
      radius: 0.007,
      material: pal.darkInk,
      tubularSegments: 10,
    })
  )
  tagPart(parts, "mems-adc", internalGroup)
  parts.explodables.push({
    mesh: internalGroup,
    basePos: internalGroup.position.clone(),
    explodeDir: new THREE.Vector3(-0.08, 0.18, -0.46),
  })

  // Beveled Smartphone Outer Chassis + Side Buttons + Triple Camera + OLED (`smartphone-dsp`)
  const shellGroup = new THREE.Group()
  shellGroup.position.set(0.015, 0, 0)
  phoneAnchor.add(shellGroup)
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.36), pal.whiteShell)
  attachInkOutline(frame, 16)
  shellGroup.add(frame)
  const sideBtn = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.09, 0.02), pal.copper)
  sideBtn.position.set(0, 0.12, 0.185)
  shellGroup.add(sideBtn)
  const camBump = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.15, 0.13), pal.darkInk)
  camBump.position.set(-0.058, 0.22, -0.08)
  shellGroup.add(camBump)
  for (const [ly, lz] of [[0.25, -0.10], [0.19, -0.10], [0.22, -0.05]]) {
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.018, 12), pal.skyBlue)
    lens.rotation.z = Math.PI / 2
    lens.position.set(-0.072, ly, lz)
    shellGroup.add(lens)
  }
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
    explodeDir: new THREE.Vector3(0.06, 0.56, 0.54),
  })

  // Port-normal Shielded Coax Bridge -> Spectrogram Station 2 (zero floating gap!)
  root.add(
    buildCurvedConduit({
      points: [
        new THREE.Vector3(-1.05, -0.71, 0.04),
        new THREE.Vector3(-0.88, -0.71, 0.04),
        new THREE.Vector3(-0.76, -0.66, 0),
        new THREE.Vector3(-0.63, -0.66, 0),
      ],
      radius: 0.018,
      material: pal.teal,
      nutMat: pal.copper,
      addEndNuts: true,
      tubularSegments: 16,
    })
  )

  return { wooferGroup, panel }
}
