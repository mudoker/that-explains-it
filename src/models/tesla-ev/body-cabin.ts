import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * Lower Muscular Beltline Silhouette (Wide fenders + smooth wheel-arch cutouts + sloped nose/tail)
 */
function createLowerBeltlineShape(): THREE.Shape {
  const s = new THREE.Shape()
  s.moveTo(-2.16, -0.32)
  s.lineTo(-1.86, -0.34)
  s.absarc(-1.42, -0.26, 0.45, Math.PI, 0, true) // Rear wheel arch
  s.lineTo(0.97, -0.42) // Sealed lower rocker skirt
  s.absarc(1.42, -0.26, 0.45, Math.PI, 0, true) // Front wheel arch
  s.lineTo(2.16, -0.32)
  s.quadraticCurveTo(2.30, -0.18, 2.18, -0.02) // Tapered low sports nose
  s.quadraticCurveTo(1.62, 0.16, 0.92, 0.22) // Swept hood line
  s.lineTo(-1.45, 0.24) // Muscular shoulder beltline
  s.quadraticCurveTo(-1.95, 0.28, -2.18, 0.16) // Integrated rear ducktail lip
  s.lineTo(-2.16, -0.32)
  return s
}

/**
 * Narrower Tapered Fastback Greenhouse Silhouette (True sports-car tumblehome!)
 */
function createGreenhouseShape(): THREE.Shape {
  const s = new THREE.Shape()
  s.moveTo(-1.76, 0.20)
  s.lineTo(0.96, 0.18)
  s.quadraticCurveTo(0.42, 0.68, -0.22, 0.72) // Raked windshield -> roof apex
  s.quadraticCurveTo(-1.05, 0.68, -1.76, 0.20) // Sweeping fastback glass tail
  return s
}

/**
 * Sculpted Tesla Model S Plaid / Roadster Fastback Body Shell
 * (Wide muscular fenders + narrower tapered panoramic glasshouse + fender flares + spoiler)
 * + Detailed Minimalist Cabin Interior
 */
