import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { attachInkOutline, createLigneClairePalette, tagPart } from "@/lib/three/materials"
import { buildAxialFan } from "@/lib/three/components/fan"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"
import { buildFluidWindWaves } from "@/lib/three/components/wind-waves"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"

/**
 * Conventional Split-System Air Conditioner & Heat Pump (Zero Collisions!):
 * Left  (x = -1.60): Outdoor Condenser Unit (Fan Bay x=-0.24 | Compressor Bay x=+0.38 | Rear Coil z=-0.22)
 * Center(x = -0.10): Insulated Architectural Wall Partition + Curved Copper Refrigerant Lines
 * Right (x = +1.45): Sleek Wall-Mounted Mini-Split Indoor Unit (Horizontal Cross-Flow Blower strictly inside!)
 */
export function buildSplitAcModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const root = new THREE.Group()
  scene.add(root)

  // =========================================================================
  // 1. OUTDOOR CONDENSER UNIT (Classic Horizontal Cabinet on Rubber Feet)
  // =========================================================================
  const outdoorGroup = new THREE.Group()
  outdoorGroup.position.set(-1.55, -0.35, 0)
  root.add(outdoorGroup)

  // Concrete & Rubber Anti-Vibration Mounting Feet
  for (const xFoot of [-0.48, 0.48]) {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.66), pal.slate)
    foot.position.set(xFoot, -0.62, 0)
    attachInkOutline(foot, 18)
    outdoorGroup.add(foot)
  }

  // Cabinet Base Pan + Top Service Lid + Left/Right Side Panels (Cutaway front to inspect internals!)
  const basePan = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 0.64), pal.cream)
  basePan.position.set(0, -0.52, 0)
  attachInkOutline(basePan, 18)
  outdoorGroup.add(basePan)

  const topLid = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.08, 0.68), pal.cream)
  topLid.position.set(0, 0.56, 0)
  attachInkOutline(topLid, 18)
  outdoorGroup.add(topLid)

  for (const xWall of [-0.69, 0.69]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.04, 0.64), pal.cream)
    sideWall.position.set(xWall, 0.02, 0)
    attachInkOutline(sideWall, 18)
    outdoorGroup.add(sideWall)
  }

  // Internal Bulkhead Divider separating Fan Bay (left) from Compressor Bay (right)
  const bulkhead = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.0, 0.56), pal.silver)
  bulkhead.position.set(0.14, 0.02, 0)
  attachInkOutline(bulkhead, 18)
  outdoorGroup.add(bulkhead)

  // Rear Copper-Aluminum Condenser Fin Coil Pack (strictly z = -0.22)
  const coilGroup = new THREE.Group()
  coilGroup.position.set(-0.24, 0.02, -0.22)
  outdoorGroup.add(coilGroup)
  const coilBlock = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.92, 0.12), pal.amber)
  attachInkOutline(coilBlock, 20)
  coilGroup.add(coilBlock)
  for (let r = 0; r < 8; r++) {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.88, 8), pal.copper)
    tube.rotation.z = Math.PI / 2
    tube.position.set(0, -0.36 + r * 0.105, 0.05)
    coilGroup.add(tube)
  }
  tagPart(parts, "outdoor-condenser", coilGroup)

  // Front Left Axial Condenser Fan + Concentric Wire Safety Grille (strictly z = +0.16)
  const outdoorFan = buildAxialFan({
    bladeCount: 3,
    hubRadius: 0.09,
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

  parts.brokenTiltParts.push({
    obj: outdoorFan.rotor,
    baseRot: outdoorFan.rotor.rotation.clone(),
    brokenRot: new THREE.Euler(0.35, 0.25, 0.2),
  })

  // Right Bay: Hermetic Rotary Compressor Dome + Suction Accumulator (strictly x = +0.42)
  const compGroup = new THREE.Group()
  compGroup.position.set(0.42, -0.14, -0.02)
  outdoorGroup.add(compGroup)

  const compBody = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.56, 22), pal.slate)
  attachInkOutline(compBody, 20)
  compGroup.add(compBody)

  const compCap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), pal.terracotta)
  compCap.position.y = 0.28
  attachInkOutline(compCap, 22)
  compGroup.add(compCap)

  const accumulator = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.36, 16), pal.copper)
  accumulator.position.set(-0.18, -0.04, 0.12)
  attachInkOutline(accumulator, 18)
  compGroup.add(accumulator)
  tagPart(parts, "outdoor-compressor", compGroup)

  parts.explodables.push({
    mesh: outdoorGroup,
    basePos: outdoorGroup.position.clone(),
    explodeDir: new THREE.Vector3(-0.65, 0, 0),
  })

  // =========================================================================
  // 2. ARCHITECTURAL WALL PARTITION & INSULATED COPPER REFRIGERANT LINE SET
  // =========================================================================
  const wallPartition = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.35, 1.35), pal.silver)
  wallPartition.position.set(-0.12, 0.15, -0.12)
  attachInkOutline(wallPartition, 20)
  root.add(wallPartition)

  // Hot High-Pressure Liquid Line (Terracotta Copper)
  const liquidPipe = buildCurvedConduit({
    points: [
      new THREE.Vector3(-0.84, -0.35, 0.12),
      new THREE.Vector3(-0.42, -0.35, 0.12),
      new THREE.Vector3(0.12, 0.42, 0.04),
      new THREE.Vector3(0.62, 0.50, 0.04),
    ],
    radius: 0.032,
    material: pal.terracotta,
    nutMat: pal.amber,
    addEndNuts: true,
  })
  root.add(liquidPipe)
  tagPart(parts, "refrigerant-lines", liquidPipe)

  // Cold Low-Pressure Suction Vapor Line (Insulated Sky-Blue)
  const suctionPipe = buildCurvedConduit({
    points: [
      new THREE.Vector3(-0.84, -0.52, -0.02),
      new THREE.Vector3(-0.36, -0.52, -0.02),
      new THREE.Vector3(0.20, 0.28, -0.08),
      new THREE.Vector3(0.62, 0.36, -0.08),
    ],
    radius: 0.042,
    material: pal.skyBlue,
    nutMat: pal.amber,
    addEndNuts: true,
  })
  root.add(suctionPipe)
  tagPart(parts, "refrigerant-lines", suctionPipe)

  // =========================================================================
  // 3. SLEEK WALL-MOUNTED INDOOR MINI-SPLIT EVAPORATOR CASSETTE (x = +1.45)
  // =========================================================================
  const indoorGroup = new THREE.Group()
  indoorGroup.position.set(1.45, 0.52, 0)
  root.add(indoorGroup)

  // Sleek White-Ivory Wall Cassette Shell (Backplate + Top + Left/Right Caps)
  const backPlate = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.62, 0.06), pal.whiteShell)
  backPlate.position.z = -0.22
  attachInkOutline(backPlate, 18)
  indoorGroup.add(backPlate)

  const topShell = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.06, 0.48), pal.whiteShell)
  topShell.position.set(0, 0.30, 0)
  attachInkOutline(topShell, 18)
  indoorGroup.add(topShell)

  for (const xCap of [-0.85, 0.85]) {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.62, 0.48), pal.whiteShell)
    cap.position.set(xCap, 0, 0)
    attachInkOutline(cap, 18)
    indoorGroup.add(cap)
  }

  // Electronic Expansion Valve (Brass Body on Left Pipe Header)
  const eev = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.16, 12), pal.amber)
  eev.position.set(-0.72, 0.04, 0.06)
  attachInkOutline(eev, 16)
  indoorGroup.add(eev)
  tagPart(parts, "expansion-valve", eev)

  // Slanted Aluminum Evaporator Coil Matrix tucked cleanly inside upper bay
  const evapCoil = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.28, 0.14), pal.skyBlue)
  evapCoil.position.set(0.06, 0.11, 0.04)
  evapCoil.rotation.x = 0.28
  attachInkOutline(evapCoil, 20)
  indoorGroup.add(evapCoil)
  tagPart(parts, "indoor-evaporator", evapCoil)

  // Horizontal Cylindrical Cross-Flow Squirrel-Cage Blower strictly aligned along X!
  const blowerGroup = new THREE.Group()
  blowerGroup.position.set(0.06, -0.10, -0.05)
  indoorGroup.add(blowerGroup)
  parts.rotorsX.push(blowerGroup)

  const blowerDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 1.36, 18), pal.teal)
  blowerDrum.rotation.z = Math.PI / 2
  attachInkOutline(blowerDrum, 20)
  blowerGroup.add(blowerDrum)
  tagPart(parts, "indoor-evaporator", blowerGroup)

  // Bottom Condensate Drain Pan + Motorized Oscillating Discharge Louver
  const drainPan = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.06, 0.34), pal.cream)
  drainPan.position.set(0, -0.28, 0.02)
  attachInkOutline(drainPan, 18)
  indoorGroup.add(drainPan)
  tagPart(parts, "condensate-pan", drainPan)

  const louver = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.03, 0.14), pal.whiteShell)
  louver.position.set(0, -0.22, 0.22)
  louver.rotation.x = 0.32
  attachInkOutline(louver, 18)
  indoorGroup.add(louver)
  tagPart(parts, "condensate-pan", louver)

  // Glistening Dew-Point Condensation Micro-Droplets falling into Drain Pan
  for (let d = 0; d < 6; d++) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), pal.iceBlue)
    drop.position.set(-0.45 + d * 0.20, 0.02, 0.11)
    indoorGroup.add(drop)
    parts.droplets.push({ mesh: drop, basePos: drop.position.clone(), fallDist: 0.24, phase: d * 0.21 })
  }

  // Frost Crystals (Hidden normally; erupt on Evaporator Freeze-Up failure!)
  for (let i = 0; i < 8; i++) {
    const frost = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), pal.iceBlue)
    frost.position.set(-0.48 + i * 0.15, 0.12 + (i % 2) * 0.05, 0.14)
    frost.visible = false
    attachInkOutline(frost, 18)
    indoorGroup.add(frost)
    parts.frostMeshes.push(frost)
  }

  parts.explodables.push({
    mesh: indoorGroup,
    basePos: indoorGroup.position.clone(),
    explodeDir: new THREE.Vector3(0.65, 0.35, 0),
  })

  // =========================================================================
  // 4. FLUID WAVY AERODYNAMIC WIND RIBBONS (NOT WORMS!)
  // =========================================================================
  // Outdoor hot buoyant exhaust waves discharging forward & upward from outdoor fan
  buildFluidWindWaves(root, parts, {
    count: 5,
    length: 1.35,
    width: 0.14,
    colorHex: 0xec6f3a,
    opacity: 0.58,
    origin: new THREE.Vector3(-1.82, -0.28, 0.95),
    spread: new THREE.Vector3(0.55, 0.45, 0),
    directionAxis: "z",
    waveAxis: "y",
    amplitude: 0.075,
    wavelength: 3.4,
    speed: 5.5,
  })
  // Indoor cool silky Coandă breeze waves sweeping out from indoor louver
  buildFluidWindWaves(root, parts, {
    count: 5,
    length: 1.45,
    width: 0.16,
    colorHex: 0x5ca4e6,
    opacity: 0.62,
    origin: new THREE.Vector3(1.45, 0.18, 0.92),
    spread: new THREE.Vector3(1.15, 0.12, 0),
    directionAxis: "z",
    waveAxis: "y",
    amplitude: 0.065,
    wavelength: 3.2,
    speed: 4.8,
  })

  // Catastrophic Failure VFX at Outdoor Compressor (Fire + Smoke + Sparks!)
  attachFailureVfx(scene, parts, new THREE.Vector3(-1.12, -0.05, 0.05))
}
