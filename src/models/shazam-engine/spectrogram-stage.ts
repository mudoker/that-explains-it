import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"
import { solveShazamPipeline } from "@/data/shazam-solver"

const PEAK_COORDS: [number, number, number][] = [
  [0, 1, 0.72], [1, 4, 0.85], [2, 2, 0.94], [3, 5, 0.78],
  [4, 0, 0.68], [5, 3, 0.92], [6, 4, 0.82], [7, 1, 0.75],
  [8, 5, 0.88], [9, 2, 0.80], [3, 2, 0.64], [7, 4, 0.66],
]

/**
 * Station 2 (Center, x = +0.05): Lab Spectrum Analyzer + Optical Hann Gantry + Reticle Stars
 */
export function buildSpectrogramStage(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  const stage = new THREE.Group()
  stage.position.set(0.05, -0.44, 0)
  root.add(stage)

  // === 1. BRUSHED LAB SPECTRUM ANALYZER PLINTH (`stft-spectrogram`) ===
  const specGroup = new THREE.Group()
  stage.add(specGroup)

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.14, 0.96), pal.cream)
  plinth.position.set(0, -0.22, 0)
  attachInkOutline(plinth, 18)
  specGroup.add(plinth)

  const rim = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.055, 1.02), pal.darkInk)
  rim.position.set(0, -0.315, 0)
  attachInkOutline(rim, 18)
  specGroup.add(rim)

  // 4 corner hex socket bolts + front LED VU meter strip
  for (const bx of [-0.64, 0.64]) {
    for (const bz of [-0.43, 0.43]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.022, 6), pal.silver)
      bolt.position.set(bx, -0.145, bz)
      attachInkOutline(bolt, 20)
      specGroup.add(bolt)
    }
  }
  for (let v = 0; v < 10; v++) {
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.022, 0.015),
      v < 6 ? pal.sage : v < 8 ? pal.amber : pal.terracotta
    )
    led.position.set(-0.36 + v * 0.08, -0.22, 0.485)
    specGroup.add(led)
  }

  // Axis rails with graduated tick marks
  const timeRail = new THREE.Mesh(new THREE.BoxGeometry(1.20, 0.02, 0.026), pal.claudeOrange)
  timeRail.position.set(0, -0.14, 0.39)
  specGroup.add(timeRail)
  const freqRail = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.02, 0.78), pal.skyBlue)
  freqRail.position.set(-0.60, -0.14, 0)
  specGroup.add(freqRail)
  for (let t = 0; t < 10; t++) {
    const tick = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.028, 0.04), pal.darkInk)
    tick.position.set(-0.51 + t * 0.114, -0.135, 0.41)
    specGroup.add(tick)
  }

  // Twin chrome linear guide rails for the Optical Hann-Window Gantry
  for (const rz of [-0.41, 0.41]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.24, 10), pal.steel)
    rail.rotation.z = Math.PI / 2
    rail.position.set(0, -0.10, rz)
    specGroup.add(rail)
  }

  // Multi-band 10×6 Volumetric Energy Bars (Teal bass -> Sky mid -> Amber high)
  const bars: { mesh: THREE.Mesh; baseH: number; isPeak: boolean; c: number; r: number }[] = []
  const peakSet = new Set(PEAK_COORDS.map(([c, r]) => `${c}-${r}`))
  const barGeo = new THREE.BoxGeometry(0.088, 1, 0.088)
  barGeo.translate(0, 0.5, 0)
  for (let c = 0; c < 10; c++) {
    for (let r = 0; r < 6; r++) {
      const isPeak = peakSet.has(`${c}-${r}`)
      const baseH = isPeak
        ? 0.36 + ((c * 7 + r * 13) % 10) * 0.022
        : 0.06 + ((c * 5 + r * 3) % 7) * 0.015
      const mat = isPeak ? (r >= 4 ? pal.amber : pal.skyBlue) : r <= 1 ? pal.teal : pal.lavender
      const bar = new THREE.Mesh(barGeo, mat)
      bar.position.set(-0.51 + c * 0.114, -0.15, -0.30 + r * 0.12)
      bar.scale.y = baseH
      attachInkOutline(bar, 24)
      specGroup.add(bar)
      bars.push({ mesh: bar, baseH, isPeak, c, r })
    }
  }

  // Sliding Precision Optical Hann-Window Gantry Arch
  const gantry = new THREE.Group()
  specGroup.add(gantry)
  for (const rz of [-0.41, 0.41]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.78, 0.05), pal.slate)
    leg.position.set(0, 0.28, rz)
    attachInkOutline(leg, 18)
    gantry.add(leg)
  }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.87), pal.claudeOrange)
  bridge.position.set(0, 0.68, 0)
  attachInkOutline(bridge, 18)
  gantry.add(bridge)
  const scanMat = new THREE.MeshBasicMaterial({
    color: 0xec8b53,
    transparent: true,
    opacity: 0.18,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
  parts.materials.push(scanMat)
  const scanPlane = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.74, 0.78), scanMat)
  scanPlane.position.set(0, 0.26, 0)
  scanPlane.userData.frameEffect = true
  scanPlane.raycast = () => {}
  gantry.add(scanPlane)

  tagPart(parts, "stft-spectrogram", specGroup)
  parts.explodables.push({
    mesh: specGroup,
    basePos: specGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.34, 0),
  })

  // === 2. 12 CONSTELLATION STARS + REFERENCE RETICLE RINGS ===
  const starsGroup = new THREE.Group()
  stage.add(starsGroup)
  const starGeo = new THREE.OctahedronGeometry(0.052, 0)
  const starNodes: { group: THREE.Group; baseX: number; baseY: number; baseZ: number }[] = []

  PEAK_COORDS.forEach(([c, r, amp], idx) => {
    const x = -0.51 + c * 0.114
    const y = 0.27 + amp * 0.26
    const z = -0.30 + r * 0.12

    // Fixed calibration reticle ring showing nominal frequency bin
    const reticle = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.006, 6, 18), pal.darkInk)
    reticle.rotation.x = Math.PI / 2
    reticle.position.set(x, y - 0.075, z)
    starsGroup.add(reticle)

    const sg = new THREE.Group()
    sg.position.set(x, y, z)
    const star = new THREE.Mesh(starGeo, idx === 1 ? pal.claudeOrange : pal.amber)
    attachInkOutline(star, 20)
    sg.add(star)
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, y + 0.15, 6), pal.darkInk)
    stem.position.y = -(y + 0.15) * 0.5
    sg.add(stem)
    starsGroup.add(sg)
    starNodes.push({ group: sg, baseX: x, baseY: y, baseZ: z })
  })

  tagPart(parts, "constellation-peaks", starsGroup)
  parts.explodables.push({
    mesh: starsGroup,
    basePos: starsGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.52, 0),
  })

  // === 3. TARGET-ZONE CAGE & 10 CURVED ANCHOR-TARGET LINK ARCS ===
  const tzGroup = new THREE.Group()
  stage.add(tzGroup)
  const cageMat = new THREE.MeshBasicMaterial({
    color: 0xec8b53,
    transparent: true,
    opacity: 0.15,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
  parts.materials.push(cageMat)
  const cage = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.36, 0.44), cageMat)
  cage.position.set(0.06, 0.47, 0.06)
  attachInkOutline(cage, 18, 0xec8b53)
  tzGroup.add(cage)

  const anchorNode = starNodes[1]
  const arcTargets = [2, 3, 5, 6, 8, 9, 10, 11, 7, 4]
  const arcMeshes: THREE.Mesh[] = []
  arcTargets.forEach((tIdx) => {
    const tn = starNodes[tIdx]
    const p0 = new THREE.Vector3(anchorNode.baseX, anchorNode.baseY, anchorNode.baseZ)
    const p2 = new THREE.Vector3(tn.baseX, tn.baseY, tn.baseZ)
    const mid = p0.clone().lerp(p2, 0.5)
    mid.y += 0.18 + (tIdx % 3) * 0.05
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p0, mid, p2]), 18, 0.012, 8, false),
      pal.claudeOrange
    )
    attachInkOutline(tube, 28)
    tzGroup.add(tube)
    arcMeshes.push(tube)
  })
  parts.brokenTiltParts.push({
    obj: tzGroup,
    baseRot: tzGroup.rotation.clone(),
    brokenRot: new THREE.Euler(0.18, 0.25, -0.24),
  })
  tagPart(parts, "target-zone-hasher", tzGroup)
  parts.explodables.push({
    mesh: tzGroup,
    basePos: tzGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 1.06, 0.18),
  })

  // === 4. PORT-NORMAL TLS/QUIC 32-BIT HASH UPLINK CONDUIT ===
  const uplinkGroup = new THREE.Group()
  root.add(uplinkGroup)
  const uplinkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.75, -0.58, 0),
    new THREE.Vector3(0.89, -0.58, 0),
    new THREE.Vector3(1.01, -0.26, 0),
    new THREE.Vector3(1.14, -0.34, 0),
    new THREE.Vector3(1.28, -0.34, 0),
  ])
  uplinkGroup.add(
    buildCurvedConduit({
      points: uplinkCurve.points,
      radius: 0.024,
      material: pal.teal,
      nutMat: pal.copper,
      addEndNuts: true,
      tubularSegments: 24,
    })
  )
  const packets: THREE.Mesh[] = []
  for (let i = 0; i < 6; i++) {
    const pkt = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.042, 0.042), pal.claudeOrange)
    pkt.userData.frameEffect = true
    pkt.raycast = () => {}
    attachInkOutline(pkt, 18)
    uplinkGroup.add(pkt)
    packets.push(pkt)
  }
  tagPart(parts, "tls-uplink", uplinkGroup)
  parts.explodables.push({
    mesh: uplinkGroup,
    basePos: uplinkGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.45, 0.32),
  })

  parts.inputUpdaters.push((inputs, { elapsed, isBroken, isExploded }) => {
    const res = solveShazamPipeline(inputs, isBroken)
    const noiseRise = Math.max(0, (14 - res.snrDb) / 30) * 0.28
    const shiftZ = (res.pitchShift / 6) * 0.16

    bars.forEach((b) => {
      const targetH = b.isPeak
        ? b.baseH + Math.sin(elapsed * 3.5 + b.c) * 0.025
        : b.baseH + noiseRise * (0.5 + 0.5 * Math.sin(b.c * 1.9 + b.r * 2.3 + elapsed * 2.2))
      b.mesh.scale.y = Math.max(0.05, targetH)
    })

    gantry.visible = !isExploded
    gantry.position.x = -0.52 + ((elapsed * 0.42) % 1) * (0.24 + (res.clipSec / 10) * 0.90)

    starNodes.forEach((sn, idx) => {
      sn.group.position.z = Math.max(-0.34, Math.min(0.34, sn.baseZ + shiftZ))
      sn.group.rotation.y = elapsed * 1.1 + idx * 0.4
    })
    arcMeshes.forEach((arc, idx) => {
      arc.visible = !isBroken && idx < res.fanOut
    })
    packets.forEach((pkt, idx) => {
      pkt.visible = !isBroken && !isExploded
      if (!pkt.visible) return
      const u = (elapsed * (0.45 + res.fanOut * 0.04) + idx / packets.length) % 1
      uplinkCurve.getPointAt(u, pkt.position)
    })
  })
}
