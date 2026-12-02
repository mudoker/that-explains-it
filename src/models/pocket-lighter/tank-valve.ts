import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * Smooth Ergonomic BIC-Style Stadium (Rounded-Pill) Cross-Section Shape
 */
function createStadiumShape(halfW: number, radius: number): THREE.Shape {
  const s = new THREE.Shape()
  s.absarc(-halfW, 0, radius, Math.PI / 2, (Math.PI * 3) / 2, false)
  s.lineTo(halfW, -radius)
  s.absarc(halfW, 0, radius, -Math.PI / 2, Math.PI / 2, false)
  s.closePath()
  return s
}

/**
 * Ergonomic Rounded-Stadium Pocket Lighter Tank, Pressurized Butane Reservoir,
 * Cotton Dip Tube, Brass Refill Valve, Jet Regulator & Flush-Seated Thumb Gas Trigger
 */
export function buildLighterTankAndValve(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. ERGONOMIC ROUNDED-STADIUM BUTANE TANK (y in [-1.52, +0.18])
  const tankGroup = new THREE.Group()
  tankGroup.position.set(0, -0.67, 0)
  root.add(tankGroup)

  // Rear Half of Smooth Rounded Stadium Body (Always visible)
  const rearHalfShape = new THREE.Shape()
  rearHalfShape.absarc(-0.28, 0, 0.27, Math.PI, Math.PI * 1.5, false)
  rearHalfShape.lineTo(0.28, -0.27)
  rearHalfShape.absarc(0.28, 0, 0.27, -Math.PI / 2, 0, false)
  rearHalfShape.lineTo(-0.55, 0)
  const rearGeo = new THREE.ExtrudeGeometry(rearHalfShape, { depth: 1.66, bevelEnabled: false })
  rearGeo.rotateX(-Math.PI / 2)
  rearGeo.translate(0, -0.83, 0)
  const rearBody = new THREE.Mesh(rearGeo, pal.skyBlue)
  attachInkOutline(rearBody, 24)
  tankGroup.add(rearBody)

  // Complete Front Half of Rounded Stadium Body (Closes 100% Solid; opens in Section!)
  const frontHalfShape = new THREE.Shape()
  frontHalfShape.moveTo(-0.55, 0)
  frontHalfShape.lineTo(0.55, 0)
  frontHalfShape.absarc(0.28, 0, 0.27, 0, Math.PI / 2, false)
  frontHalfShape.lineTo(-0.28, 0.27)
  frontHalfShape.absarc(-0.28, 0, 0.27, Math.PI / 2, Math.PI, false)
  const frontGeo = new THREE.ExtrudeGeometry(frontHalfShape, { depth: 1.66, bevelEnabled: false })
  frontGeo.rotateX(-Math.PI / 2)
  frontGeo.translate(0, -0.83, 0)
  // Translucent Front Half of Rounded Stadium Body so liquid butane level is visible in Solid view!
  const frontShellMat = new THREE.MeshLambertMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
  })
  parts.materials.push(frontShellMat)
  const frontBody = new THREE.Mesh(frontGeo, frontShellMat)
  attachInkOutline(frontBody, 24)
  tankGroup.add(frontBody)
  parts.cutawayShells.push(frontBody)
  parts.explodables.push({
    mesh: frontBody,
    basePos: frontBody.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, 1.05),
  })

  // Flush Top Collar Deck & Bottom Base Cap (Full Rounded Stadium Profile!)
  const capGeo = new THREE.ExtrudeGeometry(createStadiumShape(0.28, 0.275), {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.012,
    bevelSegments: 2,
  })
  capGeo.rotateX(-Math.PI / 2)

  const bottomCap = new THREE.Mesh(capGeo, pal.slate)
  bottomCap.position.y = -0.86
  attachInkOutline(bottomCap, 24)
  tankGroup.add(bottomCap)

  const topCollar = new THREE.Mesh(capGeo, pal.slate)
  topCollar.position.y = 0.79
  attachInkOutline(topCollar, 24)
  tankGroup.add(topCollar)

  // Translucent Pressurized Liquid Butane Pool + Cotton Dip Tube + Brass Refill Valve
  const fuelMat = new THREE.MeshLambertMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.58,
    side: THREE.DoubleSide,
  })
  parts.materials.push(fuelMat)
  const fuelGeo = new THREE.ExtrudeGeometry(createStadiumShape(0.25, 0.22), { depth: 1.12, bevelEnabled: false })
  fuelGeo.rotateX(-Math.PI / 2)
  const butanePool = new THREE.Mesh(fuelGeo, fuelMat)
  butanePool.position.y = -0.76
  tankGroup.add(butanePool)

  // Dynamically raise/lower liquid butane pool height with `fuelLevel` (10..100%)!
  parts.inputUpdaters.push((inputs) => {
    const fill = Math.max(0.08, (inputs["fuelLevel"] ?? 75) / 100)
    butanePool.scale.y = fill
  })

  const dipTube = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.54, 12), pal.whiteShell)
  dipTube.position.set(-0.24, 0.02, 0)
  attachInkOutline(dipTube, 18)
  tankGroup.add(dipTube)

  const refillValve = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.12, 14), pal.amber)
  refillValve.position.set(-0.24, -0.87, 0)
  attachInkOutline(refillValve, 18)
  tankGroup.add(refillValve)

  tagPart(parts, "butane-tank", tankGroup)
  parts.explodables.push({
    mesh: tankGroup,
    basePos: tankGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.82, 0),
  })

  // 2. PRECISION BRASS JET VALVE, FORK LEVER & FLUSH-SEATED THUMB GAS TRIGGER + SPRING
  // Note: Top collar surface sits at world y = +0.20! Everything seats flush on y = +0.20!
  const valveGroup = new THREE.Group()
  valveGroup.position.set(-0.24, 0.20, 0)
  root.add(valveGroup)

  const valveBody = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.105, 0.30, 16), pal.amber)
  valveBody.position.y = 0.15
  attachInkOutline(valveBody, 18)
  valveGroup.add(valveBody)

  const jetTip = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.062, 0.24, 14), pal.copper)
  jetTip.position.y = 0.40
  attachInkOutline(jetTip, 18)
  valveGroup.add(jetTip)

  // Knurled Flame-Height Adjustment Gear Ring (12 Teeth)
  for (let g = 0; g < 12; g++) {
    const a = (g / 12) * Math.PI * 2
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.055, 0.028), pal.slate)
    tooth.position.set(Math.cos(a) * 0.125, 0.22, Math.sin(a) * 0.125)
    tooth.rotation.y = -a
    valveGroup.add(tooth)
  }

  // Pivoting Brass Fork Lever Arm connecting Jet Valve to Thumb Trigger
  const forkLever = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.04, 0.14), pal.amber)
  forkLever.position.set(0.32, 0.24, 0)
  attachInkOutline(forkLever, 18)
  valveGroup.add(forkLever)

  // Ergonomic Contoured Thumb Gas Trigger Seated Flush Over Guided Return Spring
  const thumbTrigger = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.30), pal.sandyOrange)
  thumbTrigger.position.set(0.58, 0.27, 0)
  attachInkOutline(thumbTrigger, 18)
  valveGroup.add(thumbTrigger)

  for (let r = 0; r < 5; r++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.26), pal.darkInk)
    rib.position.set(0.48 + r * 0.05, 0.345, 0)
    valveGroup.add(rib)
  }

  // Guided Return Spring Seated FLUSH from Top Collar (y=0.00) to Trigger Underside (y=0.20)!
  const springPost = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.21, 10), pal.slate)
  springPost.position.set(0.58, 0.105, 0)
  valveGroup.add(springPost)

  const springCup = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.03, 14), pal.slate)
  springCup.position.set(0.58, 0.015, 0)
  valveGroup.add(springCup)

  for (let c = 0; c < 6; c++) {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.011, 6, 12), pal.steel)
    coil.rotation.x = Math.PI / 2
    coil.position.set(0.58, 0.035 + c * 0.030, 0)
    valveGroup.add(coil)
  }

  tagPart(parts, "gas-valve", valveGroup)
  parts.explodables.push({
    mesh: valveGroup,
    basePos: valveGroup.position.clone(),
    explodeDir: new THREE.Vector3(-0.85, 0.35, 0.35),
  })
}
