import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * Pocket Lighter Pressurized Dual-Chamber Butane Tank, Cotton Dip Tube,
 * Brass Refill Valve, Jet Regulator Nozzle, Knurled Adjuster & Gas Lever Sub-Assembly
 */
export function buildLighterTankAndValve(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. DUAL-CHAMBER PRESSURIZED BUTANE RESERVOIR (y in [-1.55, +0.18])
  const tankGroup = new THREE.Group()
  tankGroup.position.set(0, -0.68, 0)
  root.add(tankGroup)

  // Rear Fixed Molded Body + Internal Structural Divider Wall + Bottom Cap
  const rearWall = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.72, 0.05), pal.skyBlue)
  rearWall.position.z = -0.26
  attachInkOutline(rearWall, 18)
  tankGroup.add(rearWall)

  for (const xSide of [-0.51, 0.51]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.72, 0.56), pal.skyBlue)
    side.position.x = xSide
    attachInkOutline(side, 18)
    tankGroup.add(side)
  }

  const bottomFloor = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.08, 0.56), pal.slate)
  bottomFloor.position.y = -0.84
  attachInkOutline(bottomFloor, 18)
  tankGroup.add(bottomFloor)

  const topDeck = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.08, 0.56), pal.slate)
  topDeck.position.y = 0.84
  attachInkOutline(topDeck, 18)
  tankGroup.add(topDeck)

  // Internal Structural Partition Separating Main & Auxiliary Butane Chambers
  const divider = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.56, 0.46), pal.cream)
  divider.position.set(0.06, -0.02, 0)
  attachInkOutline(divider, 18)
  tankGroup.add(divider)

  // Translucent Pressurized Liquid Butane Pool + Surface Meniscus
  const fuelMat = new THREE.MeshLambertMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.58,
    side: THREE.DoubleSide,
  })
  parts.materials.push(fuelMat)
  const butanePool = new THREE.Mesh(new THREE.BoxGeometry(0.94, 1.12, 0.44), fuelMat)
  butanePool.position.y = -0.22
  tankGroup.add(butanePool)

  // Braided Cotton Dip Tube / Fuel Wick Reaching Tank Floor
  const dipTube = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.56, 12), pal.whiteShell)
  dipTube.position.set(-0.22, 0.02, 0)
  attachInkOutline(dipTube, 18)
  tankGroup.add(dipTube)

  // Bottom Brass Refill Valve + Rubber O-Ring Gasket
  const refillValve = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.14, 14), pal.amber)
  refillValve.position.set(-0.22, -0.88, 0)
  attachInkOutline(refillValve, 18)
  tankGroup.add(refillValve)

  const oRing = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.018, 8, 16), pal.darkInk)
  oRing.rotation.x = Math.PI / 2
  oRing.position.set(-0.22, -0.82, 0)
  tankGroup.add(oRing)

  // Complete Front Translucent/Solid Tank Casing Panel (Visible in Solid; opens in Section!)
  const frontTankCover = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.72, 0.045), pal.skyBlue)
  frontTankCover.position.z = 0.265
  attachInkOutline(frontTankCover, 18)
  tankGroup.add(frontTankCover)
  parts.cutawayShells.push(frontTankCover)
  parts.explodables.push({
    mesh: frontTankCover,
    basePos: frontTankCover.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, 1.05),
  })

  tagPart(parts, "butane-tank", tankGroup)
  parts.explodables.push({
    mesh: tankGroup,
    basePos: tankGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.78, 0),
  })

  // 2. PRECISION BRASS JET REGULATOR VALVE, KNURLED FLAME ADJUSTER & THUMB GAS LEVER
  const valveGroup = new THREE.Group()
  valveGroup.position.set(-0.22, 0.36, 0)
  root.add(valveGroup)

  // Threaded Brass Valve Barrel + Micro-Orifice Jet Tip
  const valveBody = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 0.34, 16), pal.amber)
  attachInkOutline(valveBody, 18)
  valveGroup.add(valveBody)

  for (let t = 0; t < 4; t++) {
    const thread = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.014, 6, 16), pal.copper)
    thread.rotation.x = Math.PI / 2
    thread.position.y = -0.10 + t * 0.06
    valveGroup.add(thread)
  }

  const jetTip = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.068, 0.24, 14), pal.copper)
  jetTip.position.y = 0.28
  attachInkOutline(jetTip, 18)
  valveGroup.add(jetTip)

  // Knurled Flame-Height Adjustment Gear Ring (12 Teeth)
  for (let g = 0; g < 12; g++) {
    const a = (g / 12) * Math.PI * 2
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.06, 0.032), pal.slate)
    tooth.position.set(Math.cos(a) * 0.135, 0.12, Math.sin(a) * 0.135)
    tooth.rotation.y = -a
    valveGroup.add(tooth)
  }

  // Pivoting Brass Fork Lever Arm + Serrated Sandy-Orange Thumb Gas Trigger + Return Spring
  const forkLever = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.045, 0.16), pal.amber)
  forkLever.position.set(0.32, 0.18, 0)
  forkLever.rotation.z = -0.10
  attachInkOutline(forkLever, 18)
  valveGroup.add(forkLever)

  const thumbTrigger = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.36), pal.sandyOrange)
  thumbTrigger.position.set(0.62, 0.16, 0)
  attachInkOutline(thumbTrigger, 18)
  valveGroup.add(thumbTrigger)

  for (let r = 0; r < 5; r++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.34), pal.darkInk)
    rib.position.set(0.50 + r * 0.06, 0.26, 0)
    valveGroup.add(rib)
  }

  // Helical Trigger Return Spring (6 Coils)
  for (let c = 0; c < 6; c++) {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.011, 6, 12), pal.steel)
    coil.rotation.x = Math.PI / 2
    coil.position.set(0.58, -0.10 + c * 0.032, 0)
    valveGroup.add(coil)
  }

  tagPart(parts, "gas-valve", valveGroup)
  parts.explodables.push({
    mesh: valveGroup,
    basePos: valveGroup.position.clone(),
    explodeDir: new THREE.Vector3(-0.85, 0.35, 0.35),
  })
}
