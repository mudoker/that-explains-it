import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * Builds the true curved fastback side-profile Shape (Tesla Model 3/Y silhouette)
 * with smooth raked windshield, curved roofline, ducktail spoiler & wheel-arch cutouts!
 */
function createFastbackBodyShape(): THREE.Shape {
  const s = new THREE.Shape()
  // Start at rear lower bumper
  s.moveTo(-2.12, -0.34)
  s.lineTo(-1.82, -0.36)
  // Rear wheel-arch cutout (centered at x = -1.42, y = -0.26)
  s.absarc(-1.42, -0.26, 0.44, Math.PI, 0, true)
  // Flush lower rocker skirt sealing 4680 battery pack completely!
  s.lineTo(0.98, -0.44)
  // Front wheel-arch cutout (centered at x = +1.42, y = -0.26)
  s.absarc(1.42, -0.26, 0.44, Math.PI, 0, true)
  // Front lower aero splitter & nose
  s.lineTo(2.14, -0.34)
  s.quadraticCurveTo(2.24, -0.18, 2.12, -0.02)
  // Low sloped aerodynamic hood
  s.quadraticCurveTo(1.56, 0.14, 0.96, 0.22)
  // Sleek raked windshield -> curved panoramic roof arch -> fastback tail
  s.quadraticCurveTo(0.45, 0.68, -0.25, 0.72)
  s.quadraticCurveTo(-1.12, 0.68, -1.96, 0.24)
  // Integrated Kammback ducktail lip & rear fascia
  s.lineTo(-2.14, 0.18)
  s.lineTo(-2.12, -0.34)
  return s
}

/**
 * Tesla Fastback Aerodynamic Body Shell (True Curved Extrude Silhouette + Wheel Arches +
 * Sealed Rocker Skirts + Mirrors + Handles + Diffuser) & Detailed Minimalist Cabin
 */
export function buildTeslaBodyAndCabin(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. DETAILED MINIMALIST CABIN (Seats + Headrests, Center Console, Steering Column, 15" Screen)
  const cabinGroup = new THREE.Group()
  cabinGroup.position.set(0, -0.08, 0)
  root.add(cabinGroup)

  const dashBeam = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 1.48), pal.cream)
  dashBeam.position.set(0.72, 0.18, 0)
  attachInkOutline(dashBeam, 18)
  cabinGroup.add(dashBeam)

  // Center Console Tunnel + Dual Wireless Phone Charging Pads
  const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.20, 0.30), pal.slate)
  consoleBox.position.set(0.14, 0.02, 0)
  attachInkOutline(consoleBox, 18)
  cabinGroup.add(consoleBox)

  // 15" Landscape Infotainment Touchscreen + Live Map Graphic
  const centerScreen = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.26, 0.42), pal.darkInk)
  centerScreen.position.set(0.54, 0.28, 0)
  attachInkOutline(centerScreen, 18)
  cabinGroup.add(centerScreen)

  const screenUi = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.22, 0.38), pal.skyBlue)
  screenUi.position.set(0.51, 0.28, 0)
  cabinGroup.add(screenUi)

  // Steering Column + Wheel (Left side z = -0.38)
  const steerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.34, 10), pal.darkInk)
  steerCol.rotation.z = Math.PI / 2 - 0.25
  steerCol.position.set(0.56, 0.24, -0.38)
  cabinGroup.add(steerCol)

  const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 8, 18), pal.darkInk)
  steerWheel.rotation.y = Math.PI / 2
  steerWheel.position.set(0.42, 0.28, -0.38)
  cabinGroup.add(steerWheel)

  // 4 Sculpted Bolstered Seats + Separate Headrests
  for (const sx of [0.02, -0.78]) {
    for (const sz of [-0.38, 0.38]) {
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.10, 0.38), pal.whiteShell)
      cushion.position.set(sx, -0.06, sz)
      attachInkOutline(cushion, 18)
      cabinGroup.add(cushion)

      const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.48, 0.36), pal.whiteShell)
      backrest.position.set(sx - 0.18, 0.18, sz)
      backrest.rotation.z = 0.22
      attachInkOutline(backrest, 18)
      cabinGroup.add(backrest)

      const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.22), pal.cream)
      headrest.position.set(sx - 0.24, 0.46, sz)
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

  // 2. TRUE SCULPTED FASTBACK BODY SHELL (Closed Solid Silhouette; opens cleanly in Section!)
  const bodyGroup = new THREE.Group()
  root.add(bodyGroup)

  const bodyShape = createFastbackBodyShape()
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 1.66,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 3,
  })
  bodyGeo.translate(0, 0, -0.83)
  const fastbackShell = new THREE.Mesh(bodyGeo, pal.whiteShell)
  attachInkOutline(fastbackShell, 24)
  bodyGroup.add(fastbackShell)

  // Tinted Curved Panoramic Windshield & Roof Canopy Overlay
  const canopyMat = new THREE.MeshLambertMaterial({
    color: 0x334155,
    transparent: true,
    opacity: 0.88,
    side: THREE.DoubleSide,
  })
  parts.materials.push(canopyMat)

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.05, 1.46), canopyMat)
  windshield.position.set(0.58, 0.48, 0)
  windshield.rotation.z = -0.58
  bodyGroup.add(windshield)

  const roofPanel = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.05, 1.44), canopyMat)
  roofPanel.position.set(-0.22, 0.72, 0)
  bodyGroup.add(roofPanel)

  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.05, 1.44), canopyMat)
  rearGlass.position.set(-1.08, 0.52, 0)
  rearGlass.rotation.z = 0.42
  bodyGroup.add(rearGlass)

  // Aerodynamic Side Mirrors, 4 Flush Door Handles, LED Matrix Headlights, Taillight & Diffuser
  for (const signZ of [-1, 1]) {
    // Side-view mirror stalk + housing
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.10, 0.22), pal.whiteShell)
    mirror.position.set(0.68, 0.24, signZ * 0.96)
    attachInkOutline(mirror, 18)
    bodyGroup.add(mirror)

    // Front & Rear Flush Pop-Out Door Handles
    for (const hx of [0.05, -0.78]) {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.032, 0.025), pal.darkInk)
      handle.position.set(hx, 0.08, signZ * 0.895)
      bodyGroup.add(handle)
    }

    // Front LED Matrix Headlight Blade
    const headlight = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.085, 0.34), pal.iceBlue)
    headlight.position.set(2.04, -0.02, signZ * 0.62)
    headlight.rotation.z = -0.22
    attachInkOutline(headlight, 18)
    bodyGroup.add(headlight)
  }

  // Front Lower Intake Grille + Rear Full-Width Crimson Taillight Bar + 5-Fin Aero Diffuser
  const frontGrille = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 1.12), pal.darkInk)
  frontGrille.position.set(2.18, -0.26, 0)
  bodyGroup.add(frontGrille)

  const taillight = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 1.56), pal.terracotta)
  taillight.position.set(-2.15, 0.10, 0)
  attachInkOutline(taillight, 18)
  bodyGroup.add(taillight)

  for (let d = -2; d <= 2; d++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.028), pal.darkInk)
    fin.position.set(-2.08, -0.34, d * 0.24)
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
