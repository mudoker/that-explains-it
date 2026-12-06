import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * Portable Bluetooth Speaker Enclosure, Tactile Controls, 18650 Battery Pack
 * & Bluetooth 5.3 DSP / Class-D Amplifier PCB Sub-Assembly
 */
export function buildSpeakerEnclosureAndElectronics(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. Cylindrical Sealed Acoustic Chassis (Rear fixed shell + Front removable acoustic grille!)
  const rearChassis = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.76, 2.72, 32, 1, true, Math.PI * 0.45, Math.PI * 1.10),
    pal.slate
  )
  rearChassis.rotation.z = Math.PI / 2
  attachInkOutline(rearChassis, 22)
  root.add(rearChassis)

  // Sealed Cylindrical End Caps + Outer Bumper Rings seating the Twin Side Passive Radiators flush!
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

  // Top Tactile Rubber Control Pad (Power, Bluetooth, −, Play, +)
  const ctrlStrip = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 0.24), pal.darkInk)
  ctrlStrip.position.set(0, 0.76, 0.06)
  attachInkOutline(ctrlStrip, 18)
  root.add(ctrlStrip)

  for (let b = 0; b < 5; b++) {
    const btn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.048, 0.048, 0.04, 12),
      b === 2 ? pal.sandyOrange : pal.whiteShell
    )
    btn.position.set(-0.44 + b * 0.22, 0.79, 0.06)
    attachInkOutline(btn, 16)
    root.add(btn)
  }

  // Rear USB-C Port Bezel & Silicone Waterproof Flap
  const usbPort = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.06), pal.silver)
  usbPort.position.set(0, -0.18, -0.76)
  attachInkOutline(usbPort, 18)
  root.add(usbPort)

  // Front Complete Acoustic Woven Fabric Grille Cover (Visible in Solid; opens in Section!)
  const frontGrille = new THREE.Group()
  const grilleArc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.77, 0.77, 2.70, 28, 1, true, -Math.PI * 0.45, Math.PI * 0.90),
    pal.cream
  )
  grilleArc.rotation.z = Math.PI / 2
  attachInkOutline(grilleArc, 22)
  frontGrille.add(grilleArc)

  // Front Metallic Brand Emblem Badge on Grille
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

  // 2. Dual 18650 Lithium-Ion Battery Pack + Nickel Busbars (Bottom Rear Cavity)
  const batteryGroup = new THREE.Group()
  batteryGroup.position.set(0, -0.34, -0.26)
  root.add(batteryGroup)

  for (const zCell of [-0.14, 0.14]) {
    const cell = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 1.38, 18), pal.skyBlue)
    cell.rotation.z = Math.PI / 2
    cell.position.z = zCell
    attachInkOutline(cell, 20)
    batteryGroup.add(cell)
  }
  for (const xBus of [-0.71, 0.71]) {
    const bus = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.42), pal.silver)
    bus.position.x = xBus
    attachInkOutline(bus, 18)
    batteryGroup.add(bus)
  }
  tagPart(parts, "battery-pack", batteryGroup)

  parts.explodables.push({
    mesh: batteryGroup,
    basePos: batteryGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -1.05, -0.55),
  })

  // 3. Bluetooth 5.3 SoC, Class-D Amplifier PCB, Aluminum Heatsink & Gold RF Antenna Trace
  const pcbGroup = new THREE.Group()
  pcbGroup.position.set(0, 0.28, -0.24)
  root.add(pcbGroup)

  const pcbBoard = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.04, 0.44), pal.teal)
  attachInkOutline(pcbBoard, 18)
  pcbGroup.add(pcbBoard)

  const btSoc = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.24), pal.darkInk)
  btSoc.position.set(-0.34, 0.045, 0)
  attachInkOutline(btSoc, 18)
  pcbGroup.add(btSoc)

  // Finned Class-D Amplifier Aluminum Heatsink
  const heatsink = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.26), pal.silver)
  heatsink.position.set(0.24, 0.08, 0)
  attachInkOutline(heatsink, 18)
  pcbGroup.add(heatsink)

  // Meandering Gold 2.4 GHz Bluetooth PCB Antenna Trace
  const antenna = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.14), pal.amber)
  antenna.position.set(-0.58, 0.03, 0.10)
  pcbGroup.add(antenna)

  // Power Inductors (2x Ferrite Coils)
  for (const xInd of [0.54, 0.64]) {
    const ind = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.08, 12), pal.copper)
    ind.position.set(xInd, 0.06, -0.06)
    attachInkOutline(ind, 16)
    pcbGroup.add(ind)
  }

  tagPart(parts, "bluetooth-pcb", pcbGroup)
  parts.explodables.push({
    mesh: pcbGroup,
    basePos: pcbGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 1.05, -0.55),
  })
}
