import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { attachInkOutline, createLigneClairePalette, tagPart } from "@/lib/three/materials"
import { buildAxialFan } from "@/lib/three/components/fan"
import { buildFluidWindWaves } from "@/lib/three/components/wind-waves"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"

/**
 * GE9X High-Bypass Turbofan — Strictly Disjoint Axial Z-Stack (Zero Collisions):
 * +1.55 Inlet Lip | +1.12 Fan Rotor | +0.68 OGVs | +0.50..+0.12 LPC | -0.04..-0.64 HPC
 * -0.86 Combustor | -1.16..-1.32 HPT | -1.48..-1.92 LPT | -2.20 Exhaust Nozzle
 */
export function buildTurbofanModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const root = new THREE.Group()
  scene.add(root)

  // --- 1. OUTER BYPASS NACELLE (Explodes straight UP so it never collides with fan/OGVs) ---
  const nacelleGroup = new THREE.Group()
  root.add(nacelleGroup)

  const outerCowl = new THREE.Mesh(
    new THREE.CylinderGeometry(1.38, 1.24, 2.45, 36, 1, true, -Math.PI * 0.15, Math.PI * 1.48),
    pal.cream
  )
  outerCowl.rotation.x = Math.PI / 2
  outerCowl.position.z = 0.28
  attachInkOutline(outerCowl, 22)
  nacelleGroup.add(outerCowl)
  tagPart(parts, "containment", outerCowl)

  const lipMesh = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.08, 14, 42), pal.silver)
  lipMesh.position.z = 1.50
  attachInkOutline(lipMesh, 24)
  nacelleGroup.add(lipMesh)
  tagPart(parts, "containment", lipMesh)

  const containmentRing = new THREE.Mesh(
    new THREE.CylinderGeometry(1.42, 1.42, 0.42, 36, 1, true, -Math.PI * 0.15, Math.PI * 1.48),
    pal.sandyOrange
  )
  containmentRing.rotation.x = Math.PI / 2
  containmentRing.position.z = 1.12
  attachInkOutline(containmentRing, 20)
  nacelleGroup.add(containmentRing)
  tagPart(parts, "containment", containmentRing)

  // Bolted flange + 20 perimeter studs
  const flangeRing = new THREE.Mesh(new THREE.TorusGeometry(1.41, 0.03, 8, 36), pal.darkInk)
  flangeRing.position.z = 0.88
  nacelleGroup.add(flangeRing)
  for (let b = 0; b < 20; b++) {
    const a = (b / 20) * Math.PI * 2
    const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.08, 6), pal.darkInk)
    stud.rotation.x = Math.PI / 2
    stud.position.set(Math.cos(a) * 1.42, Math.sin(a) * 1.42, 0.88)
    nacelleGroup.add(stud)
  }

  // Wing Pylon Strut & Bottom Accessory Gearbox
  const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.56, 1.65), pal.cream)
  pylon.position.set(0, 1.56, 0.12)
  attachInkOutline(pylon, 18)
  nacelleGroup.add(pylon)

  const agb = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 0.56), pal.slate)
  agb.position.set(0, -1.36, 0.55)
  attachInkOutline(agb, 16)
  nacelleGroup.add(agb)

  parts.explodables.push({
    mesh: nacelleGroup,
    basePos: nacelleGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 1.05, 0),
  })

  // --- 2. 16-BLADE COMPOSITE FAN ROTOR (Strictly inside 1.32 inner cowl radius) ---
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

  // Forward conical spinner mounted on fan rotor
  const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.58, 24), pal.sandyOrange)
  spinner.rotation.x = Math.PI / 2
  spinner.position.z = 0.32
  attachInkOutline(spinner, 22)
  fanAssembly.rotor.add(spinner)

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
    explodeDir: new THREE.Vector3(0, 0, 1.15),
  })

  // --- 3. BYPASS OUTLET GUIDE VANES (OGVs) & CORE SPLITTER ---
  const ogvGroup = new THREE.Group()
  ogvGroup.position.z = 0.68
  root.add(ogvGroup)

  const splitter = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.7, 0.22, 28), pal.silver)
  splitter.rotation.x = Math.PI / 2
  attachInkOutline(splitter, 20)
  ogvGroup.add(splitter)

  for (let v = 0; v < 16; v++) {
    const va = (v / 16) * Math.PI * 2
    const vane = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.14), pal.cream)
    vane.position.set(Math.cos(va) * 0.96, Math.sin(va) * 0.96, 0)
    vane.rotation.z = va - Math.PI / 2
    attachInkOutline(vane, 18)
    ogvGroup.add(vane)
  }

  parts.explodables.push({
    mesh: ogvGroup,
    basePos: ogvGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, 0.55),
  })

  // --- 4. CONCENTRIC LP DRIVE SHAFT (UNROTATED PIVOT GROUP -> ZERO HORIZONTAL COLLISION!) ---
  const lpShaftGroup = new THREE.Group()
  lpShaftGroup.position.z = -0.32
  root.add(lpShaftGroup)
  const lpShaftMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 2.85, 18), pal.teal)
  lpShaftMesh.rotation.x = Math.PI / 2
  attachInkOutline(lpShaftMesh, 20)
  lpShaftGroup.add(lpShaftMesh)
  parts.rotorsZ.push(lpShaftGroup)
  tagPart(parts, "lpt-shaft", lpShaftGroup)

  // --- 5. MULTI-STAGE LPC + HPC COMPRESSOR CORE ---
  const compressorGroup = new THREE.Group()
  root.add(compressorGroup)

  const lpcRotor = new THREE.Group()
  compressorGroup.add(lpcRotor)
  parts.rotorsZ.push(lpcRotor)
  for (let s = 0; s < 3; s++) {
    const r = 0.60 - s * 0.045
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.08, 24), pal.skyBlue)
    disc.rotation.x = Math.PI / 2
    disc.position.z = 0.46 - s * 0.15
    attachInkOutline(disc, 20)
    lpcRotor.add(disc)
    tagPart(parts, "hpc-spool", disc)
  }

  const hpcRotor = new THREE.Group()
  compressorGroup.add(hpcRotor)
  parts.contraRotorsZ.push(hpcRotor)
  for (let s = 0; s < 6; s++) {
    const r = 0.47 - s * 0.022
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.07, 24), pal.lavender)
    disc.rotation.x = Math.PI / 2
    disc.position.z = -0.02 - s * 0.11
    attachInkOutline(disc, 20)
    hpcRotor.add(disc)
    tagPart(parts, "hpc-spool", disc)
  }

  // --- 6. TAPS III ANNULAR COMBUSTOR + FUEL NOZZLES + LIVE FLAME RING ---
  const combustorGroup = new THREE.Group()
  combustorGroup.position.z = -0.88
  root.add(combustorGroup)

  const combLiner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.54, 0.54, 0.38, 28, 1, true, 0.3, Math.PI * 1.45),
    pal.terracotta
  )
  combLiner.rotation.x = Math.PI / 2
  attachInkOutline(combLiner, 20)
  combustorGroup.add(combLiner)
  tagPart(parts, "combustor", combLiner)

  for (let n = 0; n < 12; n++) {
    const na = (n / 12) * Math.PI * 2
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.016, 0.12, 8), pal.amber)
    nozzle.position.set(Math.cos(na) * 0.52, Math.sin(na) * 0.52, 0.14)
    nozzle.rotation.z = na - Math.PI / 2
    attachInkOutline(nozzle, 18)
    combustorGroup.add(nozzle)
    tagPart(parts, "combustor", nozzle)
  }

  const flameRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.085, 14, 32), pal.flameCore)
  combustorGroup.add(flameRing)
  parts.flameRings.push(flameRing)

  parts.explodables.push({
    mesh: combustorGroup,
    basePos: combustorGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, -0.55),
  })

  // --- 7. HPT + LPT TURBINES ---
  const turbineGroup = new THREE.Group()
  root.add(turbineGroup)

  const hptRotor = new THREE.Group()
  turbineGroup.add(hptRotor)
  parts.contraRotorsZ.push(hptRotor)
  for (let t = 0; t < 2; t++) {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.46 + t * 0.04, 0.46 + t * 0.04, 0.08, 24), pal.copper)
    disc.rotation.x = Math.PI / 2
    disc.position.z = -1.18 - t * 0.13
    attachInkOutline(disc, 20)
    hptRotor.add(disc)
    tagPart(parts, "hpt-nozzle", disc)
  }

  const lptRotor = new THREE.Group()
  turbineGroup.add(lptRotor)
  parts.rotorsZ.push(lptRotor)
  for (let t = 0; t < 4; t++) {
    const r = 0.54 + t * 0.045
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.075, 24), pal.amber)
    disc.rotation.x = Math.PI / 2
    disc.position.z = -1.46 - t * 0.13
    attachInkOutline(disc, 20)
    lptRotor.add(disc)
    tagPart(parts, "hpt-nozzle", disc)
  }

  parts.explodables.push({
    mesh: turbineGroup,
    basePos: turbineGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, -1.15),
  })

  // --- 8. EXHAUST NOZZLE & TAIL PLUG ---
  const exhaustGroup = new THREE.Group()
  exhaustGroup.position.z = -2.18
  root.add(exhaustGroup)

  const nozzleCone = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.78, 0.52, 28, 1, true), pal.slate)
  nozzleCone.rotation.x = Math.PI / 2
  attachInkOutline(nozzleCone, 20)
  exhaustGroup.add(nozzleCone)

  const tailPlug = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.84, 24), pal.silver)
  tailPlug.rotation.x = -Math.PI / 2
  tailPlug.position.z = -0.34
  attachInkOutline(tailPlug, 20)
  exhaustGroup.add(tailPlug)

  parts.explodables.push({
    mesh: exhaustGroup,
    basePos: exhaustGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, -1.75),
  })

  // --- 9. FLUID SILKY AERODYNAMIC WIND WAVE RIBBONS (Bypass + Core Jet) ---
  buildFluidWindWaves(root, parts, {
    count: 6,
    length: 3.6,
    width: 0.14,
    colorHex: 0x5ca4e6,
    opacity: 0.55,
    origin: new THREE.Vector3(0, 0.0, 0.15),
    spread: new THREE.Vector3(1.9, 1.5, 0),
    directionAxis: "z",
    waveAxis: "y",
    amplitude: 0.06,
    wavelength: 2.2,
    speed: 6.5,
  })
  buildFluidWindWaves(root, parts, {
    count: 4,
    length: 2.2,
    width: 0.16,
    colorHex: 0xec6f3a,
    opacity: 0.65,
    origin: new THREE.Vector3(0, 0, -2.55),
    spread: new THREE.Vector3(0.55, 0.55, 0),
    directionAxis: "z",
    waveAxis: "y",
    amplitude: 0.08,
    wavelength: 3.1,
    speed: 9.0,
  })

  // --- 10. CATASTROPHIC FAILURE VFX (Combustor/Containment Fire + Smoke + Sparks) ---
  attachFailureVfx(scene, parts, new THREE.Vector3(0, 0.65, 0.35))
}
