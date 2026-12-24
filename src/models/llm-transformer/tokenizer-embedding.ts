import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"
import { createLiveInstrumentPanel } from "@/lib/three/components/canvas-panel"
import { solveLlmInference } from "@/data/llm-solver"

/**
 * Station 1 (Left, x = -1.86 zone):
 *   - BPE Subword Tokenizer Unit + Live OLED (`bpe-tokenizer`, x = -2.28)
 *   - Embedding Matrix Slabs & 3 Concentric Rotating RoPE Rings (`embedding-rope`, x = -1.36)
 */
export function buildTokenizerAndEmbedding(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // === 1. BPE TOKENIZER UNIT (x = -2.28) ===
  const tokRoot = new THREE.Group()
  tokRoot.position.set(-2.28, -0.34, 0)
  root.add(tokRoot)

  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.62), pal.darkInk)
  foot.position.set(0, -0.42, 0)
  attachInkOutline(foot, 18)
  tokRoot.add(foot)

  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.72, 0.54), pal.whiteShell)
  housing.position.set(0, -0.04, 0)
  attachInkOutline(housing, 18)
  tokRoot.add(housing)
  parts.cutawayShells.push(housing)

  // Internal vocab LUT PCB on brass standoffs
  const lutPcb = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.50, 0.34), pal.sage)
  lutPcb.position.set(0, -0.06, 0)
  attachInkOutline(lutPcb, 18)
  tokRoot.add(lutPcb)
  for (const sx of [-0.12, 0.12]) {
    const ic = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.12, 0.16), pal.darkInk)
    ic.position.set(sx, 0.08, 0.02)
    attachInkOutline(ic, 20)
    tokRoot.add(ic)
  }

  // Live OLED screen showing subword tokens
  const oled = createLiveInstrumentPanel(parts, {
    width: 0.44,
    height: 0.36,
    pxW: 240,
    pxH: 196,
    bezelMat: pal.darkInk,
  })
  oled.group.rotation.y = Math.PI / 2
  oled.group.position.set(0.25, 0.05, 0)
  tokRoot.add(oled.group)

  tagPart(parts, "bpe-tokenizer", tokRoot)
  parts.explodables.push({
    mesh: tokRoot,
    basePos: tokRoot.position.clone(),
    explodeDir: new THREE.Vector3(-0.62, 0.0, 0.0),
  })

  // === 2. EMBEDDING MATRIX & RoPE ROTARY RINGS (x = -1.36) ===
  const embRoot = new THREE.Group()
  embRoot.position.set(-1.36, -0.34, 0)
  root.add(embRoot)

  const embBase = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.08, 0.62), pal.darkInk)
  embBase.position.set(0, -0.41, 0)
  attachInkOutline(embBase, 18)
  embRoot.add(embBase)

  // Stacked W_E vector slabs
  for (let i = 0; i < 4; i++) {
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.045, 0.38),
      i === 0 ? pal.skyBlue : i === 1 ? pal.amber : i === 2 ? pal.sage : pal.lavender
    )
    slab.position.set(0, -0.30 + i * 0.09, 0)
    attachInkOutline(slab, 20)
    embRoot.add(slab)
  }

  // 3 Concentric Rotating RoPE Phase Rings (m·θ_i)
  const ropeGroup = new THREE.Group()
  ropeGroup.position.set(0, 0.14, 0)
  embRoot.add(ropeGroup)
  const radii = [0.26, 0.19, 0.12]
  const ringMats = [pal.claudeOrange, pal.skyBlue, pal.teal]
  radii.forEach((rad, idx) => {
    const pivot = new THREE.Group()
    pivot.position.y = idx * 0.08
    const torus = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.018, 10, 32), ringMats[idx])
    torus.rotation.x = Math.PI / 2
    attachInkOutline(torus, 24)
    pivot.add(torus)

    const marker = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), pal.darkInk)
    marker.position.set(rad, 0, 0)
    pivot.add(marker)

    ropeGroup.add(pivot)
    parts.rotorsY.push(pivot)
  })

  // Conduit bridging Tokenizer -> Embedding -> Transformer Core
  const tokBridge = buildCurvedConduit({
    points: [
      new THREE.Vector3(-2.02, -0.52, 0),
      new THREE.Vector3(-1.82, -0.52, 0),
      new THREE.Vector3(-1.66, -0.52, 0),
    ],
    radius: 0.02,
    material: pal.claudeOrange,
    tubularSegments: 10,
  })
  root.add(tokBridge)

  const coreCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.07, -0.52, 0),
    new THREE.Vector3(-0.90, -0.52, 0),
    new THREE.Vector3(-0.78, -0.44, 0),
    new THREE.Vector3(-0.68, -0.44, 0),
  ])
  const coreBridge = buildCurvedConduit({
    points: coreCurve.points,
    radius: 0.022,
    material: pal.teal,
    nutMat: pal.copper,
    addEndNuts: true,
    tubularSegments: 18,
  })
  root.add(coreBridge)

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
        const y = 48 + idx * 32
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
