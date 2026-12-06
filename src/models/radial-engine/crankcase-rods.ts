import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * Radial Engine Crankcase, Supercharger Scroll, Master/Slave Rod Assembly & Planetary Cam Ring
 * STRICT DISJOINT Z-LAYERS (Zero Collisions!):
 *   z = -0.36 : Rear Supercharger Diffuser Scroll
 *   z =  0.00 : Crankcase, Crankpin, H-Beam Master Rod & 8 Articulated Slave Rods (UNROTATED XY!)
 *   z = +0.29 : Braided Ignition Harness Conduit Ring
 *   z = +0.35 : Reverse-Rotating 4-Lobe Planetary Cam Ring (1/8 Crank Speed)
 */
export function buildRadialCrankcaseAndRods(
  engineGroup: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. TWO-PIECE CAST ALUMINUM CRANKCASE + REAR SUPERCHARGER SCROLL + IGNITION HARNESS RING
  const crankcase = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.50, 32), pal.cream)
  crankcase.rotation.x = Math.PI / 2
  attachInkOutline(crankcase, 20)
  engineGroup.add(crankcase)
  tagPart(parts, "crankcase", crankcase)

  // Rear Supercharger Volute Scroll Housing (z = -0.36)
  const supercharger = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, 0.24, 28), pal.silver)
  supercharger.rotation.x = Math.PI / 2
  supercharger.position.z = -0.36
  attachInkOutline(supercharger, 20)
  engineGroup.add(supercharger)
  tagPart(parts, "crankcase", supercharger)

  // 18 Perimeter Crankcase Split-Line Hex Fastener Studs
  for (let b = 0; b < 18; b++) {
    const ba = (b / 18) * Math.PI * 2
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.56, 6), pal.darkInk)
    bolt.rotation.x = Math.PI / 2
    bolt.position.set(Math.cos(ba) * 0.78, Math.sin(ba) * 0.78, 0)
    engineGroup.add(bolt)
  }

  // Front Circular Shielded Ignition Harness Ring (z = +0.29)
  const harnessRing = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.024, 8, 36), pal.amber)
  harnessRing.position.z = 0.29
  attachInkOutline(harnessRing, 18)
  engineGroup.add(harnessRing)

  // 2. UNROTATED CRANKSHAFT, COUNTERWEIGHTS & MASTER/SLAVE ROD PIVOT (STRICTLY XY z = 0)
  const crankGroup = new THREE.Group()
  engineGroup.add(crankGroup)
  parts.rotorsZ.push(crankGroup)

  const crankShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 1.05, 24), pal.copper)
  crankShaft.rotation.x = Math.PI / 2
  attachInkOutline(crankShaft, 20)
  crankGroup.add(crankShaft)

  // Front Splined Propeller Shaft Nose Collar
  const propSpline = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.26, 12), pal.steel)
  propSpline.rotation.x = Math.PI / 2
  propSpline.position.z = 0.62
  attachInkOutline(propSpline, 18)
  crankGroup.add(propSpline)

  const crankPin = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.22, 18), pal.silver)
  crankPin.rotation.x = Math.PI / 2
  crankPin.position.set(0, 0.14, 0)
  attachInkOutline(crankPin, 16)
  crankGroup.add(crankPin)

  // Twin Forged Bronze/Steel Counterweights inside crankcase cavity (z = ±0.16)
  for (const zOff of [-0.16, 0.16]) {
    const cw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.46, 0.07, 20, 1, false, Math.PI * 0.74, Math.PI * 0.52),
      pal.sandyOrange
    )
    cw.rotation.x = Math.PI / 2
    cw.position.set(0, -0.06, zOff)
    attachInkOutline(cw, 18)
    crankGroup.add(cw)
    tagPart(parts, "master-rod", cw)
  }

  // Master Rod Hub Group — Counter-rotates to stay upright in XY plane while orbiting crankpin!
  const masterRodGroup = new THREE.Group()
  masterRodGroup.position.set(0, 0.14, 0)
  crankGroup.add(masterRodGroup)
  parts.orbitingUprightZ.push(masterRodGroup)

  const hubDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 24), pal.terracotta)
  hubDisc.rotation.x = Math.PI / 2
  attachInkOutline(hubDisc, 18)
  masterRodGroup.add(hubDisc)
  tagPart(parts, "master-rod", hubDisc)

  // H-Beam Master Rod Stem with Dual Flanges pointing along +Y (Cylinder #1)
  const masterStem = new THREE.Group()
  masterStem.position.set(0, 0.46, 0)
  masterRodGroup.add(masterStem)

  const stemWeb = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.72, 0.042), pal.terracotta)
  attachInkOutline(stemWeb, 16)
  masterStem.add(stemWeb)
  for (const xFlange of [-0.046, 0.046]) {
    const flange = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.72, 0.086), pal.terracotta)
    flange.position.x = xFlange
    masterStem.add(flange)
  }
  tagPart(parts, "master-rod", masterStem)

  // 8 Knuckle Pins + Retaining Plates + H-Beam Articulated Slave Rods strictly in XY plane (z = 0)
  for (let k = 1; k < 9; k++) {
    const ka = (k / 9) * Math.PI * 2 + Math.PI / 2
    const kp = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.16, 10), pal.silver)
    kp.rotation.x = Math.PI / 2
    kp.position.set(Math.cos(ka) * 0.21, Math.sin(ka) * 0.21, 0)
    attachInkOutline(kp, 16)
    masterRodGroup.add(kp)

    const slaveRod = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.64, 0.056), pal.skyBlue)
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

  // 3. PLANETARY 4-LOBE DUAL-TRACK CAM RING (Disjoint Front Plane z = +0.35)
  const camRingGroup = new THREE.Group()
  camRingGroup.position.z = 0.35
  engineGroup.add(camRingGroup)
  parts.camRingsZ.push(camRingGroup)

  const camDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.075, 32), pal.sage)
  camDisc.rotation.x = Math.PI / 2
  attachInkOutline(camDisc, 18)
  camRingGroup.add(camDisc)

  // Inner epicyclic gear teeth ring
  const innerGear = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.028, 8, 24), pal.steel)
  camRingGroup.add(innerGear)

  for (let l = 0; l < 4; l++) {
    const la = (l / 4) * Math.PI * 2
    const lobe = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 0.08), pal.copper)
    lobe.position.set(Math.cos(la) * 0.50, Math.sin(la) * 0.50, 0)
    lobe.rotation.z = la
    attachInkOutline(lobe, 14)
    camRingGroup.add(lobe)
  }
  tagPart(parts, "cam-ring", camRingGroup)

  parts.explodables.push({
    mesh: camRingGroup,
    basePos: camRingGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, 1.05),
  })
}
