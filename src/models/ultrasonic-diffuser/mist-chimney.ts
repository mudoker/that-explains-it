import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * Ultrasonic Diffuser Ceramic Teardrop Dome Shell (Complete in Solid, open in Section!)
 * + Internal Anti-Splash Baffle + Tapered Mist Chimney Nozzle Sub-Assembly
 */
export function buildDiffuserMistChimney(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. Internal Anti-Splash Guard & Tapered Mist Chimney Funnel
  const chimneyGroup = new THREE.Group()
  chimneyGroup.position.y = 0.42
  root.add(chimneyGroup)

  const splashGuard = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.22, 20, 1, true), pal.silver)
  splashGuard.position.y = -0.26
  attachInkOutline(splashGuard, 20)
  chimneyGroup.add(splashGuard)

  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.52, 0.88, 26, 1, true), pal.skyBlue)
  funnel.position.y = 0.22
  attachInkOutline(funnel, 22)
  chimneyGroup.add(funnel)

  const nozzleLip = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.028, 10, 24), pal.whiteShell)
  nozzleLip.rotation.x = Math.PI / 2
  nozzleLip.position.y = 0.66
  attachInkOutline(nozzleLip, 20)
  chimneyGroup.add(nozzleLip)
  tagPart(parts, "mist-chimney", chimneyGroup)

  parts.explodables.push({
    mesh: chimneyGroup,
    basePos: chimneyGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.82, 0),
  })

  // 2. Outer Matte Ceramic Teardrop Dome (Rear Fixed + Front Cutaway Shell!)
  const domeGroup = new THREE.Group()
  domeGroup.position.y = 0.14
  root.add(domeGroup)

  const rearDome = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.92, 1.82, 32, 1, true, Math.PI * 0.44, Math.PI * 1.12),
    pal.whiteShell
  )
  attachInkOutline(rearDome, 24)
  domeGroup.add(rearDome)

  const frontDome = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.92, 1.82, 24, 1, true, -Math.PI * 0.44, Math.PI * 0.88),
    pal.whiteShell
  )
  attachInkOutline(frontDome, 24)
  domeGroup.add(frontDome)
  parts.cutawayShells.push(frontDome)
  tagPart(parts, "ceramic-dome", domeGroup)

  parts.explodables.push({
    mesh: frontDome,
    basePos: frontDome.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.25, 1.25),
  })
  parts.explodables.push({
    mesh: domeGroup,
    basePos: domeGroup.position.clone(),
    explodeDir: new THREE.Vector3(0.95, 0.45, 0),
  })

  // Shimmering Micro-Droplets Atomized Above Piezo Disc Inside Chamber
  for (let d = 0; d < 8; d++) {
    const a = (d / 8) * Math.PI * 2
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), pal.iceBlue)
    drop.position.set(Math.cos(a) * 0.14, 0.18 + (d % 3) * 0.18, Math.sin(a) * 0.14)
    root.add(drop)
    parts.droplets.push({ mesh: drop, basePos: drop.position.clone(), fallDist: -0.65, phase: d * 0.15 })
  }
}
