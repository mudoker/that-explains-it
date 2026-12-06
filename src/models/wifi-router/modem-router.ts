import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"

/**
 * Fiber ONT Modem (x = -1.78) + Cat6 Ethernet WAN Patch Cable +
 * Wi-Fi 6E Tri-Band Router (x = -0.15) with Quad-Core SoC, RF Shield Cans & 4 Dipole Antennas
 */
export function buildModemAndWifiRouter(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. FIBER ONT / ISP MODEM (Left Station x = -1.78)
  const modemGroup = new THREE.Group()
  modemGroup.position.set(-1.78, -0.35, 0)
  root.add(modemGroup)

  const modemBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.92, 0.68), pal.slate)
  attachInkOutline(modemBody, 18)
  modemGroup.add(modemBody)

  // Front Status LEDs (PWR, PON, LOS, LAN)
  for (let l = 0; l < 4; l++) {
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.055, 0.04),
      l === 1 ? pal.sandyOrange : pal.sage
    )
    led.position.set(0.215, 0.24 - l * 0.14, 0.20)
    modemGroup.add(led)
  }

  // Incoming Fiber-Optic Patch Cord (Teal)
  const fiberLine = buildCurvedConduit({
    points: [
      new THREE.Vector3(-0.68, -0.44, -0.25),
      new THREE.Vector3(-0.35, -0.42, -0.20),
      new THREE.Vector3(-0.21, -0.26, -0.18),
    ],
    radius: 0.02,
    material: pal.teal,
  })
  modemGroup.add(fiberLine)
  tagPart(parts, "isp-modem", modemGroup)

  parts.explodables.push({
    mesh: modemGroup,
    basePos: modemGroup.position.clone(),
    explodeDir: new THREE.Vector3(-0.78, 0, 0),
  })

  // 2. CAT6 GIGABIT ETHERNET WAN PATCH CABLE (Modem -> Router)
  const ethCable = buildCurvedConduit({
    points: [
      new THREE.Vector3(-1.56, -0.58, 0.04),
      new THREE.Vector3(-1.22, -0.64, 0.16),
      new THREE.Vector3(-0.92, -0.62, 0.08),
      new THREE.Vector3(-0.72, -0.54, 0.0),
    ],
    radius: 0.026,
    material: pal.amber,
    nutMat: pal.darkInk,
    addEndNuts: true,
  })
  root.add(ethCable)
  tagPart(parts, "ethernet-wan", ethCable)

  // 3. WI-FI 6E TRI-BAND ROUTER (Center Station x = -0.15)
  const routerGroup = new THREE.Group()
  routerGroup.position.set(-0.15, -0.54, 0)
  root.add(routerGroup)

  // Lower Chassis Base + Rear WAN/LAN Port Block
  const routerBase = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.18, 0.86), pal.darkInk)
  routerBase.position.y = -0.09
  attachInkOutline(routerBase, 18)
  routerGroup.add(routerBase)

  // Internal Quad-Core Network SoC PCB + Finned Aluminum Heatsink + 3 RF Shield Cans
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.035, 0.74), pal.teal)
  pcb.position.y = 0.02
  attachInkOutline(pcb, 18)
  routerGroup.add(pcb)

  const socHeatsink = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.32), pal.silver)
  socHeatsink.position.set(0, 0.095, 0)
  attachInkOutline(socHeatsink, 18)
  routerGroup.add(socHeatsink)

  for (let rf = 0; rf < 3; rf++) {
    const can = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.18), pal.amber)
    can.position.set(-0.32 + rf * 0.32, 0.065, 0.24)
    attachInkOutline(can, 18)
    routerGroup.add(can)
  }
  tagPart(parts, "router-soc", pcb)
  tagPart(parts, "router-soc", socHeatsink)

  // Removable Ventilated Top Router Lid (Complete in Solid; opens in Section!)
  const topLid = new THREE.Group()
  const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.12, 0.88), pal.whiteShell)
  lidMesh.position.y = 0.14
  attachInkOutline(lidMesh, 18)
  topLid.add(lidMesh)
  for (let v = -3; v <= 3; v++) {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.015, 0.03), pal.slate)
    vent.position.set(0, 0.205, v * 0.085)
    topLid.add(vent)
  }
  routerGroup.add(topLid)
  parts.cutawayShells.push(topLid)
  parts.explodables.push({
    mesh: topLid,
    basePos: topLid.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.88, 0),
  })

  // 4 Articulated External High-Gain Dipole Antennas (2.4 / 5 / 6 GHz MU-MIMO)
  const antennaGroup = new THREE.Group()
  routerGroup.add(antennaGroup)
  const antCoords: [number, number, number][] = [
    [-0.56, -0.36, 0.14],
    [-0.20, -0.44, 0.05],
    [0.20, -0.44, -0.05],
    [0.56, -0.36, -0.14],
  ]
  for (const [ax, az, tiltZ] of antCoords) {
    const paddle = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.96, 0.11), pal.darkInk)
    paddle.position.set(ax, 0.54, az)
    paddle.rotation.z = tiltZ
    attachInkOutline(paddle, 18)
    antennaGroup.add(paddle)

    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.08, 0.115), pal.sandyOrange)
    tip.position.set(ax - Math.sin(tiltZ) * 0.48, 0.54 + Math.cos(tiltZ) * 0.48, az)
    tip.rotation.z = tiltZ
    antennaGroup.add(tip)
  }
  tagPart(parts, "mimo-antennas", antennaGroup)

  parts.explodables.push({
    mesh: antennaGroup,
    basePos: antennaGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.65, -0.65),
  })
}
