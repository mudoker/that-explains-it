import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * High-Density Air Purifier Upper Assembly:
 *   7. Acoustic Venturi Mid-Deck Bulkhead & BLDC Inverter Motor Control PCB (`motor-control-pcb`)
 *   8. 12-Pole Copper Brushless Stator & Backward-Curved Centrifugal Impeller (`purifier-fan`)
 *   9. Laser PM2.5 + TVOC Optical Labyrinth Dust Sensor Module (`pm25-sensor`)
 *  10. Top Spiral Exhaust Grille, Capacitive Touch UI Puck & AQI LED Ring (`top-exhaust-ui`)
 */
export function buildPurifierFanAndSensor(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // -------------------------------------------------------------------------
  // 7. ACOUSTIC VENTURI BULKHEAD & BLDC INVERTER MOTOR CONTROL PCB
  // -------------------------------------------------------------------------
  const bulkheadGroup = new THREE.Group()
  bulkheadGroup.position.y = 0.28
  root.add(bulkheadGroup)

  // Sealed Acoustic Divider Deck separating dirty filter bay from clean fan bay
  const dividerRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.15, 10, 28), pal.slate)
  dividerRing.rotation.x = Math.PI / 2
  dividerRing.scale.set(1, 1, 0.35)
  attachInkOutline(dividerRing, 20)
  bulkheadGroup.add(dividerRing)

  // Bellmouth Venturi Throat Funnel guiding clean air smoothly into impeller eye
  const venturiCone = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.48, 0.18, 24, 1, true), pal.silver)
  venturiCone.position.y = 0.04
  attachInkOutline(venturiCone, 20)
  bulkheadGroup.add(venturiCone)

  // Circular BLDC Inverter Driver PCB mounted on Bulkhead (MOSFETs, MCU, Heatsink)
  const driverPcb = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.10, 6, 24), pal.teal)
  driverPcb.rotation.x = Math.PI / 2
  driverPcb.scale.set(1, 1, 0.18)
  driverPcb.position.y = 0.09
  bulkheadGroup.add(driverPcb)

  for (let m = 0; m < 6; m++) {
    const a = (m / 6) * Math.PI * 2
    const mosfet = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.045), pal.darkInk)
    mosfet.position.set(Math.cos(a) * 0.52, 0.125, Math.sin(a) * 0.52)
    mosfet.rotation.y = -a
    bulkheadGroup.add(mosfet)
  }

  const mcuChip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.032, 0.12), pal.darkInk)
  mcuChip.position.set(0, 0.12, 0.52)
  attachInkOutline(mcuChip, 16)
  bulkheadGroup.add(mcuChip)

  const invSink = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.06), pal.silver)
  invSink.position.set(-0.46, 0.14, 0)
  invSink.rotation.y = Math.PI / 2
  attachInkOutline(invSink, 16)
  bulkheadGroup.add(invSink)

  tagPart(parts, "motor-control-pcb", bulkheadGroup)
  parts.explodables.push({
    mesh: bulkheadGroup,
    basePos: bulkheadGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.62, -1.45),
  })

  // -------------------------------------------------------------------------
  // 8. 12-POLE COPPER BRUSHLESS STATOR & BACKWARD-CURVED CENTRIFUGAL IMPELLER
  // -------------------------------------------------------------------------
  const fanBay = new THREE.Group()
  fanBay.position.y = 0.64
  root.add(fanBay)

  // Exposed 12-Pole Copper Brushless Stator Windings under Rotor Bell
  const statorBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.18, 18), pal.slate)
  statorBase.position.y = -0.16
  attachInkOutline(statorBase, 18)
  fanBay.add(statorBase)

  for (let p = 0; p < 12; p++) {
    const a = (p / 12) * Math.PI * 2
    const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.12, 8), pal.copper)
    coil.position.set(Math.cos(a) * 0.16, -0.14, Math.sin(a) * 0.16)
    fanBay.add(coil)
  }

  const impeller = new THREE.Group()
  fanBay.add(impeller)
  parts.rotorsY.push(impeller)

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.24, 0.24, 20), pal.sandyOrange)
  attachInkOutline(hub, 20)
  impeller.add(hub)

  // Upper & Lower Shroud Rings enclosing the 9 Backward-Curved Centrifugal Blades
  const shroudRing = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.022, 8, 28), pal.silver)
  shroudRing.rotation.x = Math.PI / 2
  shroudRing.position.y = 0.10
  impeller.add(shroudRing)

  for (let b = 0; b < 9; b++) {
    const a = (b / 9) * Math.PI * 2
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.20, 0.028), pal.skyBlue)
    blade.position.set(Math.cos(a) * 0.40, 0.02, Math.sin(a) * 0.40)
    blade.rotation.y = -a + 0.48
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
    explodeDir: new THREE.Vector3(0, 1.30, 0),
  })

  // -------------------------------------------------------------------------
  // 9. LASER PM2.5 + TVOC OPTICAL SCATTERING DUST SENSOR MODULE
  // -------------------------------------------------------------------------
  const sensorGroup = new THREE.Group()
  sensorGroup.position.set(0.84, 0.42, 0)
  root.add(sensorGroup)

  const sensorBox = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.36, 0.30), pal.teal)
  attachInkOutline(sensorBox, 18)
  sensorGroup.add(sensorBox)

  // 650 nm Laser Diode Barrel + Focusing Lens + Optical Photodiode Receiver
  const laserBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.12, 12), pal.copper)
  laserBarrel.rotation.z = Math.PI / 2
  laserBarrel.position.set(0.09, 0.08, 0.05)
  attachInkOutline(laserBarrel, 16)
  sensorGroup.add(laserBarrel)

  const laserTip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 10), pal.amber)
  laserTip.rotation.z = Math.PI / 2
  laserTip.position.set(0.15, 0.08, 0.05)
  sensorGroup.add(laserTip)

  const microFan = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.04, 14), pal.darkInk)
  microFan.rotation.z = Math.PI / 2
  microFan.position.set(0.10, -0.08, -0.05)
  attachInkOutline(microFan, 16)
  sensorGroup.add(microFan)

  const tvocChip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 0.08), pal.silver)
  tvocChip.position.set(0.10, 0.06, -0.08)
  sensorGroup.add(tvocChip)

  tagPart(parts, "pm25-sensor", sensorGroup)
  parts.explodables.push({
    mesh: sensorGroup,
    basePos: sensorGroup.position.clone(),
    explodeDir: new THREE.Vector3(1.25, 0.52, -0.35),
  })

  // -------------------------------------------------------------------------
  // 10. TOP SPIRAL EXHAUST GRILLE + CAPACITIVE TOUCH UI PUCK + AQI LED RING
  // -------------------------------------------------------------------------
  const topCap = new THREE.Group()
  topCap.position.y = 1.36
  root.add(topCap)

  const outerRim = new THREE.Mesh(new THREE.TorusGeometry(0.79, 0.055, 10, 32), pal.silver)
  outerRim.rotation.x = Math.PI / 2
  attachInkOutline(outerRim, 20)
  topCap.add(outerRim)

  const aqiRingMat = new THREE.MeshBasicMaterial({ color: 0x22c55e })
  parts.materials.push(aqiRingMat)
  const aqiRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.036, 8, 28), aqiRingMat)
  aqiRing.rotation.x = Math.PI / 2
  aqiRing.position.y = 0.028
  topCap.add(aqiRing)

  parts.inputUpdaters.push((inputs, { isBroken }) => {
    if (isBroken) {
      aqiRingMat.color.setHex(0xef4444)
      return
    }
    const pm = inputs["initialPm25"] ?? 85
    const fan = inputs["fanSpeed"] ?? 75
    const load = inputs["filterLoad"] ?? 15
    const effPm = pm * (1 - (fan / 140) * (1 - load / 160))
    aqiRingMat.color.setHex(effPm > 110 ? 0xef4444 : effPm > 52 ? 0xf59e0b : 0x22c55e)
  })

  for (let v = 0; v < 12; v++) {
    const a = (v / 12) * Math.PI * 2
    const vane = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.024, 0.045), pal.cream)
    vane.position.set(Math.cos(a) * 0.38, 0, Math.sin(a) * 0.38)
    vane.rotation.y = -a + 0.35
    topCap.add(vane)
  }

  // Center Capacitive Touch Control Display Puck + Tactile Icon Dots
  const uiPuck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.06, 22), pal.darkInk)
  uiPuck.position.y = 0.02
  attachInkOutline(uiPuck, 18)
  topCap.add(uiPuck)

  const pwrIcon = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 16), pal.sandyOrange)
  pwrIcon.rotation.x = Math.PI / 2
  pwrIcon.position.set(0, 0.055, 0)
  topCap.add(pwrIcon)

  for (let d = 0; d < 4; d++) {
    const a = (d / 4) * Math.PI * 2
    const touchDot = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 10), pal.skyBlue)
    touchDot.position.set(Math.cos(a) * 0.14, 0.055, Math.sin(a) * 0.14)
    topCap.add(touchDot)
  }

  tagPart(parts, "top-exhaust-ui", topCap)
  parts.explodables.push({
    mesh: topCap,
    basePos: topCap.position.clone(),
    explodeDir: new THREE.Vector3(0, 2.02, 0),
  })
}
