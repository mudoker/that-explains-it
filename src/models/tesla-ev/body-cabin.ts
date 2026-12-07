import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * Tesla Fastback Aerodynamic Body Shell, Panoramic Glass Roof & Minimalist Cabin
 * (Sculpted Front/Rear Seats, Steering Wheel, 15" Center Touchscreen, Matrix Headlights)
 */
export function buildTeslaBodyAndCabin(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. MINIMALIST CABIN INTERIOR (4 Seats, Steering Wheel, 15" Landscape Center Touchscreen)
  const cabinGroup = new THREE.Group()
  cabinGroup.position.set(0, -0.02, 0)
  root.add(cabinGroup)

  const dashBeam = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 1.48), pal.cream)
  dashBeam.position.set(0.68, 0.18, 0)
  attachInkOutline(dashBeam, 18)
  cabinGroup.add(dashBeam)

  // Iconic 15" Center Landscape Infotainment Touchscreen
  const centerScreen = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.26, 0.42), pal.darkInk)
  centerScreen.position.set(0.50, 0.26, 0)
  attachInkOutline(centerScreen, 18)
  cabinGroup.add(centerScreen)

  const screenUi = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.22, 0.38), pal.skyBlue)
  screenUi.position.set(0.47, 0.26, 0)
  cabinGroup.add(screenUi)

  // Steering Wheel on Left Side (z = -0.36)
  const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.026, 8, 18), pal.darkInk)
  steerWheel.rotation.y = Math.PI / 2
  steerWheel.position.set(0.42, 0.28, -0.36)
  cabinGroup.add(steerWheel)

  // 4 Sculpted Bolstered Cabin Seats
  for (const sx of [0.02, -0.78]) {
    for (const sz of [-0.36, 0.36]) {
      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.10, 0.40), pal.whiteShell)
      cushion.position.set(sx, -0.06, sz)
      attachInkOutline(cushion, 18)
      cabinGroup.add(cushion)

      const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.56, 0.38), pal.whiteShell)
      backrest.position.set(sx - 0.18, 0.22, sz)
      backrest.rotation.z = 0.22
      attachInkOutline(backrest, 18)
      cabinGroup.add(backrest)
    }
  }
  tagPart(parts, "cabin-interior", cabinGroup)

  parts.explodables.push({
    mesh: cabinGroup,
    basePos: cabinGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.48, 0),
  })

  // 2. AERODYNAMIC FASTBACK BODY SHELL + PANORAMIC GLASS ROOF (CutawayShell in Section!)
  const bodyGroup = new THREE.Group()
  bodyGroup.position.set(0, 0.12, 0)
  root.add(bodyGroup)

  // Lower Sculpted Body Beltline (Hood, Front Bumper, Rear Deck)
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.32, 1.72), pal.whiteShell)
  hood.position.set(1.52, -0.08, 0)
  hood.rotation.z = -0.14
  attachInkOutline(hood, 18)
  bodyGroup.add(hood)

  const rearDeck = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.38, 1.72), pal.whiteShell)
  rearDeck.position.set(-1.55, -0.02, 0)
  rearDeck.rotation.z = 0.12
  attachInkOutline(rearDeck, 18)
  bodyGroup.add(rearDeck)

  // Side Door Panels (Left & Right)
  for (const zDoor of [-0.84, 0.84]) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.42, 0.06), pal.whiteShell)
    door.position.set(0, -0.10, zDoor)
    attachInkOutline(door, 18)
    bodyGroup.add(door)
  }

  // Panoramic Tinted Glass Canopy Roof
  const glassMat = new THREE.MeshLambertMaterial({
    color: 0x334155,
    transparent: true,
    opacity: 0.58,
    side: THREE.DoubleSide,
  })
  parts.materials.push(glassMat)

  const roofGlass = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.48, 1.44), glassMat)
  roofGlass.position.set(-0.12, 0.36, 0)
  attachInkOutline(roofGlass, 18)
  bodyGroup.add(roofGlass)

  // Front LED Matrix Headlights & Rear Full-Width Crimson Taillight Bar
  for (const zLamp of [-0.62, 0.62]) {
    const headlight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.34), pal.iceBlue)
    headlight.position.set(2.08, -0.06, zLamp)
    bodyGroup.add(headlight)
  }
  const taillight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 1.54), pal.terracotta)
  taillight.position.set(-2.05, 0.04, 0)
  bodyGroup.add(taillight)

  parts.cutawayShells.push(bodyGroup)
  tagPart(parts, "aero-body", bodyGroup)

  parts.explodables.push({
    mesh: bodyGroup,
    basePos: bodyGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 1.38, 0),
  })
}
