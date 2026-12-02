import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * HEPA Air Purifier Cylindrical Housing + 3-Stage Concentric Filter Cartridge
 * (Pre-Filter Mesh -> 18-Pleat H13 HEPA Cylinder -> Activated Carbon Pellet Core)
 */
export function buildPurifierHousingAndFilters(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. Weighted Base & Rear Fixed Outer Shell (Lower intake + Upper clean chamber)
  const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.85, 0.10, 32), pal.slate)
  basePlate.position.y = -1.42
  attachInkOutline(basePlate, 20)
  root.add(basePlate)

  const rearShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.80, 0.82, 2.74, 32, 1, true, Math.PI * 0.44, Math.PI * 1.12),
    pal.whiteShell
  )
  attachInkOutline(rearShell, 22)
  root.add(rearShell)

  // Removable Front Housing Cover (Complete closed cylinder in Solid; opens in Section!)
  const frontShell = new THREE.Group()
  const frontArc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.80, 0.82, 2.74, 24, 1, true, -Math.PI * 0.44, Math.PI * 0.88),
    pal.whiteShell
  )
  attachInkOutline(frontArc, 22)
  frontShell.add(frontArc)

  // 360° Lower Air Intake Perforation Slots on Front Cover
  for (let r = 0; r < 5; r++) {
    for (let c = -4; c <= 4; c++) {
      const a = c * 0.24
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 0.02), pal.darkInk)
      slot.position.set(Math.sin(a) * 0.82, -1.18 + r * 0.16, Math.cos(a) * 0.82)
      slot.rotation.y = a
      frontShell.add(slot)
    }
  }

  root.add(frontShell)
  parts.cutawayShells.push(frontShell)
  parts.explodables.push({
    mesh: frontShell,
    basePos: frontShell.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, 1.85),
  })
  tagPart(parts, "purifier-housing", rearShell)
  tagPart(parts, "purifier-housing", frontShell)

  // 2. Stage 1 & 2: 18-Pleat Concentric H13 HEPA Filter Drum (y in [-1.25, +0.25])
  const hepaGroup = new THREE.Group()
  hepaGroup.position.y = -0.52
  root.add(hepaGroup)

  for (const yCap of [-0.72, 0.72]) {
    const endCap = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.055, 8, 28), pal.slate)
    endCap.rotation.x = Math.PI / 2
    endCap.position.y = yCap
    attachInkOutline(endCap, 20)
    hepaGroup.add(endCap)
  }

  // 18 Radial Accordion HEPA Pleats
  for (let p = 0; p < 18; p++) {
    const a = (p / 18) * Math.PI * 2
    const pleat = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.40, 0.14), pal.cream)
    pleat.position.set(Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62)
    pleat.rotation.y = -a
    attachInkOutline(pleat, 18)
    hepaGroup.add(pleat)
  }
  tagPart(parts, "hepa-filter", hepaGroup)

  parts.explodables.push({
    mesh: hepaGroup,
    basePos: hepaGroup.position.clone(),
    explodeDir: new THREE.Vector3(-1.75, -0.15, 0.55),
  })

  // 3. Stage 3: Inner Activated Carbon Pellet Honeycomb Core
  const carbonGroup = new THREE.Group()
  carbonGroup.position.y = -0.52
  root.add(carbonGroup)

  const carbonDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.32, 24, 1, true), pal.darkInk)
  attachInkOutline(carbonDrum, 22)
  carbonGroup.add(carbonDrum)

  for (let r = 0; r < 5; r++) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.425, 0.015, 6, 24), pal.copper)
    band.rotation.x = Math.PI / 2
    band.position.y = -0.48 + r * 0.24
    carbonGroup.add(band)
  }
  tagPart(parts, "carbon-core", carbonGroup)

  parts.explodables.push({
    mesh: carbonGroup,
    basePos: carbonGroup.position.clone(),
    explodeDir: new THREE.Vector3(1.65, -0.15, 0.55),
  })
}
