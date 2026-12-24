import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"
import { createSilkscreenPlate, type HardwarePalette } from "@/lib/three/components/hardware-label"

/**
 * Realistic Dark-Emerald SXM5 GPU Carrier, VRM Power Apron, Brass Residual Spine & MoE Silicon Chiplets
 */
export function buildCarrierFrameAndMlp(
  core: THREE.Group,
  parts: MovingPartsState,
  hw: HardwarePalette
): { pulses: THREE.Mesh[]; experts: THREE.Mesh[]; expertBars: THREE.Mesh[] } {
  // === 1. DARK-EMERALD SXM5 GPU CARRIER (`sxm-carrier`) ===
  const carrier = new THREE.Group()
  core.add(carrier)

  const pcbDeck = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 1.00), hw.pcbGreen)
  pcbDeck.position.set(0, -0.36, 0)
  attachInkOutline(pcbDeck, 18)
  carrier.add(pcbDeck)

  const coldPlate = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.06, 1.06), hw.charcoal)
  coldPlate.position.set(0, -0.43, 0)
  attachInkOutline(coldPlate, 18)
  carrier.add(coldPlate)

  // Gold edge connector tabs along front bottom + dark-charcoal VRM chokes & silver caps
  for (let i = 0; i < 6; i++) {
    const x = -0.52 + i * 0.208
    const choke = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.044, 0.082), hw.graphite)
    choke.position.set(x, -0.295, 0.40)
    attachInkOutline(choke, 20)
    carrier.add(choke)
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.052, 10), hw.brushedSteel)
    cap.position.set(x + 0.06, -0.292, 0.33)
    attachInkOutline(cap, 20)
    carrier.add(cap)
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.015, 0.016), hw.brass)
    pad.position.set(x, -0.385, 0.502)
    carrier.add(pad)
  }

  const nameplate = createSilkscreenPlate(parts, "SXM5 TRANSFORMER", { width: 0.62, height: 0.075 })
  nameplate.position.set(0, -0.425, 0.535)
  carrier.add(nameplate)

  // Dual braided 12VHPWR power busbars on left side
  for (const bz of [-0.14, 0.14]) {
    carrier.add(
      buildCurvedConduit({
        points: [new THREE.Vector3(-0.71, -0.29, bz), new THREE.Vector3(-0.62, -0.24, bz), new THREE.Vector3(-0.56, -0.29, bz)],
        radius: 0.014,
        material: hw.charcoal,
        nutMat: hw.copper,
        addEndNuts: true,
        tubularSegments: 10,
      })
    )
  }

  // 4 Slim Brushed-Steel Corner Pillars + Finned Vapor-Chamber Top Lid (cutawayShells)
  const shroud = new THREE.Group()
  carrier.add(shroud)
  const capPlate = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.042, 1.00), hw.graphite)
  capPlate.position.set(0, 1.14, 0)
  attachInkOutline(capPlate, 18)
  shroud.add(capPlate)
  for (let f = 0; f < 10; f++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.032, 0.022), hw.aluminum)
    fin.position.set(0, 1.178, -0.38 + f * 0.084)
    attachInkOutline(fin, 22)
    shroud.add(fin)
  }
  for (const sx of [-0.66, 0.66]) {
    for (const sz of [-0.45, 0.45]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.042, 1.44, 0.042), hw.brushedSteel)
      col.position.set(sx, 0.40, sz)
      attachInkOutline(col, 18)
      shroud.add(col)
      const capBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.022, 6), hw.brass)
      capBolt.position.set(sx, 1.168, sz)
      shroud.add(capBolt)
    }
  }
  parts.cutawayShells.push(shroud)

  tagPart(parts, "sxm-carrier", carrier)
  parts.explodables.push({
    mesh: carrier,
    basePos: carrier.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.32, 0),
  })

  // === 2. CENTRAL MACHINED BRASS RESIDUAL BUS + RMSNorm CLAMPS (`residual-stream`) ===
  const resBus = new THREE.Group()
  core.add(resBus)
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.42, 0.08), hw.brass)
  spine.position.set(0, 0.40, -0.36)
  attachInkOutline(spine, 18)
  resBus.add(spine)

  for (const cy of [-0.08, 0.30, 0.78]) {
    const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.055, 0.125), hw.graphite)
    clamp.position.set(0, cy, -0.36)
    attachInkOutline(clamp, 18)
    resBus.add(clamp)
  }
  for (const hx of [-0.14, 0.14]) {
    const hp = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.38, 10), hw.copper)
    hp.position.set(hx, 0.40, -0.36)
    resBus.add(hp)
  }
  const pulses: THREE.Mesh[] = []
  for (let i = 0; i < 4; i++) {
    const orb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.048, 0.10), hw.signalOrange)
    orb.position.set(0, -0.18 + i * 0.34, -0.36)
    orb.userData.frameEffect = true
    orb.raycast = () => {}
    resBus.add(orb)
    pulses.push(orb)
  }
  tagPart(parts, "residual-stream", resBus)
  parts.explodables.push({
    mesh: resBus,
    basePos: resBus.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.12, -0.58),
  })

  // === 3. SwiGLU MLP / MoE MEZZANINE PCB + 6 FINNED SILICON CHIPLETS (`mlp-swiglu`) ===
  const mlpGroup = new THREE.Group()
  mlpGroup.position.set(0, 0.78, -0.02)
  core.add(mlpGroup)

  const mlpBoard = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.036, 0.54), hw.pcbGreen)
  attachInkOutline(mlpBoard, 18)
  mlpGroup.add(mlpBoard)

  const routerIc = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.038, 0.10), hw.silicon)
  routerIc.position.set(0, 0.036, 0.18)
  attachInkOutline(routerIc, 18)
  mlpGroup.add(routerIc)

  const moePlate = createSilkscreenPlate(parts, "SwiGLU / MoE ROUTER", { width: 0.56, height: 0.055 })
  moePlate.position.set(0, 0.004, 0.275)
  mlpGroup.add(moePlate)

  const experts: THREE.Mesh[] = []
  const expertBars: THREE.Mesh[] = []
  for (let e = 0; e < 6; e++) {
    const ex = -0.40 + e * 0.16
    const active = e === 1 || e === 3 || e === 4
    // Realistic matte-graphite silicon chiplet die + brushed-steel cooling fin top
    const chip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.26), hw.graphite)
    chip.position.set(ex, 0.098, -0.05)
    attachInkOutline(chip, 20)
    mlpGroup.add(chip)
    experts.push(chip)

    for (let k = -1; k <= 1; k++) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.028, 0.22), hw.brushedSteel)
      fin.position.set(ex + k * 0.036, 0.19, -0.05)
      mlpGroup.add(fin)
    }
    // Slim illuminated active-expert LED strip ONLY (zero pink/purple toy cubes!)
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.10, 0.018, 0.02),
      active ? hw.signalOrange : hw.charcoal
    )
    led.position.set(ex, 0.165, 0.085)
    mlpGroup.add(led)
    expertBars.push(led)

    const trace = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, 0.008, 0.09),
      active ? hw.brass : hw.brushedSteel
    )
    trace.position.set(ex, 0.022, 0.115)
    mlpGroup.add(trace)
  }

  tagPart(parts, "mlp-swiglu", mlpGroup)
  parts.explodables.push({
    mesh: mlpGroup,
    basePos: mlpGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.96, 0.0),
  })

  return { pulses, experts, expertBars }
}
