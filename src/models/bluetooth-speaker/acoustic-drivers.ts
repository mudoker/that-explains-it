import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

function addSpeakerWire(
  parent: THREE.Object3D,
  pts: [number, number, number][],
  mat: THREE.Material
) {
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)))
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.015, 6, false), mat)
  parent.add(mesh)
}

/**
 * Dual Neodymium Full-Range Acoustic Drivers (Mounted on Structural Acoustic Baffle +
 * Twisted Speaker Wire Harnesses to Amplifier PCB) & Twin Side Passive Bass Radiators
 */
export function buildSpeakerAcousticDrivers(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. DUAL FRONT FULL-RANGE NEODYMIUM DRIVERS + STRUCTURAL BAFFLE + WIRE HARNESSES
  const driversGroup = new THREE.Group()
  root.add(driversGroup)

  // Molded Front Acoustic Sub-Baffle Bridge anchoring both drivers flush to the chassis
  const baffleBar = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.14, 0.06), pal.steel)
  baffleBar.position.set(0, 0.44, 0.44)
  attachInkOutline(baffleBar, 18)
  driversGroup.add(baffleBar)

  const baffleBot = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.14, 0.06), pal.steel)
  baffleBot.position.set(0, -0.44, 0.44)
  attachInkOutline(baffleBot, 18)
  driversGroup.add(baffleBot)

  for (let i = 0; i < 2; i++) {
    const xPos = i === 0 ? -0.60 : 0.60
    const sign = i === 0 ? -1 : 1
    const drv = new THREE.Group()
    drv.position.set(xPos, 0, 0.24)
    driversGroup.add(drv)

    // Neodymium Magnet Slug & Steel Back Plate (Rear of driver)
    const magnet = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.16, 20), pal.silver)
    magnet.rotation.x = Math.PI / 2
    magnet.position.z = -0.22
    attachInkOutline(magnet, 20)
    drv.add(magnet)

    // Wound Copper Voice Coil Bobbin
    const voiceCoil = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.18, 18), pal.copper)
    voiceCoil.rotation.x = Math.PI / 2
    voiceCoil.position.z = -0.08
    attachInkOutline(voiceCoil, 18)
    drv.add(voiceCoil)

    // Corrugated Spider Suspension Ring
    const spider = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 8, 22), pal.amber)
    spider.position.z = -0.02
    drv.add(spider)

    // Outer Stamped Steel Basket Frame + 4 Mounting Struts + Solder Terminal Lug Tab
    const basketRim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 10, 28), pal.darkInk)
    basketRim.position.z = 0.20
    attachInkOutline(basketRim, 20)
    drv.add(basketRim)

    const termTab = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.08, 0.03), pal.amber)
    termTab.position.set(0, 0.26, -0.08)
    attachInkOutline(termTab, 16)
    drv.add(termTab)

    for (let b = 0; b < 4; b++) {
      const a = (b / 4) * Math.PI * 2 + Math.PI / 4
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.36, 6), pal.steel)
      strut.position.set(Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0.02)
      strut.rotation.x = Math.PI / 2
      drv.add(strut)
    }

    // Vibrating Acoustic Cone Diaphragm + Center Dome Dust Cap (Pulses via algoNodes!)
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.11, 0.22, 24, 1, true), pal.slate)
    cone.rotation.x = Math.PI / 2
    cone.position.z = 0.10
    attachInkOutline(cone, 22)
    drv.add(cone)
    parts.algoNodes.push({ mesh: cone, idx: i })

    const dustCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2),
      pal.sandyOrange
    )
    dustCap.rotation.x = Math.PI / 2
    dustCap.position.z = 0.04
    attachInkOutline(dustCap, 20)
    drv.add(dustCap)

    // Twisted Red (+) & Black (-) Speaker Wire Pair from Main PCB JST Header to Driver Terminal Tab
    addSpeakerWire(
      driversGroup,
      [
        [sign * 0.54, 0.30, -0.07],
        [sign * 0.56, 0.34, 0.02],
        [xPos - 0.03, 0.30, 0.12],
        [xPos - 0.03, 0.26, 0.16],
      ],
      pal.terracotta
    )
    addSpeakerWire(
      driversGroup,
      [
        [sign * 0.58, 0.30, -0.07],
        [sign * 0.62, 0.32, 0.04],
        [xPos + 0.03, 0.29, 0.12],
        [xPos + 0.03, 0.26, 0.16],
      ],
      pal.darkInk
    )

    if (i === 0) {
      parts.brokenTiltParts.push({
        obj: cone,
        baseRot: cone.rotation.clone(),
        brokenRot: new THREE.Euler(Math.PI / 2 + 0.32, 0.22, 0.18),
      })
    }
  }
  tagPart(parts, "acoustic-drivers", driversGroup)

  parts.explodables.push({
    mesh: driversGroup,
    basePos: driversGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, 0.78),
  })

  // 2. TWIN SIDE-MOUNTED WEIGHTED PASSIVE BASS RADIATORS (x = -1.38 and x = +1.38)
  for (let s = 0; s < 2; s++) {
    const sign = s === 0 ? -1 : 1
    const radGroup = new THREE.Group()
    radGroup.position.set(sign * 1.38, 0, 0)
    root.add(radGroup)

    const surround = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.065, 12, 32), pal.darkInk)
    surround.rotation.y = Math.PI / 2
    attachInkOutline(surround, 22)
    radGroup.add(surround)

    const bassPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.50, 0.055, 28), pal.silver)
    bassPlate.rotation.z = Math.PI / 2
    attachInkOutline(bassPlate, 22)
    radGroup.add(bassPlate)
    parts.algoNodes.push({ mesh: bassPlate, idx: s + 2 })

    // Internal Tuned Steel Mass Counterweight Disk bonded to rear of Passive Radiator
    const massDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 20), pal.steel)
    massDisk.rotation.z = Math.PI / 2
    massDisk.position.x = -sign * 0.05
    attachInkOutline(massDisk, 18)
    radGroup.add(massDisk)

    const accentDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.072, 20), pal.sandyOrange)
    accentDisc.rotation.z = Math.PI / 2
    attachInkOutline(accentDisc, 20)
    radGroup.add(accentDisc)

    tagPart(parts, "passive-radiators", radGroup)
    parts.explodables.push({
      mesh: radGroup,
      basePos: radGroup.position.clone(),
      explodeDir: new THREE.Vector3(sign * 1.18, 0, 0),
    })
  }
}
