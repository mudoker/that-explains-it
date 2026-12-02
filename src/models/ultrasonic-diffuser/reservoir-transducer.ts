import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

function addWire(
  parent: THREE.Object3D,
  pts: [number, number, number][],
  radius: number,
  mat: THREE.Material
) {
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)))
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, radius, 6, false), mat)
  parent.add(mesh)
}

/**
 * High-Density Ultrasonic Diffuser Lower & Core Sub-Assemblies:
 *   1. Wood-Grain Acoustic Base Bowl, Rubber Feet, DC Jack & Buttons (`oscillator-base`)
 *   2. 1.7 MHz Colpitts Oscillator PCB, MOSFET Heatsink, Crystal & RGB Ring (`oscillator-pcb`)
 *   3. 5V Centrifugal Micro-Blower & Scroll Duct (`micro-blower`)
 *   4. 1.7 MHz PZT Ceramic Transducer Well, Clamping Ring, O-Rings & NTC Probe (`piezo-disc`)
 *   5. Polypropylene Water Reservoir, Graduated Fill Ribs, Snorkel & Oil Film (`water-reservoir`)
 *   6. Magnetic Reed Float Switch & Dry-Run Safety Post (`float-sensor`)
 */
export function buildDiffuserReservoirAndTransducer(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // -------------------------------------------------------------------------
  // 1. HOLLOW WOOD-GRAIN BASE BOWL + ACOUSTIC LINER + RUBBER FEET + BUTTONS
  // -------------------------------------------------------------------------
  const baseGroup = new THREE.Group()
  baseGroup.position.y = -0.95
  root.add(baseGroup)

  const baseFloor = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.04, 32), pal.copper)
  baseFloor.position.y = -0.17
  attachInkOutline(baseFloor, 22)
  baseGroup.add(baseFloor)

  const woodWall = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.86, 0.38, 32, 1, true), pal.copper)
  attachInkOutline(woodWall, 22)
  baseGroup.add(woodWall)

  // Internal Acoustic Damping Foam Liner Ring inside Base Bowl
  const foamRing = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.036, 8, 28), pal.slate)
  foamRing.rotation.x = Math.PI / 2
  foamRing.position.y = -0.02
  baseGroup.add(foamRing)

  const woodRim = new THREE.Mesh(new THREE.TorusGeometry(0.91, 0.026, 8, 32), pal.sandyOrange)
  woodRim.rotation.x = Math.PI / 2
  woodRim.position.y = 0.19
  baseGroup.add(woodRim)

  for (let f = 0; f < 4; f++) {
    const a = (f / 4) * Math.PI * 2 + Math.PI / 4
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 12), pal.darkInk)
    foot.position.set(Math.cos(a) * 0.68, -0.21, Math.sin(a) * 0.68)
    baseGroup.add(foot)
  }

  const dcJack = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.12, 12), pal.darkInk)
  dcJack.rotation.x = Math.PI / 2
  dcJack.position.set(0, -0.06, -0.86)
  attachInkOutline(dcJack, 16)
  baseGroup.add(dcJack)

  for (const xBtn of [-0.14, 0.14]) {
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.04, 12), pal.whiteShell)
    btn.rotation.x = Math.PI / 2
    btn.position.set(xBtn, -0.02, 0.89)
    attachInkOutline(btn, 16)
    baseGroup.add(btn)
  }

  tagPart(parts, "oscillator-base", baseGroup)
  parts.explodables.push({
    mesh: baseGroup,
    basePos: baseGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -1.35, 0),
  })

  // -------------------------------------------------------------------------
  // 2. 1.7 MHz COLPITTS OSCILLATOR DRIVER PCB + MOSFET HEATSINK + RGB LEDs
  // -------------------------------------------------------------------------
  const elecGroup = new THREE.Group()
  elecGroup.position.y = -0.95
  root.add(elecGroup)

  const pcb = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.04, 28), pal.teal)
  pcb.position.y = -0.06
  attachInkOutline(pcb, 18)
  elecGroup.add(pcb)

  // 4 Brass PCB Standoffs + 6 Ambient RGB SMD LEDs
  for (let s = 0; s < 4; s++) {
    const a = (s / 4) * Math.PI * 2 + Math.PI / 4
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.12, 8), pal.amber)
    post.position.set(Math.cos(a) * 0.56, -0.12, Math.sin(a) * 0.56)
    elecGroup.add(post)
  }
  for (let l = 0; l < 6; l++) {
    const a = (l / 6) * Math.PI * 2
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.032, 0.055), pal.amber)
    led.position.set(Math.cos(a) * 0.62, -0.02, Math.sin(a) * 0.62)
    elecGroup.add(led)
  }

  // Front Switch Daughterboard + 3-Wire Ribbon + Rear 24V DC Power Harness
  const btnPcb = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.10, 0.035), pal.teal)
  btnPcb.position.set(0, -0.02, 0.72)
  attachInkOutline(btnPcb, 16)
  elecGroup.add(btnPcb)
  for (const xW of [-0.04, 0, 0.04]) {
    addWire(elecGroup, [[xW, -0.02, 0.70], [xW, -0.04, 0.56], [xW, -0.04, 0.44]], 0.011, pal.amber)
  }
  addWire(elecGroup, [[-0.03, -0.05, -0.74], [-0.04, -0.03, -0.56], [-0.04, -0.03, -0.44]], 0.013, pal.terracotta)
  addWire(elecGroup, [[0.03, -0.05, -0.74], [0.04, -0.03, -0.56], [0.04, -0.03, -0.44]], 0.013, pal.darkInk)

  // Toroidal Step-Up Inductor, Finned MOSFET Heatsink, 1.7 MHz Crystal Can, 3 Caps & MCU
  const toroid = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.038, 10, 18), pal.copper)
  toroid.position.set(0.28, 0.04, -0.18)
  attachInkOutline(toroid, 16)
  elecGroup.add(toroid)

  const mosfetSink = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.04), pal.silver)
  mosfetSink.position.set(0.32, 0.05, 0.16)
  attachInkOutline(mosfetSink, 16)
  elecGroup.add(mosfetSink)
  for (let f = -2; f <= 2; f++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.16, 0.06), pal.silver)
    fin.position.set(0.32 + f * 0.042, 0.05, 0.19)
    elecGroup.add(fin)
  }

  const crystalCan = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.04), pal.silver)
  crystalCan.position.set(0.14, 0.0, 0.08)
  attachInkOutline(crystalCan, 16)
  elecGroup.add(crystalCan)

  for (const [cx, cz] of [[0.05, -0.34], [0.22, -0.34], [-0.14, -0.32]]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.14, 12), pal.darkInk)
    cap.position.set(cx, 0.03, cz)
    attachInkOutline(cap, 16)
    elecGroup.add(cap)
  }

  const mcu = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.045, 0.17), pal.darkInk)
  mcu.position.set(0.02, -0.02, 0.28)
  attachInkOutline(mcu, 16)
  elecGroup.add(mcu)

  tagPart(parts, "oscillator-pcb", elecGroup)
  parts.explodables.push({
    mesh: elecGroup,
    basePos: elecGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.52, 1.38),
  })

  // -------------------------------------------------------------------------
  // 3. 5V CENTRIFUGAL MICRO-BLOWER & SNAIL SCROLL DUCT (Independent Explodable!)
  // -------------------------------------------------------------------------
  const blowerGroup = new THREE.Group()
  blowerGroup.position.set(-0.34, -0.91, 0.12)
  root.add(blowerGroup)

  const blowerScroll = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.13, 18), pal.slate)
  attachInkOutline(blowerScroll, 18)
  blowerGroup.add(blowerScroll)

  const outletNozzle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.16), pal.slate)
  outletNozzle.position.set(-0.16, 0.04, 0)
  attachInkOutline(outletNozzle, 16)
  blowerGroup.add(outletNozzle)

  const sealBoot = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 8, 16), pal.darkInk)
  sealBoot.rotation.x = Math.PI / 2
  sealBoot.position.set(-0.16, 0.10, 0)
  blowerGroup.add(sealBoot)

  const miniBlower = new THREE.Group()
  miniBlower.position.y = 0.01
  blowerGroup.add(miniBlower)
  parts.rotorsY.push(miniBlower)

  const blowerHub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 14), pal.copper)
  attachInkOutline(blowerHub, 18)
  miniBlower.add(blowerHub)

  for (let b = 0; b < 8; b++) {
    const a = (b / 8) * Math.PI * 2
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.016), pal.skyBlue)
    fin.position.set(Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14)
    fin.rotation.y = -a + 0.42
    miniBlower.add(fin)
  }

  tagPart(parts, "micro-blower", blowerGroup)
  parts.explodables.push({
    mesh: blowerGroup,
    basePos: blowerGroup.position.clone(),
    explodeDir: new THREE.Vector3(-1.35, -0.55, 0.95),
  })

  // -------------------------------------------------------------------------
  // 4. 1.7 MHz PIEZOELECTRIC CERAMIC TRANSDUCER WELL + CLAMP + NTC THERMISTOR
  // -------------------------------------------------------------------------
  const piezoGroup = new THREE.Group()
  piezoGroup.position.y = -0.68
  root.add(piezoGroup)

  const piezoCup = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.28, 0.11, 24), pal.slate)
  piezoCup.position.y = -0.04
  attachInkOutline(piezoCup, 18)
  piezoGroup.add(piezoCup)

  // Stainless Retaining Clamp Ring + 4 Micro Fasteners + Dual EPDM Silicone O-Rings
  const clampRing = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.022, 8, 24), pal.silver)
  clampRing.rotation.x = Math.PI / 2
  clampRing.position.y = 0.04
  attachInkOutline(clampRing, 18)
  piezoGroup.add(clampRing)

  for (let s = 0; s < 4; s++) {
    const a = (s / 4) * Math.PI * 2
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.03, 6), pal.darkInk)
    screw.position.set(Math.cos(a) * 0.25, 0.055, Math.sin(a) * 0.25)
    piezoGroup.add(screw)
  }

  const oRing = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.024, 8, 22), pal.darkInk)
  oRing.rotation.x = Math.PI / 2
  oRing.position.y = 0.02
  piezoGroup.add(oRing)

  const brassMount = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 22), pal.amber)
  attachInkOutline(brassMount, 18)
  piezoGroup.add(brassMount)

  const ceramicDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 20), pal.whiteShell)
  ceramicDisc.position.y = 0.03
  attachInkOutline(ceramicDisc, 18)
  piezoGroup.add(ceramicDisc)
  parts.algoNodes.push({ mesh: ceramicDisc, idx: 0 })

  // NTC Dry-Run Thermal Cutoff Probe right next to Piezo Disc
  const ntcProbe = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.09, 10), pal.copper)
  ntcProbe.position.set(0.26, 0.02, 0.14)
  attachInkOutline(ntcProbe, 16)
  piezoGroup.add(ntcProbe)

  addWire(piezoGroup, [[-0.04, -0.08, 0], [-0.06, -0.18, -0.06], [0.14, -0.26, -0.10]], 0.014, pal.terracotta)
  addWire(piezoGroup, [[0.04, -0.08, 0], [0.06, -0.18, -0.04], [0.18, -0.26, -0.06]], 0.014, pal.darkInk)

  tagPart(parts, "piezo-disc", piezoGroup)
  parts.explodables.push({
    mesh: piezoGroup,
    basePos: piezoGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.14, 0),
  })

  // -------------------------------------------------------------------------
  // 5. POLYPROPYLENE WATER RESERVOIR + GRADUATED RIBS + SNORKEL + OIL FILM
  // -------------------------------------------------------------------------
  const tankGroup = new THREE.Group()
  tankGroup.position.y = -0.24
  root.add(tankGroup)

  const waterMat = new THREE.MeshLambertMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.62,
    side: THREE.DoubleSide,
  })
  parts.materials.push(waterMat)

  // Visibly tint water reservoir from deep icy cyan (10°C) to warm golden amber (40°C)!
  const coolCol = new THREE.Color(0x38bdf8)
  const warmCol = new THREE.Color(0xf59e0b)
  parts.inputUpdaters.push((inputs) => {
    const t = Math.max(0, Math.min(1, ((inputs["waterTemp"] ?? 22) - 10) / 30))
    waterMat.color.copy(coolCol).lerp(warmCol, t)
  })

  const tankRim = new THREE.Mesh(new THREE.TorusGeometry(0.77, 0.032, 8, 30), pal.whiteShell)
  tankRim.rotation.x = Math.PI / 2
  tankRim.position.y = 0.36
  attachInkOutline(tankRim, 20)
  tankGroup.add(tankRim)

  // Max-Fill Graduated Ring & Lower Structural Flange
  const maxFillRing = new THREE.Mesh(new THREE.TorusGeometry(0.765, 0.012, 6, 30), pal.terracotta)
  maxFillRing.rotation.x = Math.PI / 2
  maxFillRing.position.y = 0.24
  tankGroup.add(maxFillRing)

  const waterPool = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.74, 0.68, 28), waterMat)
  attachInkOutline(waterPool, 24)
  tankGroup.add(waterPool)

  // Molded Side Air-Duct Snorkel channeling 5V blower air above water line
  addWire(
    tankGroup,
    [
      [-0.46, -0.60, 0.12],
      [-0.58, -0.28, 0.14],
      [-0.60, 0.16, 0.14],
      [-0.46, 0.44, 0.12],
    ],
    0.056,
    pal.slate
  )

  const oilLayer = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.03, 28), pal.amber)
  oilLayer.position.y = 0.35
  tankGroup.add(oilLayer)

  tagPart(parts, "water-reservoir", tankGroup)
  parts.explodables.push({
    mesh: tankGroup,
    basePos: tankGroup.position.clone(),
    explodeDir: new THREE.Vector3(-1.65, 0.22, 0),
  })

  // -------------------------------------------------------------------------
  // 6. MAGNETIC REED FLOAT SWITCH & DRY-RUN CUTOFF POST (Independent!)
  // -------------------------------------------------------------------------
  const floatGroup = new THREE.Group()
  floatGroup.position.set(0.44, -0.22, -0.18)
  root.add(floatGroup)

  const floatPost = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.60, 12), pal.slate)
  attachInkOutline(floatPost, 16)
  floatGroup.add(floatPost)

  // Sealed Glass Reed Switch Capsule inside Post Tip
  const reedCapsule = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.14, 8), pal.skyBlue)
  reedCapsule.position.y = 0.16
  floatGroup.add(reedCapsule)

  const floatRing = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.030, 8, 18), pal.sandyOrange)
  floatRing.rotation.x = Math.PI / 2
  floatRing.position.y = 0.20
  attachInkOutline(floatRing, 16)
  floatGroup.add(floatRing)

  const stopCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 12), pal.darkInk)
  stopCollar.position.y = 0.30
  floatGroup.add(stopCollar)

  addWire(
    floatGroup,
    [
      [0, -0.28, 0],
      [0, -0.48, 0],
      [-0.18, -0.66, 0.04],
    ],
    0.012,
    pal.skyBlue
  )

  tagPart(parts, "float-sensor", floatGroup)
  parts.explodables.push({
    mesh: floatGroup,
    basePos: floatGroup.position.clone(),
    explodeDir: new THREE.Vector3(-1.42, 0.68, -0.95),
  })
}
