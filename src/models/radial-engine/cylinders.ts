import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"

/**
 * Builds a multi-coil helical valve spring stack (5 stacked torus coils)
 */
function buildCoiledValveSpring(mat: THREE.Material): THREE.Group {
  const springGroup = new THREE.Group()
  const coilGeo = new THREE.TorusGeometry(0.036, 0.009, 6, 12)
  for (let i = 0; i < 5; i++) {
    const coil = new THREE.Mesh(coilGeo, mat)
    coil.rotation.x = Math.PI / 2
    coil.position.y = -0.044 + i * 0.022
    springGroup.add(coil)
  }
  return springGroup
}

/**
 * 9 Radially Arrayed Air-Cooled Star Cylinders Sub-Assembly:
 *   - 9 dense radial cooling fins per steel barrel + hemispherical finned head
 *   - 3-ring forged piston (compression & oil rings) reciprocating along local +Y
 *   - Bolted rocker box, pivoting intake/exhaust rockers & true coiled valve springs
 *   - Dual ceramic spark plugs, ignition flash, volumetric flame kernel
 *   - Front chrome pushrod tubes (z = +0.44) & rear curved copper induction pipes (z = -0.44)
 */
export function buildRadialCylinders(
  engineGroup: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  const finGeo = new THREE.CylinderGeometry(0.40, 0.40, 0.022, 24)
  const headFinGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.018, 22)
  const prGeo = new THREE.CylinderGeometry(0.017, 0.017, 1.24, 8)
  const glandGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.06, 8)
  const ringGeo = new THREE.TorusGeometry(0.264, 0.008, 6, 20)

  for (let c = 0; c < 9; c++) {
    const angle = (c / 9) * Math.PI * 2
    const cylGroup = new THREE.Group()
    cylGroup.rotation.z = angle

    // 1. Finned Steel Cylinder Barrel (9 thin closely-spaced cooling fins)
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.96, 24), pal.skyBlue)
    barrel.position.y = 1.24
    attachInkOutline(barrel, 20)
    cylGroup.add(barrel)

    for (let f = 0; f < 9; f++) {
      const fin = new THREE.Mesh(finGeo, pal.amber)
      fin.position.y = 0.86 + f * 0.092
      attachInkOutline(fin, 22)
      cylGroup.add(fin)
    }

    // 2. Hemispherical Cast-Aluminum Combustion Head + Upper Head Fins
    const headMat = new THREE.MeshLambertMaterial({ color: 0xd6c4ee, side: THREE.DoubleSide })
    parts.materials.push(headMat)
    const headMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.28, 24), headMat)
    headMesh.position.y = 1.82
    attachInkOutline(headMesh, 20)
    cylGroup.add(headMesh)
    parts.cylinderHeads.push(headMesh)

    for (let hf = 0; hf < 3; hf++) {
      const hFin = new THREE.Mesh(headFinGeo, pal.silver)
      hFin.position.y = 1.73 + hf * 0.085
      cylGroup.add(hFin)
    }

    // 3. Bolted Overhead Rocker Box + Pivoting Rocker Arms + Coiled Valve Springs
    const rockerBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.26), pal.cream)
    rockerBox.position.set(0, 2.02, 0.06)
    attachInkOutline(rockerBox, 16)
    cylGroup.add(rockerBox)

    for (const bx of [-0.12, 0.12]) {
      for (const bz of [-0.02, 0.14]) {
        const capBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.03, 6), pal.darkInk)
        capBolt.position.set(bx, 2.10, bz)
        cylGroup.add(capBolt)
      }
    }

    const rockerIntake = new THREE.Group()
    rockerIntake.position.set(-0.08, 2.05, 0.06)
    rockerIntake.add(new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.045, 0.16), pal.darkInk))
    cylGroup.add(rockerIntake)

    const rockerExhaust = new THREE.Group()
    rockerExhaust.position.set(0.08, 2.05, 0.06)
    rockerExhaust.add(new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.045, 0.16), pal.darkInk))
    cylGroup.add(rockerExhaust)

    const springIntake = buildCoiledValveSpring(pal.copper)
    springIntake.position.set(-0.08, 1.94, 0.0)
    cylGroup.add(springIntake)

    const springExhaust = buildCoiledValveSpring(pal.copper)
    springExhaust.position.set(0.08, 1.94, 0.0)
    cylGroup.add(springExhaust)

    parts.rockerArms.push({
      rockerIntake,
      rockerExhaust,
      springIntake: springIntake as unknown as THREE.Mesh,
      springExhaust: springExhaust as unknown as THREE.Mesh,
      cylIdx: c,
    })

    // 4. Dual Ribbed Ceramic Spark Plugs + Ignition Flash + Flame Kernel
    for (const side of [-1, 1]) {
      const plugHex = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.05, 6), pal.steel)
      plugHex.position.set(side * 0.25, 1.82, 0.15)
      plugHex.rotation.z = side * -0.5
      cylGroup.add(plugHex)

      const plugCeramic = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.11, 8), pal.whiteShell)
      plugCeramic.position.set(side * 0.29, 1.86, 0.16)
      plugCeramic.rotation.z = side * -0.5
      attachInkOutline(plugCeramic, 16)
      cylGroup.add(plugCeramic)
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

    // 5. Front Pushrod Tubes + Rubber Gland Seals (Strictly z = +0.44, clear of fins & cam ring!)
    for (const xOff of [-0.10, 0.10]) {
      const pr = new THREE.Mesh(prGeo, pal.darkInk)
      pr.position.set(xOff, 1.38, 0.44)
      cylGroup.add(pr)

      for (const yGland of [0.80, 1.94]) {
        const gland = new THREE.Mesh(glandGeo, pal.copper)
        gland.position.set(xOff, yGland, 0.44)
        cylGroup.add(gland)
      }
    }

    // 6. Rear Curved Induction Pipe (Strictly rear plane z in [-0.46, -0.26])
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

    // 7. 3-Ring Forged Aluminum Piston Assembly
    const pistonGroup = new THREE.Group()
    pistonGroup.position.y = 1.16
    cylGroup.add(pistonGroup)

    const pistonBody = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.28, 18), pal.teal)
    attachInkOutline(pistonBody, 20)
    pistonGroup.add(pistonBody)

    for (const yRing of [0.09, 0.05, 0.01]) {
      const pRing = new THREE.Mesh(ringGeo, pal.darkInk)
      pRing.rotation.x = Math.PI / 2
      pRing.position.y = yRing
      pistonGroup.add(pRing)
    }

    parts.pistons.push({
      mesh: pistonGroup,
      basePos: pistonGroup.position.clone(),
      angleOffset: (c * Math.PI * 2) / 9,
      cylIdx: c,
    })

    // The gudgeon pin crosses the piston normal to its travel axis.
    const wristPin = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.58, 12), pal.steel)
    wristPin.rotation.x = Math.PI / 2
    attachInkOutline(wristPin, 14)
    pistonGroup.add(wristPin)

    const masterRodGroup = parts.masterRodGroup
    if (masterRodGroup) {
      const directionAngle = Math.PI / 2 + angle
      const pivot = c === 0
        ? new THREE.Vector3(0, 0, 0)
        : new THREE.Vector3(
            Math.cos(directionAngle) * 0.21,
            Math.sin(directionAngle) * 0.21,
            0
          )
      const link = new THREE.Group()
      masterRodGroup.add(link)

      if (c === 0) {
        const web = new THREE.Mesh(new THREE.BoxGeometry(0.085, 1, 0.042), pal.terracotta)
        attachInkOutline(web, 16)
        web.position.y = 0.5
        link.add(web)
        for (const xFlange of [-0.046, 0.046]) {
          const flange = new THREE.Mesh(new THREE.BoxGeometry(0.022, 1, 0.086), pal.terracotta)
          flange.position.set(xFlange, 0.5, 0)
          link.add(flange)
        }
        tagPart(parts, "master-rod", link)
        parts.brokenTiltParts.push({
          obj: link,
          baseRot: link.rotation.clone(),
          brokenRot: new THREE.Euler(0, 0, 0.42),
        })
      } else {
        const web = new THREE.Mesh(new THREE.BoxGeometry(0.062, 1, 0.056), pal.skyBlue)
        attachInkOutline(web, 14)
        web.position.y = 0.5
        link.add(web)
        tagPart(parts, "articulated-rods", link)
      }

      parts.connectingRods.push({ mesh: link, piston: pistonGroup, pivot })
    }

    tagPart(parts, "cylinders", cylGroup)
    engineGroup.add(cylGroup)
    parts.explodables.push({
      mesh: cylGroup,
      basePos: new THREE.Vector3(0, 0, 0),
      explodeDir: new THREE.Vector3(-Math.sin(angle) * 1.45, Math.cos(angle) * 1.45, 0),
    })
  }
}
