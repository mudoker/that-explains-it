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
  /** Optional parabolic plan-view sweepback toward the outer edges (rounds nose/tail in X-Z) */
  xSweep?: number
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
    const maxW = Math.max(s.wBot, s.wMid, s.wBelt, s.wRoof, 0.01)
    const sweep = s.xSweep ?? 0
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
      const vx = s.x - sweep * Math.pow(z / maxW, 2)
      positions.push(vx, y, z)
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

/**
 * Builds a solid 3D curved fascia ribbon following a custom X(z) nose profile
 * and variable top/bottom Y(z) curves, with real extrusion depth so it never
 * clips or looks paper-thin from oblique camera angles.
 */
function buildCurvedRibbon(
  xFn: (z: number) => number,
  yBotFn: (z: number) => number,
  yTopFn: (z: number) => number,
  zMin: number,
  zMax: number,
  depth = 0.025,
  segs = 18
): THREE.BufferGeometry {
  const pos: number[] = []
  const idx: number[] = []
  // 4 vertices per slice: [0: frontBot, 1: frontTop, 2: backTop, 3: backBot]
  for (let i = 0; i <= segs; i++) {
    const z = zMin + (i / segs) * (zMax - zMin)
    const xf = xFn(z)
    const xb = xf - depth
    const yb = yBotFn(z)
    const yt = yTopFn(z)
    pos.push(
      xf, yb, z,
      xf, yt, z,
      xb, yt, z,
      xb, yb, z
    )
    if (i < segs) {
      const a = i * 4
      const b = (i + 1) * 4
      // Front face
      idx.push(a + 0, a + 1, b + 1, a + 0, b + 1, b + 0)
      // Top face
      idx.push(a + 1, a + 2, b + 2, a + 1, b + 2, b + 1)
      // Back face
      idx.push(a + 2, a + 3, b + 3, a + 2, b + 3, b + 2)
      // Bottom face
      idx.push(a + 3, a + 0, b + 0, a + 3, b + 0, b + 3)
    }
  }
  // End caps
  const last = segs * 4
  idx.push(0, 3, 2, 0, 2, 1)
  idx.push(last + 0, last + 1, last + 2, last + 0, last + 2, last + 3)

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

  // Lower sculpted crimson body with a rounded Purosangue rear tail, flared fenders and rounded front nose
  const lowerStations: BodyStation[] = [
    // Smooth, multi-station rounded rear tail (negative xSweep curves outer corners forward!)
    { x: -2.36, yBot: -0.31, yMid: -0.02, yBelt: 0.19, yRoof: 0.22, wBot: 0.42, wMid: 0.50, wBelt: 0.46, wRoof: 0.34, xSweep: -0.06 },
    { x: -2.28, yBot: -0.34, yMid: 0.02, yBelt: 0.24, yRoof: 0.26, wBot: 0.68, wMid: 0.78, wBelt: 0.74, wRoof: 0.58, xSweep: -0.10 },
    { x: -2.02, yBot: -0.36, yMid: 0.04, yBelt: 0.30, yRoof: 0.32, wBot: 0.84, wMid: 0.94, wBelt: 0.89, wRoof: 0.72, xSweep: -0.05 },
    // Pull the lower body inward over each wheel center to leave a clean arch
    // clearance instead of intersecting the tire sidewalls.
    { x: -1.42, yBot: -0.38, yMid: 0.05, yBelt: 0.33, yRoof: 0.34, wBot: 0.74, wMid: 0.78, wBelt: 0.85, wRoof: 0.76 },
    { x: -0.65, yBot: -0.38, yMid: 0.02, yBelt: 0.29, yRoof: 0.30, wBot: 0.86, wMid: 0.92, wBelt: 0.88, wRoof: 0.74 },
    { x: 0.28, yBot: -0.38, yMid: 0.02, yBelt: 0.27, yRoof: 0.28, wBot: 0.86, wMid: 0.92, wBelt: 0.88, wRoof: 0.74 },
    { x: 0.86, yBot: -0.38, yMid: 0.04, yBelt: 0.26, yRoof: 0.28, wBot: 0.88, wMid: 0.95, wBelt: 0.90, wRoof: 0.72 },
    { x: 1.40, yBot: -0.37, yMid: 0.05, yBelt: 0.25, yRoof: 0.27, wBot: 0.74, wMid: 0.78, wBelt: 0.85, wRoof: 0.68 },
    // Smooth, multi-station rounded clamshell hood and sculpted Purosangue front nose
    { x: 1.76, yBot: -0.36, yMid: 0.02, yBelt: 0.21, yRoof: 0.24, wBot: 0.84, wMid: 0.90, wBelt: 0.85, wRoof: 0.64, xSweep: 0.04 },
    { x: 2.04, yBot: -0.35, yMid: -0.03, yBelt: 0.13, yRoof: 0.17, wBot: 0.80, wMid: 0.86, wBelt: 0.79, wRoof: 0.56, xSweep: 0.09 },
    { x: 2.24, yBot: -0.345, yMid: -0.08, yBelt: 0.05, yRoof: 0.09, wBot: 0.70, wMid: 0.76, wBelt: 0.68, wRoof: 0.44, xSweep: 0.13 },
    { x: 2.35, yBot: -0.34, yMid: -0.12, yBelt: -0.01, yRoof: 0.02, wBot: 0.52, wMid: 0.58, wBelt: 0.50, wRoof: 0.28, xSweep: 0.11 },
    { x: 2.385, yBot: -0.335, yMid: -0.14, yBelt: -0.04, yRoof: -0.02, wBot: 0.28, wMid: 0.34, wBelt: 0.28, wRoof: 0.14, xSweep: 0.05 },
  ]
  const lowerBody = new THREE.Mesh(buildLoftedShell(lowerStations, true), rossoPaint)
  attachInkOutline(lowerBody, 34)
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

  // Gloss-black wheel-arch flares (seated flush against fenders) and lower rocker skirts
  for (const signZ of [-1, 1]) {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.09, 0.10), carbonMat)
    skirt.position.set(-0.01, -0.355, signZ * 0.865)
    bodyGroup.add(skirt)

    for (const [ax, rArch] of [[1.40, 0.415], [-1.42, 0.435]]) {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(rArch, 0.046, 10, 26, Math.PI), carbonMat)
      arch.position.set(ax, -0.34, signZ * 0.895)
      bodyGroup.add(arch)
    }

    // Sculpted wing mirrors on the front doors.
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.14), carbonMat)
    mirror.position.set(0.54, 0.31, signZ * 0.90)
    attachInkOutline(mirror, 16)
    bodyGroup.add(mirror)
  }

  // Sculpted Purosangue Front Fascia: Hammerhead Brow, Boomerang DRLs, Split Lower Projectors & Wide Mesh Grille
  const tailLampMat = new THREE.MeshBasicMaterial({ color: 0xe51d35, side: THREE.DoubleSide, toneMapped: false })
  const drlMat = new THREE.MeshBasicMaterial({ color: 0xf4f8ff, side: THREE.DoubleSide, toneMapped: false })
  const projectorMat = new THREE.MeshBasicMaterial({ color: 0xdff2ff, side: THREE.DoubleSide, toneMapped: false })
  const badgeGoldMat = new THREE.MeshStandardMaterial({ color: 0xf4c41c, metalness: 0.45, roughness: 0.25 })
  const lampHousingMat = new THREE.MeshStandardMaterial({ color: 0x0f141c, metalness: 0.35, roughness: 0.28, side: THREE.DoubleSide })
  const grilleMeshMat = new THREE.MeshStandardMaterial({ color: 0x141820, metalness: 0.4, roughness: 0.45, side: THREE.DoubleSide })
  parts.materials.push(tailLampMat, drlMat, projectorMat, badgeGoldMat, lampHousingMat, grilleMeshMat)

  // Shared parabolic nose curve matching the lofted front body surface across z in [-0.74, +0.74]
  const noseX = (z: number) => 2.390 - 0.47 * z * z

  // 1. Full-Width Recessed Gloss-Black Hammerhead Brow Channel (sweeps up into outer fender aero pockets)
  const browChannel = new THREE.Mesh(
    buildCurvedRibbon(
      (z) => noseX(z) + 0.018,
      (z) => -0.028 + 0.085 * z * z,
      (z) => 0.004 + 0.145 * z * z,
      -0.73,
      0.73,
      0.06,
      24
    ),
    lampHousingMat
  )
  bodyGroup.add(browChannel)

  // 2. Signature Swept Boomerang / Claw LED DRLs + Upper Fender Air-Curtain Pockets (left & right)
  for (const signZ of [-1, 1]) {
    const zStart = signZ > 0 ? 0.30 : -0.73
    const zEnd = signZ > 0 ? 0.73 : -0.30

    // Crisp lower LED DRL blade sweeping out of the brow channel and flicking up along the fender
    const lowerDrl = new THREE.Mesh(
      buildCurvedRibbon(
        (z) => noseX(z) + 0.028,
        (z) => -0.018 + 0.102 * z * z,
        (z) => -0.004 + 0.114 * z * z,
        zStart,
        zEnd,
        0.026,
        14
      ),
      drlMat
    )
    bodyGroup.add(lowerDrl)

    // Upper eyebrow DRL accent framing the top of the outer fender air-curtain slot (tucked flush into brow)
    const zUpStart = signZ > 0 ? 0.44 : -0.73
    const zUpEnd = signZ > 0 ? 0.73 : -0.44
    const upperDrl = new THREE.Mesh(
      buildCurvedRibbon(
        (z) => noseX(z) + 0.024,
        (z) => 0.002 + 0.132 * z * z,
        (z) => 0.012 + 0.140 * z * z,
        zUpStart,
        zUpEnd,
        0.024,
        12
      ),
      drlMat
    )
    bodyGroup.add(upperDrl)
  }

  // 3. Yellow/Gold Nose Emblem centered on the overhanging hood tip above the brow slit
  const noseBadge = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.012, 0.036), badgeGoldMat)
  noseBadge.position.set(2.315, 0.048, 0)
  noseBadge.rotation.z = -0.46
  attachInkOutline(noseBadge, 20)
  bodyGroup.add(noseBadge)

  // 4. Sculpted Crimson Mid-Bumper Nose Bridge separating the upper brow/DRL layer from the wide lower grille
  const midBridge = new THREE.Mesh(
    buildCurvedRibbon(
      (z) => noseX(z) + 0.026,
      (z) => -0.104 + 0.045 * z * z,
      (z) => -0.026 + 0.085 * z * z,
      -0.73,
      0.73,
      0.065,
      24
    ),
    rossoPaint
  )
  bodyGroup.add(midBridge)

  // 5. Wide Aggressive Gloss-Black Lower Trapezoidal Grille & Flanking Side Air Intakes
  const lowerGrilleBg = new THREE.Mesh(
    buildCurvedRibbon(
      (z) => noseX(z) + 0.018,
      () => -0.312,
      (z) => -0.102 + 0.042 * z * z,
      -0.72,
      0.72,
      0.06,
      24
    ),
    grilleMeshMat
  )
  bodyGroup.add(lowerGrilleBg)

  // Subtle dark-graphite horizontal radiator mesh bars across the wide center opening
  for (let row = 0; row < 4; row++) {
    const ys = -0.285 + row * 0.046
    const slat = new THREE.Mesh(
      buildCurvedRibbon(
        (z) => noseX(z) + 0.023,
        () => ys,
        () => ys + 0.008,
        -0.42,
        0.42,
        0.014,
        16
      ),
      pal.slate
    )
    bodyGroup.add(slat)
  }

  // Bright silver center grille emblem
  const grilleEmblem = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.052, 0.034), pal.silver)
  grilleEmblem.position.set(noseX(0) + 0.027, -0.195, 0)
  bodyGroup.add(grilleEmblem)

  // 6. Side Air Intake Details: Split Lower Dual-Projector LED Headlights & Sculpted Crimson Cheek Blades
  for (const signZ of [-1, 1]) {
    // Vertical intake divider strake separating the center radiator grille from each side intake
    const zDiv = signZ * 0.42
    const divider = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.21, 0.024), carbonMat)
    divider.position.set(noseX(zDiv) + 0.021, -0.205, zDiv)
    divider.rotation.y = -signZ * 0.36
    bodyGroup.add(divider)

    // Recessed lower dual-projector main LED headlamp module inside upper outer corner of side intake
    const zProjMin = signZ > 0 ? 0.46 : -0.66
    const zProjMax = signZ > 0 ? 0.66 : -0.46
    const lowerHeadlamp = new THREE.Mesh(
      buildCurvedRibbon(
        (z) => noseX(z) + 0.025,
        () => -0.145,
        () => -0.112,
        zProjMin,
        zProjMax,
        0.02,
        8
      ),
      projectorMat
    )
    bodyGroup.add(lowerHeadlamp)

    // Sculpted crimson lower cheek aero scoop framing the bottom of each side intake
    const zCheekMin = signZ > 0 ? 0.42 : -0.73
    const zCheekMax = signZ > 0 ? 0.73 : -0.42
    const cheekScoop = new THREE.Mesh(
      buildCurvedRibbon(
        (z) => noseX(z) + 0.031,
        () => -0.312,
        (z) => -0.268 + 0.025 * Math.pow(Math.abs(z) - 0.42, 2),
        zCheekMin,
        zCheekMax,
        0.045,
        10
      ),
      rossoPaint
    )
    bodyGroup.add(cheekScoop)
  }

  // 7. Curved Carbon-Fiber Front Chin Splitter Lip wrapping cleanly under the lower nose to meet the belly pan
  const frontSplitter = new THREE.Mesh(
    buildCurvedRibbon(
      (z) => noseX(z) + 0.034,
      () => -0.372,
      () => -0.312,
      -0.74,
      0.74,
      0.28,
      24
    ),
    carbonMat
  )
  bodyGroup.add(frontSplitter)

  // Sculpted Purosangue Rear Tail: Carbon Roof Spoiler, Ducktail, Quad-Slit LED Taillights, License Pocket & Wrap-Around Diffuser
  const tailX = (z: number) => -2.365 + 0.28 * z * z
  const exhaustBoreMat = new THREE.MeshBasicMaterial({ color: 0x080a0e })
  const plateWhiteMat = new THREE.MeshStandardMaterial({ color: 0xebeef2, roughness: 0.45, metalness: 0.05 })
  parts.materials.push(exhaustBoreMat, plateWhiteMat)

  // 1. Sleek Carbon-Fiber Rear Roof Wing Spoiler extending off the fastback roofline
  const roofSpoiler = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.032, 1.06), carbonMat)
  roofSpoiler.position.set(-1.54, 0.615, 0)
  roofSpoiler.rotation.z = 0.16
  attachInkOutline(roofSpoiler, 18)
  bodyGroup.add(roofSpoiler)

  // 2. Sculpted Crimson Integrated Ducktail Lip cresting above the taillight channel
  const ducktailLip = new THREE.Mesh(
    buildCurvedRibbon(
      (z) => tailX(z) - 0.022,
      (z) => 0.195 + 0.035 * z * z,
      (z) => 0.228 + 0.045 * z * z,
      -0.68,
      0.68,
      -0.065,
      20
    ),
    rossoPaint
  )
  bodyGroup.add(ducktailLip)

  // 3. Full-Width Recessed Gloss-Black Taillight Channel (signature Purosangue horizontal rear band)
  const tailChannel = new THREE.Mesh(
    buildCurvedRibbon(
      (z) => tailX(z) - 0.014,
      (z) => 0.115 + 0.03 * z * z,
      (z) => 0.198 + 0.035 * z * z,
      -0.71,
      0.71,
      -0.06,
      22
    ),
    lampHousingMat
  )
  bodyGroup.add(tailChannel)

  // Bright Silver Rear Center Emblem centered on the gloss-black taillight bridge
  const rearEmblem = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.048, 0.034), pal.silver)
  rearEmblem.position.set(tailX(0) - 0.022, 0.156, 0)
  bodyGroup.add(rearEmblem)

  // 4. Recessed Rear License Plate Pocket + Crisp Euro License Plate
  const platePocket = new THREE.Mesh(
    buildCurvedRibbon(
      (z) => tailX(z) - 0.010,
      () => -0.145,
      () => -0.015,
      -0.27,
      0.27,
      -0.05,
      10
    ),
    lampHousingMat
  )
  bodyGroup.add(platePocket)

  const rearPlate = new THREE.Mesh(
    buildCurvedRibbon(
      (z) => tailX(z) - 0.018,
      () => -0.115,
      () => -0.042,
      -0.20,
      0.20,
      -0.012,
      8
    ),
    plateWhiteMat
  )
  bodyGroup.add(rearPlate)

  // 5. Wrap-Around Carbon-Fiber Rear Venturi Diffuser + Central F1 Red LED Rain Light (seals cleanly to rear undertray)
  const rearDiffuser = new THREE.Mesh(
    buildCurvedRibbon(
      (z) => tailX(z) - 0.020,
      () => -0.382,
      (z) => -0.185 - 0.04 * z * z,
      -0.72,
      0.72,
      -0.32,
      22
    ),
    carbonMat
  )
  bodyGroup.add(rearDiffuser)

  // Central vertical F1-style rear fog / rain light in the diffuser center
  const f1RainLight = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.072, 0.026), tailLampMat)
  f1RainLight.position.set(tailX(0) - 0.028, -0.285, 0)
  bodyGroup.add(f1RainLight)

  // Six vertical carbon diffuser aero strakes seated flush inside the diffuser height
  for (const zFin of [-0.36, -0.22, -0.09, 0.09, 0.22, 0.36]) {
    const strake = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.13, 0.018), pal.slate)
    strake.position.set(tailX(zFin) + 0.08, -0.318, zFin)
    bodyGroup.add(strake)
  }

  for (const signZ of [-1, 1]) {
    // Twin Purosangue / 296-style glowing red horizontal LED taillight blades per side
    const zOuterMin = signZ > 0 ? 0.47 : -0.70
    const zOuterMax = signZ > 0 ? 0.70 : -0.47
    const outerTailLed = new THREE.Mesh(
      buildCurvedRibbon(
        (z) => tailX(z) - 0.024,
        (z) => 0.142 + 0.03 * z * z,
        (z) => 0.178 + 0.035 * z * z,
        zOuterMin,
        zOuterMax,
        -0.022,
        10
      ),
      tailLampMat
    )
    bodyGroup.add(outerTailLed)

    const zInnerMin = signZ > 0 ? 0.24 : -0.43
    const zInnerMax = signZ > 0 ? 0.43 : -0.24
    const innerTailLed = new THREE.Mesh(
      buildCurvedRibbon(
        (z) => tailX(z) - 0.024,
        (z) => 0.142 + 0.03 * z * z,
        (z) => 0.174 + 0.035 * z * z,
        zInnerMin,
        zInnerMax,
        -0.022,
        8
      ),
      tailLampMat
    )
    bodyGroup.add(innerTailLed)

    // Lower slim horizontal red reflector strip framing the rear bumper
    const zRefMin = signZ > 0 ? 0.44 : -0.68
    const zRefMax = signZ > 0 ? 0.68 : -0.44
    const rearReflector = new THREE.Mesh(
      buildCurvedRibbon(
        (z) => tailX(z) - 0.022,
        () => -0.155,
        () => -0.136,
        zRefMin,
        zRefMax,
        -0.016,
        8
      ),
      tailLampMat
    )
    bodyGroup.add(rearReflector)

    // Vertical dark rear-corner bumper air-curtain extractor vents
    const zVentMin = signZ > 0 ? 0.64 : -0.71
    const zVentMax = signZ > 0 ? 0.71 : -0.64
    const cornerVent = new THREE.Mesh(
      buildCurvedRibbon(
        (z) => tailX(z) - 0.016,
        () => -0.12,
        () => 0.06,
        zVentMin,
        zVentMax,
        -0.03,
        4
      ),
      lampHousingMat
    )
    bodyGroup.add(cornerVent)

    // Quad hollow-bore brushed-steel exhaust tips (outer titanium barrel + recessed black exhaust bore)
    for (const zTip of [0.46, 0.59]) {
      const xTip = tailX(zTip) - 0.03
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.046, 0.14, 16), pal.silver)
      tip.rotation.z = Math.PI / 2
      tip.position.set(xTip, -0.275, signZ * zTip)
      attachInkOutline(tip, 18)
      bodyGroup.add(tip)

      const bore = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.02, 14), exhaustBoreMat)
      bore.rotation.z = Math.PI / 2
      bore.position.set(xTip - 0.063, -0.275, signZ * zTip)
      bodyGroup.add(bore)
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
