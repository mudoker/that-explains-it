import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"
import { solveLlmInference } from "@/data/llm-solver"
import { buildCarrierFrameAndMlp } from "./attention-deck-details"

/**
 * Station 2 (Center, x = 0.0):
 *   - SXM Carrier, 4-Column Frame, Residual Stream Collars & MoE Tier (attention-deck-details)
 *   - Q/K/V BGA Interposer Dies + Optical Bus Conduits UP into Attention Chamber
 *   - 6×6 Causal Attention Matrix w/ Diagonal Brass Causal Mask Divider Bar
 */
export function buildAttentionCore(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  const core = new THREE.Group()
  core.position.set(0, -0.34, 0)
  root.add(core)

  const { pulses, experts } = buildCarrierFrameAndMlp(core, parts, pal)

  // === Q, K, V BGA INTERPOSER PACKAGES + UPWARD OPTICAL BUSES (`qkv-projections`) ===
  const qkvGroup = new THREE.Group()
  qkvGroup.position.set(0, -0.14, 0.16)
  core.add(qkvGroup)

  const qkvMeta = [
    { x: -0.42, mat: pal.claudeOrange },
    { x: 0, mat: pal.skyBlue },
    { x: 0.42, mat: pal.sage },
  ]
  const qkvCells: { mesh: THREE.Mesh; row: number }[] = []

  qkvMeta.forEach(({ x, mat }) => {
    const pkg = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.036, 0.34), pal.darkInk)
    pkg.position.set(x, -0.09, 0)
    attachInkOutline(pkg, 20)
    qkvGroup.add(pkg)
    const bondRing = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.014, 0.31), pal.copper)
    bondRing.position.set(x, -0.068, 0)
    qkvGroup.add(bondRing)

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const cell = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.065, 0.055), mat)
        cell.position.set(x - 0.105 + c * 0.07, -0.03, -0.105 + r * 0.07)
        attachInkOutline(cell, 24)
        qkvGroup.add(cell)
        qkvCells.push({ mesh: cell, row: r })
      }
    }

    // Physical curved optical bus routing each Q/K/V die UP to the Attention chamber
    qkvGroup.add(
      buildCurvedConduit({
        points: [
          new THREE.Vector3(x, -0.06, -0.16),
          new THREE.Vector3(x, 0.16, -0.26),
          new THREE.Vector3(x * 0.85, 0.42, -0.20),
        ],
        radius: 0.013,
        material: mat,
        nutMat: pal.copper,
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

  // === 6×6 VOLUMETRIC CAUSAL ATTENTION CHAMBER (`attention-matrix`) ===
  const attnGroup = new THREE.Group()
  attnGroup.position.set(0, 0.28, -0.02)
  core.add(attnGroup)

  const attnTray = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.045, 0.60), pal.cream)
  attachInkOutline(attnTray, 18)
  attnGroup.add(attnTray)

  // Raised diagonal brass Causal Mask Divider Bar separating -∞ upper triangle!
  const maskBar = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.032, 0.018), pal.copper)
  maskBar.position.set(0.05, 0.038, -0.02)
  maskBar.rotation.y = -0.49
  attachInkOutline(maskBar, 18)
  attnGroup.add(maskBar)

  const barGeo = new THREE.BoxGeometry(0.095, 1, 0.062)
  barGeo.translate(0, 0.5, 0)
  const attnBars: { mesh: THREE.Mesh; i: number; j: number; masked: boolean }[] = []
  for (let i = 0; i < 6; i++) {
    for (let j = 0; j < 6; j++) {
      const masked = j > i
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

  parts.inputUpdaters.push((inputs, { elapsed, isBroken, isExploded }) => {
    const res = solveLlmInference(inputs, isBroken)
    const activeRows = Math.max(1, Math.round((res.activeHeads / 64) * 4))

    pulses.forEach((orb, idx) => {
      orb.visible = !isBroken && !isExploded
      if (!orb.visible) return
      orb.position.y = -0.20 + ((elapsed * 0.55 + idx / pulses.length) % 1) * 1.24
    })

    qkvCells.forEach((c) => {
      c.mesh.scale.y = c.row < activeRows ? 1.0 + Math.sin(elapsed * 4 + c.row) * 0.12 : 0.35
    })

    attnBars.forEach((b) => {
      if (b.masked) {
        b.mesh.scale.y = 0.015
        return
      }
      const diagBias = b.i === b.j ? 0.22 : 0.08
      const wave = 0.06 * (0.5 + 0.5 * Math.sin(elapsed * 3.0 + b.i * 0.9 - b.j * 0.7))
      b.mesh.scale.y = isBroken && b.j !== 0 ? 0.025 : diagBias + wave
    })

    const pScale = 0.75 + (res.modelParams / 120) * 0.55
    experts.forEach((ex) => {
      ex.scale.y = pScale
    })
  })
}
