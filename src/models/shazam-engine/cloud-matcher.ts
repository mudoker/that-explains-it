import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildAxialFan } from "@/lib/three/components/fan"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"
import { createLiveInstrumentPanel } from "@/lib/three/components/canvas-panel"
import { solveShazamPipeline } from "@/data/shazam-solver"

/**
 * Station 3 (Right, x = +1.84):
 *   - 3U Sharded Hash Server Rack + Twin Rear Fans (`hash-shard-rack`)
 *   - 3 Internal RAM Inverted-Hash-Table Blades (`ram-index-blades`)
 *   - 4 Lower Hot-Swap 70M-Track NVMe Sleds (`catalog-nvme`)
 *   - Top-Mounted 13-Bin 3D Δt Coherency Histogram + Live Readout (`offset-histogram`)
 */
export function buildCloudMatcher(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  const rackRoot = new THREE.Group()
  rackRoot.position.set(1.84, -0.34, 0)
  root.add(rackRoot)

  // === 1. 3U SHARDED SERVER RACK CHASSIS & FANS (`hash-shard-rack`) ===
  const chassisGroup = new THREE.Group()
  rackRoot.add(chassisGroup)

  const baseTray = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.06, 0.90), pal.darkInk)
  baseTray.position.set(0, -0.42, 0)
  attachInkOutline(baseTray, 18)
  chassisGroup.add(baseTray)

  const rearWall = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.78, 0.06), pal.slate)
  rearWall.position.set(0, 0, -0.42)
  attachInkOutline(rearWall, 18)
  chassisGroup.add(rearWall)

  // Twin rear axial cooling fans spinning around Z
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
    chassisGroup.add(fan.root)
    parts.rotorsZ.push(fan.rotor)
  }

  // Removable top + side cutaway enclosure shell
  const shellLid = new THREE.Group()
  chassisGroup.add(shellLid)
  const topPanel = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.05, 0.90), pal.whiteShell)
  topPanel.position.set(0, 0.39, 0)
  attachInkOutline(topPanel, 18)
  shellLid.add(topPanel)
  for (const sx of [-0.54, 0.54]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.78, 0.90), pal.whiteShell)
    sideWall.position.set(sx, 0, 0)
    attachInkOutline(sideWall, 18)
    shellLid.add(sideWall)
  }
  parts.cutawayShells.push(shellLid)

  // Front perforated bezel lip
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.04, 0.04), pal.claudeOrange)
  bezel.position.set(0, 0.34, 0.44)
  chassisGroup.add(bezel)

  tagPart(parts, "hash-shard-rack", chassisGroup)
  parts.explodables.push({
    mesh: chassisGroup,
    basePos: chassisGroup.position.clone(),
    explodeDir: new THREE.Vector3(0.45, -0.25, -0.25),
  })

  // === 2. 3 INTERNAL RAM INVERTED-HASH-TABLE BLADES (`ram-index-blades`) ===
  const bladesGroup = new THREE.Group()
  rackRoot.add(bladesGroup)

  for (let b = 0; b < 3; b++) {
    const by = 0.0 + b * 0.12
    const pcb = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.025, 0.68), pal.sage)
    pcb.position.set(0, by, 0.02)
    attachInkOutline(pcb, 18)
    bladesGroup.add(pcb)

    // 4 DDR5 DIMMs per blade
    for (let d = 0; d < 4; d++) {
      const dimm = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.068, 0.24), pal.skyBlue)
      dimm.position.set(-0.30 + d * 0.11, by + 0.046, 0.10)
      attachInkOutline(dimm, 22)
      bladesGroup.add(dimm)
    }

    // Finned aluminum heatsink + copper heatpipe
    const hs = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.062, 0.20), pal.silver)
    hs.position.set(0.24, by + 0.044, -0.06)
    attachInkOutline(hs, 20)
    bladesGroup.add(hs)

    const pipe = buildCurvedConduit({
      points: [
        new THREE.Vector3(0.24, by + 0.055, -0.16),
        new THREE.Vector3(0.24, by + 0.075, -0.28),
        new THREE.Vector3(0.18, by + 0.04, -0.35),
      ],
      radius: 0.009,
      material: pal.copper,
      tubularSegments: 10,
    })
    bladesGroup.add(pipe)
  }

  tagPart(parts, "ram-index-blades", bladesGroup)
  parts.explodables.push({
    mesh: bladesGroup,
    basePos: bladesGroup.position.clone(),
    explodeDir: new THREE.Vector3(0.28, 0.42, 0.36),
  })

  // === 3. LOWER 70M-TRACK CATALOG NVME BAY (`catalog-nvme`) ===
  const nvmeGroup = new THREE.Group()
  rackRoot.add(nvmeGroup)

  for (let s = 0; s < 4; s++) {
    const sled = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.56), pal.slate)
    sled.position.set(-0.36 + s * 0.24, -0.25, 0.12)
    attachInkOutline(sled, 18)
    nvmeGroup.add(sled)

    const latch = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.03), pal.amber)
    latch.position.set(-0.36 + s * 0.24, -0.25, 0.41)
    nvmeGroup.add(latch)
  }

  // Red/ink power harness feeding backplane
  const pwrHarness = buildCurvedConduit({
    points: [
      new THREE.Vector3(-0.46, -0.24, -0.18),
      new THREE.Vector3(-0.48, -0.05, -0.26),
      new THREE.Vector3(-0.38, 0.08, -0.22),
    ],
    radius: 0.011,
    material: pal.terracotta,
    tubularSegments: 12,
  })
  nvmeGroup.add(pwrHarness)

  tagPart(parts, "catalog-nvme", nvmeGroup)
  parts.explodables.push({
    mesh: nvmeGroup,
    basePos: nvmeGroup.position.clone(),
    explodeDir: new THREE.Vector3(0.0, -0.26, 0.62),
  })

  // === 4. TOP-MOUNTED 13-BIN 3D Δt COHERENCY HISTOGRAM (`offset-histogram`) ===
  const histGroup = new THREE.Group()
  histGroup.position.set(0, 0.43, 0)
  rackRoot.add(histGroup)

  const histBase = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.04, 0.42), pal.cream)
  attachInkOutline(histBase, 18)
  histGroup.add(histBase)

  const binGeo = new THREE.BoxGeometry(0.055, 1, 0.14)
  binGeo.translate(0, 0.5, 0)
  const binMeshes: THREE.Mesh[] = []

  for (let i = 0; i < 13; i++) {
    const isPeakBin = i === 6
    const mesh = new THREE.Mesh(binGeo, isPeakBin ? pal.claudeOrange : pal.silver)
    mesh.position.set(-0.42 + i * 0.07, 0.02, 0.08)
    mesh.scale.y = isPeakBin ? 0.65 : 0.10
    attachInkOutline(mesh, 22)
    histGroup.add(mesh)
    binMeshes.push(mesh)
  }

  // Live Match Readout OLED Panel behind histogram
  const readout = createLiveInstrumentPanel(parts, {
    width: 0.86,
    height: 0.28,
    pxW: 320,
    pxH: 112,
    bezelMat: pal.darkInk,
  })
  readout.group.position.set(0, 0.22, -0.18)
  histGroup.add(readout.group)

  tagPart(parts, "offset-histogram", histGroup)
  parts.explodables.push({
    mesh: histGroup,
    basePos: histGroup.position.clone(),
    explodeDir: new THREE.Vector3(0.0, 0.82, 0.0),
  })

  let lastDraw = -1
  parts.inputUpdaters.push((inputs, { elapsed, isBroken }) => {
    const res = solveShazamPipeline(inputs, isBroken)
    const maxBin = Math.max(12, res.matchedPairs, res.noiseFloorMax)

    binMeshes.forEach((mesh, idx) => {
      const val = res.histogramBins[idx] ?? 1
      const jitter = idx === 6 ? 0 : Math.sin(elapsed * 4.2 + idx * 1.7) * 0.015
      const normH = (val / maxBin) * 0.72 + jitter
      mesh.scale.y = Math.max(0.04, normH)
    })

    if (readout.ctx && (lastDraw < 0 || elapsed - lastDraw > 0.12)) {
      lastDraw = elapsed
      const ctx = readout.ctx
      const w = readout.canvas.width
      const h = readout.canvas.height
      ctx.fillStyle = "#161B26"
      ctx.fillRect(0, 0, w, h)

      ctx.fillStyle = res.isMatched ? "#66C282" : "#DF6347"
      ctx.font = "bold 28px monospace"
      ctx.textAlign = "left"
      ctx.fillText(`${res.confidencePct.toFixed(1)}%`, 16, 42)

      ctx.fillStyle = "#FAF7F0"
      ctx.font = "bold 14px monospace"
      ctx.fillText(res.isMatched ? "MATCH LOCKED" : "LOW COHERENCY", 16, 68)

      ctx.fillStyle = "#EC8B53"
      ctx.font = "13px monospace"
      ctx.fillText(`Peak ${res.matchedPairs} vs Noise ${res.noiseFloorMax}`, 16, 92)

      ctx.textAlign = "right"
      ctx.fillStyle = "#7DD3FC"
      ctx.font = "bold 16px monospace"
      ctx.fillText(`${res.latencyMs} ms`, w - 16, 42)
      ctx.fillStyle = "#94A3B8"
      ctx.font = "13px monospace"
      ctx.fillText(`${res.payloadKb} KB`, w - 16, 68)
      ctx.fillText(`τ* = +42.3s`, w - 16, 92)
      readout.texture.needsUpdate = true
    }
  })
}
