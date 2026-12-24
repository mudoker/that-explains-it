import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { solveLlmInference } from "@/data/llm-solver"

/**
 * Station 2 (Center, x = 0.0):
 *   - SXM GPU Carrier & Vapor-Chamber Shroud (`sxm-carrier`)
 *   - Central Gold Residual Stream Bus (`residual-stream`)
 *   - Volumetric Q, K, V Projection Tensor Grids (`qkv-projections`)
 *   - 6×6 Volumetric Causal Attention Matrix (`attention-matrix`)
 *   - SwiGLU Feed-Forward MLP & MoE Expert Tier (`mlp-swiglu`)
 */
export function buildAttentionCore(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  const core = new THREE.Group()
  core.position.set(0, -0.34, 0)
  root.add(core)

  // === 1. SXM GPU CARRIER & VAPOR SHROUD (`sxm-carrier`) ===
  const carrier = new THREE.Group()
  core.add(carrier)

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.14, 0.96), pal.cream)
  plinth.position.set(0, -0.34, 0)
  attachInkOutline(plinth, 18)
  carrier.add(plinth)

  const subFrame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.05, 1.02), pal.darkInk)
  subFrame.position.set(0, -0.43, 0)
  attachInkOutline(subFrame, 18)
  carrier.add(subFrame)

  // SMD VRM power stages around front apron
  for (let i = 0; i < 6; i++) {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.045, 0.08), pal.copper)
    cap.position.set(-0.50 + i * 0.20, -0.25, 0.40)
    attachInkOutline(cap, 20)
    carrier.add(cap)
  }

  // Removable cutaway cover shell
  const shroud = new THREE.Group()
  carrier.add(shroud)
  const capPlate = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.04, 0.96), pal.whiteShell)
  capPlate.position.set(0, 1.12, 0)
  attachInkOutline(capPlate, 18)
  shroud.add(capPlate)
  for (const sx of [-0.66, 0.66]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.38, 0.10), pal.slate)
    post.position.set(sx, 0.41, -0.43)
    attachInkOutline(post, 18)
    shroud.add(post)
  }
  parts.cutawayShells.push(shroud)

  tagPart(parts, "sxm-carrier", carrier)
  parts.explodables.push({
    mesh: carrier,
    basePos: carrier.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.32, 0),
  })

  // === 2. CENTRAL GOLD RESIDUAL STREAM BUS (`residual-stream`) ===
  const resBus = new THREE.Group()
  core.add(resBus)

  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.34, 0.08), pal.amber)
  spine.position.set(0, 0.41, -0.36)
  attachInkOutline(spine, 18)
  resBus.add(spine)

  const pulses: THREE.Mesh[] = []
  for (let i = 0; i < 4; i++) {
    const orb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.10), pal.claudeOrange)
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

  // === 3. VOLUMETRIC Q, K, V PROJECTION TENSOR GRIDS (`qkv-projections`) ===
  const qkvGroup = new THREE.Group()
  qkvGroup.position.set(0, -0.12, 0.18)
  core.add(qkvGroup)

  const qkvMeta = [
    { x: -0.42, mat: pal.claudeOrange },
    { x: 0, mat: pal.skyBlue },
    { x: 0.42, mat: pal.sage },
  ]
  const qkvCells: { mesh: THREE.Mesh; row: number }[] = []

  qkvMeta.forEach(({ x, mat }) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.32), pal.darkInk)
    base.position.set(x, -0.09, 0)
    attachInkOutline(base, 20)
    qkvGroup.add(base)

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const cell = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.065, 0.055), mat)
        cell.position.set(x - 0.105 + c * 0.07, -0.04, -0.105 + r * 0.07)
        attachInkOutline(cell, 24)
        qkvGroup.add(cell)
        qkvCells.push({ mesh: cell, row: r })
      }
    }
  })

  tagPart(parts, "qkv-projections", qkvGroup)
  parts.explodables.push({
    mesh: qkvGroup,
    basePos: qkvGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.02, 0.62),
  })

  // === 4. 6×6 VOLUMETRIC CAUSAL ATTENTION MATRIX (`attention-matrix`) ===
  const attnGroup = new THREE.Group()
  attnGroup.position.set(0, 0.28, -0.02)
  core.add(attnGroup)

  const attnTray = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.04, 0.56), pal.cream)
  attachInkOutline(attnTray, 18)
  attnGroup.add(attnTray)

  const barGeo = new THREE.BoxGeometry(0.095, 1, 0.062)
  barGeo.translate(0, 0.5, 0)
  const attnBars: { mesh: THREE.Mesh; i: number; j: number; masked: boolean }[] = []

  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 6; j++) {
      const masked = j > i // Upper triangle = -∞ causal mask
      const mat = masked ? pal.darkInk : i === j ? pal.claudeOrange : pal.skyBlue
      const bar = new THREE.Mesh(barGeo, mat)
      bar.position.set(-0.34 + j * 0.136, 0.02, -0.19 + i * 0.076)
      bar.scale.y = masked ? 0.015 : 0.14
      attachInkOutline(bar, 24)
      attnGroup.add(bar)
      attnBars.push({ mesh: bar, i, j, masked })
    }
  }

  parts.brokenTiltParts.push({
    obj: attnGroup,
    baseRot: attnGroup.rotation.clone(),
    brokenRot: new THREE.Euler(0.14, 0.22, -0.2),
  })
  tagPart(parts, "attention-matrix", attnGroup)
  parts.explodables.push({
    mesh: attnGroup,
    basePos: attnGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.42, 0.08),
  })

  // === 5. SwiGLU MLP & MoE EXPERT TIER (`mlp-swiglu`) ===
  const mlpGroup = new THREE.Group()
  mlpGroup.position.set(0, 0.78, -0.02)
  core.add(mlpGroup)

  const mlpBase = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.04, 0.46), pal.slate)
  attachInkOutline(mlpBase, 18)
  mlpGroup.add(mlpBase)

  const experts: THREE.Mesh[] = []
  for (let e = 0; e < 4; e++) {
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.20, 0.34),
      e === 1 || e === 2 ? pal.claudeOrange : pal.lavender
    )
    slab.position.set(-0.33 + e * 0.22, 0.12, 0)
    attachInkOutline(slab, 20)
    mlpGroup.add(slab)
    experts.push(slab)
  }

  tagPart(parts, "mlp-swiglu", mlpGroup)
  parts.explodables.push({
    mesh: mlpGroup,
    basePos: mlpGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.96, 0.0),
  })

  parts.inputUpdaters.push((inputs, { elapsed, isBroken, isExploded }) => {
    const res = solveLlmInference(inputs, isBroken)
    const activeRows = Math.max(1, Math.round((res.activeHeads / 64) * 4))

    // Animate residual stream upward pulses
    pulses.forEach((orb, idx) => {
      orb.visible = !isBroken && !isExploded
      if (!orb.visible) return
      const u = (elapsed * 0.55 + idx / pulses.length) % 1
      orb.position.y = -0.20 + u * 1.24
    })

    // Show active head depth on QKV matrices
    qkvCells.forEach((c) => {
      const active = c.row < activeRows
      c.mesh.scale.y = active ? 1.0 + Math.sin(elapsed * 4 + c.row) * 0.12 : 0.35
    })

    // Animate lower-triangle softmax towers
    attnBars.forEach((b) => {
      if (b.masked) {
        b.mesh.scale.y = 0.015
        return
      }
      const diagBias = b.i === b.j ? 0.22 : 0.08
      const wave = 0.06 * (0.5 + 0.5 * Math.sin(elapsed * 3.0 + b.i * 0.9 - b.j * 0.7))
      b.mesh.scale.y = isBroken && b.j !== 0 ? 0.025 : diagBias + wave
    })

    // Scale MoE expert height gently with modelParams
    const pScale = 0.75 + (res.modelParams / 120) * 0.55
    experts.forEach((ex) => {
      ex.scale.y = pScale
    })
  })
}
