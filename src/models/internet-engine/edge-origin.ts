import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildAxialFan } from "@/lib/three/components/fan"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"
import { createLiveInstrumentPanel, type LiveInstrumentPanel } from "@/lib/three/components/canvas-panel"
import { createHardwarePalette, createSilkscreenPlate } from "@/lib/three/components/hardware-label"

export interface EdgeOriginHandles {
  bayRoot: THREE.Group
  edgeGroup: THREE.Group
  telemetryOled: LiveInstrumentPanel
  backboneReqCurve: THREE.CatmullRomCurve3
  backboneRespCurve: THREE.CatmullRomCurve3
  isolateSlots: { body: THREE.Mesh; stripeMat: THREE.MeshBasicMaterial }[]
  nvmeLedMats: THREE.MeshBasicMaterial[]
  latencyBars: THREE.Mesh[]
}

/**
 * Station 3 (Right, x = +1.84):
 *   - Twin Subsea Optical Trunk (outbound request + inbound response)
 *   - Lower Origin VPC App Server & 4× Hot-Swap NVMe SQL Bay
 *   - Upper Edge CDN PoP with 8× V8 Isolate Cache Modules
 *   - Twin Rear Axial Cooling Fans
 *   - Top 6-Bar Latency Scope + Proportional Elevated 1:1 Telemetry OLED
 */
