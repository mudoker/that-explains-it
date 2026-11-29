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
 * Ultrasonic Diffuser Open-Top Wood Base Bowl, Populated 1.7 MHz Oscillator PCB +
 * Centrifugal Micro-Blower (Explodes cleanly out of base!), Piezo Transducer & Reservoir
 */
export function buildDiffuserReservoirAndTransducer(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. Hollow Open-Top Warm Wood-Grain Base Bowl + Rubber Feet + Ambient LED Ring
  const baseGroup = new THREE.Group()
  baseGroup.position.y = -0.95
  root.add(baseGroup)

  const baseFloor = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.04, 32), pal.copper)
  baseFloor.position.y = -0.17
  attachInkOutline(baseFloor, 22)
  baseGroup.add(baseFloor)

  const woodWall = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 0.86, 0.38, 32, 1, true),
    pal.copper
  )
  attachInkOutline(woodWall, 22)
  baseGroup.add(woodWall)

  const woodRim = new THREE.Mesh(new THREE.TorusGeometry(0.91, 0.026, 8, 32), pal.sandyOrange)
  woodRim.rotation.x = Math.PI / 2
  woodRim.position.y = 0.19
  baseGroup.add(woodRim)

  // 4 Anti-Slip Rubber Feet under Base
  for (let f = 0; f < 4; f++) {
    const a = (f / 4) * Math.PI * 2 + Math.PI / 4
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 12), pal.darkInk)
    foot.position.set(Math.cos(a) * 0.68, -0.21, Math.sin(a) * 0.68)
    baseGroup.add(foot)
  }

  // Rear 24V DC Barrel Power Jack & Front Mist/Timer Tactile Buttons on Base Wall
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
    explodeDir: new THREE.Vector3(0, -1.25, 0),
  })

  // 2. Populated 1.7 MHz Ultrasonic Oscillator Driver PCB + 5V Micro-Blower (Explodes cleanly out of bowl!)
  const elecGroup = new THREE.Group()
  elecGroup.position.y = -0.95
  root.add(elecGroup)

  const pcb = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.04, 28), pal.teal)
  pcb.position.y = -0.06
  attachInkOutline(pcb, 18)
  elecGroup.add(pcb)

  // 4 Brass PCB Standoffs + 6 Ambient SMD LED Diodes around Perimeter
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

  // Front Switch Daughterboard + 3-Wire Ribbon & Rear DC Input Harness
  const btnPcb = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.10, 0.035), pal.teal)
  btnPcb.position.set(0, -0.02, 0.72)
  attachInkOutline(btnPcb, 16)
  elecGroup.add(btnPcb)
  for (const xW of [-0.04, 0, 0.04]) {
    addWire(elecGroup, [[xW, -0.02, 0.70], [xW, -0.04, 0.56], [xW, -0.04, 0.44]], 0.011, pal.amber)
  }
  addWire(elecGroup, [[-0.03, -0.05, -0.74], [-0.04, -0.03, -0.56], [-0.04, -0.03, -0.44]], 0.013, pal.terracotta)
  addWire(elecGroup, [[0.03, -0.05, -0.74], [0.04, -0.03, -0.56], [0.04, -0.03, -0.44]], 0.013, pal.darkInk)

  // Toroidal Step-Up Inductor, Finned MOSFET Heatsink, 2 Electrolytic Caps, MCU & JST Headers
  const toroid = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.038, 10, 18), pal.copper)
  toroid.position.set(0.28, 0.04, -0.18)
  attachInkOutline(toroid, 16)
  elecGroup.add(toroid)

  const mosfetSink = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.18, 0.04), pal.silver)
  mosfetSink.position.set(0.32, 0.05, 0.16)
  attachInkOutline(mosfetSink, 16)
  elecGroup.add(mosfetSink)

  for (const [cx, cz] of [[0.05, -0.34], [0.22, -0.34]]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 12), pal.darkInk)
    cap.position.set(cx, 0.03, cz)
    attachInkOutline(cap, 16)
    elecGroup.add(cap)
  }
  const mcu = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.045, 0.17), pal.darkInk)
  mcu.position.set(0.02, -0.02, 0.28)
  attachInkOutline(mcu, 16)
  elecGroup.add(mcu)

  // 5V Centrifugal Micro-Blower Fan inside Snail Scroll Housing + Power Leads to PCB
  const blowerScroll = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 18), pal.slate)
  blowerScroll.position.set(-0.34, 0.03, 0.12)
  attachInkOutline(blowerScroll, 18)
  elecGroup.add(blowerScroll)

  const miniBlower = new THREE.Group()
  miniBlower.position.set(-0.34, 0.04, 0.12)
  elecGroup.add(miniBlower)
  parts.rotorsY.push(miniBlower)

  const blowerHub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 14), pal.silver)
  attachInkOutline(blowerHub, 18)
  miniBlower.add(blowerHub)
  for (let b = 0; b < 6; b++) {
    const a = (b / 6) * Math.PI * 2
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.016), pal.skyBlue)
    fin.position.set(Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14)
    fin.rotation.y = -a + 0.4
    miniBlower.add(fin)
  }
  addWire(elecGroup, [[-0.20, 0.02, 0.12], [-0.08, 0.02, 0.18], [-0.02, -0.03, 0.22]], 0.012, pal.terracotta)
  addWire(elecGroup, [[-0.20, 0.02, 0.16], [-0.08, 0.02, 0.22], [-0.02, -0.03, 0.26]], 0.012, pal.darkInk)

  tagPart(parts, "oscillator-base", elecGroup)
  parts.explodables.push({
    mesh: elecGroup,
    basePos: elecGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.42, 1.15),
  })

  // 3. 1.7 MHz Piezoelectric Ceramic Vibrating Disc + Silicone O-Ring + Shielded Harness
  const piezoGroup = new THREE.Group()
  piezoGroup.position.y = -0.68
  root.add(piezoGroup)

  const piezoCup = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.10, 22), pal.slate)
  piezoCup.position.y = -0.04
  attachInkOutline(piezoCup, 18)
  piezoGroup.add(piezoCup)

  const oRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.024, 8, 22), pal.darkInk)
  oRing.rotation.x = Math.PI / 2
  oRing.position.y = 0.02
  piezoGroup.add(oRing)

  const brassMount = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 22), pal.amber)
  attachInkOutline(brassMount, 18)
  piezoGroup.add(brassMount)

  const ceramicDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 20), pal.whiteShell)
  ceramicDisc.position.y = 0.03
  attachInkOutline(ceramicDisc, 18)
  piezoGroup.add(ceramicDisc)
  parts.algoNodes.push({ mesh: ceramicDisc, idx: 0 })

  addWire(piezoGroup, [[-0.04, -0.08, 0], [-0.06, -0.18, -0.06], [0.14, -0.26, -0.10]], 0.014, pal.terracotta)
  addWire(piezoGroup, [[0.04, -0.08, 0], [0.06, -0.18, -0.04], [0.18, -0.26, -0.06]], 0.014, pal.darkInk)

  tagPart(parts, "piezo-disc", piezoGroup)
  parts.explodables.push({
    mesh: piezoGroup,
    basePos: piezoGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.18, 0),
  })

  // 4. Polypropylene Water Reservoir + Molded Air-Duct Snorkel + Oil Film + Reed Float Sensor
  const tankGroup = new THREE.Group()
  tankGroup.position.y = -0.24
  root.add(tankGroup)

  const waterMat = new THREE.MeshLambertMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.58,
    side: THREE.DoubleSide,
  })
  parts.materials.push(waterMat)

  const tankRim = new THREE.Mesh(new THREE.TorusGeometry(0.77, 0.032, 8, 30), pal.whiteShell)
  tankRim.rotation.x = Math.PI / 2
  tankRim.position.y = 0.36
  attachInkOutline(tankRim, 20)
  tankGroup.add(tankRim)

  const waterPool = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.74, 0.68, 28), waterMat)
  attachInkOutline(waterPool, 24)
  tankGroup.add(waterPool)

  addWire(
    tankGroup,
    [
      [-0.44, -0.62, 0.14],
      [-0.58, -0.30, 0.14],
      [-0.60, 0.16, 0.14],
      [-0.46, 0.44, 0.12],
    ],
    0.055,
    pal.slate
  )

  const oilLayer = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.03, 28), pal.amber)
  oilLayer.position.y = 0.35
  tankGroup.add(oilLayer)

  const floatPost = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.58, 10), pal.slate)
  floatPost.position.set(0.44, 0.02, -0.18)
  attachInkOutline(floatPost, 16)
  tankGroup.add(floatPost)

  const floatRing = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.028, 8, 16), pal.sandyOrange)
  floatRing.rotation.x = Math.PI / 2
  floatRing.position.set(0.44, 0.22, -0.18)
  attachInkOutline(floatRing, 16)
  tankGroup.add(floatRing)

  addWire(
    tankGroup,
    [
      [0.44, -0.26, -0.18],
      [0.44, -0.48, -0.18],
      [0.24, -0.68, -0.14],
    ],
    0.012,
    pal.skyBlue
  )

  tagPart(parts, "water-reservoir", tankGroup)
  parts.explodables.push({
    mesh: tankGroup,
    basePos: tankGroup.position.clone(),
    explodeDir: new THREE.Vector3(-1.45, 0.18, 0),
  })
}
