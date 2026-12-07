import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * 4K Desktop Monitor Articulated VESA Stand, PSU Power Board (Toroid + 6 Caps + Heatsink)
 * & Main Scaler / T-CON PCB with Rear I/O Ports & Copper FPC Ribbon Cables
 */
export function buildMonitorStandAndElectronics(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. ARTICULATED ERGONOMIC STAND + VESA 100x100 4-BOLT TILT HINGE
  const standGroup = new THREE.Group()
  standGroup.position.set(0, -1.18, -0.42)
  root.add(standGroup)

  const baseFoot = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 0.96), pal.silver)
  baseFoot.position.set(0, -0.22, 0.12)
  attachInkOutline(baseFoot, 18)
  standGroup.add(baseFoot)

  const column = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.56, 0.14), pal.silver)
  column.position.set(0, 0.54, -0.18)
  attachInkOutline(column, 18)
  standGroup.add(column)

  // Internal Counterbalance Spring Stack Visible Along Column Slot
  for (let s = 0; s < 6; s++) {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 6, 12), pal.steel)
    coil.rotation.x = Math.PI / 2
    coil.position.set(0, 0.25 + s * 0.12, -0.10)
    standGroup.add(coil)
  }

  // VESA 100x100 Mounting Plate + 4 Hex Fastener Bolts
  const vesaPlate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.06), pal.slate)
  vesaPlate.position.set(0, 1.32, 0.0)
  attachInkOutline(vesaPlate, 18)
  standGroup.add(vesaPlate)

  for (const bx of [-0.22, 0.22]) {
    for (const by of [-0.22, 0.22]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.09, 6), pal.darkInk)
      bolt.rotation.x = Math.PI / 2
      bolt.position.set(bx, 1.32 + by, 0.02)
      standGroup.add(bolt)
    }
  }
  tagPart(parts, "vesa-stand", standGroup)

  parts.explodables.push({
    mesh: standGroup,
    basePos: standGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.75, -1.25),
  })

  // 2. REAR CHASSIS SHELL (Complete in Solid; opens in Section to show PSU & T-CON!)
  const rearShell = new THREE.Mesh(new THREE.BoxGeometry(3.26, 1.92, 0.07), pal.slate)
  rearShell.position.set(0, 0.28, -0.32)
  attachInkOutline(rearShell, 18)
  root.add(rearShell)
  parts.cutawayShells.push(rearShell)

  parts.explodables.push({
    mesh: rearShell,
    basePos: rearShell.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, -1.05),
  })

  // 3. POWER SUPPLY UNIT (PSU) PCB + MAIN SCALER / T-CON PCB + COPPER FPC RIBBONS
  const elecGroup = new THREE.Group()
  elecGroup.position.set(0, 0.24, -0.18)
  root.add(elecGroup)

  // Left: PSU Power Board (Amber Toroidal Transformer + 6 Electrolytic Caps + Finned Heatsink)
  const psuPcb = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.88, 0.04), pal.amber)
  psuPcb.position.set(-0.76, 0.05, 0)
  attachInkOutline(psuPcb, 18)
  elecGroup.add(psuPcb)

  const toroid = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.055, 10, 20), pal.copper)
  toroid.position.set(-0.98, 0.16, -0.05)
  attachInkOutline(toroid, 18)
  elecGroup.add(toroid)

  for (let c = 0; c < 6; c++) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.12, 12), pal.darkInk)
    cap.rotation.x = Math.PI / 2
    cap.position.set(-0.56 + (c % 3) * 0.14, 0.22 - Math.floor(c / 3) * 0.26, -0.06)
    attachInkOutline(cap, 16)
    elecGroup.add(cap)
  }

  for (let h = 0; h < 5; h++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.34, 0.09), pal.silver)
    fin.position.set(-1.12 + h * 0.065, -0.18, -0.05)
    elecGroup.add(fin)
  }

  // Right: Main 4K Display Scaler & T-CON PCB + SoC Heatsink + Rear I/O Port Block
  const tconPcb = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.92, 0.04), pal.teal)
  tconPcb.position.set(0.68, 0.05, 0)
  attachInkOutline(tconPcb, 18)
  elecGroup.add(tconPcb)

  const scalerHeatsink = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.08), pal.silver)
  scalerHeatsink.position.set(0.68, 0.16, -0.05)
  attachInkOutline(scalerHeatsink, 18)
  elecGroup.add(scalerHeatsink)

  // Rear I/O Ports (DisplayPort, 2× HDMI 2.1, USB-C)
  for (let p = 0; p < 4; p++) {
    const port = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.10), pal.silver)
    port.position.set(0.26 + p * 0.24, -0.32, -0.06)
    attachInkOutline(port, 16)
    elecGroup.add(port)
  }

  // 4 Flexible Copper FPC Ribbon Cables Connecting T-CON to Bottom LCD Source Driver Strip
  for (let f = 0; f < 4; f++) {
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.56, 0.012), pal.copper)
    ribbon.position.set(-0.96 + f * 0.64, -0.62, 0.02)
    elecGroup.add(ribbon)
  }
  tagPart(parts, "tcon-psu", elecGroup)

  parts.explodables.push({
    mesh: elecGroup,
    basePos: elecGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, -0.52),
  })
}
