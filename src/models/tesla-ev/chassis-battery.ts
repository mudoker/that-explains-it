import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

function addPipe(
  parent: THREE.Object3D,
  pts: [number, number, number][],
  radius: number,
  mat: THREE.Material
) {
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)))
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, radius, 8, false), mat)
  parent.add(mesh)
}

/**
 * Aluminum Spaceframe Chassis, Front-Mid 6.5L 65° V12, Red Intake Plenums,
 * Twelve Exhaust Headers, Dual Exhausts and 48V Auxiliary Battery
 */
export function buildTeslaChassisAndBattery(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  const chassisGroup = new THREE.Group()
  root.add(chassisGroup)

  const v12RedMat = new THREE.MeshLambertMaterial({ color: 0xc81e1e, side: THREE.DoubleSide })
  parts.materials.push(v12RedMat)

  // 1. Sculpted Aerodynamic Carbon Undertray & Spaceframe Rails (Individually Tagged!)
  const undertrayGroup = new THREE.Group()
  chassisGroup.add(undertrayGroup)

  for (const signZ of [-1, 1]) {
    // Main mid-body carbon aero floor pan between wheel wells (seated flush with rocker skirts at y = -0.378)
    const sidePan = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.036, 0.48), pal.darkInk)
    sidePan.position.set(-0.01, -0.378, signZ * 0.57)
    attachInkOutline(sidePan, 20)
    undertrayGroup.add(sidePan)

    // Longitudinal Underbody Aero Stiffener Strakes per Side (flush to floor pan bottom)
    for (let r = 0; r < 3; r++) {
      const strake = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.014, 0.018), pal.slate)
      strake.position.set(-0.01, -0.398, signZ * (0.40 + r * 0.14))
      undertrayGroup.add(strake)
    }

    // Recessed NACA underbody cooling ducts + machined hex undertray fasteners along the floor pan
    for (const xDuct of [-0.58, 0.36]) {
      const nacaFrame = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.012, 0.11), pal.slate)
      nacaFrame.position.set(xDuct, -0.396, signZ * 0.56)
      undertrayGroup.add(nacaFrame)
      const nacaOpening = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.012, 0.068), pal.darkInk)
      nacaOpening.position.set(xDuct - 0.02, -0.399, signZ * 0.56)
      undertrayGroup.add(nacaOpening)
    }
    for (let b = 0; b < 7; b++) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.01, 6), pal.silver)
      bolt.position.set(-0.92 + b * 0.305, -0.397, signZ * 0.74)
      undertrayGroup.add(bolt)
    }

    // Embossed silver-foil aluminum exhaust tunnel heat shields lining the central tunnel
    const heatShield = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.016, 0.085), pal.silver)
    heatShield.position.set(-0.04, -0.368, signZ * 0.30)
    attachInkOutline(heatShield, 20)
    undertrayGroup.add(heatShield)

    // Dual braided copper/steel fuel & hydraulic brake lines clipped along the inner frame rail
    const brakeLine = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 2.02, 8), pal.copper)
    brakeLine.rotation.z = Math.PI / 2
    brakeLine.position.set(-0.02, -0.386, signZ * 0.345)
    undertrayGroup.add(brakeLine)

    // Aluminum Side Rocker Structural Rails (tucked cleanly behind the black outer skirts!)
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.10, 0.09, 0.09), pal.silver)
    rail.position.set(-0.01, -0.345, signZ * 0.79)
    attachInkOutline(rail, 18)
    undertrayGroup.add(rail)
  }

  // Mid-Chassis Spaceframe Floor Crossmembers & Tunnel Shear-Plate Bridges (ties left/right rails cleanly)
  for (const xCross of [-0.64, -0.14, 0.34]) {
    const floorCross = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.042, 1.54), pal.silver)
    floorCross.position.set(xCross, -0.348, 0)
    attachInkOutline(floorCross, 18)
    undertrayGroup.add(floorCross)
  }
  for (const xPlate of [-0.42, 0.10]) {
    const shearPlate = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.016, 0.74), pal.steel)
    shearPlate.position.set(xPlate, -0.378, 0)
    attachInkOutline(shearPlate, 16)
    undertrayGroup.add(shearPlate)
  }

  // Mid-Floor Chassis Electronics & Hydraulics: 48V PDU Inverter, ABS/ESP Modulator & EVAP Fuel Filter
  // 1) 48V Active-Suspension Power Distribution Unit (PDU) on left mid-floor bay
  const pduBox = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.072, 0.22), pal.silver)
  pduBox.position.set(-0.34, -0.322, -0.56)
  attachInkOutline(pduBox, 18)
  undertrayGroup.add(pduBox)
  const pduCap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.018, 0.16), pal.teal)
  pduCap.position.set(-0.34, -0.280, -0.56)
  undertrayGroup.add(pduCap)
  for (const zPlug of [-0.60, -0.52]) {
    const hvPlug = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.032, 0.036), pal.terracotta)
    hvPlug.position.set(-0.49, -0.315, zPlug)
    undertrayGroup.add(hvPlug)
  }

  // 2) Brake-by-Wire ABS / ESP Hydraulic Modulator Block on front-right mid-floor bay
  const absBlock = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.088, 0.14), pal.silver)
  absBlock.position.set(0.24, -0.314, 0.56)
  attachInkOutline(absBlock, 18)
  undertrayGroup.add(absBlock)
  const absMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.11, 12), pal.darkInk)
  absMotor.rotation.z = Math.PI / 2
  absMotor.position.set(0.11, -0.314, 0.56)
  attachInkOutline(absMotor, 16)
  undertrayGroup.add(absMotor)
  for (let port = 0; port < 4; port++) {
    const fitting = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.024, 8), pal.copper)
    fitting.position.set(0.20 + port * 0.028, -0.264, 0.56)
    undertrayGroup.add(fitting)
  }

  // 3) Carbon EVAP Charcoal Canister & High-Pressure Inline Fuel Filter on rear-right mid-floor bay
  const evapCan = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.072, 0.15), pal.darkInk)
  evapCan.position.set(-0.46, -0.322, 0.56)
  attachInkOutline(evapCan, 18)
  undertrayGroup.add(evapCan)
  const fuelFilter = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.16, 12), pal.silver)
  fuelFilter.rotation.z = Math.PI / 2
  fuelFilter.position.set(-0.18, -0.325, 0.56)
  attachInkOutline(fuelFilter, 16)
  undertrayGroup.add(fuelFilter)

  // Sculpted Multi-Piece Front Aero Splitter Belly Pan & Louvered Sump Cooling Tray (Seated flush with front splitter!)
  const frontBellyCore = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.032, 0.92), pal.darkInk)
  frontBellyCore.position.set(1.86, -0.354, 0)
  attachInkOutline(frontBellyCore, 20)
  undertrayGroup.add(frontBellyCore)

  // Tapered front nose aero lip deck sealing directly into the curved front splitter
  const frontNoseDeck = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 0.028, 16, 1, false, -Math.PI / 2, Math.PI), pal.darkInk)
  frontNoseDeck.scale.set(0.62, 1, 1.30)
  frontNoseDeck.position.set(2.04, -0.354, 0)
  undertrayGroup.add(frontNoseDeck)

  // Recessed brushed-aluminum louvered radiator/sump heat extraction plate with perimeter fasteners
  const louverPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.014, 0.56), pal.slate)
  louverPlate.position.set(1.86, -0.371, 0)
  attachInkOutline(louverPlate, 18)
  undertrayGroup.add(louverPlate)

  for (let lv = 0; lv < 6; lv++) {
    const louver = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.014, 0.44), pal.darkInk)
    louver.position.set(1.68 + lv * 0.072, -0.376, 0)
    louver.rotation.z = 0.22
    undertrayGroup.add(louver)
  }

  // Twin Front Underbody Vortex Generator Strakes & Front Subframe Cradle
  for (const signZ of [-1, 1]) {
    const frontStrake = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.022, 0.018), pal.slate)
    frontStrake.position.set(1.86, -0.378, signZ * 0.34)
    attachInkOutline(frontStrake, 16)
    undertrayGroup.add(frontStrake)

    // Tubular aluminum front subframe longitudinal crash rails
    const subRail = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.056, 0.056), pal.silver)
    subRail.position.set(1.42, -0.335, signZ * 0.42)
    attachInkOutline(subRail, 18)
    undertrayGroup.add(subRail)

    // Diagonal front subframe shear gusset brace
    const gusset = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.030, 0.034), pal.steel)
    gusset.position.set(1.22, -0.348, signZ * 0.30)
    gusset.rotation.y = signZ * 0.55
    undertrayGroup.add(gusset)

    // Rear subframe aluminum longitudinal rails framing the E-Diff3 transaxle
    const rearSubRail = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.056, 0.055), pal.silver)
    rearSubRail.position.set(-1.38, -0.335, signZ * 0.44)
    attachInkOutline(rearSubRail, 18)
    undertrayGroup.add(rearSubRail)
  }

  // Front & Rear Aluminum Subframe Crossmembers
  const frontCrossmember = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.048, 0.90), pal.silver)
  frontCrossmember.position.set(1.44, -0.348, 0)
  attachInkOutline(frontCrossmember, 18)
  undertrayGroup.add(frontCrossmember)

  const rearCrossmember = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.048, 0.94), pal.silver)
  rearCrossmember.position.set(-1.42, -0.346, 0)
  attachInkOutline(rearCrossmember, 18)
  undertrayGroup.add(rearCrossmember)

  // Electric Power Steering (EPS) Rack & Pinion + Pleated Boots + Tie Rods connecting to front hubs
  const steerRack = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.88, 12), pal.steel)
  steerRack.rotation.x = Math.PI / 2
  steerRack.position.set(1.56, -0.325, 0)
  attachInkOutline(steerRack, 16)
  undertrayGroup.add(steerRack)

  const epsMotor = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.040, 0.18, 12), pal.teal)
  epsMotor.rotation.x = Math.PI / 2
  epsMotor.position.set(1.53, -0.315, -0.22)
  attachInkOutline(epsMotor, 16)
  undertrayGroup.add(epsMotor)

  for (const signZ of [-1, 1]) {
    const rackBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.020, 0.14, 10), pal.darkInk)
    rackBoot.rotation.x = Math.PI / 2
    rackBoot.position.set(1.56, -0.325, signZ * 0.48)
    undertrayGroup.add(rackBoot)

    const tieRod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 8), pal.silver)
    tieRod.rotation.x = Math.PI / 2
    tieRod.position.set(1.52, -0.328, signZ * 0.66)
    tieRod.rotation.y = -signZ * 0.18
    undertrayGroup.add(tieRod)
  }

  // Anodized Front & Rear Performance Anti-Roll (Sway) Bars with Vertical Drop Links
  for (const [xBar, zHalf] of [[1.26, 0.56], [-1.26, 0.58]]) {
    const swayBar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, zHalf * 2, 10), pal.amber)
    swayBar.rotation.x = Math.PI / 2
    swayBar.position.set(xBar, -0.358, 0)
    undertrayGroup.add(swayBar)

    for (const signZ of [-1, 1]) {
      const swayArm = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.18, 8), pal.amber)
      swayArm.rotation.z = Math.PI / 2
      swayArm.position.set(xBar + (xBar > 0 ? 0.09 : -0.09), -0.352, signZ * zHalf)
      undertrayGroup.add(swayArm)
    }
  }

  // Finned Cast-Aluminum V12 Dry-Sump Oil Pan & Oil Cooler Lines (Flush inside front underbody bay!)
  const oilSump = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.062, 0.34), pal.steel)
  oilSump.position.set(0.96, -0.340, 0)
  attachInkOutline(oilSump, 18)
  undertrayGroup.add(oilSump)

  for (let fin = -3; fin <= 3; fin++) {
    const sumpFin = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.016, 0.012), pal.silver)
    sumpFin.position.set(0.96, -0.376, fin * 0.044)
    undertrayGroup.add(sumpFin)
  }
  const drainPlug = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.014, 6), pal.copper)
  drainPlug.position.set(0.68, -0.378, 0)
  undertrayGroup.add(drainPlug)

  // Finned Rear Transaxle / E-Diff3 Cooling Sump visible ahead of the rear Venturi diffuser
  const diffSump = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.060, 0.36), pal.steel)
  diffSump.position.set(-1.38, -0.348, 0)
  attachInkOutline(diffSump, 18)
  undertrayGroup.add(diffSump)

  for (let fin = -3; fin <= 3; fin++) {
    const dFin = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.016, 0.012), pal.silver)
    dFin.position.set(-1.38, -0.382, fin * 0.045)
    undertrayGroup.add(dFin)
  }

  // Rear Venturi Aero Diffuser Undertray + 6 Vertical Carbon Diffuser Strakes (Flush with rear diffuser bottom!)
  const rearTray = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.036, 1.12), pal.darkInk)
  rearTray.position.set(-1.82, -0.358, 0)
  rearTray.rotation.z = -0.04
  attachInkOutline(rearTray, 18)
  undertrayGroup.add(rearTray)

  for (const zFin of [-0.42, -0.26, -0.10, 0.10, 0.26, 0.42]) {
    const vFin = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.048, 0.020), pal.slate)
    vFin.position.set(-1.88, -0.376, zFin)
    attachInkOutline(vFin, 16)
    undertrayGroup.add(vFin)
  }
  tagPart(parts, "aero-undertray", undertrayGroup)

  // Front Radiator Cooling Module: Finned Aluminum Core, End Tanks, Twin Cooling Fans & Silicone Coolant Hoses
  const radiatorGroup = new THREE.Group()
  radiatorGroup.position.set(1.94, -0.18, 0)
  chassisGroup.add(radiatorGroup)

  const radiator = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.34, 0.96), pal.silver)
  attachInkOutline(radiator, 18)
  radiatorGroup.add(radiator)

  // Cast aluminum side end tanks + horizontal fin bands
  for (const signZ of [-1, 1]) {
    const endTank = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.36, 0.08), pal.steel)
    endTank.position.z = signZ * 0.51
    attachInkOutline(endTank, 18)
    radiatorGroup.add(endTank)

    // Twin rear-mounted electric radiator fan shrouds & hubs
    const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.014, 8, 20), pal.darkInk)
    shroud.rotation.y = Math.PI / 2
    shroud.position.set(-0.055, 0, signZ * 0.24)
    radiatorGroup.add(shroud)

    const fanRotor = new THREE.Group()
    fanRotor.position.set(-0.058, 0, signZ * 0.24)
    const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.022, 12), pal.slate)
    fanHub.rotation.z = Math.PI / 2
    fanRotor.add(fanHub)
    for (let b = 0; b < 7; b++) {
      const a = (b / 7) * Math.PI * 2
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.11, 0.024), pal.darkInk)
      blade.position.set(0, Math.cos(a) * 0.068, Math.sin(a) * 0.068)
      blade.rotation.x = a
      blade.rotation.y = 0.35
      fanRotor.add(blade)
    }
    radiatorGroup.add(fanRotor)
    parts.rotorsX.push(fanRotor)
  }

  // Pressurized coolant expansion reservoir + upper & lower silicone coolant hoses to V12
  const expTank = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.14, 14), pal.cream)
  expTank.position.set(-0.14, 0.14, -0.44)
  attachInkOutline(expTank, 16)
  radiatorGroup.add(expTank)
  const expCap = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.022, 12), pal.amber)
  expCap.position.set(-0.14, 0.22, -0.44)
  radiatorGroup.add(expCap)

  addPipe(
    radiatorGroup,
    [
      [-0.04, 0.12, -0.48],
      [-0.24, 0.16, -0.34],
      [-0.50, 0.14, -0.18],
    ],
    0.018,
    pal.darkInk
  )
  addPipe(
    radiatorGroup,
    [
      [-0.04, -0.12, 0.48],
      [-0.26, -0.14, 0.32],
      [-0.50, -0.10, 0.16],
    ],
    0.018,
    pal.darkInk
  )
  tagPart(parts, "v12-engine", radiatorGroup)

  // 2. FRONT-MID 6.5L NATURALLY ASPIRATED 65° V12 ENGINE (F140IA, x = +0.58 to +1.34)
  const v12Group = new THREE.Group()
  v12Group.position.set(0.96, -0.14, 0)
  chassisGroup.add(v12Group)

  // Cast Aluminum V12 Crankcase Block & Oil Sump
  const crankBlock = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.24, 0.36), pal.silver)
  crankBlock.position.y = -0.12
  attachInkOutline(crankBlock, 18)
  v12Group.add(crankBlock)

  // Spinning Front Crankshaft Pulley + Serpentine Accessory Drive (Alternator, Water Pump, A/C Compressor & Belt)
  const crankPulley = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.036, 18), pal.darkInk)
  crankPulley.rotation.z = Math.PI / 2
  crankPulley.position.set(0.45, -0.12, 0)
  v12Group.add(crankPulley)
  parts.rotorsX.push(crankPulley)

  for (const [py, pz, pr] of [[0.03, 0, 0.048], [-0.04, 0.17, 0.042], [-0.06, -0.17, 0.045]] as const) {
    const auxPulley = new THREE.Mesh(new THREE.CylinderGeometry(pr, pr, 0.03, 14), pal.steel)
    auxPulley.rotation.z = Math.PI / 2
    auxPulley.position.set(0.45, py, pz)
    v12Group.add(auxPulley)
    parts.rotorsX.push(auxPulley)
  }
  // Alternator & A/C compressor housings behind the front accessory pulleys
  const alternator = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.13, 14), pal.silver)
  alternator.rotation.z = Math.PI / 2
  alternator.position.set(0.36, -0.04, 0.17)
  attachInkOutline(alternator, 16)
  v12Group.add(alternator)

  const acComp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.14, 14), pal.slate)
  acComp.rotation.z = Math.PI / 2
  acComp.position.set(0.36, -0.06, -0.17)
  attachInkOutline(acComp, 16)
  v12Group.add(acComp)

  // Closed serpentine belt loop wrapping the front pulleys
  addPipe(
    v12Group,
    [
      [0.452, -0.195, 0],
      [0.452, -0.08, 0.21],
      [0.452, 0.075, 0],
      [0.452, -0.09, -0.21],
      [0.452, -0.195, 0],
    ],
    0.011,
    pal.darkInk
  )

  // Twin Sculpted Carbon-Fiber Intake Airboxes, Dual Throttle Bodies & Dry-Sump Oil Reservoir Tank
  for (const signZ of [-1, 1]) {
    const throttleBody = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.052, 0.10, 14), pal.silver)
    throttleBody.rotation.z = Math.PI / 2
    throttleBody.position.set(0.42, 0.22, signZ * 0.10)
    attachInkOutline(throttleBody, 16)
    v12Group.add(throttleBody)

    const airbox = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.15), pal.darkInk)
    airbox.position.set(0.58, 0.22, signZ * 0.13)
    attachInkOutline(airbox, 18)
    v12Group.add(airbox)
  }

  const drySumpTank = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.26, 16), pal.silver)
  drySumpTank.position.set(-0.48, 0.06, 0.24)
  attachInkOutline(drySumpTank, 18)
  v12Group.add(drySumpTank)
  const oilCap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.02, 10), pal.amber)
  oilCap.position.set(-0.48, 0.20, 0.24)
  v12Group.add(oilCap)

  // Twin 65° cylinder banks, red intake plenums and twelve headers
  for (const signZ of [-1, 1]) {
    const bank = new THREE.Group()
    bank.position.set(0, -0.02, signZ * 0.14)
    bank.rotation.x = signZ * 0.567 // exact 32.5 deg half-angle (65° V12!)
    v12Group.add(bank)

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.20, 0.18), pal.steel)
    head.position.y = 0.08
    attachInkOutline(head, 18)
    bank.add(head)

    // Crackle-finish red valve cover and intake plenum
    const valveCover = new THREE.Mesh(new THREE.BoxGeometry(0.80, 0.075, 0.19), v12RedMat)
    valveCover.position.y = 0.21
    attachInkOutline(valveCover, 18)
    bank.add(valveCover)

    const plenum = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.74, 14), v12RedMat)
    plenum.rotation.z = Math.PI / 2
    plenum.position.set(0, 0.27, -signZ * 0.06)
    attachInkOutline(plenum, 18)
    bank.add(plenum)

    // Aluminum fuel rail and six compact port injectors feed the two cylinder banks.
    const fuelRail = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.70, 10), pal.copper)
    fuelRail.rotation.z = Math.PI / 2
    fuelRail.position.set(0, 0.30, signZ * 0.115)
    bank.add(fuelRail)

    for (let fastener = 0; fastener < 8; fastener++) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.012, 6), pal.silver)
      bolt.position.set(-0.34 + fastener * 0.097, 0.255, signZ * 0.075)
      bank.add(bolt)
    }

    for (let coilIndex = 0; coilIndex < 6; coilIndex++) {
      const coilPack = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.035, 0.055), pal.darkInk)
      coilPack.position.set(-0.32 + coilIndex * 0.128, 0.258, -signZ * 0.035)
      bank.add(coilPack)
      const coilConnector = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.026, 8), pal.copper)
      coilConnector.position.set(-0.32 + coilIndex * 0.128, 0.287, -signZ * 0.035)
      bank.add(coilConnector)
    }

    // Six intake runners, port injectors and equal-length headers per bank.
    for (let cyl = 0; cyl < 6; cyl++) {
      const cx = -0.32 + cyl * 0.128
      const runner = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.11, 8), pal.silver)
      runner.position.set(cx, 0.24, 0)
      bank.add(runner)

      const injector = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.009, 0.075, 8), pal.silver)
      injector.position.set(cx, 0.255, signZ * 0.115)
      bank.add(injector)

      const header = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.18, 8), pal.amber)
      header.rotation.x = signZ * 0.72
      header.position.set(cx, 0.04, signZ * 0.15)
      bank.add(header)
    }
  }

  // Dual Full-Length Stainless Steel Exhaust Pipes + Catalytic Converters + Rear Silencer
  const exhaustGroup = new THREE.Group()
  chassisGroup.add(exhaustGroup)

  for (const signZ of [-1, 1]) {
    addPipe(
      exhaustGroup,
      [
        [0.86, -0.22, signZ * 0.34],
        [0.42, -0.35, signZ * 0.26],
        [-0.75, -0.35, signZ * 0.26],
        [-1.78, -0.32, signZ * 0.48],
        [-2.24, -0.28, signZ * 0.50],
      ],
      0.032,
      pal.amber
    )
    const cat = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.32, 12), pal.copper)
    cat.rotation.z = Math.PI / 2
    cat.position.set(-0.25, -0.35, signZ * 0.26)
    attachInkOutline(cat, 16)
    exhaustGroup.add(cat)

    // Mid-pipe acoustic resonator canister behind each catalytic converter
    const resonator = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.24, 12), pal.steel)
    resonator.rotation.z = Math.PI / 2
    resonator.position.set(-0.78, -0.35, signZ * 0.26)
    attachInkOutline(resonator, 16)
    exhaustGroup.add(resonator)
  }

  // Stainless-steel X-Pipe exhaust balance crossover tying left & right V12 banks together
  for (const dir of [-1, 1]) {
    const xPipeLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.56, 10), pal.amber)
    xPipeLeg.rotation.z = Math.PI / 2
    xPipeLeg.rotation.y = dir * 0.88
    xPipeLeg.position.set(-0.54, -0.35, 0)
    exhaustGroup.add(xPipeLeg)
  }
  const xJunction = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.056, 0.14), pal.steel)
  xJunction.position.set(-0.54, -0.35, 0)
  attachInkOutline(xJunction, 16)
  exhaustGroup.add(xJunction)

  // Rear Dual-Chamber Exhaust Silencer Box
  const muffler = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 1.06), pal.silver)
  muffler.position.set(-1.98, -0.28, 0)
  attachInkOutline(muffler, 18)
  exhaustGroup.add(muffler)

  const mufflerHeatShield = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.014, 0.92), pal.slate)
  mufflerHeatShield.position.set(-1.98, -0.181, 0)
  attachInkOutline(mufflerHeatShield, 14)
  exhaustGroup.add(mufflerHeatShield)
  for (const side of [-1, 1]) {
    for (let rib = 0; rib < 5; rib++) {
      const silencerRib = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.12, 0.018), pal.steel)
      silencerRib.position.set(-2.10 + rib * 0.06, -0.28, side * 0.54)
      exhaustGroup.add(silencerRib)
    }
    const mufflerInlet = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.12, 12), pal.steel)
    mufflerInlet.rotation.z = Math.PI / 2
    mufflerInlet.position.set(-1.79, -0.28, side * 0.48)
    exhaustGroup.add(mufflerInlet)
  }
  tagPart(parts, "exhaust-system", exhaustGroup)

  // 48V Active-Suspension & Auxiliary Lithium Battery Pack (Individually Tagged!)
  const battery48vGroup = new THREE.Group()
  chassisGroup.add(battery48vGroup)

  const batt48v = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.56), pal.teal)
  batt48v.position.set(-1.82, -0.06, 0)
  attachInkOutline(batt48v, 18)
  battery48vGroup.add(batt48v)

  const batteryLid = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.018, 0.50), pal.slate)
  batteryLid.position.set(-1.82, 0.03, 0)
  attachInkOutline(batteryLid, 14)
  battery48vGroup.add(batteryLid)
  for (const x of [-1.98, -1.82, -1.66]) {
    const coolingRib = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.012, 0.42), pal.silver)
    coolingRib.position.set(x, 0.045, 0)
    battery48vGroup.add(coolingRib)
  }
  for (const side of [-1, 1]) {
    const terminal = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.022, 10), side > 0 ? pal.terracotta : pal.darkInk)
    terminal.position.set(-1.82, 0.058, side * 0.19)
    battery48vGroup.add(terminal)
    const terminalLead = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 6, 14), pal.copper)
    terminalLead.rotation.x = Math.PI / 2
    terminalLead.position.set(-1.82, 0.08, side * 0.19)
    battery48vGroup.add(terminalLead)
  }

  // Saddle-style steel fuel tank straddles the central torque tunnel, with the
  // driveshaft kept clear between the two pressed tank lobes.
  const fuelTank = new THREE.Group()
  fuelTank.position.set(-0.86, -0.30, 0)
  chassisGroup.add(fuelTank)
  for (const side of [-1, 1]) {
    const lobe = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.13, 0.28), pal.slate)
    lobe.position.z = side * 0.28
    attachInkOutline(lobe, 18)
    fuelTank.add(lobe)

    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.15, 0.31), pal.steel)
    strap.position.set(-0.05, 0, side * 0.28)
    fuelTank.add(strap)

    for (const x of [-0.30, 0.25]) {
      const tankSeam = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.145, 0.29), pal.steel)
      tankSeam.position.set(x, 0, side * 0.28)
      fuelTank.add(tankSeam)
    }
  }

  const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.035, 16), pal.copper)
  pump.position.set(0.12, 0.085, -0.25)
  attachInkOutline(pump, 16)
  fuelTank.add(pump)
  const pumpRing = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.008, 8, 20), pal.silver)
  pumpRing.position.set(0.12, 0.105, -0.25)
  fuelTank.add(pumpRing)
  const senderPlug = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.032, 0.045), pal.darkInk)
  senderPlug.position.set(0.20, 0.095, -0.25)
  fuelTank.add(senderPlug)

  // Complete the fuel-pump circuit instead of leaving battery leads as loose
  // terminal loops: red supply reaches the sender plug, black returns to chassis.
  addPipe(battery48vGroup, [
    [-1.82, 0.058, 0.19],
    [-1.68, -0.06, 0.31],
    [-1.34, -0.14, 0.44],
    [-1.00, -0.17, 0.44],
    [-0.80, -0.19, 0.22],
    [-0.66, -0.205, -0.25],
  ], 0.010, pal.terracotta)
  addPipe(battery48vGroup, [
    [-1.82, 0.058, -0.19],
    [-1.70, -0.08, -0.32],
    [-1.34, -0.19, -0.45],
    [-0.96, -0.24, -0.45],
    [-0.72, -0.29, -0.43],
  ], 0.009, pal.darkInk)
  const groundLug = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.028, 8), pal.silver)
  groundLug.position.set(-0.72, -0.29, -0.43)
  battery48vGroup.add(groundLug)
  tagPart(parts, "aux-battery-48v", battery48vGroup)
  tagPart(parts, "fuel-tank", fuelTank)
  parts.explodables.push({ mesh: fuelTank, basePos: fuelTank.position.clone(), explodeDir: new THREE.Vector3(0, -0.38, 0) })

  // Twin high-pressure feed lines leave the tank, follow the floor tunnel and
  // rise to each bank's fuel rail; the small return line runs beside them.
  for (const side of [-1, 1]) {
    const tankUnion = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.055, 10), pal.silver)
    tankUnion.rotation.z = Math.PI / 2
    tankUnion.position.set(-0.50, -0.22, side * 0.34)
    chassisGroup.add(tankUnion)
    addPipe(chassisGroup, [
      [-0.50, -0.22, side * 0.34],
      [-0.18, -0.18, side * 0.34],
      [0.22, -0.12, side * 0.37],
      [0.61, 0.035, side * 0.399],
    ], 0.012, pal.copper)

    const railUnion = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.055, 10), pal.silver)
    railUnion.rotation.z = Math.PI / 2
    railUnion.position.set(0.61, 0.035, side * 0.399)
    chassisGroup.add(railUnion)
  }
  addPipe(chassisGroup, [
    [-0.74, -0.215, -0.25],
    [-0.42, -0.18, -0.32],
    [0.15, -0.11, -0.38],
    [0.78, 0.02, -0.399],
  ], 0.008, pal.silver)

  // Locking filler neck and short flexible hose run to the left rear quarter.
  addPipe(chassisGroup, [
    [-1.16, -0.22, -0.34],
    [-1.42, -0.12, -0.43],
    [-1.72, 0.04, -0.54],
    [-1.86, 0.12, -0.58],
  ], 0.018, pal.silver)

  tagPart(parts, "v12-engine", v12Group)
  parts.explodables.push({
    mesh: chassisGroup,
    basePos: chassisGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -1.05, 0),
  })
}
