import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

function addWire(
  parent: THREE.Object3D,
  pts: [number, number, number][],
  radius: number,
  mat: THREE.Material
) {
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)))
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, radius, 6, false), mat)
  parent.add(mesh)
  return mesh
}

/**
 * Portable Bluetooth Speaker Enclosure, Internal Bracing Ribs, Tactile Controls + FFC Ribbon,
 * 18650 Battery Pack + BMS Power Harness & Bluetooth 5.3 DSP / Class-D Amplifier PCB
 */
export function buildSpeakerEnclosureAndElectronics(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. Cylindrical Sealed Acoustic Chassis (Rear fixed shell + Front removable acoustic grille)
  const rearChassis = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.76, 2.72, 32, 1, true, Math.PI * 0.45, Math.PI * 1.10),
    pal.slate
  )
  rearChassis.rotation.z = Math.PI / 2
  attachInkOutline(rearChassis, 22)
  root.add(rearChassis)

  // Internal Structural Bracing Rings & Sealed End Caps
  for (const xRib of [-0.94, 0.94]) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.028, 8, 28), pal.steel)
    rib.rotation.y = Math.PI / 2
    rib.position.x = xRib
    root.add(rib)
  }

  for (const xEnd of [-1.36, 1.36]) {
    const endCap = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.04, 32), pal.slate)
    endCap.rotation.z = Math.PI / 2
    endCap.position.x = xEnd * 0.985
    attachInkOutline(endCap, 22)
    root.add(endCap)

    const bumper = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.055, 12, 32), pal.darkInk)
    bumper.rotation.y = Math.PI / 2
    bumper.position.x = xEnd
    attachInkOutline(bumper, 22)
    root.add(bumper)
  }

  // Rubber Anti-Vibration Isolation Feet on Bottom
  for (const xFoot of [-0.72, 0.72]) {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.42), pal.darkInk)
    foot.position.set(xFoot, -0.78, 0)
    attachInkOutline(foot, 18)
    root.add(foot)
  }

  // Top Tactile Rubber Control Pad + Internal Switch Daughterboard + FFC Flex Ribbon to Main PCB
  const ctrlStrip = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 0.24), pal.darkInk)
  ctrlStrip.position.set(0, 0.76, 0.06)
  attachInkOutline(ctrlStrip, 18)
  root.add(ctrlStrip)

  const ctrlPcb = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.025, 0.18), pal.teal)
  ctrlPcb.position.set(0, 0.71, 0.06)
  attachInkOutline(ctrlPcb, 18)
  root.add(ctrlPcb)

  for (let b = 0; b < 5; b++) {
    const btn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.048, 0.04, 12),
      b === 2 ? pal.sandyOrange : pal.whiteShell
    )
    btn.position.set(-0.44 + b * 0.22, 0.79, 0.06)
    attachInkOutline(btn, 16)
    root.add(btn)
  }

  // Flat FFC Flex Ribbon Cable routing down from Control Daughterboard into Main PCB ZIF Socket
  for (const xRib of [-0.04, 0, 0.04]) {
    addWire(
      root,
      [
        [xRib, 0.70, 0.04],
        [xRib, 0.56, -0.04],
        [xRib, 0.42, -0.18],
        [xRib, 0.30, -0.22],
      ],
      0.011,
      pal.amber
    )
  }

  // Rear USB-C Port Daughterboard + Charging Power Harness into Main PCB
  const usbPort = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.08), pal.silver)
  usbPort.position.set(0, -0.18, -0.74)
  attachInkOutline(usbPort, 18)
  root.add(usbPort)

  addWire(
    root,
    [
      [-0.04, -0.16, -0.70],
      [-0.06, 0.04, -0.62],
      [-0.08, 0.24, -0.44],
      [-0.08, 0.28, -0.36],
    ],
    0.014,
    pal.terracotta
  )
  addWire(
    root,
    [
      [0.04, -0.16, -0.70],
      [0.04, 0.04, -0.62],
      [0.02, 0.24, -0.44],
      [0.02, 0.28, -0.36],
    ],
    0.014,
    pal.darkInk
  )

  // Front Complete Acoustic Woven Fabric Grille Cover (Visible in Solid; opens in Section!)
  const frontGrille = new THREE.Group()
  const grilleArc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.77, 0.77, 2.70, 28, 1, true, -Math.PI * 0.45, Math.PI * 0.90),
    pal.cream
  )
  grilleArc.rotation.z = Math.PI / 2
  attachInkOutline(grilleArc, 22)
  frontGrille.add(grilleArc)

  const emblem = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.03), pal.sandyOrange)
  emblem.position.set(0, 0, 0.78)
  attachInkOutline(emblem, 18)
  frontGrille.add(emblem)

  root.add(frontGrille)
  parts.cutawayShells.push(frontGrille)
  parts.explodables.push({
    mesh: frontGrille,
    basePos: frontGrille.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, 1.45),
  })
  tagPart(parts, "speaker-enclosure", rearChassis)
  tagPart(parts, "speaker-enclosure", frontGrille)

  // 2. Dual 18650 Lithium-Ion Battery Pack + Molded Cradle + BMS Strip + Power Harness
  const batteryGroup = new THREE.Group()
  batteryGroup.position.set(0, -0.42, -0.22)
  root.add(batteryGroup)

  // Molded Battery Cradle Floor anchored flush to lower chassis wall
  const cradle = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.08, 0.54), pal.darkInk)
  cradle.position.y = -0.14
  attachInkOutline(cradle, 18)
  batteryGroup.add(cradle)

  for (const zCell of [-0.13, 0.13]) {
    const cell = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 1.38, 18), pal.skyBlue)
    cell.rotation.z = Math.PI / 2
    cell.position.z = zCell
    attachInkOutline(cell, 20)
    batteryGroup.add(cell)
  }
  for (const xStrap of [-0.42, 0.42]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.52), pal.steel)
    strap.position.set(xStrap, 0, 0)
    batteryGroup.add(strap)
  }
  for (const xBus of [-0.71, 0.71]) {
    const bus = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.42), pal.silver)
    bus.position.x = xBus
    attachInkOutline(bus, 18)
    batteryGroup.add(bus)
  }
  // BMS Protection PCB Strip on right battery terminal
  const bmsStrip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.44), pal.teal)
  bmsStrip.position.set(0.75, 0.02, 0)
  attachInkOutline(bmsStrip, 16)
  batteryGroup.add(bmsStrip)

  // Red (+7.4V) & Black (GND) Battery Power Harness routed from BMS up into Main PCB JST Socket
  addWire(
    batteryGroup,
    [
      [0.76, 0.10, 0.06],
      [0.78, 0.36, 0.02],
      [0.64, 0.62, -0.02],
      [0.54, 0.70, -0.02],
    ],
    0.018,
    pal.terracotta
  )
  addWire(
    batteryGroup,
    [
      [0.76, 0.10, -0.06],
      [0.80, 0.36, -0.08],
      [0.68, 0.62, -0.08],
      [0.58, 0.70, -0.08],
    ],
    0.018,
    pal.darkInk
  )

  tagPart(parts, "battery-pack", batteryGroup)
  parts.explodables.push({
    mesh: batteryGroup,
    basePos: batteryGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -1.05, -0.55),
  })

  // 3. Bluetooth 5.3 SoC, Class-D Amplifier PCB, 4 Mounting Standoffs, Heatsink & JST Headers
  const pcbGroup = new THREE.Group()
  pcbGroup.position.set(0, 0.28, -0.24)
  root.add(pcbGroup)

  const pcbBoard = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.04, 0.46), pal.teal)
  attachInkOutline(pcbBoard, 18)
  pcbGroup.add(pcbBoard)

  // 4 Brass/Steel PCB Mounting Standoffs anchoring PCB down to Battery Cradle & Chassis
  for (const [sx, sz] of [
    [-0.64, -0.16],
    [0.64, -0.16],
    [-0.64, 0.16],
    [0.64, 0.16],
  ]) {
    const standoff = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.64, 8), pal.amber)
    standoff.position.set(sx, -0.34, sz)
    attachInkOutline(standoff, 16)
    pcbGroup.add(standoff)
  }

  // Bluetooth 5.3 SoC + RF Shield Can
  const btSoc = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.055, 0.26), pal.darkInk)
  btSoc.position.set(-0.34, 0.048, 0)
  attachInkOutline(btSoc, 18)
  pcbGroup.add(btSoc)

  // Finned Class-D Amplifier Aluminum Heatsink (Base + 5 Cooling Fins)
  const hsBase = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.28), pal.silver)
  hsBase.position.set(0.20, 0.04, 0)
  attachInkOutline(hsBase, 18)
  pcbGroup.add(hsBase)
  for (let f = 0; f < 5; f++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.11, 0.022), pal.silver)
    fin.position.set(0.20, 0.095, -0.11 + f * 0.055)
    pcbGroup.add(fin)
  }

  // Meandering Gold 2.4 GHz Bluetooth PCB Antenna Trace
  const antenna = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.14), pal.amber)
  antenna.position.set(-0.58, 0.03, 0.10)
  pcbGroup.add(antenna)

  // 4x Class-D Output Filter Inductors + 2x Bulk Electrolytic Capacitors + JST Headers
  for (let i = 0; i < 4; i++) {
    const ind = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.075, 12), pal.copper)
    ind.position.set(0.46 + (i % 2) * 0.10, 0.058, i < 2 ? -0.09 : 0.05)
    attachInkOutline(ind, 16)
    pcbGroup.add(ind)
  }
  for (const xCap of [-0.08, 0.02]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.11, 12), pal.darkInk)
    cap.position.set(xCap, 0.075, -0.12)
    attachInkOutline(cap, 16)
    pcbGroup.add(cap)
  }
  // White JST Connectors (Battery Power, Left Speaker Out, Right Speaker Out, ZIF Ribbon)
  for (const [jx, jz] of [
    [0.56, -0.05],
    [-0.56, 0.17],
    [0.56, 0.17],
    [0, 0.02],
  ]) {
    const jst = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.07), pal.whiteShell)
    jst.position.set(jx, 0.045, jz)
    attachInkOutline(jst, 16)
    pcbGroup.add(jst)
  }

  tagPart(parts, "bluetooth-pcb", pcbGroup)
  parts.explodables.push({
    mesh: pcbGroup,
    basePos: pcbGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 1.05, -0.55),
  })
}
