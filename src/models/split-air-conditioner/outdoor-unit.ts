import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildAxialFan } from "@/lib/three/components/fan"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"

/**
 * Outdoor Condenser & Inverter Compressor Sub-Assembly
 * Strictly collision-free bays:
 *   - Rear Condenser Coil: z = -0.22
 *   - Left Fan Bay:        x = -0.26, z = +0.14
 *   - Internal Bulkhead:   x = +0.14
 *   - Right Comp/PCB Bay:  x = +0.42
 */
export function buildOutdoorCondenserUnit(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
): THREE.Group {
  const outdoorGroup = new THREE.Group()
  outdoorGroup.position.set(-1.55, -0.35, 0)
  root.add(outdoorGroup)

  // 1. Concrete/Rubber Anti-Vibration Feet + Galvanized L-Brackets + Anchor Bolts
  for (const xFoot of [-0.48, 0.48]) {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.68), pal.slate)
    foot.position.set(xFoot, -0.615, 0)
    attachInkOutline(foot, 18)
    outdoorGroup.add(foot)

    for (const zBolt of [-0.24, 0.24]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.04, 6), pal.steel)
      bolt.position.set(xFoot, -0.545, zBolt)
      attachInkOutline(bolt, 16)
      outdoorGroup.add(bolt)
    }
  }

  // 2. Stamped Sheet-Metal Cabinet (Base Pan, Beveled Top Lid, Side Panels, Intake Louvers)
  const basePan = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.075, 0.66), pal.cream)
  basePan.position.set(0, -0.52, 0)
  attachInkOutline(basePan, 18)
  outdoorGroup.add(basePan)

  const topLidGroup = new THREE.Group()
  const topLid = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.07, 0.70), pal.cream)
  topLid.position.set(0, 0.57, 0)
  attachInkOutline(topLid, 18)
  topLidGroup.add(topLid)

  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.025, 0.64), pal.silver)
  topTrim.position.set(0, 0.615, 0)
  attachInkOutline(topTrim, 18)
  topLidGroup.add(topTrim)
  outdoorGroup.add(topLidGroup)
  parts.explodables.push({
    mesh: topLidGroup,
    basePos: topLidGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.95, 0),
  })

  for (const xWall of [-0.70, 0.70]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.04, 0.64), pal.cream)
    sideWall.position.set(xWall, 0.02, 0)
    attachInkOutline(sideWall, 18)
    outdoorGroup.add(sideWall)
  }

  // Left-side stamped louvered air intake slats
  for (let i = 0; i < 8; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.028, 0.42), pal.silver)
    slat.position.set(-0.725, -0.34 + i * 0.10, -0.02)
    slat.rotation.z = 0.25
    outdoorGroup.add(slat)
  }

  // Right-side External Flare Brass Service Valve Block + Protective Cover
  const valveBlock = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.18), pal.slate)
  valveBlock.position.set(0.75, -0.34, 0.06)
  attachInkOutline(valveBlock, 18)
  outdoorGroup.add(valveBlock)
  for (const yPort of [-0.28, -0.40]) {
    const brassValve = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.09, 6), pal.amber)
    brassValve.rotation.z = Math.PI / 2
    brassValve.position.set(0.81, yPort, 0.06)
    attachInkOutline(brassValve, 16)
    outdoorGroup.add(brassValve)
  }

  // Internal Acoustic Bulkhead Divider separating Fan Bay from Compressor Bay
  const bulkhead = new THREE.Mesh(new THREE.BoxGeometry(0.036, 1.02, 0.58), pal.silver)
  bulkhead.position.set(0.14, 0.02, 0)
  attachInkOutline(bulkhead, 18)
  outdoorGroup.add(bulkhead)

  // 3. Rear Copper-Aluminum Condenser Fin Coil Pack + Serpentine U-Bend Hairpins
  const coilGroup = new THREE.Group()
  coilGroup.position.set(-0.26, 0.02, -0.22)
  outdoorGroup.add(coilGroup)

  const coilBlock = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.94, 0.11), pal.amber)
  attachInkOutline(coilBlock, 20)
  coilGroup.add(coilBlock)

  // Vertical hydrophilic aluminum fin ribs
  for (let f = -0.36; f <= 0.36; f += 0.08) {
    const finRib = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.92, 0.125), pal.silver)
    finRib.position.set(f, 0, 0)
    coilGroup.add(finRib)
  }

  // 9 Horizontal Copper Condenser Tubes + Left-End U-Bend Hairpin Loops
  for (let r = 0; r < 9; r++) {
    const yTube = -0.38 + r * 0.095
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.84, 8), pal.copper)
    tube.rotation.z = Math.PI / 2
    tube.position.set(0, yTube, 0.05)
    coilGroup.add(tube)

    if (r % 2 === 0 && r < 8) {
      const uBend = new THREE.Mesh(new THREE.TorusGeometry(0.0475, 0.015, 8, 12, Math.PI), pal.copper)
      uBend.rotation.z = Math.PI / 2
      uBend.position.set(-0.42, yTube + 0.0475, 0.05)
      coilGroup.add(uBend)
    }
  }
  tagPart(parts, "outdoor-condenser", coilGroup)
  parts.explodables.push({
    mesh: coilGroup,
    basePos: coilGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, -0.95),
  })

  // 4. Brushless Fan Motor + Two-Post Steel A-Frame Mount + Axial Propeller + Wire Guard
  const motorMount = new THREE.Group()
  motorMount.position.set(-0.26, 0.04, -0.04)
  outdoorGroup.add(motorMount)

  for (const xLeg of [-0.07, 0.07]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.92, 0.024), pal.steel)
    post.position.set(xLeg, -0.02, -0.04)
    attachInkOutline(post, 18)
    motorMount.add(post)
  }
  const motorBody = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.16, 16), pal.slate)
  motorBody.rotation.x = Math.PI / 2
  attachInkOutline(motorBody, 18)
  motorMount.add(motorBody)
  tagPart(parts, "outdoor-condenser", motorMount)

  const outdoorFan = buildAxialFan({
    bladeCount: 3,
    hubRadius: 0.095,
    outerRadius: 0.36,
    bladeChord: 0.22,
    pitchRad: 0.42,
    hubMat: pal.darkInk,
    bladeMat: pal.skyBlue,
    includeGrille: true,
    grilleMat: pal.darkInk,
    grilleZOffset: 0.16,
  })
  outdoorFan.root.position.set(-0.26, 0.04, 0.14)
  outdoorGroup.add(outdoorFan.root)
  parts.rotorsZ.push(outdoorFan.rotor)
  tagPart(parts, "outdoor-condenser", outdoorFan.root)
  parts.explodables.push({
    mesh: outdoorFan.root,
    basePos: outdoorFan.root.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, 0.78),
  })

  parts.brokenTiltParts.push({
    obj: outdoorFan.rotor,
    baseRot: outdoorFan.rotor.rotation.clone(),
    brokenRot: new THREE.Euler(0.32, 0.22, 0.18),
  })

  // 5. Right Bay: Hermetic Rotary Compressor + Accumulator + 4-Way Reversing Valve + Inverter PCB
  const compGroup = new THREE.Group()
  compGroup.position.set(0.43, -0.18, -0.02)
  outdoorGroup.add(compGroup)

  // Welded Steel Compressor Shell + Seam Ring + Top Dome
  const compBody = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.50, 22), pal.slate)
  attachInkOutline(compBody, 20)
  compGroup.add(compBody)

  const seamRing = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.012, 8, 22), pal.darkInk)
  seamRing.rotation.x = Math.PI / 2
  seamRing.position.y = 0.20
  compGroup.add(seamRing)

  const compCap = new THREE.Mesh(new THREE.SphereGeometry(0.165, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), pal.terracotta)
  compCap.position.y = 0.25
  attachInkOutline(compCap, 22)
  compGroup.add(compCap)

  // Electrical Terminal Box & Start Capacitor
  const termBox = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 0.08), pal.darkInk)
  termBox.position.set(0.12, 0.29, 0.08)
  attachInkOutline(termBox, 16)
  compGroup.add(termBox)

  // Side Suction Accumulator Drum + Curved Discharge Tube
  const accumulator = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.34, 16), pal.copper)
  accumulator.position.set(-0.18, -0.05, 0.12)
  attachInkOutline(accumulator, 18)
  compGroup.add(accumulator)

  const dischargeLoop = buildCurvedConduit({
    points: [
      new THREE.Vector3(0, 0.41, 0),
      new THREE.Vector3(0, 0.52, -0.06),
      new THREE.Vector3(-0.16, 0.50, -0.12),
    ],
    radius: 0.018,
    material: pal.copper,
  })
  compGroup.add(dischargeLoop)

  // Brass 4-Way Reversing Valve (Heat Pump Switchover)
  const reversingValve = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.20, 12), pal.amber)
  reversingValve.rotation.z = Math.PI / 2
  reversingValve.position.set(-0.04, 0.48, 0.08)
  attachInkOutline(reversingValve, 16)
  compGroup.add(reversingValve)

  // Upper Inverter PCB Board & Aluminum Heatsink Box
  const pcbBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.32), pal.teal)
  pcbBox.position.set(0.0, 0.58, -0.02)
  attachInkOutline(pcbBox, 18)
  compGroup.add(pcbBox)

  for (let h = -0.14; h <= 0.14; h += 0.055) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.06, 0.24), pal.silver)
    fin.position.set(h, 0.67, -0.02)
    compGroup.add(fin)
  }

  tagPart(parts, "outdoor-compressor", compGroup)
  parts.explodables.push({
    mesh: compGroup,
    basePos: compGroup.position.clone(),
    explodeDir: new THREE.Vector3(0.92, 0.35, 0.48),
  })

  // Complete Front Sheet-Metal Cabinet Cover (Left Fan Bezel with Circular Cutout + Right Service Panel)
  const frontCover = new THREE.Group()
  const bezelShape = new THREE.Shape()
  bezelShape.moveTo(-0.44, -0.52)
  bezelShape.lineTo(0.44, -0.52)
  bezelShape.lineTo(0.44, 0.52)
  bezelShape.lineTo(-0.44, 0.52)
  bezelShape.closePath()
  const fanHole = new THREE.Path()
  fanHole.absarc(0, 0.02, 0.37, 0, Math.PI * 2, true)
  bezelShape.holes.push(fanHole)
  const leftBezel = new THREE.Mesh(new THREE.ExtrudeGeometry(bezelShape, { depth: 0.032, bevelEnabled: false }), pal.cream)
  leftBezel.position.set(-0.26, 0.02, 0.295)
  attachInkOutline(leftBezel, 20)
  frontCover.add(leftBezel)

  const rightPanel = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.04, 0.034), pal.cream)
  rightPanel.position.set(0.44, 0.02, 0.31)
  attachInkOutline(rightPanel, 18)
  frontCover.add(rightPanel)

  const badgePlate = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.014), pal.silver)
  badgePlate.position.set(0.44, 0.34, 0.33)
  attachInkOutline(badgePlate, 18)
  frontCover.add(badgePlate)

  outdoorGroup.add(frontCover)
  parts.cutawayShells.push(frontCover)
  parts.explodables.push({
    mesh: frontCover,
    basePos: frontCover.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, 1.55),
  })

  parts.explodables.push({
    mesh: outdoorGroup,
    basePos: outdoorGroup.position.clone(),
    explodeDir: new THREE.Vector3(-0.95, 0, 0),
  })

  return outdoorGroup
}
