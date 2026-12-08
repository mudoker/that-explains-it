import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"

/**
 * MagSafe Qi2 Charging Stand Base (Sealed Aluminum Housing + Granular GaN PCB + Secondary Pad),
 * Machined Neck + Internal Power Harness + Ball-Joint Hinge + 18-Magnet Qi2 Tx Puck
 */
export function buildMagSafeStandAndCoils(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. WEIGHTED ALUMINUM BASE + SEALED TOP LID (cutawayShell) + GRANULAR GaN PCB
  const standBase = new THREE.Group()
  standBase.position.set(0, -1.28, -0.18)
  root.add(standBase)

  const baseLower = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 1.00, 0.16, 32), pal.silver)
  attachInkOutline(baseLower, 20)
  standBase.add(baseLower)

  const rubberFoot = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.028, 8, 32), pal.darkInk)
  rubberFoot.rotation.x = Math.PI / 2
  rubberFoot.position.y = -0.08
  standBase.add(rubberFoot)

  // Granular GaN Power Delivery PCB Inside Base Cavity
  const ganPcb = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.035, 28), pal.teal)
  ganPcb.position.y = 0.05
  attachInkOutline(ganPcb, 18)
  standBase.add(ganPcb)

  // Copper Buck-Boost Toroid + 2 GaN FET ICs + 6 Electrolytic/SMD Capacitors
  const toroid = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.04, 8, 18), pal.copper)
  toroid.rotation.x = Math.PI / 2
  toroid.position.set(-0.34, 0.10, -0.12)
  attachInkOutline(toroid, 18)
  standBase.add(toroid)

  for (const [fx, fz] of [[0.22, -0.18], [0.22, 0.18]]) {
    const fet = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.16), pal.darkInk)
    fet.position.set(fx, 0.09, fz)
    attachInkOutline(fet, 16)
    standBase.add(fet)
  }
  for (let c = 0; c < 6; c++) {
    const a = (c / 6) * Math.PI * 2
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.08, 10), pal.amber)
    cap.position.set(Math.cos(a) * 0.56, 0.10, Math.sin(a) * 0.56)
    standBase.add(cap)
  }

  // Sealed Base Top Cover + Recessed Secondary AirPods Charging Pad (cutawayShell!)
  const baseTopCover = new THREE.Group()
  const topDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.96, 0.08, 32), pal.whiteShell)
  topDisc.position.y = 0.12
  attachInkOutline(topDisc, 20)
  baseTopCover.add(topDisc)

  const airpodsPad = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.02, 8, 24), pal.silver)
  airpodsPad.rotation.x = Math.PI / 2
  airpodsPad.position.set(0, 0.165, 0.36)
  baseTopCover.add(airpodsPad)

  const statusLed = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.025), pal.sandyOrange)
  statusLed.position.set(0, 0.12, 0.95)
  baseTopCover.add(statusLed)

  standBase.add(baseTopCover)
  parts.cutawayShells.push(baseTopCover)

  // Machined Aluminum Neck Arm + Internal Twin Copper Power Harness + Ball-Joint Hinge
  const neckArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.48, 0.11), pal.silver)
  neckArm.position.set(0, 0.84, -0.18)
  neckArm.rotation.x = 0.20
  attachInkOutline(neckArm, 18)
  standBase.add(neckArm)

  const ballJoint = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 14), pal.steel)
  ballJoint.position.set(0, 1.48, -0.02)
  attachInkOutline(ballJoint, 20)
  standBase.add(ballJoint)

  // Rear USB-C PD Strain Relief & Braided Power Cable
  const usbBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.14, 12), pal.darkInk)
  usbBoot.rotation.x = Math.PI / 2
  usbBoot.position.set(0, 0.04, -1.02)
  standBase.add(usbBoot)

  const usbCable = buildCurvedConduit({
    points: [
      new THREE.Vector3(0, 0.04, -1.06),
      new THREE.Vector3(0, 0.0, -1.55),
      new THREE.Vector3(0.45, -0.02, -1.95),
    ],
    radius: 0.03,
    material: pal.darkInk,
  })
  standBase.add(usbCable)
  tagPart(parts, "stand-base", standBase)

  parts.explodables.push({
    mesh: standBase,
    basePos: standBase.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.82, -0.65),
  })

  // 2. TILTED MAGSAFE Qi2 TRANSMITTER PUCK (18 Magnets + 6-Turn Litz Copper Tx Coil + Thermistor)
  const puckGroup = new THREE.Group()
  puckGroup.position.set(0, 0.22, -0.04)
  puckGroup.rotation.x = -0.22
  root.add(puckGroup)

  const puckShell = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.12, 32), pal.silver)
  puckShell.rotation.x = Math.PI / 2
  puckShell.position.z = -0.05
  attachInkOutline(puckShell, 20)
  puckGroup.add(puckShell)

  const ferriteDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.028, 28), pal.slate)
  ferriteDisc.rotation.x = Math.PI / 2
  ferriteDisc.position.z = 0.015
  puckGroup.add(ferriteDisc)

  for (let t = 0; t < 6; t++) {
    const turn = new THREE.Mesh(new THREE.TorusGeometry(0.11 + t * 0.062, 0.022, 8, 28), pal.copper)
    turn.position.z = 0.042
    attachInkOutline(turn, 22)
    puckGroup.add(turn)
  }
  // Center NTC Thermal Sensor Bead
  const thermistor = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), pal.sandyOrange)
  thermistor.position.set(0, 0, 0.045)
  puckGroup.add(thermistor)
  tagPart(parts, "tx-coil", puckGroup)

  // 18 Neodymium Alignment Magnets + Vertical Alignment Bar
  const magnetGroup = new THREE.Group()
  magnetGroup.position.z = 0.05
  puckGroup.add(magnetGroup)
  for (let m = 0; m < 18; m++) {
    const a = (m / 18) * Math.PI * 2
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.055, 0.028), pal.skyBlue)
    mag.position.set(Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0)
    mag.rotation.z = a
    attachInkOutline(mag, 18)
    magnetGroup.add(mag)
  }
  const alignBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.028), pal.skyBlue)
  alignBar.position.set(0, -0.78, 0)
  attachInkOutline(alignBar, 18)
  magnetGroup.add(alignBar)
  tagPart(parts, "magnet-ring", magnetGroup)

  // Complete Flush Silicone Charging Face Pad (Visible in Solid; opens in Section!)
  const puckFace = new THREE.Mesh(new THREE.CylinderGeometry(0.67, 0.67, 0.024, 32), pal.whiteShell)
  puckFace.rotation.x = Math.PI / 2
  puckFace.position.z = 0.075
  attachInkOutline(puckFace, 20)
  puckGroup.add(puckFace)
  parts.cutawayShells.push(puckFace)

  parts.explodables.push({
    mesh: puckGroup,
    basePos: puckGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.15, -0.58),
  })
}