export function buildTeslaBodyAndCabin(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. DETAILED MINIMALIST CABIN (4 Seats + Headrests, Console, Steering Yoke, 15" Screen)
  const cabinGroup = new THREE.Group()
  cabinGroup.position.set(0, -0.08, 0)
  root.add(cabinGroup)

  const dashBeam = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.20, 1.42), pal.cream)
  dashBeam.position.set(0.72, 0.16, 0)
  attachInkOutline(dashBeam, 18)
  cabinGroup.add(dashBeam)

  const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.18, 0.28), pal.slate)
  consoleBox.position.set(0.14, 0.01, 0)
  attachInkOutline(consoleBox, 18)
  cabinGroup.add(consoleBox)

  const centerScreen = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.40), pal.darkInk)
  centerScreen.position.set(0.54, 0.26, 0)
  attachInkOutline(centerScreen, 18)
  cabinGroup.add(centerScreen)

  const screenUi = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.20, 0.36), pal.skyBlue)
  screenUi.position.set(0.515, 0.26, 0)
  cabinGroup.add(screenUi)

  const steerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.32, 10), pal.darkInk)
  steerCol.rotation.z = Math.PI / 2 - 0.25
  steerCol.position.set(0.56, 0.22, -0.36)
  cabinGroup.add(steerCol)

  const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.024, 8, 18), pal.darkInk)
  steerWheel.rotation.y = Math.PI / 2
  steerWheel.position.set(0.42, 0.26, -0.36)
  cabinGroup.add(steerWheel)

  for (const sx of [0.02, -0.76]) {
    for (const sz of [-0.36, 0.36]) {
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.09, 0.36), pal.whiteShell)
      cushion.position.set(sx, -0.06, sz)
      attachInkOutline(cushion, 18)
      cabinGroup.add(cushion)

      const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.46, 0.34), pal.whiteShell)
      backrest.position.set(sx - 0.17, 0.17, sz)
      backrest.rotation.z = 0.24
      attachInkOutline(backrest, 18)
      cabinGroup.add(backrest)

      const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.13, 0.20), pal.cream)
      headrest.position.set(sx - 0.23, 0.43, sz)
      attachInkOutline(headrest, 18)
      cabinGroup.add(headrest)
    }
  }
  tagPart(parts, "cabin-interior", cabinGroup)

  parts.explodables.push({
    mesh: cabinGroup,
    basePos: cabinGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.58, 0),
  })

  // 2. TWO-TIER SCULPTED FASTBACK SPORTS BODY (Wide Lower Body + Narrower Tapered Glasshouse!)
  const bodyGroup = new THREE.Group()
  root.add(bodyGroup)

  // Tier A: Wide Sculpted Lower Body Shell (Crimson / Pearl Sports Coupe Styling)
  const lowerGeo = new THREE.ExtrudeGeometry(createLowerBeltlineShape(), {
    depth: 1.56,
    bevelEnabled: true,
    bevelThickness: 0.10,
    bevelSize: 0.06,
    bevelSegments: 4,
  })
  lowerGeo.translate(0, 0, -0.78)
  const lowerBody = new THREE.Mesh(lowerGeo, pal.terracotta)
  attachInkOutline(lowerBody, 26)
  bodyGroup.add(lowerBody)

  // Tier B: Narrower Tapered Panoramic Glass Greenhouse Canopy (True Coupe Tumblehome!)
  const canopyMat = new THREE.MeshLambertMaterial({
    color: 0x263142,
    transparent: true,
    opacity: 0.84,
    side: THREE.DoubleSide,
  })
  parts.materials.push(canopyMat)

  const glassGeo = new THREE.ExtrudeGeometry(createGreenhouseShape(), {
    depth: 1.08,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.12,
    bevelSegments: 4,
  })
  glassGeo.translate(0, 0, -0.54)
  const greenhouse = new THREE.Mesh(glassGeo, canopyMat)
  attachInkOutline(greenhouse, 26)
  bodyGroup.add(greenhouse)

  // Muscular Wheel-Arch Fender Flare Moldings (All 4 Corners!)
  for (const fx of [-1.42, 1.42]) {
    for (const signZ of [-1, 1]) {
      const flare = new THREE.Mesh(
        new THREE.TorusGeometry(0.46, 0.036, 8, 20, Math.PI),
        pal.darkInk
      )
      flare.position.set(fx, -0.26, signZ * 0.88)
      bodyGroup.add(flare)
    }
  }

  // Aero Mirrors, Flush Door Handles, Swept Matrix Headlights, Carbon Spoiler & Diffuser
  for (const signZ of [-1, 1]) {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.085, 0.22), pal.terracotta)
    mirror.position.set(0.68, 0.28, signZ * 0.86)
    attachInkOutline(mirror, 18)
    bodyGroup.add(mirror)

    for (const hx of [0.06, -0.76]) {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.028, 0.025), pal.darkInk)
      handle.position.set(hx, 0.08, signZ * 0.89)
      bodyGroup.add(handle)
    }

    // Swept LED Matrix Headlight Cluster
    const headlight = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.075, 0.34), pal.iceBlue)
    headlight.position.set(2.08, -0.02, signZ * 0.56)
    headlight.rotation.z = -0.24
    attachInkOutline(headlight, 18)
    bodyGroup.add(headlight)
  }

  // Front Carbon Aero Splitter Lip + Lower Cooling Intake Grille
  const frontSplitter = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 1.64), pal.darkInk)
  frontSplitter.position.set(2.14, -0.34, 0)
  attachInkOutline(frontSplitter, 18)
  bodyGroup.add(frontSplitter)

  const frontGrille = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 1.12), pal.darkInk)
  frontGrille.position.set(2.24, -0.24, 0)
  bodyGroup.add(frontGrille)

  // Rear Carbon Ducktail Spoiler Lip + Full-Width LED Taillight Bar + 5-Fin Aero Diffuser
  const rearSpoiler = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 1.48), pal.darkInk)
  rearSpoiler.position.set(-2.14, 0.24, 0)
  rearSpoiler.rotation.z = 0.22
  attachInkOutline(rearSpoiler, 18)
  bodyGroup.add(rearSpoiler)

  const taillight = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.085, 1.54), pal.sandyOrange)
  taillight.position.set(-2.22, 0.08, 0)
  attachInkOutline(taillight, 18)
  bodyGroup.add(taillight)

  for (let d = -2; d <= 2; d++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.12, 0.028), pal.darkInk)
    fin.position.set(-2.12, -0.34, d * 0.24)
    bodyGroup.add(fin)
  }

  parts.cutawayShells.push(bodyGroup)
  tagPart(parts, "aero-body", bodyGroup)

  parts.explodables.push({
    mesh: bodyGroup,
    basePos: bodyGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 1.48, 0),
  })
}
