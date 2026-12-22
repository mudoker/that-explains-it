import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildAxialFan } from "@/lib/three/components/fan"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"
import { createLiveInstrumentPanel } from "@/lib/three/components/canvas-panel"
import { createHardwarePalette, createSilkscreenPlate } from "@/lib/three/components/hardware-label"
import { solveShazamPipeline } from "@/data/shazam-solver"
import { attachMatcherMotion } from "./matcher-motion"

/**
 * Station 3 (Right, x = +1.84): Realistic 19" Matte-Graphite Datacenter Hash Cluster Rack
 */
export function buildCloudMatcher(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  const hw = createHardwarePalette(parts)
  const rackRoot = new THREE.Group()
  rackRoot.position.set(1.84, -0.34, 0)
  root.add(rackRoot)

  // === 1. 19" MATTE-GRAPHITE SERVER RACK (`hash-shard-rack`) ===
  const chassisGroup = new THREE.Group()
  rackRoot.add(chassisGroup)
  const baseTray = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.06, 0.92), hw.charcoal)
  baseTray.position.set(0, -0.42, 0)
  attachInkOutline(baseTray, 18)
  chassisGroup.add(baseTray)
  const rearWall = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.78, 0.06), hw.graphite)
  rearWall.position.set(0, 0, -0.43)
  attachInkOutline(rearWall, 18)
  chassisGroup.add(rearWall)

  for (const sx of [-0.57, 0.57]) {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.80, 0.06), hw.aluminum)
    ear.position.set(sx, 0, 0.43)
    attachInkOutline(ear, 18)
    chassisGroup.add(ear)
    for (let n = 0; n < 4; n++) {
      const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.025, 6), hw.brass)
      nut.rotation.x = Math.PI / 2
      nut.position.set(sx, -0.28 + n * 0.19, 0.462)
      chassisGroup.add(nut)
    }
  }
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
    chassisGroup.add(fan.root)
    parts.rotorsZ.push(fan.rotor)
  }

  const shellLid = new THREE.Group()
  chassisGroup.add(shellLid)
  const topPanel = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.05, 0.92), hw.graphite)
  topPanel.position.set(0, 0.39, 0)
  attachInkOutline(topPanel, 18)
  shellLid.add(topPanel)
  for (const sx of [-0.56, 0.56]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.78, 0.90), hw.graphite)
    sideWall.position.set(sx, 0, -0.01)
    attachInkOutline(sideWall, 18)
    shellLid.add(sideWall)
  }
  parts.cutawayShells.push(shellLid)

  const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.036, 0.036), hw.signalOrange)
  bezel.position.set(0, 0.34, 0.44)
  chassisGroup.add(bezel)
  const rackPlate = createSilkscreenPlate(parts, "SHAZAM HASH CLUSTER", { width: 0.68, height: 0.055 })
  rackPlate.position.set(0, -0.415, 0.468)
  chassisGroup.add(rackPlate)

  tagPart(parts, "hash-shard-rack", chassisGroup)
  parts.explodables.push({
    mesh: chassisGroup,
    basePos: chassisGroup.position.clone(),
    explodeDir: new THREE.Vector3(0.45, -0.25, -0.25),
  })

  // === 2. 3× 1U DARK-EMERALD RAM INVERTED-INDEX BLADES (`ram-index-blades`) ===
  const bladesGroup = new THREE.Group()
  rackRoot.add(bladesGroup)
  for (let b = 0; b < 3; b++) {
    const by = -0.01 + b * 0.125
    const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.025, 0.68), hw.pcbGreen)
    pcb.position.set(0, by, 0.03)
    attachInkOutline(pcb, 18)
    bladesGroup.add(pcb)
    const fp = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.075, 0.035), hw.graphite)
    fp.position.set(0, by + 0.022, 0.38)
    attachInkOutline(fp, 18)
    bladesGroup.add(fp)
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.016, 0.045), hw.aluminum)
    handle.position.set(-0.34, by + 0.022, 0.405)
    bladesGroup.add(handle)
    for (let d = 0; d < 6; d++) {
      const dimm = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.068, 0.24), hw.brushedSteel)
      dimm.position.set(-0.36 + d * 0.078, by + 0.046, 0.08)
      attachInkOutline(dimm, 22)
      bladesGroup.add(dimm)
    }
    const hs = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.062, 0.20), hw.aluminum)
    hs.position.set(0.26, by + 0.044, -0.06)
    attachInkOutline(hs, 20)
    bladesGroup.add(hs)
    bladesGroup.add(
      buildCurvedConduit({
        points: [new THREE.Vector3(0.26, by + 0.055, -0.16), new THREE.Vector3(0.26, by + 0.078, -0.28), new THREE.Vector3(0.18, by + 0.04, -0.35)],
        radius: 0.009,
        material: hw.copper,
        tubularSegments: 10,
      })
    )
  }
  tagPart(parts, "ram-index-blades", bladesGroup)
  parts.explodables.push({
    mesh: bladesGroup,
    basePos: bladesGroup.position.clone(),
    explodeDir: new THREE.Vector3(0.28, 0.42, 0.36),
  })

  // === 3. 4 ENTERPRISE NVME CADDIES (`catalog-nvme`) ===
  const nvmeGroup = new THREE.Group()
  rackRoot.add(nvmeGroup)
  for (let s = 0; s < 4; s++) {
    const sx = -0.375 + s * 0.25
    const sled = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.17, 0.56), hw.charcoal)
    sled.position.set(sx, -0.25, 0.11)
    attachInkOutline(sled, 18)
    nvmeGroup.add(sled)
    const latch = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.030, 0.030), hw.brushedSteel)
    latch.position.set(sx, -0.27, 0.40)
    attachInkOutline(latch, 18)
    nvmeGroup.add(latch)
  }
  nvmeGroup.add(
    buildCurvedConduit({
      points: [new THREE.Vector3(-0.48, -0.24, -0.18), new THREE.Vector3(-0.50, -0.05, -0.26), new THREE.Vector3(-0.38, 0.08, -0.22)],
      radius: 0.012,
      material: hw.copper,
      tubularSegments: 12,
    })
  )
  tagPart(parts, "catalog-nvme", nvmeGroup)
  parts.explodables.push({
    mesh: nvmeGroup,
    basePos: nvmeGroup.position.clone(),
    explodeDir: new THREE.Vector3(0.0, -0.26, 0.62),
  })

  // === 4. COMPACT 13-BIN HISTOGRAM + PROPORTIONAL ELEVATED OLED (`offset-histogram`) ===
  const histGroup = new THREE.Group()
  histGroup.position.set(0, 0.43, 0)
  rackRoot.add(histGroup)
  const histBase = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.04, 0.44), hw.aluminum)
  attachInkOutline(histBase, 18)
  histGroup.add(histBase)
  const histPlate = createSilkscreenPlate(parts, "Δt COHERENCY MATCH", { width: 0.54, height: 0.05 })
  histPlate.position.set(0, 0.002, 0.226)
  histGroup.add(histPlate)

  const binGeo = new THREE.BoxGeometry(0.055, 1, 0.14)
  binGeo.translate(0, 0.5, 0)
  const binMeshes: THREE.Mesh[] = []
  for (let i = 0; i < 13; i++) {
    const isPeakBin = i === 6
    const mesh = new THREE.Mesh(binGeo, isPeakBin ? hw.signalOrange : hw.brushedSteel)
    mesh.position.set(-0.42 + i * 0.07, 0.02, 0.09)
    mesh.scale.y = isPeakBin ? 0.42 : 0.08
    attachInkOutline(mesh, 22)
    histGroup.add(mesh)
    binMeshes.push(mesh)
  }

  for (const ax of [-0.34, 0.34]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.024, 0.58, 12), hw.charcoal)
    arm.position.set(ax, 0.31, -0.18)
    attachInkOutline(arm, 20)
    histGroup.add(arm)
  }
  const readout = createLiveInstrumentPanel(parts, {
    width: 0.94,
    height: 0.30,
    pxW: 360,
    pxH: 118,
    bezelMat: hw.charcoal,
  })
  readout.group.position.set(0, 0.68, -0.17)
  histGroup.add(readout.group)

  tagPart(parts, "offset-histogram", histGroup)
  parts.explodables.push({
    mesh: histGroup,
    basePos: histGroup.position.clone(),
    explodeDir: new THREE.Vector3(0.0, 0.84, 0.0),
  })

  const motion = attachMatcherMotion(rackRoot, histGroup, parts, pal)
  let lastDraw = -1
  parts.inputUpdaters.push((inputs, { elapsed, isBroken, isExploded }) => {
    const res = solveShazamPipeline(inputs, isBroken)
    const maxBin = Math.max(12, res.matchedPairs, res.noiseFloorMax)
    let spireTopLocalY = 0.44
    binMeshes.forEach((mesh, idx) => {
      const val = res.histogramBins[idx] ?? 1
      const votePulse = idx === 6 && res.isMatched ? Math.pow(0.5 + 0.5 * Math.sin(elapsed * 7.2), 2) * 0.04 : 0
      const jitter = idx === 6 ? votePulse : Math.sin(elapsed * 4.2 + idx * 1.7) * 0.012
      const h = Math.max(0.04, (val / maxBin) * 0.44 + jitter)
      mesh.scale.y = h
      if (idx === 6) spireTopLocalY = 0.02 + h
    })
    motion.update(res, elapsed, isBroken, isExploded, spireTopLocalY)

    if (readout.ctx && (lastDraw < 0 || elapsed - lastDraw > 0.12)) {
      lastDraw = elapsed
      const ctx = readout.ctx
      const w = readout.canvas.width
      const h = readout.canvas.height
      ctx.fillStyle = "#161B26"
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = res.isMatched ? "#66C282" : "#DF6347"
      ctx.font = "bold 30px monospace"
      ctx.textAlign = "left"
      ctx.fillText(`${res.confidencePct.toFixed(1)}%`, 16, 44)
      ctx.fillStyle = "#FAF7F0"
      ctx.font = "bold 14px monospace"
      ctx.fillText(res.isMatched ? "MATCH LOCKED" : "LOW COHERENCY", 16, 70)
      ctx.fillStyle = "#EC8B53"
      ctx.font = "13px monospace"
      ctx.fillText(`Peak ${res.matchedPairs} vs Noise ${res.noiseFloorMax}`, 16, 96)
      ctx.textAlign = "right"
      ctx.fillStyle = "#7DD3FC"
      ctx.font = "bold 17px monospace"
      ctx.fillText(`${res.latencyMs} ms`, w - 16, 44)
      ctx.fillStyle = "#94A3B8"
      ctx.font = "13px monospace"
      ctx.fillText(`${res.payloadKb} KB`, w - 16, 70)
      ctx.fillText(`τ* = +42.3s`, w - 16, 96)
      readout.texture.needsUpdate = true
    }
  })
}
