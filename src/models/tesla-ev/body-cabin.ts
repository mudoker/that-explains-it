import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

interface BodyStation {
  x: number
  yBot: number
  yMid: number
  yBelt: number
  yRoof: number
  wBot: number
  wMid: number
  wBelt: number
  wRoof: number
}

/**
 * Multi-Station Parametric Loft Builder for Smooth Automotive Surfaces
 * Generates a closed, smooth-shaded BufferGeometry from orthographic cross-sections.
 */
function buildLoftedShell(stations: BodyStation[], openUnderbody = false): THREE.BufferGeometry {
  const ringPts = 10 // closed cross-section loop around Y-Z at each X station
  const positions: number[] = []
  const indices: number[] = []

  for (const s of stations) {
    const loop: [number, number][] = [
      [s.yBot, 0],
      [s.yBot, s.wBot],
      [s.yMid, s.wMid],
      [s.yBelt, s.wBelt],
      [s.yRoof, s.wRoof],
      [s.yRoof, -s.wRoof],
      [s.yBelt, -s.wBelt],
      [s.yMid, -s.wMid],
      [s.yBot, -s.wBot],
      [s.yBot, 0],
    ]
    for (const [y, z] of loop) {
      positions.push(s.x, y, z)
    }
  }

  for (let i = 0; i < stations.length - 1; i++) {
    const a = i * ringPts
    const b = (i + 1) * ringPts
    for (let j = 0; j < ringPts - 1; j++) {
      // Leave the two underside strips open on the exterior body so the
      // cabin, chassis and mechanical parts remain visible from below.
      if (openUnderbody && (j === 0 || j === 8)) continue
      indices.push(a + j, b + j, b + j + 1)
      indices.push(a + j, b + j + 1, a + j + 1)
    }
  }

  // Close rear cap (station 0) and front cap (last station) so the body is 100% solid & sealed!
  const addCap = (stationIdx: number, reverse: boolean) => {
    const s = stations[stationIdx]
    const centerIdx = positions.length / 3
    positions.push(s.x, (s.yBot + s.yRoof) * 0.5, 0)
    const base = stationIdx * ringPts
    for (let j = 0; j < ringPts - 1; j++) {
      if (reverse) indices.push(centerIdx, base + j + 1, base + j)
      else indices.push(centerIdx, base + j, base + j + 1)
    }
  }
  addCap(0, true)
  addCap(stations.length - 1, false)

  const geo = new THREE.BufferGeometry()
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

function buildCurvedStrip(
  xApex: number,
  sweep: number,
  yBot: number,
  yTop: number,
  zMin: number,
  zMax: number,
  segs = 14
): THREE.BufferGeometry {
  const pos: number[] = []
  const idx: number[] = []
  const maxAbs = Math.max(Math.abs(zMin), Math.abs(zMax), 0.01)
  for (let i = 0; i <= segs; i++) {
    const z = zMin + (i / segs) * (zMax - zMin)
    const x = xApex - sweep * Math.pow(z / maxAbs, 2)
    pos.push(x, yBot, z, x, yTop, z)
    if (i < segs) {
      const a = i * 2
      idx.push(a, a + 1, a + 3, a, a + 3, a + 2)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  return geo
}

/**
 * Sculpted Crimson Performance-SUV Body, Carbon Roof, LED Lighting,
 * Wide Cooling Grille and Four-Seat Cabin
 */
export function buildTeslaBodyAndCabin(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. 4-SEAT LUXURY GT CABIN (Individual Bolstered Bucket Seats, Dual-Cockpit Dash & Steering Wheel)
  const cabinGroup = new THREE.Group()
  root.add(cabinGroup)

  const cabinFloor = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.045, 1.48), pal.darkInk)
  cabinFloor.position.set(-0.22, -0.34, 0)
  attachInkOutline(cabinFloor, 18)
  cabinGroup.add(cabinFloor)

  // Sculpted Center Console Tunnel (covering the carbon torque tube)
  const consoleBridge = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.24, 0.24), pal.slate)
  consoleBridge.position.set(-0.20, -0.20, 0)
  attachInkOutline(consoleBridge, 18)
  cabinGroup.add(consoleBridge)

  // Dual-cockpit dashboard, passenger display and multifunction steering wheel
  const dash = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 1.46), pal.darkInk)
  dash.position.set(0.56, 0.04, 0)
  attachInkOutline(dash, 18)
  cabinGroup.add(dash)

  for (const zScreen of [-0.40, 0.40]) {
    const binnacle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.34), pal.skyBlue)
    binnacle.position.set(0.41, 0.14, zScreen)
    cabinGroup.add(binnacle)
  }

  const steeringRim = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 22), pal.darkInk)
  steeringRim.rotation.y = Math.PI / 2
  steeringRim.position.set(0.33, 0.12, 0.40)
  cabinGroup.add(steeringRim)

  const manettino = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 10), pal.terracotta)
  manettino.rotation.z = Math.PI / 2
  manettino.position.set(0.32, 0.12, 0.40)
  cabinGroup.add(manettino)

  // Four individual bolstered sport seats
  for (const [sx, sz] of [
    [-0.08, -0.40],
    [-0.08, 0.40],
    [-0.88, -0.38],
    [-0.88, 0.38],
  ]) {
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.09, 0.38), pal.cream)
    cushion.position.set(sx, -0.25, sz)
    attachInkOutline(cushion, 18)
    cabinGroup.add(cushion)

    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.50, 0.36), pal.cream)
    backrest.position.set(sx - 0.18, 0.02, sz)
    backrest.rotation.z = 0.24
    attachInkOutline(backrest, 18)
    cabinGroup.add(backrest)
  }
  tagPart(parts, "cabin-interior", cabinGroup)
  parts.explodables.push({
    mesh: cabinGroup,
    basePos: cabinGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.72, 0),
  })

  // 2. Sculpted lofted performance-SUV body (4,973 x 2,028 x 1,589 mm proportions)
  const bodyGroup = new THREE.Group()
  root.add(bodyGroup)

  const rossoPaint = new THREE.MeshPhysicalMaterial({
    color: 0x8f141e,
    metalness: 0.42,
    roughness: 0.24,
    clearcoat: 0.92,
    clearcoatRoughness: 0.12,
    side: THREE.DoubleSide,
  })
  const carbonMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a1e26,
    metalness: 0.32,
    roughness: 0.36,
    clearcoat: 0.45,
    side: THREE.DoubleSide,
  })
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x162130,
    metalness: 0.15,
    roughness: 0.08,
    transparent: true,
    opacity: 0.76,
    clearcoat: 1.0,
    side: THREE.DoubleSide,
  })
  parts.materials.push(rossoPaint, carbonMat, glassMat)

  // Lower sculpted crimson body with a long hood and flared fenders
  const lowerStations: BodyStation[] = [
    { x: -2.32, yBot: -0.24, yMid: 0.04, yBelt: 0.25, yRoof: 0.26, wBot: 0.68, wMid: 0.80, wBelt: 0.76, wRoof: 0.62 },
    { x: -1.96, yBot: -0.34, yMid: 0.04, yBelt: 0.31, yRoof: 0.32, wBot: 0.86, wMid: 0.95, wBelt: 0.90, wRoof: 0.74 },
    // Pull the lower body inward over each wheel center to leave a clean arch
    // clearance instead of intersecting the tire sidewalls.
    { x: -1.42, yBot: -0.36, yMid: 0.05, yBelt: 0.33, yRoof: 0.34, wBot: 0.74, wMid: 0.76, wBelt: 0.84, wRoof: 0.76 },
    { x: -0.65, yBot: -0.38, yMid: 0.02, yBelt: 0.29, yRoof: 0.30, wBot: 0.86, wMid: 0.92, wBelt: 0.88, wRoof: 0.74 },
    { x: 0.28, yBot: -0.38, yMid: 0.02, yBelt: 0.27, yRoof: 0.28, wBot: 0.86, wMid: 0.92, wBelt: 0.88, wRoof: 0.74 },
    { x: 0.86, yBot: -0.37, yMid: 0.04, yBelt: 0.26, yRoof: 0.28, wBot: 0.88, wMid: 0.95, wBelt: 0.90, wRoof: 0.72 },
    { x: 1.40, yBot: -0.36, yMid: 0.05, yBelt: 0.25, yRoof: 0.27, wBot: 0.74, wMid: 0.76, wBelt: 0.83, wRoof: 0.68 },
    { x: 1.96, yBot: -0.34, yMid: -0.02, yBelt: 0.16, yRoof: 0.18, wBot: 0.84, wMid: 0.90, wBelt: 0.82, wRoof: 0.58 },
    { x: 2.24, yBot: -0.33, yMid: -0.10, yBelt: 0.06, yRoof: 0.08, wBot: 0.74, wMid: 0.80, wBelt: 0.72, wRoof: 0.48 },
    { x: 2.34, yBot: -0.32, yMid: -0.15, yBelt: -0.02, yRoof: 0.00, wBot: 0.60, wMid: 0.66, wBelt: 0.58, wRoof: 0.34 },
  ]
  const lowerBody = new THREE.Mesh(buildLoftedShell(lowerStations, true), rossoPaint)
  attachInkOutline(lowerBody, 28)
  bodyGroup.add(lowerBody)

  // Tapered Fastback Greenhouse (Flush Dark Tinted Glass + Sleek Carbon-Fiber Roof Cap!)
  const greenhouseStations: BodyStation[] = [
    { x: -1.86, yBot: 0.28, yMid: 0.36, yBelt: 0.44, yRoof: 0.45, wBot: 0.74, wMid: 0.68, wBelt: 0.60, wRoof: 0.52 },
    { x: -1.32, yBot: 0.31, yMid: 0.48, yBelt: 0.61, yRoof: 0.63, wBot: 0.76, wMid: 0.70, wBelt: 0.61, wRoof: 0.54 },
    { x: -0.52, yBot: 0.29, yMid: 0.50, yBelt: 0.67, yRoof: 0.69, wBot: 0.75, wMid: 0.70, wBelt: 0.62, wRoof: 0.55 },
    { x: 0.16, yBot: 0.28, yMid: 0.48, yBelt: 0.64, yRoof: 0.66, wBot: 0.74, wMid: 0.69, wBelt: 0.60, wRoof: 0.53 },
    { x: 0.82, yBot: 0.25, yMid: 0.31, yBelt: 0.34, yRoof: 0.35, wBot: 0.72, wMid: 0.68, wBelt: 0.62, wRoof: 0.52 },
  ]
  const greenhouse = new THREE.Mesh(buildLoftedShell(greenhouseStations), glassMat)
  attachInkOutline(greenhouse, 26)
  bodyGroup.add(greenhouse)

  // Sleek Carbon-Fiber Roof Panel sitting flush atop the Greenhouse Crown
  const roofStations: BodyStation[] = [
    { x: -1.48, yBot: 0.58, yMid: 0.60, yBelt: 0.61, yRoof: 0.62, wBot: 0.59, wMid: 0.58, wBelt: 0.55, wRoof: 0.48 },
    { x: -0.52, yBot: 0.66, yMid: 0.68, yBelt: 0.69, yRoof: 0.70, wBot: 0.61, wMid: 0.60, wBelt: 0.57, wRoof: 0.50 },
    { x: 0.18, yBot: 0.63, yMid: 0.65, yBelt: 0.66, yRoof: 0.67, wBot: 0.59, wMid: 0.58, wBelt: 0.55, wRoof: 0.48 },
  ]
  const carbonRoof = new THREE.Mesh(buildLoftedShell(roofStations), carbonMat)
  bodyGroup.add(carbonRoof)

  // Gloss-black wheel-arch flares and lower rocker skirts
  for (const signZ of [-1, 1]) {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(2.10, 0.10, 0.08), carbonMat)
    skirt.position.set(-0.01, -0.37, signZ * 0.90)
    bodyGroup.add(skirt)

    for (const [ax, rArch] of [[1.40, 0.42], [-1.42, 0.44]]) {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(rArch, 0.048, 8, 22, Math.PI), carbonMat)
      arch.position.set(ax, -0.34, signZ * 0.96)
      bodyGroup.add(arch)
    }

    // Sculpted wing mirrors on the front doors.
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.14), carbonMat)
    mirror.position.set(0.54, 0.31, signZ * 0.92)
    attachInkOutline(mirror, 16)
    bodyGroup.add(mirror)

  }

  // Curved nose, slim DRLs, split headlights and lower cooling intake
  const tailLampMat = new THREE.MeshBasicMaterial({ color: 0xe51d35, side: THREE.DoubleSide, toneMapped: false })
  const lampHousingMat = new THREE.MeshStandardMaterial({ color: 0x111821, metalness: 0.35, roughness: 0.3, side: THREE.DoubleSide })
  parts.materials.push(tailLampMat, lampHousingMat)

  // 1. Curved Recessed Black Hammerhead Brow Channel wrapping seamlessly across the nose
  bodyGroup.add(new THREE.Mesh(buildCurvedStrip(2.335, 0.12, -0.030, 0.006, -0.54, 0.54), carbonMat))

  // Swept LED running-light blades and recessed projector headlights
  for (const signZ of [-1, 1]) {
    // Swept-back black headlight housing pocket + crisp glowing white DRL strip rising into fender
    // Flush, swept headlamp pockets follow the hood loft. The lens sits only a
    // few millimetres above the paint instead of floating beyond the nose.
    const hoodYAt = (x: number) => {
      const station = lowerStations.findIndex((entry, index) => index < lowerStations.length - 1 && x >= entry.x && x <= lowerStations[index + 1].x)
      const left = lowerStations[Math.max(0, station)]
      const right = lowerStations[Math.min(lowerStations.length - 1, Math.max(0, station) + 1)]
      const t = THREE.MathUtils.clamp((x - left.x) / Math.max(0.001, right.x - left.x), 0, 1)
      return THREE.MathUtils.lerp(left.yRoof, right.yRoof, t)
    }
    const addFlushHoodQuad = (corners: [number, number][], offset: number, material: THREE.Material) => {
      const geometry = new THREE.BufferGeometry()
      const points = corners.map(([x, z]) => [x, hoodYAt(x) + offset, signZ * z])
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(points.flat(), 3))
      geometry.setIndex([0, 1, 2, 0, 2, 3])
      geometry.computeVertexNormals()
      bodyGroup.add(new THREE.Mesh(geometry, material))
    }

    // Keep only the subtle inset pocket; the bright hood streaks are omitted.
    addFlushHoodQuad([[2.25, 0.245], [2.20, 0.292], [1.91, 0.558], [1.95, 0.493]], 0.002, lampHousingMat)
  }

  // Curved mid-bumper bridge separates the DRL slot from the lower grille
  bodyGroup.add(new THREE.Mesh(buildCurvedStrip(2.368, 0.15, -0.115, -0.024, -0.70, 0.70), rossoPaint))

  // 4. Curved wide gloss-black lower air dam and horizontal cooling slats
  bodyGroup.add(new THREE.Mesh(buildCurvedStrip(2.352, 0.14, -0.305, -0.118, -0.66, 0.66), carbonMat))
  for (let slat = 0; slat < 3; slat++) {
    const ys = -0.275 + slat * 0.055
    bodyGroup.add(new THREE.Mesh(buildCurvedStrip(2.362, 0.14, ys, ys + 0.012, -0.58, 0.58), pal.slate))
  }
  // 5. Curved carbon lower front splitter lip
  bodyGroup.add(new THREE.Mesh(buildCurvedStrip(2.375, 0.16, -0.335, -0.305, -0.74, 0.74), carbonMat))

  // Rear Carbon Aero Diffuser, Integrated Roof Lip Spoiler, Twin Red LED Taillights & Quad Exhausts
  const rearDiffuser = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 1.34), carbonMat)
  rearDiffuser.position.set(-2.25, -0.28, 0)
  attachInkOutline(rearDiffuser, 18)
  bodyGroup.add(rearDiffuser)

  for (const signZ of [-1, 1]) {
    // Rear-facing tapered red lamp bar, mounted just beyond the tail cap.
    const tailHousing = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.105, 0.34), lampHousingMat)
    tailHousing.position.set(-2.32, 0.105, signZ * 0.47)
    bodyGroup.add(tailHousing)
    const tailLed = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.058, 0.285), tailLampMat)
    tailLed.position.set(-2.329, 0.11, signZ * 0.47)
    bodyGroup.add(tailLed)

    for (const zTip of [0.44, 0.58]) {
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.14, 14), pal.silver)
      tip.rotation.z = Math.PI / 2
      tip.position.set(-2.34, -0.28, signZ * zTip)
      attachInkOutline(tip, 16)
      bodyGroup.add(tip)
    }
  }

  tagPart(parts, "aero-body", bodyGroup)
  parts.cutawayShells.push(bodyGroup)
  parts.explodables.push({
    mesh: bodyGroup,
    basePos: bodyGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 1.72, 0),
  })
}
