import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"

/**
 * Heavy CAD Structural Frame, 12-Phase VRM Apron, Residual RMSNorm Collars & MoE Router
 */
export function buildCarrierFrameAndMlp(
  core: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
): { pulses: THREE.Mesh[]; experts: THREE.Mesh[] } {
  // === 1. SXM GPU CARRIER, 4 CORNER PILLARS & 12-PHASE VRM (`sxm-carrier`) ===
  const carrier = new THREE.Group()
  core.add(carrier)

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.14, 1.00), pal.cream)
  plinth.position.set(0, -0.34, 0)
  attachInkOutline(plinth, 18)
  carrier.add(plinth)

  const coldPlate = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.055, 1.06), pal.darkInk)
  coldPlate.position.set(0, -0.435, 0)
  attachInkOutline(coldPlate, 18)
  carrier.add(coldPlate)

  // 12-phase VRM chokes + cylindrical electrolytic caps along front apron
  for (let i = 0; i < 6; i++) {
    const x = -0.52 + i * 0.208
    const choke = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.046, 0.082), pal.copper)
    choke.position.set(x, -0.25, 0.41)
    attachInkOutline(choke, 20)
    carrier.add(choke)
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.055, 10), pal.silver)
    cap.position.set(x + 0.06, -0.245, 0.34)
    attachInkOutline(cap, 20)
    carrier.add(cap)
  }

  // Dual braided 12VHPWR power busbars on left side
  for (const bz of [-0.14, 0.14]) {
    carrier.add(
      buildCurvedConduit({
        points: [
          new THREE.Vector3(-0.70, -0.26, bz),
          new THREE.Vector3(-0.62, -0.22, bz),
          new THREE.Vector3(-0.56, -0.26, bz),
        ],
        radius: 0.015,
        material: pal.darkInk,
        nutMat: pal.copper,
        addEndNuts: true,
        tubularSegments: 10,
      })
    )
  }

  // 4-Column Structural Aluminum Frame + Finned Vapor-Chamber Top Lid (in cutawayShells)
  const shroud = new THREE.Group()
  carrier.add(shroud)
  const capPlate = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.045, 1.00), pal.whiteShell)
  capPlate.position.set(0, 1.14, 0)
  attachInkOutline(capPlate, 18)
  shroud.add(capPlate)
  // Top heatsink cooling fins
  for (let f = 0; f < 9; f++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.032, 0.024), pal.silver)
    fin.position.set(0, 1.18, -0.36 + f * 0.09)
    attachInkOutline(fin, 22)
    shroud.add(fin)
  }
  for (const sx of [-0.66, 0.66]) {
    for (const sz of [-0.45, 0.45]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.048, 1.40, 0.048), pal.slate)
      col.position.set(sx, 0.42, sz)
      attachInkOutline(col, 18)
      shroud.add(col)
      const capBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.025, 6), pal.copper)
      capBolt.position.set(sx, 1.175, sz)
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

  // === 2. CENTRAL GOLD RESIDUAL STREAM BUS + 3 RMSNorm COLLARS (`residual-stream`) ===
  const resBus = new THREE.Group()
  core.add(resBus)
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.20, 1.38, 0.085), pal.amber)
  spine.position.set(0, 0.42, -0.36)
  attachInkOutline(spine, 18)
  resBus.add(spine)

  // 3 Machined Brass RMSNorm Collar Rings flanking the bus
  for (const cy of [-0.08, 0.30, 0.78]) {
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.055, 0.13), pal.copper)
    collar.position.set(0, cy, -0.36)
    attachInkOutline(collar, 18)
    resBus.add(collar)
  }
  // Dual copper thermal heatpipes flanking the spine
  for (const hx of [-0.15, 0.15]) {
    const hp = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.34, 10), pal.copper)
    hp.position.set(hx, 0.42, -0.36)
    resBus.add(hp)
  }
  const pulses: THREE.Mesh[] = []
  for (let i = 0; i < 4; i++) {
    const orb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.105), pal.claudeOrange)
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

  // === 3. SwiGLU MLP + MoE ROUTER GATE + 6 FINNED EXPERT BLADES (`mlp-swiglu`) ===
  const mlpGroup = new THREE.Group()
  mlpGroup.position.set(0, 0.78, -0.02)
  core.add(mlpGroup)

  const mlpBase = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.045, 0.52), pal.slate)
  attachInkOutline(mlpBase, 18)
  mlpGroup.add(mlpBase)

  // Dedicated MoE Router Gate IC on front apron with trace rails
  const routerIc = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.11), pal.darkInk)
  routerIc.position.set(0, 0.04, 0.21)
  attachInkOutline(routerIc, 18)
  mlpGroup.add(routerIc)

  const experts: THREE.Mesh[] = []
  for (let e = 0; e < 6; e++) {
    const ex = -0.39 + e * 0.156
    const active = e === 1 || e === 3 || e === 4
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(0.115, 0.21, 0.28),
      active ? pal.claudeOrange : pal.lavender
    )
    blade.position.set(ex, 0.13, -0.04)
    attachInkOutline(blade, 20)
    mlpGroup.add(blade)
    experts.push(blade)

    // Trace link from MoE Router -> each Expert Blade
    const trace = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.012, 0.10), active ? pal.claudeOrange : pal.silver)
    trace.position.set(ex, 0.03, 0.13)
    mlpGroup.add(trace)
  }

  tagPart(parts, "mlp-swiglu", mlpGroup)
  parts.explodables.push({
    mesh: mlpGroup,
    basePos: mlpGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.96, 0.0),
  })

  return { pulses, experts }
}
