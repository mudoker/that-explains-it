import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"
import { createLiveInstrumentPanel, type LiveInstrumentPanel } from "@/lib/three/components/canvas-panel"
import { createHardwarePalette, createSilkscreenPlate } from "@/lib/three/components/hardware-label"

export interface ClientStationHandles {
  clientOled: LiveInstrumentPanel
  ingressCurve: THREE.CatmullRomCurve3
  natLedMats: THREE.MeshBasicMaterial[]
}

/**
 * Station 1 (Left, x = -1.96..-1.10):
 *   - Brushed-aluminum unibody Client Browser laptop with live 1:1 OLED viewport
 *   - Matte-graphite Local NAT Router & Stub DNS gateway with dual dipole antennas
 *   - Last-mile SMF-28 ingress fiber patch cleanly routed along port normal
 */
export function buildClientStation(root: THREE.Group, parts: MovingPartsState): ClientStationHandles {
  const hw = createHardwarePalette(parts)

  // === 1. CLIENT BROWSER UNIBODY LAPTOP (`client-laptop`) ===
  const laptop = new THREE.Group()
  laptop.position.set(-1.96, -0.58, 0.08)
  root.add(laptop)

  // Plinth base
  const lPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.05, 0.72), hw.charcoal)
  lPlinth.position.set(0, -0.155, 0)
  attachInkOutline(lPlinth, 18)
  laptop.add(lPlinth)

  // Brushed aluminum unibody deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.048, 0.58), hw.aluminum)
  deck.position.set(0, -0.105, 0.04)
  attachInkOutline(deck, 18)
  laptop.add(deck)

  // Recessed charcoal keyboard well + rows of keycaps
  const kbWell = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.012, 0.24), hw.charcoal)
  kbWell.position.set(0, -0.078, -0.06)
  laptop.add(kbWell)
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 11; c++) {
      const key = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.01, 0.044), hw.graphite)
      key.position.set(-0.275 + c * 0.055, -0.072, -0.145 + r * 0.054)
      laptop.add(key)
    }
  }

  // Force-touch trackpad
  const trackpad = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.008, 0.16), hw.brushedSteel)
  trackpad.position.set(0, -0.079, 0.175)
  attachInkOutline(trackpad, 22)
  laptop.add(trackpad)

  // Cylindrical rear display hinge
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.62, 14), hw.charcoal)
  hinge.rotation.z = Math.PI / 2
  hinge.position.set(0, -0.078, -0.235)
  attachInkOutline(hinge, 18)
  laptop.add(hinge)

  // Angled lid + exact 1:1 supersampled Live Browser OLED (0.72 / 0.44 == 324 / 198)
  const screenPivot = new THREE.Group()
  screenPivot.position.set(0, -0.075, -0.24)
  screenPivot.rotation.x = -0.24
  laptop.add(screenPivot)

  const clientOled = createLiveInstrumentPanel(parts, {
    width: 0.72,
    height: 0.44,
    pxW: 324,
    pxH: 198,
    bezelMat: hw.charcoal,
  })
  clientOled.group.position.set(0, 0.27, 0.0)
  screenPivot.add(clientOled.group)

  const laptopPlate = createSilkscreenPlate(parts, "CLIENT BROWSER", { width: 0.56, height: 0.058 })
  laptopPlate.position.set(0, -0.15, 0.368)
  laptop.add(laptopPlate)

  tagPart(parts, "client-laptop", laptop)
  parts.explodables.push({
    mesh: laptop,
    basePos: laptop.position.clone(),
    explodeDir: new THREE.Vector3(-0.62, 0.12, 0.24),
  })

  // Patch cable from laptop side USB-C / Ethernet to local NAT gateway
  const patchCable = buildCurvedConduit({
    points: [
      new THREE.Vector3(-1.54, -0.68, -0.04),
      new THREE.Vector3(-1.46, -0.68, -0.14),
      new THREE.Vector3(-1.42, -0.66, -0.14),
    ],
    radius: 0.012,
    material: hw.signalOrange,
    nutMat: hw.copper,
    addEndNuts: true,
    tubularSegments: 12,
  })
  root.add(patchCable)

  // === 2. LOCAL NAT ROUTER & STUB DNS GATEWAY (`local-nat-gateway`) ===
  const nat = new THREE.Group()
  nat.position.set(-1.26, -0.60, -0.14)
  root.add(nat)

  const natBase = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.36), hw.charcoal)
  natBase.position.set(0, -0.135, 0)
  attachInkOutline(natBase, 18)
  nat.add(natBase)

  // Internal PCB + obsidian SoC (visible in X-Ray & Section views)
  const natPcb = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.024, 0.28), hw.pcbGreen)
  natPcb.position.set(0, -0.095, 0)
  attachInkOutline(natPcb, 20)
  nat.add(natPcb)
  const natSoc = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.032, 0.11), hw.silicon)
  natSoc.position.set(0, -0.068, 0)
  attachInkOutline(natSoc, 20)
  nat.add(natSoc)
  const natSink = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.016, 0.08), hw.brushedSteel)
  natSink.position.set(0, -0.044, 0)
  nat.add(natSink)

  // Removable graphite enclosure shell for Section cutaway
  const natShell = new THREE.Group()
  nat.add(natShell)
  const natTop = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.34), hw.graphite)
  natTop.position.set(0, 0.04, 0)
  attachInkOutline(natTop, 18)
  natShell.add(natTop)
  for (const sx of [-0.165, 0.165]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.34), hw.graphite)
    sw.position.set(sx, -0.04, 0)
    attachInkOutline(sw, 18)
    natShell.add(sw)
  }
  const natBack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.03), hw.graphite)
  natBack.position.set(0, -0.04, -0.155)
  attachInkOutline(natBack, 18)
  natShell.add(natBack)
  parts.cutawayShells.push(natShell)

  // Twin rear dipole antennas
  for (const ax of [-0.11, 0.11]) {
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.34, 10), hw.charcoal)
    ant.position.set(ax, 0.21, -0.13)
    attachInkOutline(ant, 20)
    nat.add(ant)
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), hw.signalOrange)
    tip.position.set(ax, 0.38, -0.13)
    nat.add(tip)
  }

  // Right-face copper SFP+ optical transceiver port
  const sfpCage = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.055, 0.075), hw.copper)
  sfpCage.position.set(0.185, -0.04, 0)
  attachInkOutline(sfpCage, 20)
  nat.add(sfpCage)

  // 4 live front status LEDs
  const natLedMats: THREE.MeshBasicMaterial[] = []
  for (let i = 0; i < 4; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: i === 2 ? 0xec8b53 : 0x66c282 })
    parts.materials.push(mat)
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.018, 0.014), mat)
    led.position.set(-0.09 + i * 0.06, -0.04, 0.165)
    led.userData.frameEffect = true
    led.raycast = () => {}
    nat.add(led)
    natLedMats.push(mat)
  }

  const natPlate = createSilkscreenPlate(parts, "NAT · STUB DNS", { width: 0.32, height: 0.046 })
  natPlate.position.set(0, -0.135, 0.186)
  nat.add(natPlate)

  tagPart(parts, "local-nat-gateway", nat)
  parts.explodables.push({
    mesh: nat,
    basePos: nat.position.clone(),
    explodeDir: new THREE.Vector3(-0.34, -0.26, -0.34),
  })

  // === 3. LAST-MILE INGRESS OPTICAL FIBER (`ingress-fiber`) ===
  const ingressCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.06, -0.64, -0.14),
    new THREE.Vector3(-0.92, -0.64, -0.14),
    new THREE.Vector3(-0.80, -0.44, -0.10),
    new THREE.Vector3(-0.70, -0.48, -0.06),
    new THREE.Vector3(-0.62, -0.48, -0.06),
  ])
  const ingressGroup = new THREE.Group()
  ingressGroup.add(
    buildCurvedConduit({
      points: ingressCurve.points,
      radius: 0.020,
      material: hw.tealOptic,
      nutMat: hw.copper,
      addEndNuts: true,
      tubularSegments: 22,
    })
  )
  root.add(ingressGroup)
  tagPart(parts, "ingress-fiber", ingressGroup)
  parts.explodables.push({
    mesh: ingressGroup,
    basePos: ingressGroup.position.clone(),
    explodeDir: new THREE.Vector3(-0.18, -0.42, 0.25),
  })

  return { clientOled, ingressCurve, natLedMats }
}
