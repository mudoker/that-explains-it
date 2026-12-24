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
 *   - Dual NVLink Interconnect (`nvlink-fabric`)
 *   - Dense HBM3e Memory Controller Bay w/ PHY Die, Cooler, VRM & Harnesses (`hbm-controller`)
 *   - Twin Rear Cooling Fans (`gpu-cooling`)
 *   - 16-Slot HBM3e KV Cache Socket Array w/ Chrome Latches + Log Fill (`kv-cache-tray`)
 *   - Top Softmax Tower + ELEVATED Monitor-Arm Telemetry OLED (`lm-head-sampler`, ZERO overlap!)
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
    new THREE.Vector3(0.71, -0.52, -0.06),
    new THREE.Vector3(0.87, -0.52, -0.06),
    new THREE.Vector3(0.99, -0.22, -0.06),
    new THREE.Vector3(1.13, -0.34, -0.06),
    new THREE.Vector3(1.26, -0.34, -0.06),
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

  // === 2. DENSE HBM3e MEMORY CONTROLLER BAY (`hbm-controller`) ===
  const ctrlGroup = new THREE.Group()
  bayRoot.add(ctrlGroup)
  const baseTray = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.06, 0.92), pal.darkInk)
  baseTray.position.set(0, -0.42, 0)
  attachInkOutline(baseTray, 18)
  ctrlGroup.add(baseTray)

  const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.032, 0.70), pal.sage)
  pcb.position.set(0, -0.26, 0.02)
  attachInkOutline(pcb, 18)
  ctrlGroup.add(pcb)

  // HBM PHY ASIC die + copper cooler + 6 VRM phases + power harnesses
  const phyAsic = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.28), pal.silver)
  phyAsic.position.set(0, -0.21, 0.02)
  attachInkOutline(phyAsic, 18)
  ctrlGroup.add(phyAsic)
  for (let v = 0; v < 6; v++) {
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.045, 0.065), pal.copper)
    ch.position.set(-0.34 + v * 0.135, -0.22, 0.26)
    attachInkOutline(ch, 20)
    ctrlGroup.add(ch)
  }
  ctrlGroup.add(
    buildCurvedConduit({
      points: [new THREE.Vector3(-0.42, -0.24, -0.20), new THREE.Vector3(-0.44, -0.06, -0.28), new THREE.Vector3(-0.32, 0.06, -0.22)],
      radius: 0.013,
      material: pal.terracotta,
      tubularSegments: 12,
    }),
    buildCurvedConduit({
      points: [new THREE.Vector3(0.42, -0.24, -0.20), new THREE.Vector3(0.44, -0.06, -0.28), new THREE.Vector3(0.32, 0.06, -0.22)],
      radius: 0.013,
      material: pal.darkInk,
      tubularSegments: 12,
    })
  )

  const rearWall = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.78, 0.06), pal.slate)
  rearWall.position.set(0, 0, -0.43)
  attachInkOutline(rearWall, 18)
  ctrlGroup.add(rearWall)

  // Rack ears + cutaway shell lid
  for (const sx of [-0.57, 0.57]) {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.80, 0.055), pal.silver)
    ear.position.set(sx, 0, 0.43)
    attachInkOutline(ear, 18)
    ctrlGroup.add(ear)
  }
  const lid = new THREE.Group()
  ctrlGroup.add(lid)
  const topPanel = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.05, 0.92), pal.whiteShell)
  topPanel.position.set(0, 0.39, 0)
  attachInkOutline(topPanel, 18)
  lid.add(topPanel)
  for (const sx of [-0.56, 0.56]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.78, 0.90), pal.whiteShell)
    sw.position.set(sx, 0, -0.01)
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
    fan.root.position.set(fx, 0.08, -0.47)
    fanGroup.add(fan.root)
    parts.rotorsZ.push(fan.rotor)
  }
  tagPart(parts, "gpu-cooling", fanGroup)
  parts.explodables.push({
    mesh: fanGroup,
    basePos: fanGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.05, -0.62),
  })

  // === 4. 16-SLOT HBM3e KV CACHE SOCKET ARRAY (`kv-cache-tray`) ===
  const kvGroup = new THREE.Group()
  kvGroup.position.set(0, 0.06, 0.04)
  bayRoot.add(kvGroup)
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.04, 0.56), pal.cream)
  attachInkOutline(rail, 18)
  kvGroup.add(rail)

  const kvSlots: { kMesh: THREE.Mesh; vMesh: THREE.Mesh; idx: number }[] = []
  for (let i = 0; i < 16; i++) {
    const row = Math.floor(i / 8)
    const col = i % 8
    const sx = -0.35 + col * 0.10
    const zK = row === 0 ? -0.14 : 0.10
    const zV = row === 0 ? -0.03 : 0.21

    // Fixed empty precision socket guides + chrome retention latches
    for (const sz of [zK, zV]) {
      const sock = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.02, 0.092), pal.darkInk)
      sock.position.set(sx, 0.025, sz)
      kvGroup.add(sock)
    }
    const kMesh = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.14, 0.082), pal.skyBlue)
    kMesh.position.set(sx, 0.10, zK)
    attachInkOutline(kMesh, 22)
    kvGroup.add(kMesh)
    const vMesh = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.14, 0.082), pal.sage)
    vMesh.position.set(sx, 0.10, zV)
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

  // === 5. TOP SOFTMAX TOWER + ELEVATED MONITOR-ARM OLED (`lm-head-sampler`) ===
  const sampler = new THREE.Group()
  sampler.position.set(0, 0.44, 0)
  bayRoot.add(sampler)
  const sBase = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.04, 0.46), pal.cream)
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

  // Twin elevated monitor arms clearing tallest possible T=0.1 Softmax bar!
  for (const ax of [-0.34, 0.34]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.78, 12), pal.darkInk)
    arm.position.set(ax, 0.41, -0.18)
    attachInkOutline(arm, 20)
    sampler.add(arm)
  }
  const oled = createLiveInstrumentPanel(parts, {
    width: 0.94,
    height: 0.30,
    pxW: 360,
    pxH: 118,
    bezelMat: pal.darkInk,
  })
  oled.group.position.set(0, 0.86, -0.17)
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
    // Smooth logarithmic fill so 16k populates ~10 vibrant slots instead of looking empty!
    const filledSlots = Math.max(3, Math.min(16, Math.round(3 + (Math.log2(res.contextLen) / 7) * 13)))

    kvPackets.forEach((pkt, idx) => {
      pkt.visible = !isBroken && !isExploded
      if (!pkt.visible) return
      linkCurve.getPointAt((elapsed * (res.isOom ? 0.15 : 0.65) + idx / kvPackets.length) % 1, pkt.position)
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
      bar.scale.y = Math.max(0.03, (probs[i]?.prob ?? 0.01) * 0.58)
    })

    if (oled.ctx && (lastDraw < 0 || elapsed - lastDraw > 0.14)) {
      lastDraw = elapsed
      const ctx = oled.ctx
      const w = oled.canvas.width
      const h = oled.canvas.height
      ctx.fillStyle = "#161B26"
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = res.isOom ? "#DF6347" : "#66C282"
      ctx.font = "bold 28px monospace"
      ctx.textAlign = "left"
      ctx.fillText(res.isOom ? "OOM HALT" : `${res.tokPerSec.toFixed(1)} tok/s`, 16, 40)
      ctx.fillStyle = "#FAF7F0"
      ctx.font = "bold 14px monospace"
      ctx.fillText(`VRAM ${res.totalVramGb}/${res.vramLimitGb} GB`, 16, 68)
      ctx.fillStyle = "#EC8B53"
      ctx.font = "13px monospace"
      ctx.fillText(`KV ${res.kvCacheGb} GB · T=${res.temperature.toFixed(1)}`, 16, 94)
      ctx.textAlign = "right"
      ctx.fillStyle = "#7DD3FC"
      ctx.font = "bold 16px monospace"
      ctx.fillText(`TTFT ${res.ttftMs}ms`, w - 16, 40)
      ctx.fillStyle = "#94A3B8"
      ctx.font = "13px monospace"
      ctx.fillText(`${res.modelParams}B · ${res.nLayers}L`, w - 16, 68)
      ctx.fillText(`${res.contextLen}k ctx`, w - 16, 94)
      oled.texture.needsUpdate = true
    }
  })
}
