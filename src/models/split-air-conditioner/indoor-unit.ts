import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * Wall-Mounted Mini-Split Indoor Evaporator Cassette Sub-Assembly
 * Features:
 *   - Steel wall-mount cleat & sculpted white housing with top intake slats
 *   - Dual-bank inverted-V ("A-frame") aluminum fin evaporator + copper hairpins
 *   - Brass Electronic Expansion Valve (EEV) with stepper coil & capillary tubes
 *   - Ribbed 14-blade horizontal cross-flow squirrel-cage blower strictly aligned on X
 *   - Sloped condensate drain pan, dual Coandă discharge louvers, LED display & frost array
 */
export function buildIndoorEvaporatorUnit(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
): THREE.Group {
  const indoorGroup = new THREE.Group()
  indoorGroup.position.set(1.45, 0.52, 0)
  root.add(indoorGroup)

  // 1. Galvanized Steel Wall-Mount Cleat Plate + Cassette Backplate & End Caps
  const wallCleat = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.44, 0.025), pal.steel)
  wallCleat.position.z = -0.26
  attachInkOutline(wallCleat, 18)
  indoorGroup.add(wallCleat)

  const backPlate = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.64, 0.055), pal.whiteShell)
  backPlate.position.z = -0.22
  attachInkOutline(backPlate, 18)
  indoorGroup.add(backPlate)

  const topIntakeGroup = new THREE.Group()
  const topShell = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.05, 0.48), pal.whiteShell)
  topShell.position.set(0, 0.30, 0)
  attachInkOutline(topShell, 18)
  topIntakeGroup.add(topShell)

  // Top Return-Air Intake Grille Slats + Fine Dust Filter Mesh
  for (let s = 0; s < 5; s++) {
    const intakeSlat = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.012, 0.026), pal.silver)
    intakeSlat.position.set(0, 0.33, -0.14 + s * 0.07)
    topIntakeGroup.add(intakeSlat)
  }
  indoorGroup.add(topIntakeGroup)
  parts.explodables.push({
    mesh: topIntakeGroup,
    basePos: topIntakeGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.92, 0),
  })

  for (const xCap of [-0.86, 0.86]) {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.64, 0.48), pal.whiteShell)
    cap.position.set(xCap, 0, 0)
    attachInkOutline(cap, 18)
    indoorGroup.add(cap)
  }

  // Complete Front Fascia Cover Panel + Status LED Display (Visible in Solid/Exploded; opens in Section!)
  const frontFascia = new THREE.Group()
  const fasciaPanel = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.45, 0.036), pal.whiteShell)
  fasciaPanel.position.set(0, 0.085, 0.225)
  attachInkOutline(fasciaPanel, 18)
  frontFascia.add(fasciaPanel)
  const fasciaAccent = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.022, 0.015), pal.silver)
  fasciaAccent.position.set(0, -0.11, 0.246)
  frontFascia.add(fasciaAccent)

  const displayStrip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.075, 0.025), pal.darkInk)
  displayStrip.position.set(0.62, 0.21, 0.248)
  attachInkOutline(displayStrip, 18)
  frontFascia.add(displayStrip)

  const ledDot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.028, 0.015), pal.sandyOrange)
  ledDot.position.set(0.60, 0.21, 0.266)
  frontFascia.add(ledDot)

  indoorGroup.add(frontFascia)
  parts.cutawayShells.push(frontFascia)
  parts.explodables.push({
    mesh: frontFascia,
    basePos: frontFascia.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.15, 1.55),
  })

  // 2. Electronic Expansion Valve (EEV) + Stepper Motor Coil + Capillary Distributor Tubes
  const eevGroup = new THREE.Group()
  eevGroup.position.set(-0.72, 0.04, 0.05)
  indoorGroup.add(eevGroup)

  const eevBody = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.12, 12), pal.amber)
  attachInkOutline(eevBody, 16)
  eevGroup.add(eevBody)

  const stepperCoil = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.07, 14), pal.slate)
  stepperCoil.position.y = 0.095
  attachInkOutline(stepperCoil, 16)
  eevGroup.add(stepperCoil)

  // 3 Thin Copper Capillary Distributor Tubes feeding the Evaporator Header
  for (let c = -1; c <= 1; c++) {
    const capTube = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.16, 8), pal.copper)
    capTube.rotation.z = Math.PI / 2
    capTube.position.set(0.09, c * 0.045, 0.01)
    eevGroup.add(capTube)
  }
  tagPart(parts, "expansion-valve", eevGroup)
  parts.explodables.push({
    mesh: eevGroup,
    basePos: eevGroup.position.clone(),
    explodeDir: new THREE.Vector3(-0.62, 0.18, 0.82),
  })

  // 3. Dual-Bank Inverted-V ("A-Frame") Evaporator Coil + Copper U-Bends + Fin Lamellae
  const evapGroup = new THREE.Group()
  evapGroup.position.set(0.06, 0.11, 0.01)
  indoorGroup.add(evapGroup)

  // Front slanted evaporator bank
  const frontBank = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.24, 0.085), pal.skyBlue)
  frontBank.position.set(0, 0.01, 0.07)
  frontBank.rotation.x = 0.42
  attachInkOutline(frontBank, 20)
  evapGroup.add(frontBank)

  // Rear slanted evaporator bank (forms classic A-frame wrapping top of blower!)
  const rearBank = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.22, 0.075), pal.skyBlue)
  rearBank.position.set(0, 0.03, -0.07)
  rearBank.rotation.x = -0.36
  attachInkOutline(rearBank, 20)
  evapGroup.add(rearBank)

  // Left-end copper return U-bend hairpins + vertical aluminum fin striations
  for (let r = 0; r < 5; r++) {
    const hairpin = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.01, 6, 10, Math.PI), pal.copper)
    hairpin.rotation.z = Math.PI / 2
    hairpin.position.set(-0.69, -0.06 + r * 0.038, 0.07)
    evapGroup.add(hairpin)
  }
  for (let f = -0.60; f <= 0.60; f += 0.10) {
    const finLine = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.24, 0.095), pal.iceBlue)
    finLine.position.set(f, 0.01, 0.07)
    finLine.rotation.x = 0.42
    evapGroup.add(finLine)
  }
  tagPart(parts, "indoor-evaporator", evapGroup)
  parts.explodables.push({
    mesh: evapGroup,
    basePos: evapGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.42, 0.62),
  })

  // 4. High-Detail Ribbed Cross-Flow Squirrel-Cage Blower strictly aligned along X!
  const blowerGroup = new THREE.Group()
  blowerGroup.position.set(0.04, -0.105, -0.045)
  indoorGroup.add(blowerGroup)
  parts.rotorsX.push(blowerGroup)

  const blowerShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.44, 12), pal.steel)
  blowerShaft.rotation.z = Math.PI / 2
  blowerGroup.add(blowerShaft)

  // 7 Axial Structural Disc Rings dividing the squirrel-cage wheel
  for (let d = -0.64; d <= 0.64; d += 0.213) {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.096, 0.096, 0.014, 18), pal.teal)
    disc.rotation.z = Math.PI / 2
    disc.position.x = d
    attachInkOutline(disc, 24)
    blowerGroup.add(disc)
  }

  // 14 Longitudinal Forward-Curved Impeller Blades around perimeter
  for (let b = 0; b < 14; b++) {
    const a = (b / 14) * Math.PI * 2
    const blade = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.026, 0.008), pal.teal)
    blade.position.set(0, Math.cos(a) * 0.088, Math.sin(a) * 0.088)
    blade.rotation.x = a + 0.35
    blowerGroup.add(blade)
  }
  tagPart(parts, "indoor-evaporator", blowerGroup)
  parts.explodables.push({
    mesh: blowerGroup,
    basePos: blowerGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.52, 0.52),
  })

  // Right-side Indoor Blower Brushless Drive Motor
  const blowerMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.12, 14), pal.slate)
  blowerMotor.rotation.z = Math.PI / 2
  blowerMotor.position.set(0.76, -0.105, -0.045)
  attachInkOutline(blowerMotor, 18)
  indoorGroup.add(blowerMotor)
  tagPart(parts, "indoor-evaporator", blowerMotor)
  parts.explodables.push({
    mesh: blowerMotor,
    basePos: blowerMotor.position.clone(),
    explodeDir: new THREE.Vector3(0.32, -0.52, 0.52),
  })

  // 5. Sloped Condensate Drain Pan + Dual Coandă Discharge Louvers + Vertical Deflectors
  const drainGroup = new THREE.Group()
  indoorGroup.add(drainGroup)

  const drainPan = new THREE.Mesh(new THREE.BoxGeometry(1.60, 0.055, 0.34), pal.cream)
  drainPan.position.set(0, -0.285, 0.02)
  attachInkOutline(drainPan, 18)
  drainGroup.add(drainPan)

  const upperLouver = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.024, 0.13), pal.whiteShell)
  upperLouver.position.set(0, -0.20, 0.22)
  upperLouver.rotation.x = 0.28
  attachInkOutline(upperLouver, 18)
  drainGroup.add(upperLouver)

  const lowerLouver = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.022, 0.11), pal.whiteShell)
  lowerLouver.position.set(0, -0.265, 0.21)
  lowerLouver.rotation.x = 0.42
  attachInkOutline(lowerLouver, 18)
  drainGroup.add(lowerLouver)

  // Vertical swing air-director vanes behind the louver
  for (let v = -0.56; v <= 0.56; v += 0.185) {
    const vane = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.075, 0.08), pal.silver)
    vane.position.set(v, -0.23, 0.14)
    drainGroup.add(vane)
  }
  tagPart(parts, "condensate-pan", drainGroup)
  parts.explodables.push({
    mesh: drainGroup,
    basePos: drainGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -1.08, 0.58),
  })

  // 6. Glistening Dew-Point Condensation Droplets + Evaporator Frost Crystal Array
  for (let d = 0; d < 7; d++) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), pal.iceBlue)
    drop.position.set(-0.52 + d * 0.175, 0.01, 0.12)
    indoorGroup.add(drop)
    parts.droplets.push({ mesh: drop, basePos: drop.position.clone(), fallDist: 0.24, phase: d * 0.18 })
  }

  for (let i = 0; i < 10; i++) {
    const frost = new THREE.Mesh(new THREE.OctahedronGeometry(0.075 + (i % 3) * 0.015, 0), pal.iceBlue)
    frost.position.set(-0.54 + i * 0.12, 0.11 + (i % 2) * 0.055, 0.15)
    frost.visible = false
    attachInkOutline(frost, 18)
    indoorGroup.add(frost)
    parts.frostMeshes.push(frost)
  }

  parts.explodables.push({
    mesh: indoorGroup,
    basePos: indoorGroup.position.clone(),
    explodeDir: new THREE.Vector3(0.95, 0.38, 0),
  })

  return indoorGroup
}