export function buildEdgeOriginStation(
  root: THREE.Group,
  parts: MovingPartsState
): EdgeOriginHandles {
  const hw = createHardwarePalette(parts)

  // === 1. SUBSEA DUAL OPTICAL TRUNK (`backbone-fiber`) ===
  const backboneReqCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.62, -0.45, -0.06), new THREE.Vector3(0.84, -0.45, -0.06),
    new THREE.Vector3(0.96, -0.22, -0.06), new THREE.Vector3(1.12, -0.31, -0.06),
    new THREE.Vector3(1.26, -0.31, -0.06),
  ])
  const backboneRespCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.26, -0.37, -0.06), new THREE.Vector3(1.12, -0.37, -0.06),
    new THREE.Vector3(0.96, -0.28, -0.06), new THREE.Vector3(0.84, -0.51, -0.06),
    new THREE.Vector3(0.62, -0.51, -0.06),
  ])
  const trunkGroup = new THREE.Group()
  trunkGroup.add(
    buildCurvedConduit({ points: backboneReqCurve.points, radius: 0.017, material: hw.copper, nutMat: hw.brass, addEndNuts: true, tubularSegments: 22 }),
    buildCurvedConduit({ points: backboneRespCurve.points, radius: 0.017, material: hw.tealOptic, nutMat: hw.copper, addEndNuts: true, tubularSegments: 22 })
  )
  root.add(trunkGroup)
  tagPart(parts, "backbone-fiber", trunkGroup)
  parts.explodables.push({
    mesh: trunkGroup,
    basePos: trunkGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.44, 0.30),
  })

  const bayRoot = new THREE.Group()
  bayRoot.position.set(1.84, -0.34, 0)
  root.add(bayRoot)

  // === 2. ORIGIN VPC APP SERVER & 4× NVMe SQL BAY (`origin-db-bay`) ===
  const originGroup = new THREE.Group()
  bayRoot.add(originGroup)

  const baseTray = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.06, 0.92), hw.charcoal)
  baseTray.position.set(0, -0.42, 0)
  attachInkOutline(baseTray, 18)
  originGroup.add(baseTray)

  const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.032, 0.70), hw.pcbGreen)
  pcb.position.set(0, -0.26, -0.02)
  attachInkOutline(pcb, 18)
  originGroup.add(pcb)

  // Central obsidian CPU socket + copper heatpipe arc
  const cpu = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.24), hw.silicon)
  cpu.position.set(0, -0.22, -0.14)
  attachInkOutline(cpu, 20)
  originGroup.add(cpu)
  originGroup.add(
    buildCurvedConduit({
      points: [new THREE.Vector3(-0.34, -0.24, -0.18), new THREE.Vector3(-0.38, -0.06, -0.28), new THREE.Vector3(-0.26, 0.06, -0.22)],
      radius: 0.012,
      material: hw.copper,
      tubularSegments: 12,
    })
  )

  // 4 Hot-Swap NVMe SQL database caddies with brushed-aluminum pull handles & live LEDs
  const nvmeLedMats: THREE.MeshBasicMaterial[] = []
  for (let i = 0; i < 4; i++) {
    const cx = -0.345 + i * 0.23
    const caddy = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, 0.26), hw.graphite)
    caddy.position.set(cx, -0.21, 0.22)
    attachInkOutline(caddy, 20)
    originGroup.add(caddy)

    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.026, 0.024), hw.aluminum)
    handle.position.set(cx, -0.22, 0.355)
    attachInkOutline(handle, 22)
    originGroup.add(handle)

    const ledMat = new THREE.MeshBasicMaterial({ color: 0x66c282 })
    parts.materials.push(ledMat)
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.022, 0.018), ledMat)
    led.position.set(cx - 0.055, -0.165, 0.354)
    led.userData.frameEffect = true
    led.raycast = () => {}
    originGroup.add(led)
    nvmeLedMats.push(ledMat)
  }

  const rearWall = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.78, 0.06), hw.graphite)
  rearWall.position.set(0, 0, -0.43)
  attachInkOutline(rearWall, 18)
  originGroup.add(rearWall)

  for (const sx of [-0.57, 0.57]) {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.80, 0.055), hw.aluminum)
    ear.position.set(sx, 0, 0.43)
    attachInkOutline(ear, 18)
    originGroup.add(ear)
  }

  const lid = new THREE.Group()
  originGroup.add(lid)
  const topPanel = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.048, 0.92), hw.graphite)
  topPanel.position.set(0, 0.39, 0)
  attachInkOutline(topPanel, 18)
  lid.add(topPanel)
  for (const sx of [-0.56, 0.56]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.78, 0.90), hw.graphite)
    sw.position.set(sx, 0, -0.01)
    attachInkOutline(sw, 18)
    lid.add(sw)
  }
  parts.cutawayShells.push(lid)

  const originPlate = createSilkscreenPlate(parts, "ORIGIN VPC · APP + SQL", { width: 0.76, height: 0.056 })
  originPlate.position.set(0, -0.415, 0.468)
  originGroup.add(originPlate)

  tagPart(parts, "origin-db-bay", originGroup)
  parts.explodables.push({
    mesh: originGroup,
    basePos: originGroup.position.clone(),
    explodeDir: new THREE.Vector3(0.42, -0.28, -0.20),
  })

  // === 3. EDGE CDN PoP & 8× V8 ISOLATE CACHE BLADE (`edge-cdn-blade`) ===
  const edgeGroup = new THREE.Group()
  edgeGroup.position.set(0, 0.08, 0.04)
  bayRoot.add(edgeGroup)

  const edgePcb = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.036, 0.56), hw.pcbGreen)
  attachInkOutline(edgePcb, 18)
  edgeGroup.add(edgePcb)

  const isolateSlots: { body: THREE.Mesh; stripeMat: THREE.MeshBasicMaterial }[] = []
  for (let i = 0; i < 8; i++) {
    const sx = -0.35 + i * 0.10
    const sock = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.020, 0.34), hw.charcoal)
    sock.position.set(sx, 0.024, 0)
    edgeGroup.add(sock)

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.070, 0.15, 0.28), hw.graphite)
    body.position.set(sx, 0.105, 0)
    attachInkOutline(body, 22)

    const stripeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    parts.materials.push(stripeMat)
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.050, 0.028, 0.016), stripeMat)
    stripe.position.set(0, 0.045, 0.142)
    stripe.userData.frameEffect = true
    stripe.raycast = () => {}
    body.add(stripe)
    edgeGroup.add(body)
    isolateSlots.push({ body, stripeMat })
  }

  const edgePlate = createSilkscreenPlate(parts, "EDGE CDN · V8 CACHE", { width: 0.64, height: 0.050 })
  edgePlate.position.set(0, -0.004, 0.288)
  edgeGroup.add(edgePlate)

  tagPart(parts, "edge-cdn-blade", edgeGroup)
  parts.explodables.push({
    mesh: edgeGroup,
    basePos: edgeGroup.position.clone(),
    explodeDir: new THREE.Vector3(0.26, 0.34, 0.42),
  })

  // === 4. TWIN REAR AXIAL COOLING FANS (`datacenter-cooling`) ===
  const fanGroup = new THREE.Group()
  bayRoot.add(fanGroup)
  for (const fx of [-0.28, 0.28]) {
    const fan = buildAxialFan({ bladeCount: 7, hubRadius: 0.05, outerRadius: 0.16, bladeChord: 0.055, hubMat: hw.charcoal, bladeMat: hw.brushedSteel, includeGrille: true, grilleMat: hw.aluminum, grilleZOffset: -0.08 })
    fan.root.position.set(fx, 0.08, -0.47)
    fanGroup.add(fan.root)
    parts.rotorsZ.push(fan.rotor)
  }
  tagPart(parts, "datacenter-cooling", fanGroup)
  parts.explodables.push({
    mesh: fanGroup,
    basePos: fanGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.05, -0.62),
  })

  // === 5. 6-BAR LATENCY SCOPE + ELEVATED 1:1 TELEMETRY OLED (`telemetry-oled`) ===
  const scope = new THREE.Group()
  scope.position.set(0, 0.44, 0)
  bayRoot.add(scope)

  const sBase = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.04, 0.46), hw.aluminum)
  attachInkOutline(sBase, 18)
  scope.add(sBase)

  const scopePlate = createSilkscreenPlate(parts, "TTFB · GOODPUT SCOPE", { width: 0.56, height: 0.050 })
  scopePlate.position.set(0, 0.002, 0.236)
  scope.add(scopePlate)

  const barGeo = new THREE.BoxGeometry(0.088, 1, 0.13)
  barGeo.translate(0, 0.5, 0)
  const latencyBars: THREE.Mesh[] = []
  for (let i = 0; i < 6; i++) {
    const bar = new THREE.Mesh(
      barGeo,
      i === 0 ? hw.signalOrange : i === 3 ? hw.opticBlue : hw.brushedSteel
    )
    bar.position.set(-0.325 + i * 0.13, 0.02, 0.10)
    bar.scale.y = 0.16
    attachInkOutline(bar, 22)
    scope.add(bar)
    latencyBars.push(bar)
  }

  for (const ax of [-0.34, 0.34]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.024, 0.58, 12), hw.charcoal)
    arm.position.set(ax, 0.31, -0.18)
    attachInkOutline(arm, 20)
    scope.add(arm)
  }

  // Exact 1:1 aspect ratio: 0.94 / 0.30 == 376 / 120
  const telemetryOled = createLiveInstrumentPanel(parts, {
    width: 0.94,
    height: 0.30,
    pxW: 376,
    pxH: 120,
    bezelMat: hw.charcoal,
  })
  telemetryOled.group.position.set(0, 0.68, -0.17)
  scope.add(telemetryOled.group)

  tagPart(parts, "telemetry-oled", scope)
  parts.explodables.push({
    mesh: scope,
    basePos: scope.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.86, 0),
  })

  return {
    bayRoot,
    edgeGroup,
    telemetryOled,
    backboneReqCurve,
    backboneRespCurve,
    isolateSlots,
    nvmeLedMats,
    latencyBars,
  }
}
