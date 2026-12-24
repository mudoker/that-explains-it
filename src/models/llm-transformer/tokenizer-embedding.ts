import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"
import { createLiveInstrumentPanel } from "@/lib/three/components/canvas-panel"
import { solveLlmInference } from "@/data/llm-solver"

/**
 * Station 1 (Left, x = -1.86 zone):
 *   - Angled Desktop Prompt & BPE Console w/ Mechanical Keycaps (`bpe-tokenizer`, x = -2.28)
 *   - Calibrated Embedding Turntable + Central Brass Axle + Geared RoPE Gimbal (`embedding-rope`, x = -1.36)
 */
export function buildTokenizerAndEmbedding(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // === 1. DESKTOP PROMPT & BPE CONSOLE (x = -2.28) ===
  const tokRoot = new THREE.Group()
  tokRoot.position.set(-2.28, -0.34, 0)
  root.add(tokRoot)

  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.60, 0.055, 0.68), pal.darkInk)
  foot.position.set(0, -0.43, 0)
  attachInkOutline(foot, 18)
  tokRoot.add(foot)

  // Sculpted console base wedge + angled mechanical keyboard deck
  const baseBody = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.30, 0.56), pal.slate)
  baseBody.position.set(0, -0.25, 0)
  attachInkOutline(baseBody, 18)
  tokRoot.add(baseBody)

  const kbDeck = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.50), pal.cream)
  kbDeck.position.set(0.18, -0.10, 0)
  kbDeck.rotation.z = -0.38
  attachInkOutline(kbDeck, 18)
  tokRoot.add(kbDeck)
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 6; c++) {
      const key = new THREE.Mesh(
        new THREE.BoxGeometry(0.036, 0.022, 0.055),
        r === 2 && c === 5 ? pal.claudeOrange : pal.whiteShell
      )
      key.position.set(0.12 + r * 0.052, -0.055 - r * 0.021, -0.175 + c * 0.07)
      key.rotation.z = -0.38
      attachInkOutline(key, 22)
      tokRoot.add(key)
    }
  }

  // Side cooling louver fins + cutaway upper monitor shroud
  const upperHood = new THREE.Group()
  tokRoot.add(upperHood)
  const shroud = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.44, 0.54), pal.whiteShell)
  shroud.position.set(-0.07, 0.12, 0)
  attachInkOutline(shroud, 18)
  upperHood.add(shroud)
  for (let l = 0; l < 5; l++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.02), pal.darkInk)
    fin.position.set(-0.08, 0.0 + l * 0.06, 0.275)
    upperHood.add(fin)
  }
  parts.cutawayShells.push(upperHood)

  // Internal LUT ROM PCB + Copper Heatsink visible in Cutaway / X-Ray
  const lutPcb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, 0.34), pal.sage)
  lutPcb.position.set(-0.07, 0.10, 0)
  attachInkOutline(lutPcb, 18)
  tokRoot.add(lutPcb)
  const hs = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 0.16), pal.copper)
  hs.position.set(-0.06, 0.10, 0.04)
  attachInkOutline(hs, 20)
  tokRoot.add(hs)

  // Crisp Angled High-Contrast OLED Display
  const oled = createLiveInstrumentPanel(parts, {
    width: 0.44,
    height: 0.34,
    pxW: 240,
    pxH: 196,
    bezelMat: pal.darkInk,
  })
  oled.group.rotation.y = Math.PI / 2
  oled.group.position.set(0.125, 0.14, 0)
  tokRoot.add(oled.group)

  tagPart(parts, "bpe-tokenizer", tokRoot)
  parts.explodables.push({
    mesh: tokRoot,
    basePos: tokRoot.position.clone(),
    explodeDir: new THREE.Vector3(-0.62, 0.0, 0.0),
  })

  // === 2. CALIBRATED EMBEDDING TURNTABLE & GEARED RoPE GIMBAL (x = -1.36) ===
  const embRoot = new THREE.Group()
  embRoot.position.set(-1.36, -0.34, 0)
  root.add(embRoot)

  const embBase = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.38, 0.08, 28), pal.darkInk)
  embBase.position.set(0, -0.41, 0)
  attachInkOutline(embBase, 18)
  embRoot.add(embBase)

  // Brass calibrated degree dial ring around base
  const dialRing = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.014, 8, 32), pal.copper)
  dialRing.rotation.x = Math.PI / 2
  dialRing.position.set(0, -0.365, 0)
  embRoot.add(dialRing)

  // Solid central machined brass axle running cleanly through ALL W_E discs & RoPE rings!
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.86, 16), pal.copper)
  axle.position.set(0, 0.02, 0)
  attachInkOutline(axle, 18)
  embRoot.add(axle)

  // Dual optical-encoder stanchions flanking the W_E stack
  for (const sz of [-0.30, 0.30]) {
    const stanchion = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.62, 10), pal.silver)
    stanchion.position.set(0, -0.06, sz)
    attachInkOutline(stanchion, 20)
    embRoot.add(stanchion)
  }

  // 4 Beveled W_E Embedding Matrix Lookup Discs anchored to axle (ZERO floating!)
  const slabMats = [pal.skyBlue, pal.amber, pal.sage, pal.lavender]
  for (let i = 0; i < 4; i++) {
    const sy = -0.28 + i * 0.105
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.24 - i * 0.012, 0.25 - i * 0.012, 0.042, 20), slabMats[i])
    disc.position.set(0, sy, 0)
    attachInkOutline(disc, 20)
    embRoot.add(disc)
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.052, 12), pal.darkInk)
    collar.position.set(0, sy, 0)
    embRoot.add(collar)
  }

  // 3 Concentric Geared RoPE Rotary Phase Rings (m·θ_i) with brass vernier needles
  const ropeGroup = new THREE.Group()
  ropeGroup.position.set(0, 0.20, 0)
  embRoot.add(ropeGroup)
  const radii = [0.27, 0.20, 0.13]
  const ringMats = [pal.claudeOrange, pal.skyBlue, pal.teal]
  radii.forEach((rad, idx) => {
    const pivot = new THREE.Group()
    pivot.position.y = idx * 0.088
    const torus = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.018, 10, 32), ringMats[idx])
    torus.rotation.x = Math.PI / 2
    attachInkOutline(torus, 24)
    pivot.add(torus)

    // Spokes anchoring ring solidly to central brass axle
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(rad * 2, 0.014, 0.016), pal.silver)
    pivot.add(spoke)

    const marker = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), pal.copper)
    marker.position.set(rad, 0, 0)
    attachInkOutline(marker, 20)
    pivot.add(marker)

    ropeGroup.add(pivot)
    parts.rotorsY.push(pivot)
  })

  // Port-normal conduits bridging Tokenizer -> Embedding -> Transformer Core
  root.add(
    buildCurvedConduit({
      points: [new THREE.Vector3(-2.02, -0.54, 0), new THREE.Vector3(-1.82, -0.54, 0), new THREE.Vector3(-1.66, -0.54, 0)],
      radius: 0.02,
      material: pal.claudeOrange,
      nutMat: pal.copper,
      addEndNuts: true,
      tubularSegments: 10,
    })
  )
  const coreCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.04, -0.52, 0),
    new THREE.Vector3(-0.88, -0.52, 0),
    new THREE.Vector3(-0.78, -0.44, 0),
    new THREE.Vector3(-0.68, -0.44, 0),
  ])
  root.add(
    buildCurvedConduit({
      points: coreCurve.points,
      radius: 0.022,
      material: pal.teal,
      nutMat: pal.copper,
      addEndNuts: true,
      tubularSegments: 18,
    })
  )
  const vecPulses: THREE.Mesh[] = []
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.04, 0.04), pal.claudeOrange)
    p.userData.frameEffect = true
    p.raycast = () => {}
    attachInkOutline(p, 20)
    root.add(p)
    vecPulses.push(p)
  }

  tagPart(parts, "embedding-rope", embRoot)
  parts.explodables.push({
    mesh: embRoot,
    basePos: embRoot.position.clone(),
    explodeDir: new THREE.Vector3(-0.26, 0.42, 0.34),
  })

  let lastDraw = -1
  parts.inputUpdaters.push((inputs, { elapsed, isBroken, isExploded }) => {
    const res = solveLlmInference(inputs, isBroken)
    vecPulses.forEach((p, idx) => {
      p.visible = !isBroken && !isExploded
      if (!p.visible) return
      const u = (elapsed * (0.5 + res.activeHeads * 0.01) + idx / vecPulses.length) % 1
      coreCurve.getPointAt(u, p.position)
    })

    if (oled.ctx && (lastDraw < 0 || elapsed - lastDraw > 0.14)) {
      lastDraw = elapsed
      const ctx = oled.ctx
      const w = oled.canvas.width
      const h = oled.canvas.height
      ctx.fillStyle = "#161B26"
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = "#EC8B53"
      ctx.font = "bold 16px monospace"
      ctx.textAlign = "left"
      ctx.fillText("BPE TOKENIZER", 14, 28)
      const chips = [
        { t: "The", id: "791", c: "#EC8B53" },
        { t: "cat", id: "8415", c: "#7DD3FC" },
        { t: "sat", id: "7731", c: "#86EFAC" },
        { t: "mat", id: "5634", c: "#FCD34D" },
      ]
      chips.forEach((ch, idx) => {
        const y = 46 + idx * 32
        ctx.fillStyle = ch.c
        ctx.fillRect(14, y, 86, 24)
        ctx.fillStyle = "#161B26"
        ctx.font = "bold 14px monospace"
        ctx.fillText(ch.t, 22, y + 17)
        ctx.fillStyle = "#CBD5E1"
        ctx.fillText(`→ #${ch.id}`, 110, y + 17)
      })
      ctx.fillStyle = "#94A3B8"
      ctx.font = "12px monospace"
      ctx.fillText(`ctx: ${res.contextLen}k tok`, 14, h - 12)
      oled.texture.needsUpdate = true
    }
  })
}
