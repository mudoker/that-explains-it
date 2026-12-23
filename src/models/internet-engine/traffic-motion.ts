import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { attachInkOutline } from "@/lib/three/materials"
import type { LiveInstrumentPanel } from "@/lib/three/components/canvas-panel"
import { solveInternetNetwork, type InternetSolveResult } from "@/data/internet-solver"
import type { ClientStationHandles } from "./client-browser"
import type { CoreRoutingHandles } from "./core-routing"
import type { EdgeOriginHandles } from "./edge-origin"

function drawClientBrowserOled(
  panel: LiveInstrumentPanel,
  res: InternetSolveResult,
  isBroken: boolean
) {
  const ctx = panel.ctx
  if (!ctx) return
  const w = panel.logicalW
  const h = panel.logicalH

  ctx.fillStyle = "#161B26"
  ctx.fillRect(0, 0, w, h)

  // Browser URL bar chrome
  ctx.fillStyle = "#242C3D"
  ctx.fillRect(10, 10, w - 20, 32)
  ctx.fillStyle = isBroken ? "#DF6347" : "#66C282"
  ctx.beginPath()
  ctx.arc(26, 26, 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = "#FAF7F0"
  ctx.font = "bold 14px monospace"
  ctx.textAlign = "left"
  ctx.fillText("https://api.example.com", 40, 31)

  // Status badge
  ctx.fillStyle = isBroken ? "#DF6347" : res.edgeCacheHitPct >= 65 ? "#66C282" : "#EC8B53"
  ctx.font = "bold 26px monospace"
  ctx.fillText(
    isBroken ? "503 FAIL" : res.edgeCacheHitPct >= 65 ? "200 HIT" : "200 MISS",
    16,
    80
  )

  ctx.fillStyle = "#7DD3FC"
  ctx.font = "bold 15px monospace"
  ctx.textAlign = "right"
  ctx.fillText(`TTFB ${res.avgTtfbMs} ms`, w - 16, 76)

  // Mini waterfall bars (DNS / TLS / HTTP / BODY)
  const stages = [
    { label: "DNS", ms: res.dnsMs, max: 60, col: "#7DD3FC" },
    { label: "TLS", ms: res.tls13Ms, max: 180, col: "#EC8B53" },
    { label: "TTFB", ms: Math.min(999, res.avgTtfbMs), max: 260, col: isBroken ? "#DF6347" : "#66C282" },
    { label: "RTT", ms: Math.round(res.rttMs), max: 200, col: "#A6C8F0" },
  ]
  ctx.textAlign = "left"
  ctx.font = "12px monospace"
  stages.forEach((s, i) => {
    const y = 108 + i * 21
    ctx.fillStyle = "#94A3B8"
    ctx.fillText(s.label, 16, y)
    ctx.fillStyle = "#263042"
    ctx.fillRect(62, y - 10, w - 134, 11)
    const fw = Math.max(8, Math.min(1, s.ms / s.max) * (w - 134))
    ctx.fillStyle = s.col
    ctx.fillRect(62, y - 10, fw, 11)
    ctx.fillStyle = "#FAF7F0"
    ctx.textAlign = "right"
    ctx.fillText(`${s.ms}ms`, w - 14, y)
    ctx.textAlign = "left"
  })

  panel.texture.needsUpdate = true
}

function drawNetworkTelemetryOled(
  panel: LiveInstrumentPanel,
  res: InternetSolveResult,
  isBroken: boolean
) {
  const ctx = panel.ctx
  if (!ctx) return
  const w = panel.logicalW
  const h = panel.logicalH

  ctx.fillStyle = "#161B26"
  ctx.fillRect(0, 0, w, h)

  ctx.fillStyle = isBroken ? "#DF6347" : res.packetLossPct >= 2 ? "#EC8B53" : "#66C282"
  ctx.font = "bold 28px monospace"
  ctx.textAlign = "left"
  ctx.fillText(isBroken ? "OUTAGE" : `${res.goodputMbps.toFixed(1)} Mbps`, 16, 40)

  ctx.fillStyle = "#FAF7F0"
  ctx.font = "bold 14px monospace"
  ctx.fillText(`RTT ${res.rttMs.toFixed(1)} ms · BDP ${Math.round(res.bdpKb)} KB`, 16, 68)

  ctx.fillStyle = "#EC8B53"
  ctx.font = "13px monospace"
  ctx.fillText(`cwnd ${res.cwndMss} MSS · loss ${res.packetLossPct.toFixed(1)}%`, 16, 94)

  ctx.textAlign = "right"
  ctx.fillStyle = "#7DD3FC"
  ctx.font = "bold 16px monospace"
  ctx.fillText(`TTFB ${res.avgTtfbMs}ms`, w - 16, 40)
  ctx.fillStyle = "#94A3B8"
  ctx.font = "13px monospace"
  ctx.fillText(`HIT ${res.edgeCacheHitPct}%`, w - 16, 68)
  ctx.fillText(`H3 ${res.http3SetupMs}ms`, w - 16, 94)

  panel.texture.needsUpdate = true
}

export function attachInternetMotion(
  root: THREE.Group,
  parts: MovingPartsState,
  client: ClientStationHandles,
  core: CoreRoutingHandles,
  edge: EdgeOriginHandles
) {
  const pktReqMat = new THREE.MeshBasicMaterial({ color: 0xec8b53 })
  const pktRespMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  const cursorMat = new THREE.MeshBasicMaterial({ color: 0xec8b53, transparent: true, opacity: 0.9 })
  const backhaulMat = new THREE.MeshBasicMaterial({ color: 0xec8b53 })
  parts.materials.push(pktReqMat, pktRespMat, cursorMat, backhaulMat)

  const makeCapsules = (count: number, mat: THREE.Material) =>
    Array.from({ length: count }, () => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.036, 0.036), mat)
      m.userData.frameEffect = true
      m.raycast = () => {}
      attachInkOutline(m, 22)
      root.add(m)
      return m
    })

  const ingressPkts = makeCapsules(3, pktReqMat)
  const reqPkts = makeCapsules(4, pktReqMat)
  const respPkts = makeCapsules(4, pktRespMat)

  // Sweeping V8 Edge Cache probe cursor
  const probeCursor = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.022, 0.34), cursorMat)
  probeCursor.position.set(-0.35, 0.20, 0)
  probeCursor.userData.frameEffect = true
  probeCursor.raycast = () => {}
  attachInkOutline(probeCursor, 20)
  edge.edgeGroup.add(probeCursor)

  // Vertical internal Edge → Origin backhaul miss pulse beads
  const missPulses: THREE.Mesh[] = []
  for (let i = 0; i < 3; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), backhaulMat)
    p.userData.frameEffect = true
    p.raycast = () => {}
    edge.bayRoot.add(p)
    missPulses.push(p)
  }

  let lastDraw = -1
  parts.inputUpdaters.push((inputs, { elapsed, isBroken, isExploded }) => {
    const res = solveInternetNetwork(inputs, isBroken)
    const speedScale = Math.max(0.28, Math.min(1.6, 48 / Math.max(12, res.rttMs)))
    const activeCount = Math.max(1, Math.min(4, Math.round(1 + (res.bandwidthMbps / 1000) * 3)))
    const flowOn = !isBroken && !isExploded

    // 1. Optical packet streams
    ingressPkts.forEach((m, i) => {
      m.visible = flowOn && i < Math.min(3, activeCount)
      if (m.visible) client.ingressCurve.getPointAt((elapsed * 0.55 * speedScale + i / 3) % 1, m.position)
    })
    reqPkts.forEach((m, i) => {
      m.visible = flowOn && i < activeCount
      if (m.visible) edge.backboneReqCurve.getPointAt((elapsed * 0.62 * speedScale + i / 4) % 1, m.position)
    })
    respPkts.forEach((m, i) => {
      m.visible = flowOn && i < activeCount
      if (m.visible) edge.backboneRespCurve.getPointAt((elapsed * 0.62 * speedScale + i / 4) % 1, m.position)
    })

    // 2. Mechanical cwnd aperture shutters (wide open at high cwnd, slammed tight on loss/outage)
    const openNorm = isBroken ? 0.0 : Math.max(0.06, Math.min(1.0, res.cwndMss / 140))
    const offset = 0.12 + openNorm * 0.19
    core.leftShutter.position.x = -offset
    core.rightShutter.position.x = offset
    core.apertureGlowMat.color.setHex(
      isBroken || res.packetLossPct >= 2.0 ? 0xef4444 : 0xec8b53
    )

    core.dropFlashCube.visible = !isExploded && (isBroken || res.packetLossPct >= 1.2)
    if (core.dropFlashCube.visible) {
      core.dropFlashCube.rotation.y = elapsed * 4.2
      core.dropFlashCube.rotation.x = elapsed * 2.5
      const blink = 0.72 + 0.35 * Math.sin(elapsed * 12)
      core.dropFlashCube.scale.setScalar(blink)
    }

    // 3. DNS hierarchy orbiting query beads
    core.dnsOrbs.forEach((orb, i) => {
      orb.visible = !isExploded
      if (!orb.visible) return
      const r = i === 0 ? 0.21 : i === 1 ? 0.17 : 0.135
      const ang = elapsed * (1.2 + i * 0.55) * (isBroken ? 0.2 : 1) + i * 2.1
      orb.position.set(Math.cos(ang) * r, 0.16 + i * 0.18, Math.sin(ang) * r)
    })

    // 4. Local NAT LEDs
    client.natLedMats.forEach((mat, i) => {
      if (isBroken) {
        mat.color.setHex(Math.sin(elapsed * 14 + i) > 0 ? 0xef4444 : 0x3f1d1d)
      } else {
        const idx = Math.floor(elapsed * (5 * speedScale)) % 4
        mat.color.setHex(i === idx ? 0xec8b53 : 0x66c282)
      }
    })

    // 5. Kinetic Edge CDN V8 Isolates + Origin Miss Pulses + NVMe DB LEDs
    const activeIsolates = Math.max(1, Math.min(8, Math.round((res.edgeCacheHitPct / 100) * 8)))
    const cursorIdx = Math.floor(elapsed * (3.2 * speedScale)) % activeIsolates
    probeCursor.visible = !isExploded
    if (probeCursor.visible) {
      probeCursor.position.x = -0.35 + cursorIdx * 0.10
      cursorMat.color.setHex(isBroken ? 0xef4444 : 0xec8b53)
    }
    edge.isolateSlots.forEach((slot, i) => {
      const hit = i < activeIsolates
      slot.stripeMat.color.setHex(
        isBroken ? 0xef4444 : !hit ? 0x334155 : i === cursorIdx ? 0xec8b53 : 0x38bdf8
      )
      slot.body.scale.y = hit ? 0.96 + 0.08 * Math.sin(elapsed * 4 + i) : 0.72
    })

    const missFrac = 1 - res.edgeCacheHitPct / 100
    missPulses.forEach((p, i) => {
      p.visible = flowOn && missFrac > 0.08 && i < Math.ceil(missFrac * 3)
      if (!p.visible) return
      const u = (elapsed * (0.6 + missFrac * 1.1) + i / 3) % 1
      p.position.set(-0.22 + i * 0.22, 0.05 - u * 0.28, 0.24)
    })
    edge.nvmeLedMats.forEach((mat, i) => {
      if (isBroken) {
        mat.color.setHex(Math.sin(elapsed * 16 + i) > 0 ? 0xef4444 : 0x3f1d1d)
      } else {
        const rate = 2.0 + missFrac * 9.0
        const pulse = Math.floor(elapsed * rate + i) % 4 === i
        mat.color.setHex(pulse ? 0xec8b53 : 0x66c282)
      }
    })

    // 6. Compact 6-bar latency/layer scope (guaranteed max height < 0.36, zero OLED overlap!)
    const barTargets = [
      res.dnsMs / 60,
      res.tls13Ms / 180,
      res.avgTtfbMs / 280,
      res.rttMs / 200,
      res.cwndMss / 200,
      res.edgeCacheHitPct / 100,
    ]
    edge.latencyBars.forEach((bar, i) => {
      const target = Math.max(0.05, Math.min(0.32, barTargets[i] * 0.31))
      const wobble = isBroken ? 0 : Math.sin(elapsed * 3.8 + i * 0.9) * 0.015
      bar.scale.y = Math.max(0.04, Math.min(0.34, target + wobble))
    })

    // 7. Throttled retina OLED redraws
    if (lastDraw < 0 || elapsed - lastDraw > 0.14) {
      lastDraw = elapsed
      drawClientBrowserOled(client.clientOled, res, isBroken)
      drawNetworkTelemetryOled(edge.telemetryOled, res, isBroken)
    }
  })
}
