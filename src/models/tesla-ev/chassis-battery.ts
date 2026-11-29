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
    // Main mid-body carbon aero floor pan between wheel wells (exposes central torque tube & dual exhausts!)
    const sidePan = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.045, 0.46), pal.darkInk)
    sidePan.position.set(-0.01, -0.41, signZ * 0.56)
    attachInkOutline(sidePan, 20)
    undertrayGroup.add(sidePan)

    // Longitudinal Underbody Aero Stiffener Strakes per Side
    for (let r = 0; r < 3; r++) {
      const strake = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.024, 0.018), pal.slate)
      strake.position.set(-0.01, -0.44, signZ * (0.40 + r * 0.14))
      undertrayGroup.add(strake)
    }

    // Aluminum Side Rocker Structural Rails (Trimmed cleanly between front & rear wheel arches!)
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.12, 0.10), pal.silver)
    rail.position.set(-0.01, -0.37, signZ * 0.80)
    attachInkOutline(rail, 18)
    undertrayGroup.add(rail)
  }

  // Front Tapered Aluminum Skid Plate & Louvered V12 Sump Cooling Tray (Clears Front Wheels!)
  const frontSkid = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.04, 0.92), pal.slate)
  frontSkid.position.set(1.62, -0.40, 0)
  attachInkOutline(frontSkid, 18)
  undertrayGroup.add(frontSkid)

  for (let lv = 0; lv < 4; lv++) {
    const louver = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.018, 0.54), pal.darkInk)
    louver.position.set(1.38 + lv * 0.14, -0.422, 0)
    undertrayGroup.add(louver)
  }

  // Rear Venturi Aero Diffuser Undertray + 6 Vertical Carbon Diffuser Strakes (Clears Rear Wheels!)
  const rearTray = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.04, 1.06), pal.darkInk)
  rearTray.position.set(-1.82, -0.38, 0)
  rearTray.rotation.z = -0.09
  attachInkOutline(rearTray, 18)
  undertrayGroup.add(rearTray)

  for (const zFin of [-0.42, -0.26, -0.10, 0.10, 0.26, 0.42]) {
    const vFin = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.09, 0.022), pal.slate)
    vFin.position.set(-1.90, -0.42, zFin)
    attachInkOutline(vFin, 16)
    undertrayGroup.add(vFin)
  }
  tagPart(parts, "aero-undertray", undertrayGroup)

  // Front Radiator Core at Front Nose
  const radiator = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.36, 1.06), pal.silver)
  radiator.position.set(1.94, -0.18, 0)
  attachInkOutline(radiator, 18)
  chassisGroup.add(radiator)
  tagPart(parts, "v12-engine", radiator)

  // 2. FRONT-MID 6.5L NATURALLY ASPIRATED 65° V12 ENGINE (F140IA, x = +0.58 to +1.34)
  const v12Group = new THREE.Group()
  v12Group.position.set(0.96, -0.14, 0)
  chassisGroup.add(v12Group)

  // Cast Aluminum V12 Crankcase Block & Oil Sump
  const crankBlock = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.24, 0.36), pal.silver)
  crankBlock.position.y = -0.12
  attachInkOutline(crankBlock, 18)
  v12Group.add(crankBlock)

  // Spinning Front Crankshaft Pulley
  const crankPulley = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 16), pal.darkInk)
  crankPulley.rotation.z = Math.PI / 2
  crankPulley.position.set(0.45, -0.12, 0)
  v12Group.add(crankPulley)
  parts.rotorsX.push(crankPulley)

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
  }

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
