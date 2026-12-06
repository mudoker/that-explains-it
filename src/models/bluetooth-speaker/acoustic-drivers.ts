import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * Dual Neodymium Full-Range Acoustic Drivers (Magnet + Copper Voice Coil + Vibrating Cone)
 * & Twin Side-Mounted Weighted Passive Bass Radiators Sub-Assembly
 */
export function buildSpeakerAcousticDrivers(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. DUAL FRONT FULL-RANGE NEODYMIUM DRIVERS (x = -0.62 and x = +0.62)
  const driversGroup = new THREE.Group()
  root.add(driversGroup)

  for (let i = 0; i < 2; i++) {
    const xPos = i === 0 ? -0.60 : 0.60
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

    // Outer Stamped Steel Basket Frame + 4 Mounting Bolts
    const basketRim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.045, 10, 28), pal.darkInk)
    basketRim.position.z = 0.20
    attachInkOutline(basketRim, 20)
    drv.add(basketRim)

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

    const dustCap = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), pal.sandyOrange)
    dustCap.rotation.x = Math.PI / 2
    dustCap.position.z = 0.04
    attachInkOutline(dustCap, 20)
    drv.add(dustCap)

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

    // Flexible Rubber Roll Surround
    const surround = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.065, 12, 32), pal.darkInk)
    surround.rotation.y = Math.PI / 2
    attachInkOutline(surround, 22)
    radGroup.add(surround)

    // Weighted Brushed Aluminum Bass Diaphragm Plate (Pulses in phase with bass!)
    const bassPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.50, 0.055, 28), pal.silver)
    bassPlate.rotation.z = Math.PI / 2
    attachInkOutline(bassPlate, 22)
    radGroup.add(bassPlate)
    parts.algoNodes.push({ mesh: bassPlate, idx: s + 2 })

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
