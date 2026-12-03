import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { attachInkOutline, createLigneClairePalette, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"

/**
 * 9-Cylinder Aircraft Radial Engine — STRICT DISJOINT Z-LAYER STACK (ZERO COLLISIONS!):
 * z = -0.44 : Rear Induction Manifold Runners
 * z =  0.00 : Crankcase + Crankpin + Master Rod & 8 Articulated Rods (UNROTATED XY PIVOT!)
 * z = +0.36 : Planetary 4-Lobe Cam Ring (Reverse 1/8 speed, clearly in front of rod plane)
 * z = +0.46 : Pushrod Tubes (clearly outside cam ring & fins)
 */
export function buildRadialEngineModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const engineGroup = new THREE.Group()
  scene.add(engineGroup)

  // --- 1. CENTRAL ALUMINUM CRANKCASE (z in [-0.26, +0.26]) ---
  const crankcase = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.52, 32), pal.cream)
  crankcase.rotation.x = Math.PI / 2
  attachInkOutline(crankcase, 20)
  engineGroup.add(crankcase)
  tagPart(parts, "crankcase", crankcase)

  // 18 Perimeter Flange Fastener Studs (mounted in unrotated XY plane)
  for (let b = 0; b < 18; b++) {
    const ba = (b / 18) * Math.PI * 2
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.56, 6), pal.darkInk)
    bolt.rotation.x = Math.PI / 2
    bolt.position.set(Math.cos(ba) * 0.78, Math.sin(ba) * 0.78, 0)
    engineGroup.add(bolt)
  }

  // --- 2. UNROTATED CRANKSHAFT & MASTER/SLAVE ROD PIVOT (STRICTLY XY PLANE z = 0) ---
  const crankGroup = new THREE.Group()
  engineGroup.add(crankGroup)
  parts.rotorsZ.push(crankGroup)

  const crankShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.96, 24), pal.copper)
  crankShaft.rotation.x = Math.PI / 2
  attachInkOutline(crankShaft, 20)
  crankGroup.add(crankShaft)

  const crankPin = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.22, 18), pal.silver)
  crankPin.rotation.x = Math.PI / 2
  crankPin.position.set(0, 0.26, 0)
  attachInkOutline(crankPin, 16)
  crankGroup.add(crankPin)

  // Balanced Counterweights strictly inside crankcase cavity (z = ±0.16)
  for (const zOff of [-0.16, 0.16]) {
    const cw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.07, 20, 1, false, Math.PI * 0.74, Math.PI * 0.52),
      pal.sandyOrange
    )
    cw.rotation.x = Math.PI / 2
    cw.position.set(0, -0.10, zOff)
    attachInkOutline(cw, 18)
    crankGroup.add(cw)
    tagPart(parts, "master-rod", cw)
  }

  // Master Rod Hub Group — UNROTATED so radial rods stay strictly in XY plane z = 0!
  const masterRodGroup = new THREE.Group()
  masterRodGroup.position.set(0, 0.26, 0)
  crankGroup.add(masterRodGroup)

  const hubDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 24), pal.terracotta)
  hubDisc.rotation.x = Math.PI / 2
  attachInkOutline(hubDisc, 18)
  masterRodGroup.add(hubDisc)
  tagPart(parts, "master-rod", hubDisc)

  // Master Rod Stem pointing strictly along +Y in XY plane (Cylinder #1)
  const masterStem = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.72, 0.08), pal.terracotta)
  masterStem.position.set(0, 0.46, 0)
  attachInkOutline(masterStem, 14)
  masterRodGroup.add(masterStem)
  tagPart(parts, "master-rod", masterStem)

  // 8 Knuckle Pins + Articulated Slave Rods radiating strictly in XY plane (z = 0)
  for (let k = 1; k < 9; k++) {
    const ka = (k / 9) * Math.PI * 2 + Math.PI / 2
    const kp = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.15, 10), pal.silver)
    kp.rotation.x = Math.PI / 2
    kp.position.set(Math.cos(ka) * 0.21, Math.sin(ka) * 0.21, 0)
    attachInkOutline(kp, 16)
    masterRodGroup.add(kp)

    const slaveRod = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.64, 0.06), pal.skyBlue)
    slaveRod.position.set(Math.cos(ka) * 0.48, Math.sin(ka) * 0.48, 0)
    slaveRod.rotation.z = ka - Math.PI / 2
    attachInkOutline(slaveRod, 14)
    masterRodGroup.add(slaveRod)
    tagPart(parts, "articulated-rods", slaveRod)
  }

  parts.brokenTiltParts.push({
    obj: masterStem,
    baseRot: masterStem.rotation.clone(),
    brokenRot: new THREE.Euler(0, 0, 0.42),
  })

  // --- 3. PLANETARY 4-LOBE CAM RING (Disjoint Front Plane z = +0.34) ---
  const camRingGroup = new THREE.Group()
  camRingGroup.position.z = 0.34
  engineGroup.add(camRingGroup)
  parts.camRingsZ.push(camRingGroup)

  const camDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.07, 32), pal.sage)
  camDisc.rotation.x = Math.PI / 2
  attachInkOutline(camDisc, 18)
  camRingGroup.add(camDisc)
  tagPart(parts, "cam-ring", camDisc)

  for (let l = 0; l < 4; l++) {
    const la = (l / 4) * Math.PI * 2
    const lobe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.075), pal.copper)
    lobe.position.set(Math.cos(la) * 0.50, Math.sin(la) * 0.50, 0)
    lobe.rotation.z = la
    attachInkOutline(lobe, 14)
    camRingGroup.add(lobe)
    tagPart(parts, "cam-ring", lobe)
  }

  parts.explodables.push({
    mesh: camRingGroup,
    basePos: camRingGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, 0.65),
  })

  // --- 4. 9 STAR CYLINDERS (Barrels + Fins + Rockers + Springs + Pushrods at z=+0.44) ---
  for (let c = 0; c < 9; c++) {
    const angle = (c / 9) * Math.PI * 2
    const cylGroup = new THREE.Group()
    cylGroup.rotation.z = angle

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.96, 24), pal.skyBlue)
    barrel.position.y = 1.24
    attachInkOutline(barrel, 20)
    cylGroup.add(barrel)
    tagPart(parts, "cylinders", barrel)

    for (let f = 0; f < 6; f++) {
      const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.03, 24), pal.amber)
      fin.position.y = 0.92 + f * 0.12
      attachInkOutline(fin, 20)
      cylGroup.add(fin)
    }

    const headMat = new THREE.MeshLambertMaterial({ color: 0xd6c4ee })
    parts.materials.push(headMat)
    const headMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.28, 24), headMat)
    headMesh.position.y = 1.82
    attachInkOutline(headMesh, 20)
    cylGroup.add(headMesh)
    parts.cylinderHeads.push(headMesh)
    tagPart(parts, "cylinders", headMesh)

    // Overhead Rocker Box + Pivoting Rocker Arms + Valve Springs
    const rockerBox = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.14, 0.26), pal.cream)
    rockerBox.position.set(0, 2.02, 0.06)
    attachInkOutline(rockerBox, 16)
    cylGroup.add(rockerBox)

    const rockerIntake = new THREE.Group()
    rockerIntake.position.set(-0.08, 2.05, 0.06)
    rockerIntake.add(new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.045, 0.16), pal.darkInk))
    cylGroup.add(rockerIntake)

    const rockerExhaust = new THREE.Group()
    rockerExhaust.position.set(0.08, 2.05, 0.06)
    rockerExhaust.add(new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.045, 0.16), pal.darkInk))
    cylGroup.add(rockerExhaust)

    const springIntake = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.12, 10), pal.copper)
    springIntake.position.set(-0.08, 1.94, 0.0)
    cylGroup.add(springIntake)

    const springExhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.12, 10), pal.copper)
    springExhaust.position.set(0.08, 1.94, 0.0)
    cylGroup.add(springExhaust)

    parts.rockerArms.push({ rockerIntake, rockerExhaust, springIntake, springExhaust, cylIdx: c })

    // Dual Spark Plugs + Ignition Flash + Flame Kernel
    for (const side of [-1, 1]) {
      const plug = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.14, 8), pal.cream)
      plug.position.set(side * 0.27, 1.84, 0.16)
      plug.rotation.z = side * -0.5
      attachInkOutline(plug, 16)
      cylGroup.add(plug)
    }

    const sparkMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.07), pal.sparkGlow)
    sparkMesh.position.set(0, 1.84, 0.2)
    sparkMesh.visible = false
    cylGroup.add(sparkMesh)
    parts.sparkFlashes.push({ mesh: sparkMesh, cylIdx: c })

    const flameMesh = new THREE.Mesh(new THREE.SphereGeometry(0.20, 14, 14), pal.flameCore)
    flameMesh.position.set(0, 1.62, 0)
    flameMesh.visible = false
    cylGroup.add(flameMesh)
    parts.combustionKernels.push({ mesh: flameMesh, cylIdx: c })

    // Front Pushrod Tubes strictly in front clearance plane (z = +0.44, clear of fins & cam ring!)
    const prGeo = new THREE.CylinderGeometry(0.018, 0.018, 1.24, 8)
    for (const xOff of [-0.10, 0.10]) {
      const pr = new THREE.Mesh(prGeo, pal.darkInk)
      pr.position.set(xOff, 1.38, 0.44)
      cylGroup.add(pr)
    }

    // Rear Curved Induction Pipe strictly in rear plane (z in [-0.46, -0.22])
    const runner = buildCurvedConduit({
      points: [
        new THREE.Vector3(0, 0.65, -0.44),
        new THREE.Vector3(0.14, 1.22, -0.46),
        new THREE.Vector3(0, 1.78, -0.26),
      ],
      radius: 0.038,
      material: pal.copper,
    })
    cylGroup.add(runner)

    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.28, 18), pal.teal)
    piston.position.y = 1.16
    attachInkOutline(piston, 20)
    cylGroup.add(piston)

    engineGroup.add(cylGroup)
    parts.pistons.push({
      mesh: piston,
      angleOffset: (c * Math.PI * 4) / 9,
      basePos: piston.position.clone(),
      cylIdx: c,
    })
    parts.explodables.push({
      mesh: cylGroup,
      basePos: cylGroup.position.clone(),
      explodeDir: new THREE.Vector3(Math.cos(angle + Math.PI / 2) * 0.72, Math.sin(angle + Math.PI / 2) * 0.72, 0),
    })
  }

  attachFailureVfx(scene, parts, new THREE.Vector3(0.85, 0.95, 0.25))
}
