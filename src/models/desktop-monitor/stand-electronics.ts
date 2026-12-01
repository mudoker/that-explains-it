import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * 4K Desktop Monitor Articulated VESA Stand, Sealed Rear Chassis Shell (with Vents & Speakers),
 * Granular PSU Power Board & 4K Scaler/T-CON PCB Sub-Assembly
 */
export function buildMonitorStandAndElectronics(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. ARTICULATED ERGONOMIC STAND + VESA 100x100 HINGE + CABLE PASS-THROUGH
  const standGroup = new THREE.Group()
  standGroup.position.set(0, -1.16, -0.30)
  root.add(standGroup)

  const baseFoot = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.075, 0.96), pal.silver)
  baseFoot.position.set(0, -0.22, 0.14)
  attachInkOutline(baseFoot, 18)
  standGroup.add(baseFoot)

  // Anti-slip rubber foot strips
  for (const xPad of [-0.68, 0.68]) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.84), pal.darkInk)
    pad.position.set(xPad, -0.265, 0.14)
    standGroup.add(pad)
  }

  // Dual-Rail Aluminum Column + Cable Grommet Ring + 7-Coil Counterbalance Spring
  for (const xCol of [-0.11, 0.11]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.56, 0.13), pal.silver)
    rail.position.set(xCol, 0.54, -0.14)
    attachInkOutline(rail, 18)
    standGroup.add(rail)
  }
  const grommet = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.02, 8, 16), pal.darkInk)
  grommet.position.set(0, 0.14, -0.14)
  standGroup.add(grommet)

  for (let s = 0; s < 7; s++) {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.014, 6, 12), pal.steel)
    coil.rotation.x = Math.PI / 2
    coil.position.set(0, 0.36 + s * 0.11, -0.12)
    standGroup.add(coil)
  }

  // VESA 100x100 Quick-Release Plate + Tilt Hinge Barrel + 4 Hex Fasteners
  const vesaPlate = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.64, 0.06), pal.slate)
  vesaPlate.position.set(0, 1.38, 0.06)
  attachInkOutline(vesaPlate, 18)
  standGroup.add(vesaPlate)

  const hingeBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.42, 16), pal.steel)
  hingeBarrel.rotation.z = Math.PI / 2
  hingeBarrel.position.set(0, 1.38, -0.02)
  attachInkOutline(hingeBarrel, 18)
  standGroup.add(hingeBarrel)

  for (const bx of [-0.23, 0.23]) {
    for (const by of [-0.23, 0.23]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.08, 6), pal.darkInk)
      bolt.rotation.x = Math.PI / 2
      bolt.position.set(bx, 1.38 + by, 0.08)
      standGroup.add(bolt)
    }
  }
  tagPart(parts, "vesa-stand", standGroup)

  parts.explodables.push({
    mesh: standGroup,
    basePos: standGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.55, -2.05),
  })

  // 2. SEALED REAR CHASSIS SHELL WITH WRAP-AROUND SIDE WALLS + COOLING VENTS + OSD JOYSTICK
  const rearShellGroup = new THREE.Group()
  rearShellGroup.position.set(0, 0.28, -0.18)
  root.add(rearShellGroup)

  const backPlate = new THREE.Mesh(new THREE.BoxGeometry(3.26, 1.92, 0.045), pal.slate)
  attachInkOutline(backPlate, 18)
  rearShellGroup.add(backPlate)

  // Perimeter wrap walls sealing rear shell cleanly to front bezel (z in [-0.18, +0.10]!)
  for (const yWall of [-0.94, 0.94]) {
    const hWall = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.045, 0.28), pal.slate)
    hWall.position.set(0, yWall, 0.14)
    attachInkOutline(hWall, 18)
    rearShellGroup.add(hWall)
  }
  for (const xWall of [-1.61, 1.61]) {
    const vWall = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.92, 0.28), pal.slate)
    vWall.position.set(xWall, 0, 0.14)
    attachInkOutline(vWall, 18)
    rearShellGroup.add(vWall)
  }

  // Top Rear Cooling Exhaust Louver Slots + OSD 5-Way Joystick Nub
  for (let v = -5; v <= 5; v++) {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.015), pal.darkInk)
    vent.position.set(v * 0.22, 0.72, -0.028)
    rearShellGroup.add(vent)
  }
  const osdStick = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.042, 0.08, 12), pal.sandyOrange)
  osdStick.rotation.x = Math.PI / 2
  osdStick.position.set(1.25, -0.62, -0.04)
  attachInkOutline(osdStick, 16)
  rearShellGroup.add(osdStick)

  tagPart(parts, "rear-chassis", rearShellGroup)
  parts.cutawayShells.push(rearShellGroup)
  parts.explodables.push({
    mesh: rearShellGroup,
    basePos: rearShellGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, -1.25),
  })

  // 3. GRANULAR PSU BOARD + 4K SCALER/T-CON PCB + DUAL STEREO SPEAKERS + 6 FPC RIBBONS
  const elecGroup = new THREE.Group()
  elecGroup.position.set(0, 0.24, -0.10)
  root.add(elecGroup)

  // Left: PSU Power Board (Toroidal Transformer, 6 Electrolytic Caps, 2 Chokes, Finned Heatsink)
  const psuPcb = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.92, 0.025), pal.amber)
  psuPcb.position.set(-0.78, 0.06, 0)
  attachInkOutline(psuPcb, 18)
  elecGroup.add(psuPcb)

  const toroid = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.045, 10, 20), pal.copper)
  toroid.position.set(-1.02, 0.20, -0.03)
  attachInkOutline(toroid, 18)
  elecGroup.add(toroid)

  for (let c = 0; c < 6; c++) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.08, 12), pal.darkInk)
    cap.rotation.x = Math.PI / 2
    cap.position.set(-0.62 + (c % 3) * 0.14, 0.24 - Math.floor(c / 3) * 0.24, -0.04)
    elecGroup.add(cap)
  }
  for (let h = 0; h < 6; h++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.36, 0.065), pal.silver)
    fin.position.set(-1.18 + h * 0.062, -0.18, -0.03)
    elecGroup.add(fin)
  }

  // Right: 4K Display Scaler & T-CON PCB (SoC Heatsink, 8 SMD DRAM/VRM Chips, 4 Rear I/O Ports)
  const tconPcb = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.94, 0.025), pal.teal)
  tconPcb.position.set(0.68, 0.06, 0)
  attachInkOutline(tconPcb, 18)
  elecGroup.add(tconPcb)

  const scalerHeatsink = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.06), pal.silver)
  scalerHeatsink.position.set(0.68, 0.18, -0.035)
  attachInkOutline(scalerHeatsink, 18)
  elecGroup.add(scalerHeatsink)

  for (let ic = 0; ic < 8; ic++) {
    const chip = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.03), pal.darkInk)
    chip.position.set(0.24 + (ic % 4) * 0.28, -0.06 - Math.floor(ic / 4) * 0.16, -0.02)
    elecGroup.add(chip)
  }

  for (let p = 0; p < 4; p++) {
    const port = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.08), pal.silver)
    port.position.set(0.24 + p * 0.26, -0.34, -0.04)
    attachInkOutline(port, 16)
    elecGroup.add(port)
  }

  // Dual Bottom Down-Firing Stereo Speaker Chambers + 6 Copper FPC COF Ribbon Cables
  for (const xSpk of [-1.05, 1.05]) {
    const spk = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.16, 0.07), pal.darkInk)
    spk.position.set(xSpk, -0.74, -0.01)
    attachInkOutline(spk, 18)
    elecGroup.add(spk)
  }
  for (let f = 0; f < 6; f++) {
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.46, 0.01), pal.copper)
    ribbon.position.set(-1.10 + f * 0.44, -0.60, 0.02)
    elecGroup.add(ribbon)
  }
  tagPart(parts, "tcon-psu", elecGroup)

  parts.explodables.push({
    mesh: elecGroup,
    basePos: elecGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, -0.52),
  })
}
