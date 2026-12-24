import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"
import { createLiveInstrumentPanel } from "@/lib/three/components/canvas-panel"
import { createHardwarePalette, createSilkscreenPlate } from "@/lib/three/components/hardware-label"
import { solveLlmInference } from "@/data/llm-solver"

/**
 * Station 1 (Left):
 *   - Unibody Brushed-Aluminum Clamshell Laptop (`bpe-tokenizer`, x = -2.28)
 *   - Precision Obsidian Silicon Embedding Wafer Stack & Geared RoPE Gimbal (`embedding-rope`, x = -1.36)
 */
export function buildTokenizerAndEmbedding(
  root: THREE.Group,
  parts: MovingPartsState
) {
  const hw = createHardwarePalette(parts)

  // === 1. UNIBODY BRUSHED-ALUMINUM LAPTOP (`bpe-tokenizer`, x = -2.28) ===
  const lapRoot = new THREE.Group()
  lapRoot.position.set(-2.28, -0.34, 0)
  root.add(lapRoot)

  // Thin chamfered aluminum base + rubber feet
  const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.036, 0.68), hw.aluminum)
  lapBase.position.set(0.06, -0.42, 0)
  attachInkOutline(lapBase, 18)
  lapRoot.add(lapBase)

  // Recessed dark trackpad + matte-charcoal chiclet keyboard rows
  const trackpad = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.008, 0.22), hw.brushedSteel)
  trackpad.position.set(0.24, -0.398, 0)
  attachInkOutline(trackpad, 24)
  lapRoot.add(trackpad)
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 7; c++) {
      const key = new THREE.Mesh(
        new THREE.BoxGeometry(0.042, 0.012, 0.062),
        r === 2 && c === 6 ? hw.signalOrange : hw.charcoal
      )
      key.position.set(-0.04 + r * 0.056, -0.396, -0.225 + c * 0.075)
      lapRoot.add(key)
    }
  }

  // Hinged barrel + slim-bezel aluminum lid tilted toward user
  const lidGroup = new THREE.Group()
  lidGroup.position.set(-0.18, -0.40, 0)
  lidGroup.rotation.z = 0.22
  lapRoot.add(lidGroup)
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.56, 12), hw.graphite)
  hinge.rotation.x = Math.PI / 2
  lidGroup.add(hinge)

  const backLid = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.48, 0.68), hw.aluminum)
  backLid.position.set(0, 0.24, 0)
  attachInkOutline(backLid, 18)
  lidGroup.add(backLid)
  parts.cutawayShells.push(backLid)

  const oled = createLiveInstrumentPanel(parts, {
    width: 0.60,
    height: 0.41,
    pxW: 280,
    pxH: 196,
    bezelMat: hw.charcoal,
  })
  oled.group.rotation.y = Math.PI / 2
  oled.group.position.set(0.028, 0.24, 0)
  lidGroup.add(oled.group)

  const lapPlate = createSilkscreenPlate(parts, "BPE PROMPT", { width: 0.36, height: 0.065 })
  lapPlate.rotation.y = Math.PI / 2
  lapPlate.position.set(0.345, -0.42, 0)
  lapRoot.add(lapPlate)

  tagPart(parts, "bpe-tokenizer", lapRoot)
  parts.explodables.push({
    mesh: lapRoot,
    basePos: lapRoot.position.clone(),
    explodeDir: new THREE.Vector3(-0.62, 0.0, 0.0),
  })

  // === 2. OBSIDIAN SILICON EMBEDDING WAFERS & GEARED RoPE SPINDLE (`embedding-rope`, x = -1.36) ===
  const embRoot = new THREE.Group()
  embRoot.position.set(-1.36, -0.34, 0)
  root.add(embRoot)

  const embBase = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.38, 0.07, 28), hw.graphite)
  embBase.position.set(0, -0.415, 0)
  attachInkOutline(embBase, 18)
  embRoot.add(embBase)
  const dialRing = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.012, 8, 32), hw.brass)
  dialRing.rotation.x = Math.PI / 2
  dialRing.position.set(0, -0.375, 0)
  embRoot.add(dialRing)

  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.86, 16), hw.brass)
  axle.position.set(0, 0.01, 0)
  attachInkOutline(axle, 18)
  embRoot.add(axle)
  for (const sz of [-0.30, 0.30]) {
    const stanchion = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.62, 10), hw.brushedSteel)
    stanchion.position.set(0, -0.06, sz)
    attachInkOutline(stanchion, 20)
    embRoot.add(stanchion)
  }

  // 4 Realistic Dark-Obsidian Silicon Wafer Platters w/ Copper/Steel Rim Rings (ZERO rainbow discs!)
  for (let i = 0; i < 4; i++) {
    const sy = -0.28 + i * 0.105
    const r = 0.24 - i * 0.012
    const wafer = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.034, 24), hw.silicon)
    wafer.position.set(0, sy, 0)
    attachInkOutline(wafer, 22)
    embRoot.add(wafer)
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.008, 6, 28),
      i === 0 ? hw.copper : hw.brushedSteel
    )
    rim.rotation.x = Math.PI / 2
    rim.position.set(0, sy + 0.015, 0)
    embRoot.add(rim)
  }

  // 3 Slim Brass / Steel / Orange RoPE Vernier Phase Rings
  const ropeGroup = new THREE.Group()
  ropeGroup.position.set(0, 0.20, 0)
  embRoot.add(ropeGroup)
  const radii = [0.27, 0.20, 0.13]
  const ringMats = [hw.signalOrange, hw.brass, hw.brushedSteel]
  radii.forEach((rad, idx) => {
    const pivot = new THREE.Group()
    pivot.position.y = idx * 0.086
    const torus = new THREE.Mesh(new THREE.TorusGeometry(rad, 0.015, 10, 32), ringMats[idx])
    torus.rotation.x = Math.PI / 2
    attachInkOutline(torus, 24)
    pivot.add(torus)
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(rad * 2, 0.012, 0.014), hw.brushedSteel)
    pivot.add(spoke)
    const needle = new THREE.Mesh(new THREE.OctahedronGeometry(0.028, 0), hw.copper)
    needle.position.set(rad, 0, 0)
    attachInkOutline(needle, 20)
    pivot.add(needle)
    ropeGroup.add(pivot)
    parts.rotorsY.push(pivot)
  })

  const embPlate = createSilkscreenPlate(parts, "W_E + RoPE", { width: 0.38, height: 0.07 })
  embPlate.position.set(0, -0.415, 0.37)
  embRoot.add(embPlate)

  // Port-normal fiber bridges
  root.add(
    buildCurvedConduit({
      points: [new THREE.Vector3(-1.98, -0.74, 0), new THREE.Vector3(-1.82, -0.74, 0), new THREE.Vector3(-1.68, -0.72, 0)],
      radius: 0.018,
      material: hw.tealOptic,
      nutMat: hw.copper,
      addEndNuts: true,
      tubularSegments: 10,
    })
  )
  const coreCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.04, -0.56, 0),
    new THREE.Vector3(-0.88, -0.56, 0),
    new THREE.Vector3(-0.78, -0.46, 0),
    new THREE.Vector3(-0.70, -0.46, 0),
  ])
  root.add(
    buildCurvedConduit({
      points: coreCurve.points,
      radius: 0.020,
      material: hw.graphite,
      nutMat: hw.copper,
      addEndNuts: true,
      tubularSegments: 18,
    })
  )
  const vecPulses: THREE.Mesh[] = []
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.036, 0.036), hw.signalOrange)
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
      coreCurve.getPointAt((elapsed * (0.5 + res.activeHeads * 0.01) + idx / vecPulses.length) % 1, p.position)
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
      ctx.fillText("> CHAT PROMPT → BPE", 14, 28)
      const chips = [
        { t: "The", id: "791", c: "#EC8B53" },
        { t: "cat", id: "8415", c: "#3F7CA8" },
        { t: "sat", id: "7731", c: "#1E5643" },
        { t: "mat", id: "5634", c: "#C99A45" },
      ]
      chips.forEach((ch, idx) => {
        const y = 46 + idx * 32
        ctx.fillStyle = ch.c
        ctx.fillRect(14, y, 86, 24)
        ctx.fillStyle = "#F3EFE6"
        ctx.font = "bold 14px monospace"
        ctx.fillText(ch.t, 24, y + 17)
        ctx.fillStyle = "#CBD5E1"
        ctx.fillText(`→ ID #${ch.id}`, 114, y + 17)
      })
      ctx.fillStyle = "#94A3B8"
      ctx.font = "12px monospace"
      ctx.fillText(`ctx: ${res.contextLen}k tok · vocab 100k`, 14, h - 12)
      oled.texture.needsUpdate = true
    }
  })
}
