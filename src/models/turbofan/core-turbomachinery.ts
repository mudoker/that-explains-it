import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * Helper: Builds a bladed axial rotor stage (hub disc + radial airfoil blades)
 */
function addBladedStage(
  parent: THREE.Group,
  zPos: number,
  hubR: number,
  tipR: number,
  bladeCount: number,
  discThickness: number,
  hubMat: THREE.Material,
  bladeMat: THREE.Material
) {
  const stage = new THREE.Group()
  stage.position.z = zPos
  parent.add(stage)

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(hubR, hubR, discThickness, 20), hubMat)
  disc.rotation.x = Math.PI / 2
  attachInkOutline(disc, 22)
  stage.add(disc)

  const bladeLen = tipR - hubR
  const bladeGeo = new THREE.BoxGeometry(0.022, bladeLen, discThickness * 0.72)
  for (let b = 0; b < bladeCount; b++) {
    const a = (b / bladeCount) * Math.PI * 2
    const blade = new THREE.Mesh(bladeGeo, bladeMat)
    blade.position.set(Math.cos(a) * (hubR + bladeLen * 0.5), Math.sin(a) * (hubR + bladeLen * 0.5), 0)
    blade.rotation.z = a - Math.PI / 2
    blade.rotation.y = 0.32
    stage.add(blade)
  }
  return stage
}

/**
 * GE9X Concentric Dual-Spool Core Turbomachinery Sub-Assembly:
 *   - Unrotated LP & HP Concentric Shafts (Strictly axial Z, zero collision!)
 *   - 3-Stage Bladed LPC Booster + 7-Stage Bladed HPC + Bleed Manifold & VSV Linkage
 *   - TAPS III Annular Combustor + Fuel Ring + 14 Swirl Nozzles + Pulsing Flame Core
 *   - 2-Stage Bladed HPT + 4-Stage Bladed LPT + Sawtooth Chevron Exhaust Nozzle
 */
