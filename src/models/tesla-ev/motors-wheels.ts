import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * Performance-SUV AWD Drivetrain:
 *   - Central Carbon-Fiber Torque Tube / Driveshaft
 *   - Rear 8-Speed F1 Dual-Clutch Transaxle (49:51 Weight Balance!)
 *   - Front 2-Speed PTU (Power Transfer Unit)
 *   - 4x 48V Multimatic Active Suspension Coilovers, Drilled Carbon-Ceramic Rotors,
 *     Six-Piston Performance Calipers & 22"/23" 5-Spoke Forged Wheels
 */
export function buildTeslaMotorsAndWheels(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  const brakeAccentMat = new THREE.MeshLambertMaterial({ color: 0xec8b53, side: THREE.DoubleSide })
  parts.materials.push(brakeAccentMat)

  // 1. CENTRAL CARBON TORQUE TUBE + REAR 8-SPEED DCT TRANSAXLE + FRONT 2-SPEED PTU
  const drivetrainGroup = new THREE.Group()
  root.add(drivetrainGroup)

  // Multi-layer torque tube, splined prop shaft and bearing details between
  // the V12 flywheel and rear transaxle.
  const shaftGroup = new THREE.Group()
  drivetrainGroup.add(shaftGroup)
  const torqueTube = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 2.28, 24), pal.darkInk)
  torqueTube.rotation.z = Math.PI / 2
  torqueTube.position.set(-0.23, -0.26, 0)
  attachInkOutline(torqueTube, 18)
  shaftGroup.add(torqueTube)

  const propShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 2.48, 16), pal.steel)
  propShaft.rotation.z = Math.PI / 2
  propShaft.position.set(-0.23, -0.26, 0)
  shaftGroup.add(propShaft)

  for (const x of [-1.28, -0.88, -0.48, -0.08, 0.32, 0.72, 0.90]) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.069, 0.008, 8, 24), pal.steel)
    rib.rotation.y = Math.PI / 2
    rib.position.set(x, -0.26, 0)
    shaftGroup.add(rib)
  }

  for (const x of [-1.38, 0.92]) {
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.045, 20), pal.silver)
    flange.rotation.z = Math.PI / 2
    flange.position.set(x, -0.26, 0)
    attachInkOutline(flange, 16)
    shaftGroup.add(flange)
    for (let bolt = 0; bolt < 6; bolt++) {
      const angle = (bolt / 6) * Math.PI * 2
      const fastener = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), pal.darkInk)
      fastener.position.set(x, -0.26 + Math.cos(angle) * 0.075, Math.sin(angle) * 0.075)
      shaftGroup.add(fastener)
    }
  }

  const centerBearing = new THREE.Mesh(new THREE.TorusGeometry(0.086, 0.018, 10, 24), pal.silver)
  centerBearing.rotation.y = Math.PI / 2
  centerBearing.position.set(-0.18, -0.26, 0)
  shaftGroup.add(centerBearing)

  // Low-profile aluminum center-bearing cross-brace seated flush inside the central tunnel (never protrudes below floor)
  const bearingMount = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.036, 0.34), pal.silver)
  bearingMount.position.set(-0.18, -0.342, 0)
  attachInkOutline(bearingMount, 16)
  shaftGroup.add(bearingMount)
  for (const side of [-1, 1]) {
    const saddleLeg = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.07, 0.028), pal.slate)
    saddleLeg.position.set(-0.18, -0.305, side * 0.088)
    shaftGroup.add(saddleLeg)
  }
  tagPart(parts, "drive-shaft", shaftGroup)

  // Rear 8-Speed Magna F1 Dual-Clutch Transaxle + Electronic E-Diff3
  const rearUnit = new THREE.Group()
  rearUnit.position.set(-1.42, -0.26, 0)
  drivetrainGroup.add(rearUnit)

  const dctCase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.30, 0.48), pal.silver)
  attachInkOutline(dctCase, 18)
  rearUnit.add(dctCase)

  const upperCover = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.035, 0.38), pal.slate)
  upperCover.position.set(-0.015, 0.16, 0)
  attachInkOutline(upperCover, 16)
  rearUnit.add(upperCover)
  const lowerPan = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.045, 0.40), pal.darkInk)
  lowerPan.position.set(0, -0.165, 0)
  attachInkOutline(lowerPan, 16)
  rearUnit.add(lowerPan)

  // Cast ribs and a bolted service cover make the transaxle housing legible
  // from both sides without filling the open drivetrain around it.
  for (const side of [-1, 1]) {
    for (let rib = 0; rib < 5; rib++) {
      const web = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.22, 0.018), pal.steel)
      web.position.set(-0.22 + rib * 0.11, -0.005, side * 0.245)
      rearUnit.add(web)
    }
    const inspectionCover = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.018, 24), pal.silver)
    inspectionCover.rotation.x = Math.PI / 2
    inspectionCover.position.set(0.03, 0.015, side * 0.255)
    attachInkOutline(inspectionCover, 16)
    rearUnit.add(inspectionCover)
    for (let bolt = 0; bolt < 8; bolt++) {
      const angle = bolt * Math.PI / 4
      const boltHead = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.014, 6), pal.darkInk)
      boltHead.rotation.x = Math.PI / 2
      boltHead.position.set(0.03 + Math.cos(angle) * 0.085, 0.015 + Math.sin(angle) * 0.085, side * 0.268)
      rearUnit.add(boltHead)
    }
  }

  for (const x of [-0.24, 0.20]) {
    for (const z of [-0.16, 0.16]) {
      const fastener = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 6), pal.darkInk)
      fastener.position.set(x, 0.183, z)
      rearUnit.add(fastener)
    }
  }

  const mechatronicPlug = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.045, 0.07), pal.darkInk)
  mechatronicPlug.position.set(-0.18, 0.205, 0.09)
  rearUnit.add(mechatronicPlug)
  const plugLock = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.014, 0.074), pal.terracotta)
  plugLock.position.set(-0.18, 0.233, 0.09)
  rearUnit.add(plugLock)

  const eDiff = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.56, 18), pal.slate)
  eDiff.rotation.x = Math.PI / 2
  attachInkOutline(eDiff, 18)
  rearUnit.add(eDiff)

  for (const side of [-1, 1]) {
    const outputSeal = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.014, 8, 20), pal.darkInk)
    outputSeal.position.z = side * 0.29
    rearUnit.add(outputSeal)
    const outputFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.045, 16), pal.steel)
    outputFlange.rotation.x = Math.PI / 2
    outputFlange.position.z = side * 0.31
    rearUnit.add(outputFlange)

    // Ribbed rubber inner & outer CV joint boots on the rear half-shafts
    for (const [zBoot, rBoot] of [[side * 0.36, 0.062], [side * 0.74, 0.056]] as const) {
      const boot = new THREE.Mesh(new THREE.CylinderGeometry(rBoot * 0.72, rBoot, 0.11, 12), pal.darkInk)
      boot.rotation.x = Math.PI / 2
      boot.position.z = zBoot
      rearUnit.add(boot)
    }
  }

  // Tapered ribbed DCT clutch bellhousing nose, hydraulic shift-fork solenoids & external oil cooler
  const bellhousing = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 0.24, 18), pal.silver)
  bellhousing.rotation.z = Math.PI / 2
  bellhousing.position.set(0.38, 0, 0)
  attachInkOutline(bellhousing, 18)
  rearUnit.add(bellhousing)

  for (let sol = 0; sol < 3; sol++) {
    const solenoid = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.085, 10), pal.copper)
    solenoid.position.set(-0.08 + sol * 0.08, 0.21, -0.10)
    attachInkOutline(solenoid, 14)
    rearUnit.add(solenoid)
  }

  const dctCooler = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.12), pal.steel)
  dctCooler.position.set(0.14, 0.21, 0.08)
  attachInkOutline(dctCooler, 16)
  rearUnit.add(dctCooler)

  const rearAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.72, 12), pal.steel)
  rearAxle.rotation.x = Math.PI / 2
  rearUnit.add(rearAxle)
  tagPart(parts, "rear-drive-unit", rearUnit)

  // Front 2-Speed PTU (Power Transfer Unit) Bolted to Nose of V12 Crankshaft
  const frontUnit = new THREE.Group()
  frontUnit.position.set(1.40, -0.26, 0)
  drivetrainGroup.add(frontUnit)

  const ptuCase = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.44, 18), pal.copper)
  ptuCase.rotation.x = Math.PI / 2
  attachInkOutline(ptuCase, 18)
  frontUnit.add(ptuCase)
  for (const z of [-0.19, -0.13, 0.13, 0.19]) {
    const drumRib = new THREE.Mesh(new THREE.TorusGeometry(0.148, 0.009, 8, 20), pal.silver)
    drumRib.position.z = z
    frontUnit.add(drumRib)
  }

  const ptuClutch = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.16, 0.30), pal.silver)
  ptuClutch.position.set(0.31, 0.025, 0)
  attachInkOutline(ptuClutch, 18)
  frontUnit.add(ptuClutch)

  // Twin electro-hydraulic wet-clutch actuator solenoids & cooling fins on PTU clutch pack
  for (const signZ of [-1, 1]) {
    const ptuSolenoid = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.09, 10), pal.teal)
    ptuSolenoid.position.set(0.31, 0.145, signZ * 0.08)
    attachInkOutline(ptuSolenoid, 14)
    frontUnit.add(ptuSolenoid)
  }
  for (let fin = -2; fin <= 2; fin++) {
    const ptuFin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.014, 0.315), pal.steel)
    ptuFin.position.set(0.31, 0.025 + fin * 0.026, 0)
    frontUnit.add(ptuFin)
  }

  const ptuMount = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.075, 0.22), pal.steel)
  ptuMount.position.set(0.17, 0.015, 0)
  frontUnit.add(ptuMount)

  const ptuCover = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.025, 20), pal.steel)
  ptuCover.rotation.x = Math.PI / 2
  ptuCover.position.set(0, 0, 0.225)
  attachInkOutline(ptuCover, 16)
  frontUnit.add(ptuCover)
  for (let bolt = 0; bolt < 8; bolt++) {
    const angle = bolt * Math.PI / 4
    const boltHead = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.012, 6), pal.darkInk)
    boltHead.rotation.x = Math.PI / 2
    boltHead.position.set(Math.cos(angle) * 0.083, Math.sin(angle) * 0.083, 0.242)
    frontUnit.add(boltHead)
  }

  // Short differential output, then separate plunging half-shafts to each
  // front wheel. Their CV joints and axle stubs meet the wheel hubs.
  const frontDiffOutput = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.48, 14), pal.steel)
  frontDiffOutput.rotation.x = Math.PI / 2
  frontUnit.add(frontDiffOutput)
  for (const side of [-1, 1]) {
    const innerY = -0.015
    const outerY = -0.08
    const halfShaftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.02, innerY, side * 0.20),
      new THREE.Vector3(0.02, -0.035, side * 0.38),
      new THREE.Vector3(0, -0.065, side * 0.62),
      new THREE.Vector3(0, outerY, side * 0.84),
    ])
    frontUnit.add(new THREE.Mesh(new THREE.TubeGeometry(halfShaftCurve, 20, 0.025, 10, false), pal.steel))

    for (const [z, y, radius] of [[side * 0.27, innerY, 0.058], [side * 0.79, outerY, 0.052]] as const) {
      const boot = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.74, radius, 0.10, 12, 1, true), pal.darkInk)
      boot.rotation.x = Math.PI / 2
      boot.position.set(0, y, z)
      frontUnit.add(boot)
      for (const edge of [-1, 1]) {
        const clamp = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.82, 0.006, 6, 16), pal.silver)
        clamp.position.set(0, y, z + side * edge * 0.043)
        frontUnit.add(clamp)
      }
    }

    const hubStub = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.13, 12), pal.silver)
    hubStub.rotation.x = Math.PI / 2
    hubStub.position.set(0, outerY, side * 0.87)
    frontUnit.add(hubStub)
    const hubFlange = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.035, 16), pal.steel)
    hubFlange.rotation.x = Math.PI / 2
    hubFlange.position.set(0, outerY, side * 0.89)
    frontUnit.add(hubFlange)
    for (let bolt = 0; bolt < 6; bolt++) {
      const angle = bolt * Math.PI / 3
      const flangeBolt = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), pal.darkInk)
      flangeBolt.position.set(Math.cos(angle) * 0.06, outerY + Math.sin(angle) * 0.06, side * 0.91)
      frontUnit.add(flangeBolt)
    }
  }
  tagPart(parts, "front-drive-unit", frontUnit)

  parts.explodables.push({
    mesh: drivetrainGroup,
    basePos: drivetrainGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.22, 0),
  })

  // 2. Four corners: active suspension, performance calipers and forged wheels
  const wheelSpecs: [number, number, number][] = [
    [1.40, -0.86, 0.365],
    [1.40, 0.86, 0.365],
    [-1.42, -0.86, 0.385],
    [-1.42, 0.86, 0.385],
  ]

  for (const [wx, wz, wheelR] of wheelSpecs) {
    const signZ = wz > 0 ? 1 : -1
    const cornerGroup = new THREE.Group()
    cornerGroup.position.set(wx, -0.34, wz)
    root.add(cornerGroup)

    // Upper & Lower Triangulated Forged-Aluminum Double-Wishbone A-Arms + Steering Knuckle Upright
    for (const yArm of [-0.09, 0.14]) {
      for (const leg of [-1, 1]) {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.36, 8), pal.silver)
        strut.rotation.x = Math.PI / 2
        strut.rotation.z = leg * 0.38
        strut.position.set(leg * 0.068, yArm, -signZ * 0.23)
        attachInkOutline(strut, 16)
        cornerGroup.add(strut)
      }
      const ballJoint = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), pal.darkInk)
      ballJoint.position.set(0, yArm, -signZ * 0.06)
      cornerGroup.add(ballJoint)
    }

    // Cast-aluminum upright / steering knuckle hub carrier linking upper and lower ball joints
    const knuckle = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.25, 0.055), pal.steel)
    knuckle.position.set(0, 0.025, -signZ * 0.055)
    attachInkOutline(knuckle, 16)
    cornerGroup.add(knuckle)

    // 48V Multimatic TASV Active-Suspension Damper + Helical Yellow Spring + Electric Actuator + Top Mount
    const damper = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.42, 12), pal.darkInk)
    damper.position.set(0, 0.22, -signZ * 0.20)
    cornerGroup.add(damper)

    const topMount = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.028, 14), pal.silver)
    topMount.position.set(0, 0.42, -signZ * 0.20)
    attachInkOutline(topMount, 16)
    cornerGroup.add(topMount)

    const actuator48v = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.12, 12), pal.teal)
    actuator48v.rotation.z = Math.PI / 2
    actuator48v.position.set(0.06, 0.30, -signZ * 0.20)
    attachInkOutline(actuator48v, 16)
    cornerGroup.add(actuator48v)

    for (let c = 0; c < 6; c++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.012, 6, 16), brakeAccentMat)
      coil.rotation.x = Math.PI / 2
      coil.position.set(0, 0.07 + c * 0.052, -signZ * 0.20)
      cornerGroup.add(coil)
    }

    // Cross-Drilled Carbon-Ceramic Rotor, Floating Aluminum Hat with Bobbins & 6-Piston Monobloc Caliper
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(wheelR * 0.59, wheelR * 0.59, 0.028, 32), pal.silver)
    disc.rotation.x = Math.PI / 2
    disc.position.z = signZ * 0.015
    attachInkOutline(disc, 20)
    cornerGroup.add(disc)

    const rotorHat = new THREE.Mesh(new THREE.CylinderGeometry(wheelR * 0.32, wheelR * 0.34, 0.038, 20), pal.slate)
    rotorHat.rotation.x = Math.PI / 2
    rotorHat.position.z = signZ * 0.022
    attachInkOutline(rotorHat, 18)
    cornerGroup.add(rotorHat)

    // Floating rotor bobbins & radial cross-drilled cooling vents
    for (let b = 0; b < 8; b++) {
      const ba = (b / 8) * Math.PI * 2
      const bobbin = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.036, 8), pal.silver)
      bobbin.rotation.x = Math.PI / 2
      bobbin.position.set(Math.cos(ba) * wheelR * 0.33, Math.sin(ba) * wheelR * 0.33, signZ * 0.024)
      cornerGroup.add(bobbin)

      for (const rFrac of [0.43, 0.50]) {
        const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.032, 6), pal.darkInk)
        hole.rotation.x = Math.PI / 2
        hole.position.set(Math.cos(ba + 0.2) * wheelR * rFrac, Math.sin(ba + 0.2) * wheelR * rFrac, signZ * 0.016)
        cornerGroup.add(hole)
      }
    }

    const calX = wx > 0 ? -0.155 : 0.155
    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.24, 0.078), brakeAccentMat)
    caliper.position.set(calX, 0.01, signZ * 0.025)
    attachInkOutline(caliper, 16)
    cornerGroup.add(caliper)

    // Dual caliper bridge pins & top bleed nipple
    for (const yPin of [-0.06, 0.06]) {
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.088, 8), pal.silver)
      pin.rotation.x = Math.PI / 2
      pin.position.set(calX, yPin, signZ * 0.025)
      cornerGroup.add(pin)
    }

    // Spinning open-barrel tire and forged five-spoke alloy rim
    const wheelSpin = new THREE.Group()
    cornerGroup.add(wheelSpin)
    parts.rotorsZ.push(wheelSpin)

    // Hollow Tire Tread + Outer & Inner Sidewall Rings (Open Center so Brake & Caliper Shine Through!)
    const tread = new THREE.Mesh(new THREE.CylinderGeometry(wheelR, wheelR, 0.20, 32, 1, true), pal.darkInk)
    tread.rotation.x = Math.PI / 2
    attachInkOutline(tread, 24)
    wheelSpin.add(tread)

    for (const side of [-1, 1]) {
      const sidewall = new THREE.Mesh(new THREE.RingGeometry(wheelR * 0.72, wheelR, 32), pal.darkInk)
      sidewall.position.z = side * 0.10
      if (side < 0) sidewall.rotation.y = Math.PI
      wheelSpin.add(sidewall)
    }

    // Open Hollow Dark-Graphite Rim Barrel + Polished Diamond-Cut Outer Lip Ring
    const rimBarrel = new THREE.Mesh(
      new THREE.CylinderGeometry(wheelR * 0.72, wheelR * 0.72, 0.19, 28, 1, true),
      pal.slate
    )
    rimBarrel.rotation.x = Math.PI / 2
    wheelSpin.add(rimBarrel)

    const rimLip = new THREE.Mesh(new THREE.TorusGeometry(wheelR * 0.72, 0.018, 10, 32), pal.silver)
    rimLip.position.z = signZ * 0.095
    wheelSpin.add(rimLip)

    // Forged hub boss and five lug bolts
    const hubBoss = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.055, 16), pal.slate)
    hubBoss.rotation.x = Math.PI / 2
    hubBoss.position.z = signZ * 0.078
    attachInkOutline(hubBoss, 18)
    wheelSpin.add(hubBoss)

    // Five sculpted spokes leave the rotor and caliper visible
    for (let sp = 0; sp < 5; sp++) {
      const a = (sp / 5) * Math.PI * 2
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(wheelR * 0.62, 0.044, 0.026), pal.slate)
      spoke.position.set(Math.cos(a) * wheelR * 0.39, Math.sin(a) * wheelR * 0.39, signZ * 0.082)
      spoke.rotation.z = a
      attachInkOutline(spoke, 16)
      wheelSpin.add(spoke)

      // Diamond-cut silver accent rib along each spoke
      const accent = new THREE.Mesh(new THREE.BoxGeometry(wheelR * 0.56, 0.014, 0.012), pal.silver)
      accent.position.set(Math.cos(a) * wheelR * 0.39, Math.sin(a) * wheelR * 0.39, signZ * 0.092)
      accent.rotation.z = a
      wheelSpin.add(accent)

      // Lug Bolt
      const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.02, 6), pal.silver)
      lug.rotation.x = Math.PI / 2
      lug.position.set(Math.cos(a + 0.3) * 0.062, Math.sin(a + 0.3) * 0.062, signZ * 0.085)
      wheelSpin.add(lug)
    }

    const centerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.025, 14), pal.silver)
    centerCap.rotation.x = Math.PI / 2
    centerCap.position.z = signZ * 0.085
    wheelSpin.add(centerCap)

    tagPart(parts, "wheels-suspension", cornerGroup)
    parts.explodables.push({
      mesh: cornerGroup,
      basePos: cornerGroup.position.clone(),
      explodeDir: new THREE.Vector3(wx > 0 ? 0.38 : -0.38, -0.18, signZ * 0.92),
    })
  }
}
