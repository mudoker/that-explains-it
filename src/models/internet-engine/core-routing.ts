import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { createHardwarePalette, createSilkscreenPlate } from "@/lib/three/components/hardware-label"

export interface CoreRoutingHandles {
  leftShutter: THREE.Mesh
  rightShutter: THREE.Mesh
  dropFlashCube: THREE.Mesh
  dnsOrbs: THREE.Mesh[]
  apertureGlowMat: THREE.MeshBasicMaterial
}

/**
 * Station 2 (Center, x = 0.0):
 *   - 19" Matte-Graphite Anycast BGP Core Router (AS13335) with ASIC PCB + SFP+ cages
 *   - Front Mechanical TCP/QUIC cwnd Aperture Gate (twin sliding shutters)
 *   - Rear-Left 3-Tier Recursive DNS Resolver Tower (Root . → TLD .com → Auth NS)
 *   - Rear-Right Physical 5-Layer Disassembled PDU Frame (L2..L7 stack)
 */
export function buildCoreRoutingStation(
  root: THREE.Group,
  parts: MovingPartsState
): CoreRoutingHandles {
  const hw = createHardwarePalette(parts)

  // === 1. 19" ANYCAST BGP CORE ROUTER (`bgp-core-router`) ===
  const router = new THREE.Group()
  router.position.set(0, -0.34, 0)
  root.add(router)

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.07, 0.96), hw.charcoal)
  plinth.position.set(0, -0.41, 0)
  attachInkOutline(plinth, 18)
  router.add(plinth)

  // Dark-emerald forwarding PCB + central obsidian switching ASIC + heatsink
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.036, 0.76), hw.pcbGreen)
  pcb.position.set(0, -0.26, 0)
  attachInkOutline(pcb, 18)
  router.add(pcb)

  const asic = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.072, 0.32), hw.silicon)
  asic.position.set(0, -0.205, 0)
  attachInkOutline(asic, 18)
  router.add(asic)
  for (let f = 0; f < 6; f++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, 0.022), hw.brushedSteel)
    fin.position.set(0, -0.148, -0.12 + f * 0.048)
    router.add(fin)
  }
  // Copper VRM chokes around ASIC
  for (const sx of [-0.34, 0.34]) {
    for (let z = -0.20; z <= 0.20; z += 0.13) {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.07), hw.copper)
      cap.position.set(sx, -0.215, z)
      attachInkOutline(cap, 20)
      router.add(cap)
    }
  }

  // Left & Right SFP+ optical cages matching fiber endpoints at y=-0.48 world (-0.14 local)
  for (const sx of [-0.61, 0.61]) {
    const cage = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.11, 0.20), hw.copper)
    cage.position.set(sx, -0.14, -0.06)
    attachInkOutline(cage, 20)
    router.add(cage)
  }

  // Brushed aluminum 19" rack ears
  for (const sx of [-0.59, 0.59]) {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.78, 0.06), hw.aluminum)
    ear.position.set(sx, 0, 0.45)
    attachInkOutline(ear, 18)
    router.add(ear)
  }

  // Backplane
  const rear = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.76, 0.06), hw.graphite)
  rear.position.set(0, 0, -0.45)
  attachInkOutline(rear, 18)
  router.add(rear)

  // Removable top & side shell (Section cutaway reveals switching fabric!)
  const shell = new THREE.Group()
  router.add(shell)
  const topDeck = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.052, 0.94), hw.graphite)
  topDeck.position.set(0, 0.365, 0)
  attachInkOutline(topDeck, 18)
  shell.add(topDeck)
  for (const sx of [-0.585, 0.585]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.74, 0.92), hw.graphite)
    sw.position.set(sx, 0, 0)
    attachInkOutline(sw, 18)
    shell.add(sw)
  }
  parts.cutawayShells.push(shell)

  const routerPlate = createSilkscreenPlate(parts, "ANYCAST BGP · AS13335", { width: 0.84, height: 0.062 })
  routerPlate.position.set(0, -0.41, 0.488)
  router.add(routerPlate)

  tagPart(parts, "bgp-core-router", router)
  parts.explodables.push({
    mesh: router,
    basePos: router.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.34, 0),
  })

  // === 2. MECHANICAL TCP/QUIC `cwnd` CONGESTION APERTURE (`cwnd-aperture`) ===
  const gate = new THREE.Group()
  gate.position.set(0, 0.24, 0.26)
  root.add(gate)

  // Steel top/bottom slide rails + side anchor stanchions
  for (const ry of [-0.17, 0.17]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.042, 0.12), hw.brushedSteel)
    rail.position.set(0, ry, 0)
    attachInkOutline(rail, 18)
    gate.add(rail)
  }
  for (const sx of [-0.42, 0.42]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.38, 0.12), hw.charcoal)
    post.position.set(sx, 0, 0)
    attachInkOutline(post, 18)
    gate.add(post)
  }

  // Twin opposing mechanical shutter doors
  const apertureGlowMat = new THREE.MeshBasicMaterial({ color: 0xec8b53 })
  parts.materials.push(apertureGlowMat)

  const makeShutter = (side: -1 | 1) => {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.29, 0.068), hw.graphite)
    s.position.set(side * 0.23, 0, 0)
    attachInkOutline(s, 18)
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.27, 0.076), apertureGlowMat)
    edge.position.set(-side * 0.125, 0, 0)
    s.add(edge)
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.032, 0.078), hw.copper)
    rib.position.set(side * 0.02, 0, 0)
    s.add(rib)
    return s
  }
  const leftShutter = makeShutter(-1)
  const rightShutter = makeShutter(1)
  gate.add(leftShutter, rightShutter)

  // Center dropped-packet flash cube (hidden unless high loss)
  const dropFlashCube = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), hw.signalOrange)
  dropFlashCube.userData.frameEffect = true
  dropFlashCube.raycast = () => {}
  dropFlashCube.visible = false
  attachInkOutline(dropFlashCube, 20)
  gate.add(dropFlashCube)

  const gatePlate = createSilkscreenPlate(parts, "TCP/QUIC CWND GATE", { width: 0.62, height: 0.052 })
  gatePlate.position.set(0, -0.17, 0.068)
  gate.add(gatePlate)

  tagPart(parts, "cwnd-aperture", gate)
  parts.explodables.push({
    mesh: gate,
    basePos: gate.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.28, 0.68),
  })

  // === 3. 3-TIER RECURSIVE DNS RESOLVER TOWER (`dns-hierarchy-tower`) ===
  const dns = new THREE.Group()
  dns.position.set(-0.34, 0.05, -0.22)
  root.add(dns)

  const dnsBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.045, 0.34), hw.charcoal)
  dnsBase.position.set(0, 0.022, 0)
  attachInkOutline(dnsBase, 18)
  dns.add(dnsBase)

  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.032, 0.56, 12), hw.brushedSteel)
  spine.position.set(0, 0.31, 0)
  attachInkOutline(spine, 20)
  dns.add(spine)

  const tiers: { y: number; r: number; mat: THREE.Material }[] = [
    { y: 0.16, r: 0.17, mat: hw.graphite }, // AUTH NS
    { y: 0.34, r: 0.135, mat: hw.opticBlue }, // TLD .COM
    { y: 0.52, r: 0.10, mat: hw.aluminum }, // ROOT .
  ]
  const dnsOrbs: THREE.Mesh[] = []
  tiers.forEach((t, i) => {
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(t.r, t.r, 0.055, 18), t.mat)
    disk.position.set(0, t.y, 0)
    attachInkOutline(disk, 20)
    dns.add(disk)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(t.r + 0.008, 0.009, 6, 20), hw.copper)
    ring.rotation.x = Math.PI / 2
    ring.position.set(0, t.y, 0)
    dns.add(ring)

    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), i === 2 ? hw.signalOrange : hw.ceramicWhite)
    orb.userData.frameEffect = true
    orb.raycast = () => {}
    dns.add(orb)
    dnsOrbs.push(orb)
  })

  const dnsPlate = createSilkscreenPlate(parts, "DNS ROOT→TLD→AUTH", { width: 0.40, height: 0.048 })
  dnsPlate.position.set(0, 0.022, 0.178)
  dns.add(dnsPlate)

  tagPart(parts, "dns-hierarchy-tower", dns)
  parts.explodables.push({
    mesh: dns,
    basePos: dns.position.clone(),
    explodeDir: new THREE.Vector3(-0.32, 0.62, -0.34),
  })

  // === 4. PHYSICAL 5-LAYER DISASSEMBLED PDU STACK (`pdu-encapsulation`) ===
  const pduAnchor = new THREE.Group()
  pduAnchor.position.set(0.30, 0.05, -0.18)
  root.add(pduAnchor)

  const pduPedestal = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.045, 0.34), hw.copper)
  pduPedestal.position.set(0, 0.022, 0)
  attachInkOutline(pduPedestal, 18)
  pduAnchor.add(pduPedestal)
  const pduPlate = createSilkscreenPlate(parts, "PDU L2→L7 STACK", { width: 0.38, height: 0.048 })
  pduPlate.position.set(0, 0.022, 0.178)
  pduAnchor.add(pduPlate)

  const layerSpecs: { w: number; d: number; h: number; mat: THREE.Material }[] = [
    { w: 0.36, d: 0.28, h: 0.058, mat: hw.charcoal }, // L2 Ethernet
    { w: 0.31, d: 0.24, h: 0.058, mat: hw.graphite }, // L3 IPv6
    { w: 0.26, d: 0.20, h: 0.058, mat: hw.brushedSteel }, // L4 TCP/QUIC
    { w: 0.21, d: 0.16, h: 0.058, mat: hw.tealOptic }, // L6 TLS 1.3
    { w: 0.16, d: 0.12, h: 0.068, mat: hw.signalOrange }, // L7 HTTP Payload
  ]
  layerSpecs.forEach((spec, idx) => {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(spec.w, spec.h, spec.d), spec.mat)
    const yWorld = 0.05 + 0.08 + idx * 0.088
    slab.position.set(0.30, yWorld, -0.18)
    attachInkOutline(slab, 20)
    root.add(slab)
    tagPart(parts, "pdu-encapsulation", slab)
    parts.explodables.push({
      mesh: slab,
      basePos: slab.position.clone(),
      explodeDir: new THREE.Vector3(0.28, 0.35 + idx * 0.24, -0.28),
    })
  })
  tagPart(parts, "pdu-encapsulation", pduAnchor)
  parts.explodables.push({
    mesh: pduAnchor,
    basePos: pduAnchor.position.clone(),
    explodeDir: new THREE.Vector3(0.28, 0.15, -0.28),
  })

  return { leftShutter, rightShutter, dropFlashCube, dnsOrbs, apertureGlowMat }
}
