import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildAxialFan } from "@/lib/three/components/fan"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"
import { createLiveInstrumentPanel } from "@/lib/three/components/canvas-panel"
import { computeSoftmaxWithTemp, LLM_PROMPT_PRESETS, solveLlmInference } from "@/data/llm-solver"

/**
 * Station 3 (Right, x = +1.84):
 *   - Port-Normal NVLink / HBM Interconnect (`nvlink-fabric`)
 *   - HBM3e Memory Controller Bay + Cutaway Lid (`hbm-controller`)
 *   - Twin Rear Axial Cooling Fans (`gpu-cooling`)
 *   - Expanding 16-Slot KV Cache Tray (`kv-cache-tray`)
 *   - Top-Mounted 8-Bar LM Head Softmax Tower + Live Telemetry OLED (`lm-head-sampler`)
 */
export function buildKvAndSampler(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // === 1. PORT-NORMAL NVLINK / HBM INTERCONNECT (`nvlink-fabric`) ===
  const nvGroup = new THREE.Group()
  root.add(nvGroup)

  const linkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.68, -0.52, -0.06),
    new THREE.Vector3(0.86, -0.52, -0.06),
    new THREE.Vector3(0.98, -0.22, -0.06),
    new THREE.Vector3(1.12, -0.34, -0.06),
    new THREE.Vector3(1.28, -0.34, -0.06),
  ])
  nvGroup.add(
    buildCurvedConduit({
      points: linkCurve.points,
      radius: 0.025,
      material: pal.teal,
      nutMat: pal.copper,
      addEndNuts: true,
      tubularSegments: 22,
    })
  )
  const kvPackets: THREE.Mesh[] = []
  for (let i = 0; i < 5; i++) {
    const pkt = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.045, 0.045), pal.skyBlue)
    pkt.userData.frameEffect = true
    pkt.raycast = () => {}
    attachInkOutline(pkt, 20)
    nvGroup.add(pkt)
    kvPackets.push(pkt)
  }
  tagPart(parts, "nvlink-fabric", nvGroup)
  parts.explodables.push({
    mesh: nvGroup,
    basePos: nvGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.45, 0.30),
  })

  const bayRoot = new THREE.Group()
  bayRoot.position.set(1.84, -0.34, 0)
  root.add(bayRoot)

  // === 2. HBM3e MEMORY CONTROLLER BAY (`hbm-controller`) ===
  const ctrlGroup = new THREE.Group()
  bayRoot.add(ctrlGroup)

  const baseTray = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.06, 0.90), pal.darkInk)
  baseTray.position.set(0, -0.42, 0)
  attachInkOutline(baseTray, 18)
  ctrlGroup.add(baseTray)

  const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.03, 0.68), pal.sage)
  pcb.position.set(0, -0.26, 0.02)
  attachInkOutline(pcb, 18)
  ctrlGroup.add(pcb)

  const rearWall = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.78, 0.06), pal.slate)
  rearWall.position.set(0, 0, -0.42)
  attachInkOutline(rearWall, 18)
  ctrlGroup.add(rearWall)

  // Cutaway lid + sides
  const lid = new THREE.Group()
  ctrlGroup.add(lid)
  const topPanel = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.05, 0.90), pal.whiteShell)
  topPanel.position.set(0, 0.39, 0)
  attachInkOutline(topPanel, 18)
  lid.add(topPanel)
  for (const sx of [-0.54, 0.54]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.78, 0.90), pal.whiteShell)
    sw.position.set(sx, 0, 0)
    attachInkOutline(sw, 18)
    lid.add(sw)
  }
  parts.cutawayShells.push(lid)

  tagPart(parts, "hbm-controller", ctrlGroup)
  parts.explodables.push({
    mesh: ctrlGroup,
    basePos: ctrlGroup.position.clone(),
    explodeDir: new THREE.Vector3(0.42, -0.28, -0.22),
  })

  // === 3. TWIN REAR AXIAL COOLING FANS (`gpu-cooling`) ===
  const fanGroup = new THREE.Group()
  bayRoot.add(fanGroup)
  for (const fx of [-0.28, 0.28]) {
    const fan = buildAxialFan({
      bladeCount: 7,
      hubRadius: 0.05,
      outerRadius: 0.16,
      bladeChord: 0.055,
      hubMat: pal.darkInk,
      bladeMat: pal.skyBlue,
      includeGrille: true,
      grilleMat: pal.silver,
      grilleZOffset: -0.08,
    })
    fan.root.position.set(fx, 0.08, -0.46)
    fanGroup.add(fan.root)
    parts.rotorsZ.push(fan.rotor)
  }
  tagPart(parts, "gpu-cooling", fanGroup)
  parts.explodables.push({
    mesh: fanGroup,
    basePos: fanGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.05, -0.62),
  })

  // === 4. EXPANDING 16-SLOT KV CACHE TRAY (`kv-cache-tray`) ===
  const kvGroup = new THREE.Group()
  kvGroup.position.set(0, 0.06, 0.04)
  bayRoot.add(kvGroup)

  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.04, 0.56), pal.cream)
  attachInkOutline(rail, 18)
  kvGroup.add(rail)

  const kvSlots: { kMesh: THREE.Mesh; vMesh: THREE.Mesh; idx: number }[] = []
  for (let i = 0; i < 16; i++) {
    const row = Math.floor(i / 8)
    const col = i % 8
    const kMesh = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.14, 0.09), pal.skyBlue)
    kMesh.position.set(-0.35 + col * 0.10, 0.09, row === 0 ? -0.14 : 0.10)
    attachInkOutline(kMesh, 22)
    kvGroup.add(kMesh)

    const vMesh = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.14, 0.09), pal.sage)
    vMesh.position.set(-0.35 + col * 0.10, 0.09, row === 0 ? -0.03 : 0.21)
    attachInkOutline(vMesh, 22)
    kvGroup.add(vMesh)

    kvSlots.push({ kMesh, vMesh, idx: i })
  }

  tagPart(parts, "kv-cache-tray", kvGroup)
  parts.explodables.push({
    mesh: kvGroup,
    basePos: kvGroup.position.clone(),
    explodeDir: new THREE.Vector3(0.28, 0.36, 0.42),
  })

  // === 5. TOP-MOUNTED 8-BAR SOFTMAX TOWER + TELEMETRY OLED (`lm-head-sampler`) ===
  const sampler = new THREE.Group()
  sampler.position.set(0, 0.44, 0)
  bayRoot.add(sampler)

  const sBase = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.04, 0.44), pal.cream)
  attachInkOutline(sBase, 18)
  sampler.add(sBase)

  const barGeo = new THREE.BoxGeometry(0.075, 1, 0.14)
  barGeo.translate(0, 0.5, 0)
  const softBars: THREE.Mesh[] = []
  for (let i = 0; i < 8; i++) {
    const bar = new THREE.Mesh(barGeo, i === 0 ? pal.claudeOrange : pal.skyBlue)
    bar.position.set(-0.35 + i * 0.10, 0.02, 0.10)
    bar.scale.y = 0.2
    attachInkOutline(bar, 22)
    sampler.add(bar)
    softBars.push(bar)
  }

  const oled = createLiveInstrumentPanel(parts, {
    width: 0.90,
    height: 0.30,
    pxW: 340,
    pxH: 118,
    bezelMat: pal.darkInk,
  })
  oled.group.position.set(0, 0.24, -0.18)
  sampler.add(oled.group)

  tagPart(parts, "lm-head-sampler", sampler)
  parts.explodables.push({
    mesh: sampler,
    basePos: sampler.position.clone(),
    explodeDir: new THREE.Vector3(0.0, 0.85, 0.0),
  })

  const sampleCandidates = LLM_PROMPT_PRESETS[0].continuations[0].candidates
  let lastDraw = -1

  parts.inputUpdaters.push((inputs, { elapsed, isBroken, isExploded }) => {
    const res = solveLlmInference(inputs, isBroken)
    const filledSlots = Math.max(1, Math.min(16, Math.ceil((res.contextLen / 128) * 16)))

    kvPackets.forEach((pkt, idx) => {
      pkt.visible = !isBroken && !isExploded
      if (!pkt.visible) return
      const u = (elapsed * (res.isOom ? 0.15 : 0.65) + idx / kvPackets.length) % 1
      linkCurve.getPointAt(u, pkt.position)
    })

    kvSlots.forEach((s) => {
      const active = s.idx < filledSlots
      s.kMesh.visible = active
      s.vMesh.visible = active
      if (active) {
        const pulse = res.isOom ? 1.15 : 0.96 + 0.06 * Math.sin(elapsed * 3.5 + s.idx)
        s.kMesh.scale.y = pulse
        s.vMesh.scale.y = pulse
      }
    })

    const probs = computeSoftmaxWithTemp(sampleCandidates, res.temperature)
    softBars.forEach((bar, i) => {
      const p = probs[i]?.prob ?? 0.01
      bar.scale.y = Math.max(0.03, p * 0.72)
    })

    if (oled.ctx && (lastDraw < 0 || elapsed - lastDraw > 0.14)) {
      lastDraw = elapsed
      const ctx = oled.ctx
      const w = oled.canvas.width
      const h = oled.canvas.height
      ctx.fillStyle = "#161B26"
      ctx.fillRect(0, 0, w, h)

      ctx.fillStyle = res.isOom ? "#DF6347" : "#66C282"
      ctx.font = "bold 26px monospace"
      ctx.textAlign = "left"
      ctx.fillText(res.isOom ? "OOM HALT" : `${res.tokPerSec.toFixed(1)} tok/s`, 16, 38)

      ctx.fillStyle = "#FAF7F0"
      ctx.font = "bold 14px monospace"
      ctx.fillText(`VRAM ${res.totalVramGb}/${res.vramLimitGb} GB`, 16, 66)

      ctx.fillStyle = "#EC8B53"
      ctx.font = "13px monospace"
      ctx.fillText(`KV ${res.kvCacheGb} GB · T=${res.temperature.toFixed(1)}`, 16, 94)

      ctx.textAlign = "right"
      ctx.fillStyle = "#7DD3FC"
      ctx.font = "bold 15px monospace"
      ctx.fillText(`TTFT ${res.ttftMs}ms`, w - 16, 38)
      ctx.fillStyle = "#94A3B8"
      ctx.font = "13px monospace"
      ctx.fillText(`${res.modelParams}B · ${res.nLayers}L`, w - 16, 66)
      ctx.fillText(`${res.contextLen}k ctx`, w - 16, 94)
      oled.texture.needsUpdate = true
    }
  })
}
