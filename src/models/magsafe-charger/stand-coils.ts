import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"

/**
 * MagSafe Qi2 Charging Stand Base & Transmitter Puck:
 *   - Heavy Die-Cast Base with USB-C Receptacle + Granular GaN Power Stage + Secondary AirPods Coil
 *   - Machined Aluminum Neck with Exposed Hollow Channel & Twisted Power Conduit (Red/Black)
 *   - Stainless Steel Ball-Joint Tension Collar with Internal Wire Passthrough
 *   - Qi2 Tx Puck: Litz Copper Wire Coil, Segmented Ferrite Disc, NTC Thermistor & 18-Magnet Ring
 */
export function buildMagSafeStandAndCoils(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. WEIGHTED DIE-CAST ALUMINUM BASE
  const standBase = new THREE.Group()
  standBase.position.set(0, -1.28, -0.18)
  root.add(standBase)

  // Outer CNC-machined aluminum base cup
  const baseLower = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 1.00, 0.16, 36), pal.silver)
  attachInkOutline(baseLower, 20)
  standBase.add(baseLower)

  // Heavy internal zinc ballast ring (adds real physical grounding weight)
  const ballastWeight = new THREE.Mesh(new THREE.CylinderGeometry(0.91, 0.93, 0.11, 28), pal.steel)
  ballastWeight.position.y = -0.015
  attachInkOutline(ballastWeight, 22)
  standBase.add(ballastWeight)

  // Non-slip silicone bottom footing ring
  const rubberFoot = new THREE.Mesh(new THREE.TorusGeometry(0.94, 0.028, 8, 36), pal.darkInk)
  rubberFoot.rotation.x = Math.PI / 2
  rubberFoot.position.y = -0.08
  standBase.add(rubberFoot)

  // 2. GRANULAR GaN POWER DELIVERY PCB INSIDE BASE CAVITY
  const ganPcb = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.035, 32), pal.teal)
  ganPcb.position.y = 0.05
  attachInkOutline(ganPcb, 18)
  standBase.add(ganPcb)

  // Ground shield ring on PCB perimeter
  const pcbGroundRing = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.012, 6, 32), pal.amber)
  pcbGroundRing.rotation.x = Math.PI / 2
  pcbGroundRing.position.y = 0.07
  standBase.add(pcbGroundRing)

  // USB-C 24-Pin Female Receptacle at Rear of Base
  const usbPortHousing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.075, 0.16), pal.silver)
  usbPortHousing.position.set(0, 0.05, -0.74)
  attachInkOutline(usbPortHousing, 16)
  standBase.add(usbPortHousing)

  const usbPortTongue = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.018, 0.09), pal.darkInk)
  usbPortTongue.position.set(0, 0.05, -0.78)
  standBase.add(usbPortTongue)

  // USB-C Solder Pin Array (connecting port to GaN PCB)
  for (let pin = 0; pin < 6; pin++) {
    const px = -0.06 + pin * 0.024
    const pinMesh = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.02, 0.04), pal.amber)
    pinMesh.position.set(px, 0.065, -0.65)
    standBase.add(pinMesh)
  }

  // High-Frequency GaN Half-Bridge Power IC with Copper Heat Spreader
  const ganHeatSpreader = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.015, 0.24), pal.copper)
  ganHeatSpreader.position.set(0.22, 0.072, -0.16)
  attachInkOutline(ganHeatSpreader, 16)
  standBase.add(ganHeatSpreader)

  const ganIC = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.16), pal.darkInk)
  ganIC.position.set(0.22, 0.095, -0.16)
  attachInkOutline(ganIC, 16)
  standBase.add(ganIC)

  // USB-PD 3.1 Protocol Microcontroller (QFN package with gold pin 1 indicator)
  const pdController = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.14), pal.darkInk)
  pdController.position.set(0.22, 0.088, 0.18)
  attachInkOutline(pdController, 16)
  standBase.add(pdController)

  const pinOneDot = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 8), pal.amber)
  pinOneDot.position.set(0.26, 0.11, 0.14)
  standBase.add(pinOneDot)

  // Precision 24 MHz Crystal Oscillator Can (Silver SMD)
  const crystalOsc = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.05), pal.silver)
  crystalOsc.position.set(0.35, 0.085, 0.18)
  attachInkOutline(crystalOsc, 16)
  standBase.add(crystalOsc)

  // Molded Shielded Buck-Boost Power Inductor (Ferrite cube with copper core)
  const powerInductor = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.18), pal.slate)
  powerInductor.position.set(-0.14, 0.11, -0.22)
  attachInkOutline(powerInductor, 18)
  standBase.add(powerInductor)

  // Copper Toroidal Choke (wound copper wire around ferrite ring)
  const toroid = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.038, 8, 20), pal.copper)
  toroid.rotation.x = Math.PI / 2
  toroid.position.set(-0.36, 0.10, -0.10)
  attachInkOutline(toroid, 18)
  standBase.add(toroid)

  const toroidCore = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 16), pal.darkInk)
  toroidCore.position.set(-0.36, 0.09, -0.10)
  standBase.add(toroidCore)

  // Solid Aluminum Polymer Filter Capacitors (Silver cylinders with amber tops)
  for (let c = 0; c < 5; c++) {
    const a = 0.85 + (c / 5) * 1.5
    const capBody = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.09, 12), pal.silver)
    capBody.position.set(Math.cos(a) * 0.55, 0.11, Math.sin(a) * 0.55)
    attachInkOutline(capBody, 16)
    standBase.add(capBody)

    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.01, 12), pal.amber)
    capTop.position.set(Math.cos(a) * 0.55, 0.156, Math.sin(a) * 0.55)
    standBase.add(capTop)
  }

  // Miniature SMD 0805 Decoupling Ceramic Capacitors
  for (let smd = 0; smd < 8; smd++) {
    const smdCap = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.02, 0.02), pal.amber)
    smdCap.position.set(0.06 + (smd % 3) * 0.05, 0.075, -0.08 - Math.floor(smd / 3) * 0.06)
    standBase.add(smdCap)
  }

  // 3. SECONDARY AIRPODS WIRELESS CHARGING COIL (Planar Copper Spiral on Base)
  const airpodsCoilGroup = new THREE.Group()
  airpodsCoilGroup.position.set(0, 0.072, 0.36)
  standBase.add(airpodsCoilGroup)

  const airpodsFerrite = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.015, 24), pal.slate)
  airpodsFerrite.position.y = 0.008
  airpodsCoilGroup.add(airpodsFerrite)

  for (let r = 0; r < 4; r++) {
    const airCoilTurn = new THREE.Mesh(new THREE.TorusGeometry(0.08 + r * 0.04, 0.012, 6, 24), pal.copper)
    airCoilTurn.rotation.x = Math.PI / 2
    airCoilTurn.position.y = 0.02
    attachInkOutline(airCoilTurn, 22)
    airpodsCoilGroup.add(airCoilTurn)
  }

  // Central thermistor for AirPods pad
  const airpodsNtc = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), pal.sandyOrange)
  airpodsNtc.position.y = 0.025
  airpodsCoilGroup.add(airpodsNtc)

  // 4. BASE TOP COVER (cutawayShell so in Section mode the interior GaN board is revealed!)
  const baseTopCover = new THREE.Group()
  const topDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.96, 0.08, 36), pal.whiteShell)
  topDisc.position.y = 0.12
  attachInkOutline(topDisc, 20)
  baseTopCover.add(topDisc)

  // Subtle alignment depression ring on top of AirPods charging pad
  const airpodsDepression = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.018, 8, 28), pal.silver)
  airpodsDepression.rotation.x = Math.PI / 2
  airpodsDepression.position.set(0, 0.162, 0.36)
  baseTopCover.add(airpodsDepression)

  // Front Two-Color Micro-LED Status Indicator
  const statusLed = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.025), pal.sandyOrange)
  statusLed.position.set(0, 0.12, 0.95)
  baseTopCover.add(statusLed)

  standBase.add(baseTopCover)
  parts.cutawayShells.push(baseTopCover)

  // 5. REAR USB-C PD STRAIN RELIEF BOOT & INCOMING BRAIDED CABLE
  const usbBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.14, 14), pal.darkInk)
  usbBoot.rotation.x = Math.PI / 2
  usbBoot.position.set(0, 0.04, -1.02)
  attachInkOutline(usbBoot, 18)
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

  // 6. INTERNAL POWER WIRING HARNESS (BASE GaN BOARD -> NECK ARM)
  // Terminal power block on PCB
  const powerTerminal = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.06), pal.darkInk)
  powerTerminal.position.set(0, 0.085, -0.14)
  standBase.add(powerTerminal)

  // Red (+) and Black (-) twisted power leads from board into the neck arm base
  const redBaseLead = buildCurvedConduit({
    points: [
      new THREE.Vector3(-0.02, 0.09, -0.14),
      new THREE.Vector3(-0.03, 0.22, -0.18),
      new THREE.Vector3(-0.02, 0.42, -0.22),
    ],
    radius: 0.012,
    material: pal.terracotta,
  })
  standBase.add(redBaseLead)

  const blackBaseLead = buildCurvedConduit({
    points: [
      new THREE.Vector3(0.02, 0.09, -0.14),
      new THREE.Vector3(0.03, 0.22, -0.18),
      new THREE.Vector3(0.02, 0.42, -0.22),
    ],
    radius: 0.012,
    material: pal.darkInk,
  })
  standBase.add(blackBaseLead)

  // 7. MACHINED ALUMINUM NECK ARM WITH INTERNAL HOLLOW CHANNEL & WIRING
  const neckGroup = new THREE.Group()
  standBase.add(neckGroup)

  // Main aluminum neck body
  const neckArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.48, 0.11), pal.silver)
  neckArm.position.set(0, 0.84, -0.18)
  neckArm.rotation.x = 0.20
  attachInkOutline(neckArm, 18)
  neckGroup.add(neckArm)

  // Arm base mounting collar with 2 Torx bolts
  const armCollar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.16), pal.steel)
  armCollar.position.set(0, 0.16, -0.18)
  attachInkOutline(armCollar, 16)
  neckGroup.add(armCollar)

  for (const bx of [-0.08, 0.08]) {
    const torxBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.015, 6), pal.darkInk)
    torxBolt.position.set(bx, 0.21, -0.18)
    neckGroup.add(torxBolt)
  }

  // Internal hollow wiring channel recess on back of neck arm
  const armRecess = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.32, 0.04), pal.darkInk)
  armRecess.position.set(0, 0.84, -0.23)
  armRecess.rotation.x = 0.20
  neckGroup.add(armRecess)

  // Twisted red/black high-flex power conduit running inside the neck arm
  const neckRedWire = buildCurvedConduit({
    points: [
      new THREE.Vector3(-0.018, 0.28, -0.20),
      new THREE.Vector3(-0.022, 0.84, -0.19),
      new THREE.Vector3(-0.015, 1.38, -0.06),
      new THREE.Vector3(0, 1.48, -0.02),
    ],
    radius: 0.012,
    material: pal.terracotta,
  })
  neckGroup.add(neckRedWire)

  const neckBlackWire = buildCurvedConduit({
    points: [
      new THREE.Vector3(0.018, 0.28, -0.20),
      new THREE.Vector3(0.022, 0.84, -0.19),
      new THREE.Vector3(0.015, 1.38, -0.06),
      new THREE.Vector3(0, 1.48, -0.02),
    ],
    radius: 0.012,
    material: pal.darkInk,
  })
  neckGroup.add(neckBlackWire)

  // Articulated stainless steel ball-joint hinge & tension lock ring
  const ballJoint = new THREE.Mesh(new THREE.SphereGeometry(0.12, 18, 16), pal.steel)
  ballJoint.position.set(0, 1.48, -0.02)
  attachInkOutline(ballJoint, 20)
  neckGroup.add(ballJoint)

  const ballCollar = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.024, 8, 24), pal.silver)
  ballCollar.position.set(0, 1.48, -0.02)
  ballCollar.rotation.y = Math.PI / 2
  attachInkOutline(ballCollar, 18)
  neckGroup.add(ballCollar)

  tagPart(parts, "stand-base", standBase)

  parts.explodables.push({
    mesh: standBase,
    basePos: standBase.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.95, -0.92),
  })

  // 8. TILTED MAGSAFE Qi2 TRANSMITTER PUCK
  const puckGroup = new THREE.Group()
  puckGroup.position.set(0, 0.22, -0.04)
  puckGroup.rotation.x = -0.22
  root.add(puckGroup)

  // CNC Machined Aluminum Puck Outer Shell & Heatsink
  const puckShell = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.12, 36), pal.silver)
  puckShell.rotation.x = Math.PI / 2
  puckShell.position.z = -0.05
  attachInkOutline(puckShell, 20)
  puckGroup.add(puckShell)

  // Puck rear wire entry grommet
  const puckGrommet = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 12), pal.darkInk)
  puckGrommet.rotation.x = Math.PI / 2
  puckGrommet.position.set(0, 0, -0.12)
  puckGroup.add(puckGrommet)

  // Wire entering back of puck from ball joint
  const puckInletWire = buildCurvedConduit({
    points: [
      new THREE.Vector3(0, -0.02, -0.16),
      new THREE.Vector3(0, 0, -0.10),
      new THREE.Vector3(0, 0, -0.04),
    ],
    radius: 0.016,
    material: pal.darkInk,
  })
  puckGroup.add(puckInletWire)

  // Stamped Stainless Steel Internal Puck Shield Backplate
  const steelShield = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.018, 32), pal.steel)
  steelShield.rotation.x = Math.PI / 2
  steelShield.position.z = -0.005
  attachInkOutline(steelShield, 18)
  puckGroup.add(steelShield)

  // High-Permeability MnZn Segmented Ferrite Flux Concentrator Disc
  const ferriteDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.03, 32), pal.slate)
  ferriteDisc.rotation.x = Math.PI / 2
  ferriteDisc.position.z = 0.015
  attachInkOutline(ferriteDisc, 18)
  puckGroup.add(ferriteDisc)

  // 8-Turn Concentric Litz Copper Wire Transmitter (Tx) Coil
  for (let t = 0; t < 8; t++) {
    const turn = new THREE.Mesh(new THREE.TorusGeometry(0.09 + t * 0.056, 0.020, 8, 32), pal.copper)
    turn.position.z = 0.042
    attachInkOutline(turn, 22)
    puckGroup.add(turn)
  }

  // Copper Solder Terminals on Coil Start & End
  const solderPadIn = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.025, 0.02), pal.silver)
  solderPadIn.position.set(0.08, -0.04, 0.042)
  puckGroup.add(solderPadIn)

  const solderPadOut = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.025, 0.02), pal.silver)
  solderPadOut.position.set(0.48, -0.04, 0.042)
  puckGroup.add(solderPadOut)

  // Center NTC Thermal Sensor Bead with Dual Copper Trace Leads
  const thermistor = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 12), pal.sandyOrange)
  thermistor.position.set(0, 0, 0.045)
  attachInkOutline(thermistor, 16)
  puckGroup.add(thermistor)

  // Dual fine copper trace leads running through center of ferrite plate
  for (const sx of [-0.016, 0.016]) {
    const ntcLead = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.06, 6), pal.copper)
    ntcLead.rotation.x = Math.PI / 2
    ntcLead.position.set(sx, 0, 0.02)
    puckGroup.add(ntcLead)
  }

  tagPart(parts, "tx-coil", puckGroup)

  // 9. QI2 18-MAGNET POLAR ARRAY & ORIENTATION MAGNET
  const magnetGroup = new THREE.Group()
  magnetGroup.position.z = 0.05
  puckGroup.add(magnetGroup)

  // Magnet carrier retainer ring
  const magnetCarrier = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 8, 36), pal.steel)
  magnetCarrier.position.z = -0.01
  puckGroup.add(magnetCarrier)

  for (let m = 0; m < 18; m++) {
    const a = (m / 18) * Math.PI * 2
    // Alternating polarity accent on magnets
    const magMat = m % 2 === 0 ? pal.skyBlue : pal.iceBlue
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.055, 0.028), magMat)
    mag.position.set(Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0)
    mag.rotation.z = a
    attachInkOutline(mag, 18)
    magnetGroup.add(mag)
  }

  // 6 O'Clock Orientation Alignment Magnet Bar (Seated cleanly inside puck rim)
  const alignBar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.14, 0.026), pal.skyBlue)
  alignBar.position.set(0, -0.56, 0)
  attachInkOutline(alignBar, 18)
  magnetGroup.add(alignBar)
  tagPart(parts, "magnet-ring", magnetGroup)

  // 10. FLUSH SEALED ALUMINUM BEZEL RIM & SILICONE FACE COVER (100% closed in Solid; opens in Section!)
  const puckCover = new THREE.Group()

  // Wrap-around CNC aluminum perimeter bezel wall sealing puckShell (z=0.01) to puckFace (z=0.085)
  const puckBezelWall = new THREE.Mesh(
    new THREE.CylinderGeometry(0.682, 0.682, 0.088, 36, 1, true),
    pal.silver
  )
  puckBezelWall.rotation.x = Math.PI / 2
  puckBezelWall.position.z = 0.044
  attachInkOutline(puckBezelWall, 20)
  puckCover.add(puckBezelWall)

  // Front chamfered aluminum lip ring
  const puckFrontLip = new THREE.Mesh(new THREE.TorusGeometry(0.674, 0.014, 8, 36), pal.silver)
  puckFrontLip.position.z = 0.082
  puckCover.add(puckFrontLip)

  const puckFace = new THREE.Mesh(new THREE.CylinderGeometry(0.672, 0.672, 0.022, 36), pal.whiteShell)
  puckFace.rotation.x = Math.PI / 2
  puckFace.position.z = 0.078
  attachInkOutline(puckFace, 20)
  puckCover.add(puckFace)

  puckGroup.add(puckCover)
  parts.cutawayShells.push(puckCover)

  parts.explodables.push({
    mesh: puckCover,
    basePos: puckCover.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, 0.58),
  })

  parts.explodables.push({
    mesh: puckGroup,
    basePos: puckGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.22, -0.22),
  })
}