export function buildTurbofanCoreTurbomachinery(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. CONCENTRIC LP & HP SHAFTS (Unrotated Pivot Groups -> Strictly Z-Axis Spin!)
  const lpShaftGroup = new THREE.Group()
  lpShaftGroup.position.z = -0.32
  root.add(lpShaftGroup)
  const lpShaftMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 2.92, 18), pal.teal)
  lpShaftMesh.rotation.x = Math.PI / 2
  attachInkOutline(lpShaftMesh, 20)
  lpShaftGroup.add(lpShaftMesh)
  parts.rotorsZ.push(lpShaftGroup)
  tagPart(parts, "lpt-shaft", lpShaftGroup)

  const hpShaftGroup = new THREE.Group()
  hpShaftGroup.position.z = -0.62
  root.add(hpShaftGroup)
  const hpShaftMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 1.50, 18), pal.lavender)
  hpShaftMesh.rotation.x = Math.PI / 2
  attachInkOutline(hpShaftMesh, 20)
  hpShaftGroup.add(hpShaftMesh)
  parts.contraRotorsZ.push(hpShaftGroup)
  tagPart(parts, "hpc-spool", hpShaftGroup)

  // 2. 3-STAGE BLADED LPC + 7-STAGE BLADED HPC + VSV ACTUATOR LINKAGE
  const compressorGroup = new THREE.Group()
  root.add(compressorGroup)

  const lpcRotor = new THREE.Group()
  compressorGroup.add(lpcRotor)
  parts.rotorsZ.push(lpcRotor)
  for (let s = 0; s < 3; s++) {
    const tipR = 0.60 - s * 0.042
    const stage = addBladedStage(lpcRotor, 0.46 - s * 0.15, tipR * 0.56, tipR, 18, 0.068, pal.steel, pal.skyBlue)
    tagPart(parts, "hpc-spool", stage)
  }

  const hpcRotor = new THREE.Group()
  compressorGroup.add(hpcRotor)
  parts.contraRotorsZ.push(hpcRotor)
  for (let s = 0; s < 7; s++) {
    const tipR = 0.47 - s * 0.018
    const stage = addBladedStage(hpcRotor, -0.02 - s * 0.095, tipR * 0.60, tipR, 20, 0.058, pal.slate, pal.lavender)
    tagPart(parts, "hpc-spool", stage)
  }

  // External Bleed-Air Manifold Ring & Variable Stator Vane (VSV) Actuator Linkage
  const bleedManifold = new THREE.Mesh(new THREE.TorusGeometry(0.51, 0.026, 10, 28), pal.copper)
  bleedManifold.position.z = -0.34
  attachInkOutline(bleedManifold, 20)
  compressorGroup.add(bleedManifold)

  for (const side of [-1, 1]) {
    const vsvRod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.62, 8), pal.steel)
    vsvRod.rotation.x = Math.PI / 2
    vsvRod.position.set(side * 0.50, 0.16, -0.32)
    compressorGroup.add(vsvRod)
  }
  tagPart(parts, "hpc-spool", bleedManifold)

  // 3. TAPS III ANNULAR COMBUSTOR + FUEL MANIFOLD RING + 14 SWIRL NOZZLES + FLAME CORE
  const combustorGroup = new THREE.Group()
  combustorGroup.position.z = -0.88
  root.add(combustorGroup)

  const combLiner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.54, 0.54, 0.38, 28, 1, true, 0.3, Math.PI * 1.45),
    pal.terracotta
  )
  combLiner.rotation.x = Math.PI / 2
  attachInkOutline(combLiner, 20)
  combustorGroup.add(combLiner)

  // Removable Front Combustor Cover Arc (Closed 360° in Solid; opens in Section!)
  const combCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.54, 0.54, 0.38, 16, 1, true, Math.PI * 1.45 + 0.3, Math.PI * 0.55),
    pal.terracotta
  )
  combCap.rotation.x = Math.PI / 2
  attachInkOutline(combCap, 20)
  combustorGroup.add(combCap)
  parts.cutawayShells.push(combCap)

  const fuelManifold = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.022, 8, 32), pal.amber)
  fuelManifold.position.z = 0.15
  attachInkOutline(fuelManifold, 18)
  combustorGroup.add(fuelManifold)

  for (let n = 0; n < 14; n++) {
    const na = (n / 14) * Math.PI * 2
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.014, 0.13, 8), pal.amber)
    nozzle.position.set(Math.cos(na) * 0.52, Math.sin(na) * 0.52, 0.14)
    nozzle.rotation.z = na - Math.PI / 2
    attachInkOutline(nozzle, 18)
    combustorGroup.add(nozzle)
  }

  const flameRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.085, 14, 32), pal.flameCore)
  combustorGroup.add(flameRing)
  parts.flameRings.push(flameRing)
  tagPart(parts, "combustor", combustorGroup)

  parts.explodables.push({
    mesh: combustorGroup,
    basePos: combustorGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, -0.55),
  })

  // 4. 2-STAGE BLADED HPT + 4-STAGE BLADED LPT TURBINES
  const turbineGroup = new THREE.Group()
  root.add(turbineGroup)

  const hptRotor = new THREE.Group()
  turbineGroup.add(hptRotor)
  parts.contraRotorsZ.push(hptRotor)
  for (let t = 0; t < 2; t++) {
    const tipR = 0.46 + t * 0.045
    const stage = addBladedStage(hptRotor, -1.18 - t * 0.13, tipR * 0.58, tipR, 20, 0.068, pal.slate, pal.copper)
    tagPart(parts, "hpt-nozzle", stage)
  }

  const lptRotor = new THREE.Group()
  turbineGroup.add(lptRotor)
  parts.rotorsZ.push(lptRotor)
  for (let t = 0; t < 4; t++) {
    const tipR = 0.55 + t * 0.042
    const stage = addBladedStage(lptRotor, -1.46 - t * 0.13, tipR * 0.54, tipR, 22, 0.064, pal.steel, pal.amber)
    tagPart(parts, "lpt-shaft", stage)
  }

  parts.explodables.push({
    mesh: turbineGroup,
    basePos: turbineGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, -1.05),
  })

  // 5. CORE EXHAUST CONE & ACOUSTIC CHEVRON NOZZLE TEETH
  const exhaustGroup = new THREE.Group()
  exhaustGroup.position.z = -2.18
  root.add(exhaustGroup)

  const plugCone = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.68, 22), pal.slate)
  plugCone.rotation.x = -Math.PI / 2
  plugCone.position.z = -0.14
  attachInkOutline(plugCone, 22)
  exhaustGroup.add(plugCone)

  const coreCowl = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.48, 0.44, 28, 1, true), pal.silver)
  coreCowl.rotation.x = Math.PI / 2
  coreCowl.position.z = 0.12
  attachInkOutline(coreCowl, 20)
  exhaustGroup.add(coreCowl)

  // 12 Acoustic Serrated Chevron Teeth around trailing exhaust rim
  for (let c = 0; c < 12; c++) {
    const ca = (c / 12) * Math.PI * 2
    const chevron = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.18, 3), pal.silver)
    chevron.position.set(Math.cos(ca) * 0.48, Math.sin(ca) * 0.48, -0.14)
    chevron.rotation.x = -Math.PI / 2
    chevron.rotation.z = ca
    attachInkOutline(chevron, 18)
    exhaustGroup.add(chevron)
  }
  tagPart(parts, "lpt-shaft", exhaustGroup)

  parts.explodables.push({
    mesh: exhaustGroup,
    basePos: exhaustGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, -1.55),
  })
}
