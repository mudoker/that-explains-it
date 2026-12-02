import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * Tall Hollow Oval Air-Multiplier Loop, Pressurized Plenum Duct & 1.3 mm Coandă Exit Slit
 * Scaled tall ellipse (x: 0.72, y: 1.32) with complete front fairing in Solid view
 * and removable front shell in Section view so readers can inspect the pressurized duct!
 */
export function buildBladelessAirfoilLoop(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  const loopGroup = new THREE.Group()
  loopGroup.position.set(0, 0.68, 0)
  root.add(loopGroup)

  // Build tall oval centerline curve in XY plane
  const loopPts: THREE.Vector3[] = []
  const segs = 48
  for (let i = 0; i <= segs; i++) {
    const t = (i / segs) * Math.PI * 2
    loopPts.push(new THREE.Vector3(Math.cos(t) * 0.68, Math.sin(t) * 1.24, 0))
  }
  const ovalCurve = new THREE.CatmullRomCurve3(loopPts, true)

  // 1. Rear/Main Aerodynamic Airfoil Loop Housing (Always visible)
  const rearLoopGeo = new THREE.TubeGeometry(ovalCurve, 56, 0.15, 16, true)
  const rearLoop = new THREE.Mesh(rearLoopGeo, pal.cream)
  rearLoop.scale.set(1, 1, 1.45) // Elongated airfoil chord along Z!
  attachInkOutline(rearLoop, 24)
  loopGroup.add(rearLoop)

  // 2. Internal Pressurized Sky-Blue Plenum Core (Visible when Section opens front cover!)
  const plenumGeo = new THREE.TubeGeometry(ovalCurve, 48, 0.085, 12, true)
  const plenumTube = new THREE.Mesh(plenumGeo, pal.skyBlue)
  plenumTube.position.z = 0.02
  loopGroup.add(plenumTube)

  // 3. Precision 1.3 mm Annular Coandă Exit Slit Ring (Accent Sandy Orange!)
  const slitPts: THREE.Vector3[] = []
  for (let i = 0; i <= segs; i++) {
    const t = (i / segs) * Math.PI * 2
    slitPts.push(new THREE.Vector3(Math.cos(t) * 0.56, Math.sin(t) * 1.12, 0.14))
  }
  const slitCurve = new THREE.CatmullRomCurve3(slitPts, true)
  const coandaSlit = new THREE.Mesh(new THREE.TubeGeometry(slitCurve, 56, 0.024, 10, true), pal.sandyOrange)
  attachInkOutline(coandaSlit, 22)
  loopGroup.add(coandaSlit)
  tagPart(parts, "coanda-slit", coandaSlit)
  parts.explodables.push({
    mesh: coandaSlit,
    basePos: coandaSlit.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, 0.78),
  })

  // 4. Front Removable Airfoil Shroud Cover (Completes Solid casing; opens cleanly in Section!)
  const frontFairingPts: THREE.Vector3[] = []
  for (let i = 0; i <= 24; i++) {
    const t = -Math.PI * 0.35 + (i / 24) * Math.PI * 0.7
    frontFairingPts.push(new THREE.Vector3(Math.cos(t) * 0.70, Math.sin(t) * 1.26, 0.10))
  }
  const frontFairingCurve = new THREE.CatmullRomCurve3(frontFairingPts, false)
  const frontFairing = new THREE.Mesh(new THREE.TubeGeometry(frontFairingCurve, 28, 0.14, 12, false), pal.whiteShell)
  attachInkOutline(frontFairing, 24)
  loopGroup.add(frontFairing)
  parts.cutawayShells.push(frontFairing)
  parts.explodables.push({
    mesh: frontFairing,
    basePos: frontFairing.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, 1.55),
  })

  // 5. Metallic Trim Inner Airfoil Ramp Lip (16° Coandă surface)
  const rampPts: THREE.Vector3[] = []
  for (let i = 0; i <= segs; i++) {
    const t = (i / segs) * Math.PI * 2
    rampPts.push(new THREE.Vector3(Math.cos(t) * 0.53, Math.sin(t) * 1.09, 0.21))
  }
  const rampCurve = new THREE.CatmullRomCurve3(rampPts, true)
  const rampLip = new THREE.Mesh(new THREE.TubeGeometry(rampCurve, 56, 0.032, 10, true), pal.silver)
  attachInkOutline(rampLip, 24)
  loopGroup.add(rampLip)

  tagPart(parts, "airfoil-loop", rearLoop)
  tagPart(parts, "airfoil-loop", plenumTube)
  tagPart(parts, "airfoil-loop", rampLip)

  parts.explodables.push({
    mesh: loopGroup,
    basePos: loopGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.85, 0),
  })

  // Smoothly oscillate the airfoil loop head left-and-right by ±(sweepAngle / 2)!
  parts.inputUpdaters.push((inputs, { elapsed, isBroken, isExploded }) => {
    if (isBroken || isExploded) {
      loopGroup.rotation.y = 0
      return
    }
    const sweepDeg = inputs["sweepAngle"] ?? 60
    const maxRad = THREE.MathUtils.degToRad(sweepDeg * 0.5)
    loopGroup.rotation.y = Math.sin(elapsed * 0.95) * maxRad
  })
}
