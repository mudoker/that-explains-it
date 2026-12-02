import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"

/**
 * High-Density HEPA Air Purifier Sub-Assemblies:
 *   1. Weighted Base, Spring Twist-Lock Bayonet Plate & AC-DC Power Supply PCB (`purifier-base-psu`)
 *   2. 360° Outer Intake Shell & Perforated Front Cover (`purifier-housing`)
 *   3. Washable 360° Fine Nylon Pre-Filter Mesh Cylinder (`pre-filter-mesh`)
 *   4. 18-Pleat H13 HEPA Drum + EPDM Foam Gaskets + Inner Cage + RFID Tag (`hepa-filter`)
 *   5. Activated Carbon Pellet Honeycomb Core + Copper Bands (`carbon-core`)
 *   6. Central UV-C Germicidal LED & Bipolar Ionizer Column (`uvc-ionizer`)
 */
export function buildPurifierHousingAndFilters(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // -------------------------------------------------------------------------
  // 1. WEIGHTED BASE, RUBBER FEET, SPRING BAYONET LOCK & AC-DC PSU PCB
  // -------------------------------------------------------------------------
  const basePsuGroup = new THREE.Group()
  basePsuGroup.position.y = -1.42
  root.add(basePsuGroup)

  const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.87, 0.12, 32), pal.slate)
  attachInkOutline(basePlate, 20)
  basePsuGroup.add(basePlate)

  // 4 Anti-Vibration Silicone Feet
  for (let f = 0; f < 4; f++) {
    const a = (f / 4) * Math.PI * 2 + Math.PI / 4
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.085, 0.04, 12), pal.darkInk)
    foot.position.set(Math.cos(a) * 0.66, -0.08, Math.sin(a) * 0.66)
    basePsuGroup.add(foot)
  }

  // Spring-Loaded Filter Compression Twist-Lock Bayonet Plate
  const lockPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.70, 0.035, 28), pal.silver)
  lockPlate.position.y = 0.09
  attachInkOutline(lockPlate, 18)
  basePsuGroup.add(lockPlate)

  for (let s = 0; s < 3; s++) {
    const a = (s / 3) * Math.PI * 2
    const springPost = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.06, 10), pal.copper)
    springPost.position.set(Math.cos(a) * 0.48, 0.06, Math.sin(a) * 0.48)
    basePsuGroup.add(springPost)
  }

  // Internal AC-DC Switching Power Supply (PSU) PCB tucked into lower plinth
  const psuPcb = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.032, 0.42), pal.teal)
  psuPcb.position.set(0, 0.06, -0.14)
  attachInkOutline(psuPcb, 16)
  basePsuGroup.add(psuPcb)

  const psuToroid = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.026, 8, 16), pal.copper)
  psuToroid.position.set(-0.16, 0.11, -0.16)
  attachInkOutline(psuToroid, 16)
  basePsuGroup.add(psuToroid)

  for (let c = 0; c < 3; c++) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.09, 12), pal.darkInk)
    cap.position.set(0.04 + c * 0.085, 0.11, -0.18)
    attachInkOutline(cap, 16)
    basePsuGroup.add(cap)
  }

  const acPort = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.08), pal.darkInk)
  acPort.position.set(0, 0.0, -0.84)
  attachInkOutline(acPort, 16)
  basePsuGroup.add(acPort)

  tagPart(parts, "purifier-base-psu", basePsuGroup)
  parts.explodables.push({
    mesh: basePsuGroup,
    basePos: basePsuGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.78, 0),
  })

  // -------------------------------------------------------------------------
  // 2. 360° OUTER INTAKE HOUSING (Rear Fixed + Removable Front Cover)
  // -------------------------------------------------------------------------
  const rearShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.80, 0.82, 2.74, 32, 1, true, Math.PI * 0.44, Math.PI * 1.12),
    pal.whiteShell
  )
  attachInkOutline(rearShell, 22)
  root.add(rearShell)

  // Internal Vertical Structural Ribbing & Power Conduit Spine along Rear Wall
  const powerConduit = buildCurvedConduit({
    points: [
      new THREE.Vector3(0, -1.32, -0.72),
      new THREE.Vector3(0.06, -0.45, -0.74),
      new THREE.Vector3(0.06, 0.42, -0.74),
      new THREE.Vector3(0, 1.25, -0.70),
    ],
    radius: 0.022,
    material: pal.terracotta,
  })
  root.add(powerConduit)

  const frontShell = new THREE.Group()
  const frontArc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.80, 0.82, 2.74, 24, 1, true, -Math.PI * 0.44, Math.PI * 0.88),
    pal.whiteShell
  )
  attachInkOutline(frontArc, 22)
  frontShell.add(frontArc)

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
    explodeDir: new THREE.Vector3(0, 0, 1.95),
  })
  tagPart(parts, "purifier-housing", rearShell)
  tagPart(parts, "purifier-housing", frontShell)

  // -------------------------------------------------------------------------
  // 3. STAGE 1: WASHABLE 360° FINE NYLON PRE-FILTER MESH CYLINDER
  // -------------------------------------------------------------------------
  const preFilterGroup = new THREE.Group()
  preFilterGroup.position.y = -0.52
  root.add(preFilterGroup)

  for (const yRing of [-0.73, 0, 0.73]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.71, 0.022, 8, 28), pal.steel)
    rim.rotation.x = Math.PI / 2
    rim.position.y = yRing
    attachInkOutline(rim, 18)
    preFilterGroup.add(rim)
  }
  for (let rib = 0; rib < 12; rib++) {
    const a = (rib / 12) * Math.PI * 2
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.018, 1.44, 0.018), pal.slate)
    strut.position.set(Math.cos(a) * 0.71, 0, Math.sin(a) * 0.71)
    preFilterGroup.add(strut)
  }
  const meshMat = new THREE.MeshLambertMaterial({
    color: 0x94a3b8,
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide,
  })
  parts.materials.push(meshMat)
  const nylonMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.705, 0.705, 1.42, 24, 1, true), meshMat)
  preFilterGroup.add(nylonMesh)

  tagPart(parts, "pre-filter-mesh", preFilterGroup)
  parts.explodables.push({
    mesh: preFilterGroup,
    basePos: preFilterGroup.position.clone(),
    explodeDir: new THREE.Vector3(-1.95, -0.45, 1.15),
  })

  // -------------------------------------------------------------------------
  // 4. STAGE 2: 18-PLEAT H13 HEPA DRUM + EPDM GASKETS + INNER CAGE + RFID TAG
  // -------------------------------------------------------------------------
  const hepaGroup = new THREE.Group()
  hepaGroup.position.y = -0.52
  root.add(hepaGroup)

  for (const yCap of [-0.72, 0.72]) {
    const endCap = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.055, 8, 28), pal.slate)
    endCap.rotation.x = Math.PI / 2
    endCap.position.y = yCap
    attachInkOutline(endCap, 20)
    hepaGroup.add(endCap)

    // EPDM Foam Compression Seal Gasket
    const gasket = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.026, 6, 28), pal.darkInk)
    gasket.rotation.x = Math.PI / 2
    gasket.position.y = yCap + (yCap > 0 ? 0.055 : -0.055)
    hepaGroup.add(gasket)
  }

  for (let p = 0; p < 18; p++) {
    const a = (p / 18) * Math.PI * 2
    const pleat = new THREE.Mesh(new THREE.BoxGeometry(0.026, 1.40, 0.14), pal.cream)
    pleat.position.set(Math.cos(a) * 0.61, 0, Math.sin(a) * 0.61)
    pleat.rotation.y = -a
    attachInkOutline(pleat, 18)
    hepaGroup.add(pleat)
  }

  // Inner Perforated Stainless Structural Support Cage + Bottom RFID Filter-Life Tag
  const innerCage = new THREE.Mesh(new THREE.CylinderGeometry(0.51, 0.51, 1.38, 20, 1, true), pal.silver)
  hepaGroup.add(innerCage)

  const rfidChip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.09), pal.copper)
  rfidChip.position.set(0.52, -0.75, 0)
  attachInkOutline(rfidChip, 16)
  hepaGroup.add(rfidChip)

  tagPart(parts, "hepa-filter", hepaGroup)
  parts.explodables.push({
    mesh: hepaGroup,
    basePos: hepaGroup.position.clone(),
    explodeDir: new THREE.Vector3(-1.85, -0.05, -0.65),
  })

  // -------------------------------------------------------------------------
  // 5. STAGE 3: ACTIVATED CARBON PELLET HONEYCOMB CORE
  // -------------------------------------------------------------------------
  const carbonGroup = new THREE.Group()
  carbonGroup.position.y = -0.52
  root.add(carbonGroup)

  const carbonDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 1.32, 24, 1, true), pal.darkInk)
  attachInkOutline(carbonDrum, 22)
  carbonGroup.add(carbonDrum)

  // Granular Carbon Pellet Honeycomb Cells & 5 Copper Retainer Rings
  for (let r = 0; r < 5; r++) {
    const yBand = -0.48 + r * 0.24
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.418, 0.015, 6, 24), pal.copper)
    band.rotation.x = Math.PI / 2
    band.position.y = yBand
    carbonGroup.add(band)

    for (let c = 0; c < 8; c++) {
      const a = (c / 8) * Math.PI * 2 + r * 0.4
      const pellet = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.07, 6), pal.slate)
      pellet.position.set(Math.cos(a) * 0.37, yBand + 0.08, Math.sin(a) * 0.37)
      carbonGroup.add(pellet)
    }
  }

  for (const yCap of [-0.67, 0.67]) {
    const cap = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.03, 8, 24), pal.slate)
    cap.rotation.x = Math.PI / 2
    cap.position.y = yCap
    carbonGroup.add(cap)
  }

  tagPart(parts, "carbon-core", carbonGroup)
  parts.explodables.push({
    mesh: carbonGroup,
    basePos: carbonGroup.position.clone(),
    explodeDir: new THREE.Vector3(1.75, -0.18, 0.65),
  })

  // -------------------------------------------------------------------------
  // 6. STAGE 4: CENTRAL UV-C GERMICIDAL LED & BIPOLAR IONIZER COLUMN
  // -------------------------------------------------------------------------
  const uvcGroup = new THREE.Group()
  uvcGroup.position.y = -0.52
  root.add(uvcGroup)

  const uvcSpine = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.18, 12), pal.silver)
  attachInkOutline(uvcSpine, 18)
  uvcGroup.add(uvcSpine)

  // 8 UV-C 275 nm Germicidal LED Emitters around the Aluminum Spine
  for (let u = 0; u < 8; u++) {
    const a = (u / 4) * Math.PI * 2
    const yLed = -0.40 + u * 0.115
    const emitter = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.045, 0.036), pal.lavender)
    emitter.position.set(Math.cos(a) * 0.072, yLed, Math.sin(a) * 0.072)
    uvcGroup.add(emitter)
  }

  // Quartz Glass Protective Sleeve + Top Tungsten Ionizer Emitter Needle
  const quartzMat = new THREE.MeshLambertMaterial({
    color: 0xd8b4fe,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
  })
  parts.materials.push(quartzMat)
  const quartzTube = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.24, 18), quartzMat)
  attachInkOutline(quartzTube, 20)
  uvcGroup.add(quartzTube)

  const ionNeedle = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.14, 10), pal.copper)
  ionNeedle.position.y = 0.68
  uvcGroup.add(ionNeedle)

  tagPart(parts, "uvc-ionizer", uvcGroup)
  parts.explodables.push({
    mesh: uvcGroup,
    basePos: uvcGroup.position.clone(),
    explodeDir: new THREE.Vector3(1.65, -0.05, -0.95),
  })
}
