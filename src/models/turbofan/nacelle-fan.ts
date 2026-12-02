import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildAxialFan } from "@/lib/three/components/fan"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"

/**
 * GE9X Outer Bypass Nacelle, Wing Pylon, AGB, 16-Blade Fan & OGVs Sub-Assembly
 * Strictly collision-free axial Z coordinates:
 *   +1.52 Inlet Anti-Ice Lip | +1.12 Fan Rotor | +0.68 OGVs & Core Splitter
 * Explodes nacelle straight +Y so it clears fan & OGVs cleanly.
 */
export function buildTurbofanNacelleAndFan(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. OUTER BYPASS NACELLE & ACOUSTIC LINER (Explodes straight UP)
  const nacelleGroup = new THREE.Group()
  root.add(nacelleGroup)

  const outerCowl = new THREE.Mesh(
    new THREE.CylinderGeometry(1.38, 1.24, 2.48, 36, 1, true, -Math.PI * 0.15, Math.PI * 1.48),
    pal.cream
  )
  outerCowl.rotation.x = Math.PI / 2
  outerCowl.position.z = 0.28
  attachInkOutline(outerCowl, 22)
  nacelleGroup.add(outerCowl)

  // Inner acoustic honeycomb sound-absorbing liner sleeve
  const innerLiner = new THREE.Mesh(
    new THREE.CylinderGeometry(1.33, 1.20, 2.38, 32, 1, true, -Math.PI * 0.15, Math.PI * 1.48),
    pal.silver
  )
  innerLiner.rotation.x = Math.PI / 2
  innerLiner.position.z = 0.28
  nacelleGroup.add(innerLiner)

  // Anti-Ice Polished Inlet Lip + Internal Thermal Piccolo Ring
  const lipMesh = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.082, 14, 42), pal.silver)
  lipMesh.position.z = 1.52
  attachInkOutline(lipMesh, 24)
  nacelleGroup.add(lipMesh)

  const piccoloRing = new THREE.Mesh(new THREE.TorusGeometry(1.30, 0.02, 8, 36), pal.copper)
  piccoloRing.position.z = 1.46
  nacelleGroup.add(piccoloRing)

  // Kevlar/Composite Fan Containment Case + Dual Bolted Flanges (24 Hex Studs)
  const containmentRing = new THREE.Mesh(
    new THREE.CylinderGeometry(1.425, 1.425, 0.44, 36, 1, true, -Math.PI * 0.15, Math.PI * 1.48),
    pal.sandyOrange
  )
  containmentRing.rotation.x = Math.PI / 2
  containmentRing.position.z = 1.12
  attachInkOutline(containmentRing, 20)
  nacelleGroup.add(containmentRing)

  // Removable Front Cutaway Nacelle Cover Arc (Completes 360° Solid Cowl; hides in Section view!)
  const frontNacelleCover = new THREE.Group()
  const cowlCap = new THREE.Mesh(
    new THREE.CylinderGeometry(1.38, 1.24, 2.48, 24, 1, true, Math.PI * 1.33, Math.PI * 0.52),
    pal.cream
  )
  cowlCap.rotation.x = Math.PI / 2
  cowlCap.position.z = 0.28
  attachInkOutline(cowlCap, 22)
  frontNacelleCover.add(cowlCap)

  const contCap = new THREE.Mesh(
    new THREE.CylinderGeometry(1.425, 1.425, 0.44, 24, 1, true, Math.PI * 1.33, Math.PI * 0.52),
    pal.sandyOrange
  )
  contCap.rotation.x = Math.PI / 2
  contCap.position.z = 1.12
  attachInkOutline(contCap, 20)
  frontNacelleCover.add(contCap)

  nacelleGroup.add(frontNacelleCover)
  parts.cutawayShells.push(frontNacelleCover)

  for (const zFlange of [0.89, 1.35]) {
    const flange = new THREE.Mesh(new THREE.TorusGeometry(1.415, 0.026, 8, 36), pal.darkInk)
    flange.position.z = zFlange
    nacelleGroup.add(flange)
    for (let b = 0; b < 24; b++) {
      const a = (b / 24) * Math.PI * 2
      const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.07, 6), pal.darkInk)
      stud.rotation.x = Math.PI / 2
      stud.position.set(Math.cos(a) * 1.425, Math.sin(a) * 1.425, zFlange)
      nacelleGroup.add(stud)
    }
  }

  // Structural Wing Pylon Strut + Gusset Ribs + Dual Titanium Fuel/Hydraulic Lines
  const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.56, 1.68), pal.cream)
  pylon.position.set(0, 1.58, 0.10)
  attachInkOutline(pylon, 18)
  nacelleGroup.add(pylon)

  const pylonNose = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.56, 12), pal.silver)
  pylonNose.position.set(0, 1.58, 0.94)
  attachInkOutline(pylonNose, 20)
  nacelleGroup.add(pylonNose)

  for (const xSide of [-0.15, 0.15]) {
    const fuelPipe = buildCurvedConduit({
      points: [
        new THREE.Vector3(xSide, 1.82, 0.45),
        new THREE.Vector3(xSide * 1.2, 1.42, 0.15),
        new THREE.Vector3(xSide * 1.1, 1.24, -0.35),
      ],
      radius: 0.018,
      material: xSide < 0 ? pal.copper : pal.steel,
    })
    nacelleGroup.add(fuelPipe)
  }

  // Bottom Accessory Gearbox (AGB) + Oil Filter Canister + Pneumatic Starter + Radial Tower Shaft
  const agb = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.24, 0.56), pal.slate)
  agb.position.set(0, -1.38, 0.52)
  attachInkOutline(agb, 16)
  nacelleGroup.add(agb)

  const oilFilter = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.22, 14), pal.amber)
  oilFilter.position.set(-0.22, -1.52, 0.62)
  attachInkOutline(oilFilter, 18)
  nacelleGroup.add(oilFilter)

  const starterMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.28, 16), pal.steel)
  starterMotor.rotation.x = Math.PI / 2
  starterMotor.position.set(0.22, -1.42, 0.36)
  attachInkOutline(starterMotor, 18)
  nacelleGroup.add(starterMotor)

  const towerShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.62, 10), pal.steel)
  towerShaft.position.set(0, -0.96, 0.52)
  attachInkOutline(towerShaft, 18)
  nacelleGroup.add(towerShaft)

  tagPart(parts, "containment", nacelleGroup)
  parts.explodables.push({
    mesh: nacelleGroup,
    basePos: nacelleGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 2.55, 0.25),
  })

  // 2. 16-BLADE COMPOSITE FAN ROTOR + SPIRAL CONICAL SPINNER (Strictly inside 1.32 radius)
  const fanAssembly = buildAxialFan({
    bladeCount: 16,
    hubRadius: 0.34,
    outerRadius: 1.24,
    bladeChord: 0.22,
    pitchRad: 0.48,
    hubMat: pal.darkInk,
    bladeMat: pal.skyBlue,
    leadingEdgeMat: pal.silver,
  })
  fanAssembly.root.position.z = 1.12
  root.add(fanAssembly.root)
  parts.rotorsZ.push(fanAssembly.rotor)
  tagPart(parts, "fan-rotor", fanAssembly.root)

  const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.60, 24), pal.sandyOrange)
  spinner.rotation.x = Math.PI / 2
  spinner.position.z = 0.32
  attachInkOutline(spinner, 22)
  fanAssembly.rotor.add(spinner)

  // Spinner white spiral visual rotation marker
  const spiralStripe = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.016, 6, 20, Math.PI * 1.2), pal.whiteShell)
  spiralStripe.position.z = 0.34
  spiralStripe.rotation.x = 0.38
  fanAssembly.rotor.add(spiralStripe)

  // Register blade #0 to fracture/tilt on Fan Blade Off failure!
  if (fanAssembly.blades[0]) {
    parts.brokenTiltParts.push({
      obj: fanAssembly.blades[0],
      baseRot: fanAssembly.blades[0].rotation.clone(),
      brokenRot: new THREE.Euler(0.55, 0.4, fanAssembly.blades[0].rotation.z + 0.35),
    })
  }

  parts.explodables.push({
    mesh: fanAssembly.root,
    basePos: fanAssembly.root.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, 2.35),
  })

  // 3. BYPASS OUTLET GUIDE VANES (OGVs) & CORE SPLITTER NOSE RING
  const ogvGroup = new THREE.Group()
  ogvGroup.position.z = 0.68
  root.add(ogvGroup)

  const splitter = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.70, 0.24, 28), pal.silver)
  splitter.rotation.x = Math.PI / 2
  attachInkOutline(splitter, 20)
  ogvGroup.add(splitter)

  const splitterLip = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.025, 10, 32), pal.darkInk)
  splitterLip.position.z = 0.12
  ogvGroup.add(splitterLip)

  for (let v = 0; v < 18; v++) {
    const va = (v / 18) * Math.PI * 2
    const vane = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.56, 0.15), pal.cream)
    vane.position.set(Math.cos(va) * 0.96, Math.sin(va) * 0.96, 0)
    vane.rotation.z = va - Math.PI / 2
    attachInkOutline(vane, 18)
    ogvGroup.add(vane)
  }
  tagPart(parts, "containment", ogvGroup)

  parts.explodables.push({
    mesh: ogvGroup,
    basePos: ogvGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, 1.35),
  })
}
