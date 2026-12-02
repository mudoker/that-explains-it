import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * Air Purifier Upper Centrifugal Impeller Fan, Laser PM2.5 Optical Dust Sensor
 * & Top Spiral Exhaust Grille + AQI Status Ring Sub-Assembly
 */
export function buildPurifierFanAndSensor(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. Mid-Deck Acoustic Bulkhead + Brushless Centrifugal Impeller (y = +0.58)
  const fanBay = new THREE.Group()
  fanBay.position.y = 0.58
  root.add(fanBay)

  const motorCore = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.28, 18), pal.slate)
  motorCore.position.y = -0.14
  attachInkOutline(motorCore, 18)
  fanBay.add(motorCore)

  const impeller = new THREE.Group()
  fanBay.add(impeller)
  parts.rotorsY.push(impeller)

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.22, 18), pal.sandyOrange)
  attachInkOutline(hub, 20)
  impeller.add(hub)

  for (let b = 0; b < 9; b++) {
    const a = (b / 9) * Math.PI * 2
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.20, 0.028), pal.skyBlue)
    blade.position.set(Math.cos(a) * 0.40, 0.02, Math.sin(a) * 0.40)
    blade.rotation.y = -a + 0.45
    blade.rotation.x = 0.28
    attachInkOutline(blade, 18)
    impeller.add(blade)
  }

  parts.brokenTiltParts.push({
    obj: impeller,
    baseRot: impeller.rotation.clone(),
    brokenRot: new THREE.Euler(0.32, 0, 0.25),
  })
  tagPart(parts, "purifier-fan", fanBay)

  parts.explodables.push({
    mesh: fanBay,
    basePos: fanBay.position.clone(),
    explodeDir: new THREE.Vector3(0, 1.25, 0),
  })

  // 2. Top Spiral Exhaust Grille + Glowing AQI Air-Quality Status Ring (y = +1.36)
  const topCap = new THREE.Group()
  topCap.position.y = 1.36
  root.add(topCap)

  const outerRim = new THREE.Mesh(new THREE.TorusGeometry(0.79, 0.055, 10, 32), pal.silver)
  outerRim.rotation.x = Math.PI / 2
  attachInkOutline(outerRim, 20)
  topCap.add(outerRim)

  const aqiRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.028, 8, 28), pal.teal)
  aqiRing.rotation.x = Math.PI / 2
  aqiRing.position.y = 0.02
  topCap.add(aqiRing)

  for (let v = 0; v < 12; v++) {
    const a = (v / 12) * Math.PI * 2
    const vane = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.024, 0.045), pal.cream)
    vane.position.set(Math.cos(a) * 0.38, 0, Math.sin(a) * 0.38)
    vane.rotation.y = -a + 0.35
    topCap.add(vane)
  }
  tagPart(parts, "purifier-housing", topCap)

  parts.explodables.push({
    mesh: topCap,
    basePos: topCap.position.clone(),
    explodeDir: new THREE.Vector3(0, 1.75, 0),
  })

  // 3. Side-Mounted Laser PM2.5 Optical Scattering Dust Sensor Module
  const sensorGroup = new THREE.Group()
  sensorGroup.position.set(0.84, 0.42, 0)
  root.add(sensorGroup)

  const sensorBox = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.32, 0.26), pal.teal)
  attachInkOutline(sensorBox, 18)
  sensorGroup.add(sensorBox)

  const laserDiode = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.08, 10), pal.amber)
  laserDiode.rotation.z = Math.PI / 2
  laserDiode.position.set(0.08, 0.06, 0)
  sensorGroup.add(laserDiode)
  tagPart(parts, "pm25-sensor", sensorGroup)

  parts.explodables.push({
    mesh: sensorGroup,
    basePos: sensorGroup.position.clone(),
    explodeDir: new THREE.Vector3(1.05, 0.45, -0.25),
  })
}
