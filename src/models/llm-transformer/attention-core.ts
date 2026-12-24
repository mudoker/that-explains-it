import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"
import { createHardwarePalette, createSilkscreenPlate } from "@/lib/three/components/hardware-label"
import { solveLlmInference } from "@/data/llm-solver"
import { buildCarrierFrameAndMlp } from "./attention-deck-details"

/**
 * Station 2 (Center, x = 0.0):
 *   - Dark-Emerald SXM5 Carrier + RMSNorm Spine + Finned MoE Chiplets
 *   - Realistic Obsidian Q, K, V BGA Silicon Packages w/ Silkscreen Labels
 *   - Recessed Aluminum Causal Attention Wafer Bed w/ Flush Brass Divider
 */
export function buildAttentionCore(
  root: THREE.Group,
  parts: MovingPartsState
) {
  const hw = createHardwarePalette(parts)
  const core = new THREE.Group()
  core.position.set(0, -0.34, 0)
  root.add(core)

  const { pulses, experts } = buildCarrierFrameAndMlp(core, parts, hw)

  // === REALISTIC OBSIDIAN Q, K, V SILICON CHIPLETS (`qkv-projections`) ===
  const qkvGroup = new THREE.Group()
  qkvGroup.position.set(0, -0.17, 0.16)
  core.add(qkvGroup)

  const qkvMeta = [
    { x: -0.43, label: "Q · QUERY", busMat: hw.signalOrange, accent: "#EC8B53" },
    { x: 0, label: "K · KEY", busMat: hw.opticBlue, accent: "#3F7CA8" },
    { x: 0.43, label: "V · VALUE", busMat: hw.tealOptic, accent: "#1B7470" },
  ]
  const qkvCells: { mesh: THREE.Mesh; row: number }[] = []

  qkvMeta.forEach(({ x, label, busMat, accent }) => {
    const pkg = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.036, 0.34), hw.silicon)
    pkg.position.set(x, -0.09, 0)
    attachInkOutline(pkg, 20)
    qkvGroup.add(pkg)

    const bondFrame = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.012, 0.31), hw.copper)
    bondFrame.position.set(x, -0.068, 0)
    qkvGroup.add(bondFrame)

    // Fine brushed-steel tensor core micro-array (matte hardware, zero rainbow Legos!)
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const cell = new THREE.Mesh(
          new THREE.BoxGeometry(0.052, 0.048, 0.052),
          r === 0 ? busMat : hw.brushedSteel
        )
        cell.position.set(x - 0.105 + c * 0.07, -0.04, -0.105 + r * 0.07)
        attachInkOutline(cell, 24)
        qkvGroup.add(cell)
        qkvCells.push({ mesh: cell, row: r })
      }
    }

    // Crisp silkscreen nameplate facing viewer
    const plate = createSilkscreenPlate(parts, label, { width: 0.32, height: 0.052, accent })
    plate.position.set(x, -0.09, 0.178)
    qkvGroup.add(plate)

    // Slim copper/optic waveguide routing Q/K/V UP into Attention chamber
    qkvGroup.add(
      buildCurvedConduit({
        points: [
          new THREE.Vector3(x, -0.06, -0.16),
          new THREE.Vector3(x, 0.17, -0.26),
          new THREE.Vector3(x * 0.85, 0.44, -0.20),
        ],
        radius: 0.012,
        material: busMat,
        nutMat: hw.copper,
        addEndNuts: true,
        tubularSegments: 14,
      })
    )
  })

  tagPart(parts, "qkv-projections", qkvGroup)
  parts.explodables.push({
    mesh: qkvGroup,
    basePos: qkvGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.02, 0.62),
  })

  // === REALISTIC CAUSAL ATTENTION WAFER BED (`attention-matrix`) ===
  const attnGroup = new THREE.Group()
  attnGroup.position.set(0, 0.28, -0.02)
  core.add(attnGroup)

  const attnTray = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.044, 0.60), hw.aluminum)
  attachInkOutline(attnTray, 18)
  attnGroup.add(attnTray)

  const attnPlate = createSilkscreenPlate(parts, "CAUSAL ATTENTION (QKᵀ/√d)", {
    width: 0.72,
    height: 0.054,
  })
  attnPlate.position.set(0, 0.002, 0.308)
  attnGroup.add(attnPlate)

  // Flush diagonal brass Causal Mask Divider Bar cleanly separating -∞ upper triangle
  const maskBar = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.014, 0.014), hw.brass)
  maskBar.position.set(0.068, 0.026, 0.0)
  maskBar.rotation.y = -0.51
  attachInkOutline(maskBar, 18)
  attnGroup.add(maskBar)

  const barGeo = new THREE.BoxGeometry(0.092, 1, 0.060)
  barGeo.translate(0, 0.5, 0)
  const attnBars: { mesh: THREE.Mesh; i: number; j: number; masked: boolean }[] = []
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 6; j++) {
      const masked = j > i
      const mat = masked ? hw.charcoal : i === j ? hw.signalOrange : hw.opticBlue
      const bar = new THREE.Mesh(barGeo, mat)
      bar.position.set(-0.34 + j * 0.136, 0.02, -0.19 + i * 0.076)
      bar.scale.y = masked ? 0.014 : 0.12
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

  parts.inputUpdaters.push((inputs, { elapsed, isBroken, isExploded }) => {
    const res = solveLlmInference(inputs, isBroken)
    const activeRows = Math.max(1, Math.round((res.activeHeads / 64) * 4))

    pulses.forEach((orb, idx) => {
      orb.visible = !isBroken && !isExploded
      if (!orb.visible) return
      orb.position.y = -0.20 + ((elapsed * 0.55 + idx / pulses.length) % 1) * 1.24
    })
    qkvCells.forEach((c) => {
      c.mesh.scale.y = c.row < activeRows ? 1.0 + Math.sin(elapsed * 4 + c.row) * 0.1 : 0.38
    })
    attnBars.forEach((b) => {
      if (b.masked) {
        b.mesh.scale.y = 0.014
        return
      }
      const diagBias = b.i === b.j ? 0.20 : 0.08
      const wave = 0.055 * (0.5 + 0.5 * Math.sin(elapsed * 3.0 + b.i * 0.9 - b.j * 0.7))
      b.mesh.scale.y = isBroken && b.j !== 0 ? 0.025 : diagBias + wave
    })
    const pScale = 0.8 + (res.modelParams / 120) * 0.42
    experts.forEach((ex) => {
      ex.scale.y = pScale
    })
  })
}
