import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildAxialFan } from "@/lib/three/components/fan"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"
import { createLiveInstrumentPanel } from "@/lib/three/components/canvas-panel"
import { createHardwarePalette, createSilkscreenPlate } from "@/lib/three/components/hardware-label"
import { computeSoftmaxWithTemp, LLM_PROMPT_PRESETS, solveLlmInference } from "@/data/llm-solver"
import { attachSamplerMotion, drawLlmTelemetryOled } from "./sampler-motion"

/**
 * Station 3 (Right, x = +1.84): Realistic 2U Matte-Graphite HBM3e Memory & Sampler Blade
 */
export function buildKvAndSampler(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  const hw = createHardwarePalette(parts)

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
      radius: 0.024,
      material: hw.tealOptic,
      nutMat: hw.copper,
      addEndNuts: true,
      tubularSegments: 22,
    })
  )
  const kvPackets: THREE.Mesh[] = []
  for (let i = 0; i < 5; i++) {
    const pkt = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.038, 0.038), hw.opticBlue)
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

  // === 2. REALISTIC 2U HBM3e CONTROLLER BAY (`hbm-controller`) ===
  const ctrlGroup = new THREE.Group()
  bayRoot.add(ctrlGroup)
  const baseTray = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.06, 0.92), hw.charcoal)
  baseTray.position.set(0, -0.42, 0)
  attachInkOutline(baseTray, 18)
  ctrlGroup.add(baseTray)

  const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.032, 0.70), hw.pcbGreen)
  pcb.position.set(0, -0.26, 0.02)
  attachInkOutline(pcb, 18)
  ctrlGroup.add(pcb)

  // Obsidian HBM PHY ASIC die + copper heatpipe cooler + VRM inductors
  const phyAsic = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.065, 0.30), hw.silicon)
  phyAsic.position.set(0, -0.21, 0.02)
  attachInkOutline(phyAsic, 18)
  ctrlGroup.add(phyAsic)
  const phyCap = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.018, 0.22), hw.brushedSteel)
  phyCap.position.set(0, -0.172, 0.02)
  ctrlGroup.add(phyCap)
  for (let v = 0; v < 6; v++) {
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.042, 0.062), hw.graphite)
    ch.position.set(-0.34 + v * 0.135, -0.222, 0.26)
    attachInkOutline(ch, 20)
    ctrlGroup.add(ch)
  }
  ctrlGroup.add(
    buildCurvedConduit({
      points: [new THREE.Vector3(-0.42, -0.24, -0.20), new THREE.Vector3(-0.44, -0.06, -0.28), new THREE.Vector3(-0.32, 0.06, -0.22)],
      radius: 0.012,
      material: hw.copper,
      tubularSegments: 12,
    }),
    buildCurvedConduit({
      points: [new THREE.Vector3(0.42, -0.24, -0.20), new THREE.Vector3(0.44, -0.06, -0.28), new THREE.Vector3(0.32, 0.06, -0.22)],
      radius: 0.012,
      material: hw.charcoal,
      tubularSegments: 12,
    })
  )

  const rearWall = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.78, 0.06), hw.graphite)
  rearWall.position.set(0, 0, -0.43)
  attachInkOutline(rearWall, 18)
  ctrlGroup.add(rearWall)
  for (const sx of [-0.57, 0.57]) {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.80, 0.055), hw.aluminum)
    ear.position.set(sx, 0, 0.43)
    attachInkOutline(ear, 18)
    ctrlGroup.add(ear)
  }
  const lid = new THREE.Group()
  ctrlGroup.add(lid)
  const topPanel = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.048, 0.92), hw.graphite)
  topPanel.position.set(0, 0.39, 0)
  attachInkOutline(topPanel, 18)
  lid.add(topPanel)
  for (const sx of [-0.56, 0.56]) {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.78, 0.90), hw.graphite)
    sw.position.set(sx, 0, -0.01)
    attachInkOutline(sw, 18)
    lid.add(sw)
  }
  parts.cutawayShells.push(lid)

  const rackPlate = createSilkscreenPlate(parts, "HBM3e 80GB · KV CACHE", { width: 0.72, height: 0.055 })
  rackPlate.position.set(0, -0.415, 0.468)
  ctrlGroup.add(rackPlate)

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
      hubMat: hw.charcoal,
      bladeMat: hw.brushedSteel,
      includeGrille: true,
      grilleMat: hw.aluminum,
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

  // === 4. 16 MATTE-GRAPHITE HBM3e SILICON STACKS (`kv-cache-tray`) ===
  const kvGroup = new THREE.Group()
  kvGroup.position.set(0, 0.06, 0.04)
  bayRoot.add(kvGroup)
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.036, 0.56), hw.pcbGreen)
  attachInkOutline(rail, 18)
  kvGroup.add(rail)

  const kvSlots: { kMesh: THREE.Mesh; vMesh: THREE.Mesh; idx: number }[] = []
  for (let i = 0; i < 16; i++) {
    const row = Math.floor(i / 8)
    const col = i % 8
    const sx = -0.35 + col * 0.10
    const zK = row === 0 ? -0.14 : 0.10
    const zV = row === 0 ? -0.03 : 0.21
    for (const sz of [zK, zV]) {
      const sock = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.018, 0.092), hw.charcoal)
      sock.position.set(sx, 0.024, sz)
      kvGroup.add(sock)
    }
    const kMesh = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.13, 0.078), hw.graphite)
    kMesh.position.set(sx, 0.094, zK)
    const kStripe = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.016, 0.014), hw.opticBlue)
    kStripe.position.set(0, 0.045, 0.041)
    kMesh.add(kStripe)
    attachInkOutline(kMesh, 22)
    kvGroup.add(kMesh)

    const vMesh = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.13, 0.078), hw.graphite)
    vMesh.position.set(sx, 0.094, zV)
    const vStripe = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.016, 0.014), hw.tealOptic)
    vStripe.position.set(0, 0.045, 0.041)
    vMesh.add(vStripe)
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

  // === 5. COMPACT SOFTMAX METER + PROPORTIONAL ELEVATED OLED (`lm-head-sampler`) ===
  const sampler = new THREE.Group()
  sampler.position.set(0, 0.44, 0)
  bayRoot.add(sampler)
  const sBase = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.04, 0.46), hw.aluminum)
  attachInkOutline(sBase, 18)
  sampler.add(sBase)
  const smPlate = createSilkscreenPlate(parts, "LM HEAD SOFTMAX", { width: 0.50, height: 0.05 })
  smPlate.position.set(0, 0.002, 0.236)
  sampler.add(smPlate)

  const barGeo = new THREE.BoxGeometry(0.072, 1, 0.13)
  barGeo.translate(0, 0.5, 0)
  const softBars: THREE.Mesh[] = []
  for (let i = 0; i < 8; i++) {
    const bar = new THREE.Mesh(barGeo, i === 0 ? hw.signalOrange : hw.brushedSteel)
    bar.position.set(-0.35 + i * 0.10, 0.02, 0.10)
    bar.scale.y = 0.16
    attachInkOutline(bar, 22)
    sampler.add(bar)
    softBars.push(bar)
  }
  for (const ax of [-0.34, 0.34]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.024, 0.58, 12), hw.charcoal)
    arm.position.set(ax, 0.31, -0.18)
    attachInkOutline(arm, 20)
    sampler.add(arm)
  }
  const oled = createLiveInstrumentPanel(parts, {
    width: 0.94,
    height: 0.30,
    pxW: 376,
    pxH: 120,
    bezelMat: hw.charcoal,
  })
  oled.group.position.set(0, 0.68, -0.17)
  sampler.add(oled.group)

  tagPart(parts, "lm-head-sampler", sampler)
  parts.explodables.push({
    mesh: sampler,
    basePos: sampler.position.clone(),
    explodeDir: new THREE.Vector3(0.0, 0.85, 0.0),
  })

  const motion = attachSamplerMotion(bayRoot, kvGroup, sampler, parts, pal)
  const sampleCandidates = LLM_PROMPT_PRESETS[0].continuations[0].candidates
  let lastDraw = -1

  parts.inputUpdaters.push((inputs, { elapsed, isBroken, isExploded }) => {
    const res = solveLlmInference(inputs, isBroken)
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
        const pulse = res.isOom ? 1.14 : 0.97 + 0.05 * Math.sin(elapsed * 3.5 + s.idx)
        s.kMesh.scale.y = pulse
        s.vMesh.scale.y = pulse
      }
    })
    const probs = computeSoftmaxWithTemp(sampleCandidates, res.temperature)
    softBars.forEach((bar, i) => {
      const breathe = res.isOom ? 0 : Math.sin(elapsed * 4.5 + i * 1.1) * 0.018
      bar.scale.y = Math.max(0.03, (probs[i]?.prob ?? 0.01) * 0.42 + breathe)
    })
    motion.update(res, elapsed, isBroken, isExploded, filledSlots, kvSlots)

    if (oled.ctx && (lastDraw < 0 || elapsed - lastDraw > 0.14)) {
      lastDraw = elapsed
      drawLlmTelemetryOled(oled, res)
    }
  })
}
