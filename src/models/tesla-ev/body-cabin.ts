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

  const cabinTrim = new THREE.MeshStandardMaterial({ color: 0x343a40, roughness: 0.72, metalness: 0.04 })
  const seatLeather = new THREE.MeshStandardMaterial({ color: 0x24292e, roughness: 0.82, metalness: 0.02 })
  const seatPanel = new THREE.MeshStandardMaterial({ color: 0x41474b, roughness: 0.78, metalness: 0.02 })
  parts.materials.push(cabinTrim, seatLeather, seatPanel)

  const dashBeam = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.20, 1.42), cabinTrim)
  dashBeam.position.set(0.72, 0.16, 0)
  attachInkOutline(dashBeam, 18)
  cabinGroup.add(dashBeam)

  const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.18, 0.28), cabinTrim)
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
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.09, 0.36), seatLeather)
      cushion.position.set(sx, -0.06, sz)
      attachInkOutline(cushion, 18)
      cabinGroup.add(cushion)

      const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.46, 0.34), seatLeather)
      backrest.position.set(sx - 0.17, 0.17, sz)
      backrest.rotation.z = 0.24
      attachInkOutline(backrest, 18)
      cabinGroup.add(backrest)

      const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.13, 0.20), seatPanel)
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
    bevelThickness: 0.045,
    bevelSize: 0.035,
    bevelSegments: 3,
  })
  lowerGeo.translate(0, 0, -0.78)
  const paint = new THREE.MeshPhysicalMaterial({ color: 0x985747, metalness: 0.58, roughness: 0.3, clearcoat: 0.72, clearcoatRoughness: 0.24 })
  parts.materials.push(paint)
  const lowerBody = new THREE.Mesh(lowerGeo, paint)
  attachInkOutline(lowerBody, 26)
  bodyGroup.add(lowerBody)

  // Tier B: Narrower Tapered Panoramic Glass Greenhouse Canopy (True Coupe Tumblehome!)
  const canopyMat = new THREE.MeshPhysicalMaterial({
    color: 0x344653,
    transparent: true,
    opacity: 0.52,
    side: THREE.DoubleSide,
    depthWrite: false,
    roughness: 0.16,
    metalness: 0.08,
    clearcoat: 0.8,
    clearcoatRoughness: 0.12,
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

  // Window pillars and bright lower glass trim define a real glazed cabin,
  // instead of one uninterrupted dark slab.
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x252a30, metalness: 0.24, roughness: 0.34 })
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xb8bdc0, metalness: 0.72, roughness: 0.28 })
  parts.materials.push(pillarMat, trimMat)
  for (const side of [-1, 1]) {
    for (const pillar of [
      { x: 0.72, y: 0.43, height: 0.48, angle: -0.63 },
      { x: -0.26, y: 0.62, height: 0.28, angle: 0 },
      { x: -1.38, y: 0.43, height: 0.48, angle: 0.63 },
    ]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.045, pillar.height, 0.035), pillarMat)
      post.position.set(pillar.x, pillar.y, side * 0.56)
      post.rotation.z = pillar.angle
      bodyGroup.add(post)
    }

    const windowBeltTrim = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.018, 0.022), trimMat)
    windowBeltTrim.position.set(-0.39, 0.222, side * 0.79)
    bodyGroup.add(windowBeltTrim)

    // Fine door shut lines follow the doors down to the rocker panel.
    const seamMat = new THREE.MeshBasicMaterial({ color: 0x34383c })
    for (const x of [-0.48, 0.70]) {
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.38, 0.012), seamMat)
      seam.position.set(x, -0.07, side * 0.804)
      bodyGroup.add(seam)
    }

    for (const x of [-0.86, 0.27]) {
      const handleBase = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.035, 0.024), pillarMat)
      handleBase.position.set(x, 0.075, side * 0.806)
      bodyGroup.add(handleBase)
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.012, 0.012), trimMat)
      handle.position.set(x, 0.079, side * 0.82)
      bodyGroup.add(handle)
    }
  }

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
    const mirrorStem = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.035, 0.10), pillarMat)
    mirrorStem.position.set(0.79, 0.25, signZ * 0.78)
    bodyGroup.add(mirrorStem)
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.22), paint)
    mirror.position.set(0.81, 0.29, signZ * 0.89)
    attachInkOutline(mirror, 18)
    bodyGroup.add(mirror)

    // Swept LED Matrix Headlight Cluster
    const headlight = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.055, 0.27), new THREE.MeshStandardMaterial({ color: 0xdce7e7, emissive: 0x78919c, emissiveIntensity: 0.12, metalness: 0.18, roughness: 0.24 }))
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

  // Narrow lower intake slats and a centered radar/sensor panel.
  for (let slat = -2; slat <= 2; slat++) {
    const intakeSlat = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.012, 0.74), trimMat)
    intakeSlat.position.set(2.275, -0.245 + slat * 0.018, 0)
    bodyGroup.add(intakeSlat)
  }
  const radarPanel = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.045, 0.16), pillarMat)
  radarPanel.position.set(2.278, -0.20, 0)
  bodyGroup.add(radarPanel)

  // Rear Carbon Ducktail Spoiler Lip + Full-Width LED Taillight Bar + 5-Fin Aero Diffuser
  const rearSpoiler = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 1.48), pal.darkInk)
  rearSpoiler.position.set(-2.14, 0.24, 0)
  rearSpoiler.rotation.z = 0.22
  attachInkOutline(rearSpoiler, 18)
  bodyGroup.add(rearSpoiler)

  const taillight = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.035, 1.36), new THREE.MeshStandardMaterial({ color: 0x9f3131, emissive: 0x5c1010, emissiveIntensity: 0.22, roughness: 0.28 }))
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
