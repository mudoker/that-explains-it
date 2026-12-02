import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * High-Density Ultrasonic Diffuser Upper Sub-Assemblies:
 *   7. Molded Inner Splash Baffle, Drip Deck & Silicone Compression Gasket (`splash-baffle`)
 *   8. Venturi Mist Chimney, 4 Helical Condensation-Return Vanes & Nozzle (`mist-chimney`)
 *   9. Matte Porcelain Teardrop Outer Dome — Split Rear & Front Halves (`ceramic-dome`)
 */
export function buildDiffuserMistChimney(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // -------------------------------------------------------------------------
  // 7. MOLDED INNER SPLASH BAFFLE, DRIP DECK & SILICONE GASKET
  // -------------------------------------------------------------------------
  const baffleGroup = new THREE.Group()
  baffleGroup.position.y = 0.16
  root.add(baffleGroup)

  const lidGasket = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.026, 8, 28), pal.darkInk)
  lidGasket.rotation.x = Math.PI / 2
  lidGasket.position.y = -0.04
  baffleGroup.add(lidGasket)

  const innerLid = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.76, 0.11, 28, 1, true), pal.whiteShell)
  innerLid.position.y = 0.01
  attachInkOutline(innerLid, 22)
  baffleGroup.add(innerLid)

  for (let s = 0; s < 4; s++) {
    const a = (s / 4) * Math.PI * 2
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.032, 0.028), pal.steel)
    strut.position.set(Math.cos(a) * 0.42, 0.04, Math.sin(a) * 0.42)
    strut.rotation.y = -a
    baffleGroup.add(strut)
  }

  // Inverted Conical Anti-Splash Deflector + Coarse-Droplet Return Rim
  const splashGuard = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.22, 22, 1, true), pal.silver)
  splashGuard.position.y = 0.02
  attachInkOutline(splashGuard, 20)
  baffleGroup.add(splashGuard)

  const dripRim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.016, 8, 22), pal.copper)
  dripRim.rotation.x = Math.PI / 2
  dripRim.position.y = -0.08
  baffleGroup.add(dripRim)

  tagPart(parts, "splash-baffle", baffleGroup)
  parts.explodables.push({
    mesh: baffleGroup,
    basePos: baffleGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.88, 0),
  })

  // -------------------------------------------------------------------------
  // 8. VENTURI MIST CHIMNEY, 4 HELICAL SWIRL VANES & EXHAUST NOZZLE
  // -------------------------------------------------------------------------
  const chimneyGroup = new THREE.Group()
  chimneyGroup.position.y = 0.64
  root.add(chimneyGroup)

  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.52, 0.88, 26, 1, true), pal.skyBlue)
  attachInkOutline(funnel, 22)
  chimneyGroup.add(funnel)

  // 4 Internal Helical Condensation-Return Swirl Vanes
  for (let v = 0; v < 4; v++) {
    const a = (v / 4) * Math.PI * 2 + 0.35
    const vane = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.48, 0.018), pal.silver)
    vane.position.set(Math.cos(a) * 0.14, -0.02, Math.sin(a) * 0.14)
    vane.rotation.y = -a + 0.25
    vane.rotation.z = 0.12
    chimneyGroup.add(vane)
  }

  // Upper Acoustic Collar & Beveled Mist Exhaust Nozzle Lip
  const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.02, 8, 24), pal.slate)
  collarRing.rotation.x = Math.PI / 2
  collarRing.position.y = 0.28
  chimneyGroup.add(collarRing)

  const nozzleLip = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.028, 10, 24), pal.whiteShell)
  nozzleLip.rotation.x = Math.PI / 2
  nozzleLip.position.y = 0.44
  attachInkOutline(nozzleLip, 20)
  chimneyGroup.add(nozzleLip)

  tagPart(parts, "mist-chimney", chimneyGroup)
  parts.explodables.push({
    mesh: chimneyGroup,
    basePos: chimneyGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 1.72, 0),
  })

  // -------------------------------------------------------------------------
  // 9. OUTER MATTE PORCELAIN TEARDROP DOME (Independent Rear & Front Halves)
  // -------------------------------------------------------------------------
  const rearDome = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.92, 1.82, 32, 1, true, Math.PI * 0.44, Math.PI * 1.12),
    pal.whiteShell
  )
  rearDome.position.y = 0.14
  attachInkOutline(rearDome, 24)
  root.add(rearDome)
  tagPart(parts, "ceramic-dome", rearDome)

  const frontDome = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.92, 1.82, 24, 1, true, -Math.PI * 0.44, Math.PI * 0.88),
    pal.whiteShell
  )
  frontDome.position.y = 0.14
  attachInkOutline(frontDome, 24)
  root.add(frontDome)
  parts.cutawayShells.push(frontDome)
  tagPart(parts, "ceramic-dome", frontDome)

  parts.explodables.push({
    mesh: rearDome,
    basePos: rearDome.position.clone(),
    explodeDir: new THREE.Vector3(1.65, 0.35, -1.05),
  })
  parts.explodables.push({
    mesh: frontDome,
    basePos: frontDome.position.clone(),
    explodeDir: new THREE.Vector3(1.65, 0.35, 1.05),
  })

  // Shimmering Micro-Droplets Atomized Out of the Top Mist Nozzle (clearly visible in Solid view!)
  for (let d = 0; d < 12; d++) {
    const a = (d / 12) * Math.PI * 2
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), pal.iceBlue)
    drop.position.set(Math.cos(a) * (0.10 + (d % 3) * 0.07), 1.18 + (d % 4) * 0.22, Math.sin(a) * (0.10 + (d % 3) * 0.07))
    attachInkOutline(drop, 24)
    root.add(drop)
    parts.droplets.push({ mesh: drop, basePos: drop.position.clone(), fallDist: -0.95, phase: d * 0.11 })
  }
}
