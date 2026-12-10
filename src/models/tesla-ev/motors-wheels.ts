import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * Tesla Dual-Motor AWD Drive Units (Front Induction + Rear Permanent-Magnet + SiC Inverters),
 * 4 Helical Coilover Suspensions, Ventilated Brake Discs + Red Calipers & 4 Spinning Aero Wheels
 */
export function buildTeslaMotorsAndWheels(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. FRONT & REAR DUAL-MOTOR DRIVE UNITS + SILICON-CARBIDE (SiC) INVERTERS
  const motorsGroup = new THREE.Group()
  motorsGroup.position.set(0, -0.26, 0)
  root.add(motorsGroup)

  for (const [idx, xAxle] of [-1.42, 1.42].entries()) {
    const unit = new THREE.Group()
    unit.position.set(xAxle, 0, 0)
    motorsGroup.add(unit)

    // Electric Motor Cylindrical Stator Housing + Copper End-Windings
    const motorCan = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.62, 22), pal.copper)
    motorCan.rotation.x = Math.PI / 2
    attachInkOutline(motorCan, 20)
    unit.add(motorCan)

    // Finned Aluminum SiC Inverter Housing Mounted on Top of Drive Unit
    const inverter = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.56), pal.silver)
    inverter.position.y = 0.25
    attachInkOutline(inverter, 18)
    unit.add(inverter)

    for (let f = 0; f < 5; f++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.04, 0.025), pal.slate)
      fin.position.set(0, 0.34, -0.20 + f * 0.10)
      unit.add(fin)
    }

    // Single-Speed Helical Reduction Gearbox + Left/Right Half-Shafts
    const gearbox = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.22, 18), pal.slate)
    gearbox.rotation.x = Math.PI / 2
    gearbox.position.set(0, -0.02, 0.38)
    attachInkOutline(gearbox, 18)
    unit.add(gearbox)

    const axleShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 1.72, 12), pal.steel)
    axleShaft.rotation.x = Math.PI / 2
    unit.add(axleShaft)

    tagPart(parts, idx === 0 ? "rear-drive-unit" : "front-drive-unit", unit)
  }

  parts.explodables.push({
    mesh: motorsGroup,
    basePos: motorsGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.18, 0),
  })

  // 2. FOUR SPINNING 5-SPOKE AERO WHEELS + BRAKE DISCS + RED CALIPERS + COILOVER SPRINGS
  const wheelCoords: [number, number][] = [
    [-1.42, 0.94],
    [-1.42, -0.94],
    [1.42, 0.94],
    [1.42, -0.94],
  ]

  for (const [wx, wz] of wheelCoords) {
    const signZ = wz > 0 ? 1 : -1
    const cornerGroup = new THREE.Group()
    cornerGroup.position.set(wx, -0.26, wz)
    root.add(cornerGroup)

    // Ventilated Brake Rotor + Red Performance Brake Caliper (Stationary on knuckle)
    const rotorDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.045, 22), pal.silver)
    rotorDisc.rotation.x = Math.PI / 2
    rotorDisc.position.z = -signZ * 0.12
    attachInkOutline(rotorDisc, 20)
    cornerGroup.add(rotorDisc)

    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.10), pal.terracotta)
    caliper.position.set(-0.18, 0.06, -signZ * 0.12)
    attachInkOutline(caliper, 18)
    cornerGroup.add(caliper)

    // 5-Coil Helical Coilover Shock Absorber Spring Above Wheel Hub
    for (let c = 0; c < 5; c++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.015, 6, 12), pal.sandyOrange)
      coil.rotation.x = Math.PI / 2
      coil.position.set(0, 0.18 + c * 0.065, -signZ * 0.20)
      cornerGroup.add(coil)
    }

    // Spinning Tire + 5-Spoke Aero Alloy Rim (Rotates around Z!)
    const wheelSpin = new THREE.Group()
    cornerGroup.add(wheelSpin)
    parts.rotorsZ.push(wheelSpin)

    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.12, 16, 40), new THREE.MeshStandardMaterial({ color: 0x171b20, roughness: 0.86, metalness: 0.02 }))
    attachInkOutline(tire, 24)
    wheelSpin.add(tire)

    const rimBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.265, 0.265, 0.17, 32), new THREE.MeshStandardMaterial({ color: 0x899197, metalness: 0.82, roughness: 0.26 }))
    rimBarrel.rotation.x = Math.PI / 2
    wheelSpin.add(rimBarrel)

    // Ten short machined spokes sit between the hub and rim, avoiding the
    // oversized star shape of full-radius bars.
    const spokeMat = new THREE.MeshStandardMaterial({ color: 0xc2c6c8, metalness: 0.88, roughness: 0.22 })
    for (let s = 0; s < 10; s++) {
      const a = (s / 10) * Math.PI * 2
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.235, 0.026), spokeMat)
      spoke.rotation.z = a
      spoke.position.set(-Math.sin(a) * 0.14, Math.cos(a) * 0.14, signZ * 0.09)
      wheelSpin.add(spoke)
    }

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.03, 28), spokeMat)
    hub.rotation.x = Math.PI / 2
    hub.position.z = signZ * 0.102
    wheelSpin.add(hub)

    const centerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.034, 24), pal.slate)
    centerCap.rotation.x = Math.PI / 2
    centerCap.position.z = signZ * 0.106
    wheelSpin.add(centerCap)

    for (let lug = 0; lug < 5; lug++) {
      const a = (lug / 5) * Math.PI * 2
      const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.012, 8), pal.darkInk)
      nut.rotation.x = Math.PI / 2
      nut.position.set(Math.cos(a) * 0.064, Math.sin(a) * 0.064, signZ * 0.111)
      wheelSpin.add(nut)
    }

    tagPart(parts, "wheels-suspension", cornerGroup)
    parts.explodables.push({
      mesh: cornerGroup,
      basePos: cornerGroup.position.clone(),
      explodeDir: new THREE.Vector3(wx > 0 ? 0.35 : -0.35, -0.15, signZ * 0.85),
    })
  }
}
