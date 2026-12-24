import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline } from "@/lib/three/materials"
import type { LiveInstrumentPanel } from "@/lib/three/components/canvas-panel"
import type { LlmSolveResult } from "@/data/llm-solver"

/** Redraws the live HBM3e & decode telemetry OLED panel. */
export function drawLlmTelemetryOled(panel: LiveInstrumentPanel, res: LlmSolveResult) {
  const ctx = panel.ctx
  if (!ctx) return
  const w = panel.canvas.width
  const h = panel.canvas.height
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
  panel.texture.needsUpdate = true
}

export interface SamplerMotionHandle {
  update: (
    res: LlmSolveResult,
    elapsed: number,
    isBroken: boolean,
    isExploded: boolean,
    filledSlots: number,
    kvSlots: { kMesh: THREE.Mesh; vMesh: THREE.Mesh; idx: number }[]
  ) => void
}

/**
 * Kinetic KV-Append & Autoregressive Decode Engine overlays for LLM Station 3:
 *   - Gliding KV Cache Write-Head Cursor cycling through filled HBM3e slots
 *   - Lower HBM3e 3.35 TB/s bandwidth pulse & 6 VRM activity LEDs
 *   - 6 Rising Logit Orbs feeding UP from KV bay into the 8 Softmax bars
 *   - Sampled Output Token Cube looping along a front-upper autoregressive feedback arc
 */
export function attachSamplerMotion(
  bayRoot: THREE.Group,
  kvGroup: THREE.Group,
  sampler: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
): SamplerMotionHandle {
  // === 1. ANIMATED KV CACHE WRITE-HEAD CURSOR ===
  const cursorMat = new THREE.MeshBasicMaterial({
    color: 0xec8b53,
    transparent: true,
    opacity: 0.9,
  })
  parts.materials.push(cursorMat)
  const writeCursor = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.022, 0.22), cursorMat)
  writeCursor.position.set(-0.35, 0.19, -0.085)
  writeCursor.userData.frameEffect = true
  writeCursor.raycast = () => {}
  attachInkOutline(writeCursor, 20)
  kvGroup.add(writeCursor)

  // === 2. LOWER HBM3e BANDWIDTH PULSE & 6 VRM ACTIVITY LEDS ===
  const hbmGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  parts.materials.push(hbmGlowMat)
  const hbmStrip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.018, 0.24), hbmGlowMat)
  hbmStrip.position.set(0, -0.172, 0.02)
  hbmStrip.userData.frameEffect = true
  hbmStrip.raycast = () => {}
  bayRoot.add(hbmStrip)

  const vrmLedMats: THREE.MeshBasicMaterial[] = []
  for (let v = 0; v < 6; v++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0x66c282 })
    parts.materials.push(mat)
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.022, 0.016), mat)
    led.position.set(-0.34 + v * 0.135, -0.22, 0.305)
    led.userData.frameEffect = true
    led.raycast = () => {}
    bayRoot.add(led)
    vrmLedMats.push(led.material as THREE.MeshBasicMaterial)
  }

  // === 3. 6 RISING LOGIT ORBS (KV BAY -> 8 SOFTMAX BARS) ===
  const logitOrbs: { mesh: THREE.Mesh; phase: number; x: number }[] = []
  for (let i = 0; i < 6; i++) {
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 10, 8),
      i === 0 ? pal.claudeOrange : pal.skyBlue
    )
    orb.userData.frameEffect = true
    orb.raycast = () => {}
    bayRoot.add(orb)
    logitOrbs.push({ mesh: orb, phase: i / 6, x: -0.32 + i * 0.13 })
  }

  // === 4. SAMPLED TOKEN EJECTION & FRONT-UPPER AUTOREGRESSIVE FEEDBACK ARC ===
  const fbCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.35, 0.42, 0.12), // Winning #1 Softmax bar top
    new THREE.Vector3(-0.36, 0.62, 0.36), // Pops cleanly forward (clear of OLED at z=-0.17!)
    new THREE.Vector3(-0.56, 0.56, 0.36), // Loops left toward Attention/KV
    new THREE.Vector3(-0.62, 0.22, 0.28),
    new THREE.Vector3(-0.46, 0.08, 0.18), // Re-enters front of KV cache
  ])
  const guideGeo = new THREE.TubeGeometry(fbCurve, 22, 0.008, 6, false)
  const guideMat = new THREE.MeshBasicMaterial({
    color: 0xec8b53,
    transparent: true,
    opacity: 0.45,
  })
  parts.materials.push(guideMat)
  const fbGuide = new THREE.Mesh(guideGeo, guideMat)
  fbGuide.userData.frameEffect = true
  fbGuide.raycast = () => {}
  sampler.add(fbGuide)

  const tokenCube = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.068, 0.068), pal.claudeOrange)
  tokenCube.userData.frameEffect = true
  tokenCube.raycast = () => {}
  attachInkOutline(tokenCube, 18)
  sampler.add(tokenCube)

  return {
    update: (res, elapsed, isBroken, isExploded, filledSlots, kvSlots) => {
      const rate = res.isOom ? 0.12 : Math.max(0.4, Math.min(2.2, res.tokPerSec / 45))

      // Advance KV write-head across active slots & pop current K/V pair gently
      const activeIdx = Math.floor(elapsed * (1.8 * rate)) % Math.max(1, filledSlots)
      const row = Math.floor(activeIdx / 8)
      const col = activeIdx % 8
      writeCursor.visible = !isExploded
      if (writeCursor.visible) {
        writeCursor.position.x = -0.35 + col * 0.10
        writeCursor.position.z = row === 0 ? -0.085 : 0.155
        cursorMat.color.setHex(res.isOom ? 0xef4444 : 0xec8b53)
      }

      kvSlots.forEach((s) => {
        const isCurrent = !isBroken && !isExploded && s.idx === activeIdx && s.idx < filledSlots
        if (isCurrent) {
          s.kMesh.scale.y = 1.24
          s.vMesh.scale.y = 1.24
        }
      })

      // Lower HBM PHY die & VRM bandwidth activity LEDs
      hbmGlowMat.color.setHex(
        res.isOom ? 0xef4444 : Math.sin(elapsed * 8 * rate) > 0 ? 0x38bdf8 : 0x0f827d
      )
      vrmLedMats.forEach((mat, idx) => {
        if (res.isOom) {
          mat.color.setHex(Math.sin(elapsed * 16 + idx) > 0 ? 0xef4444 : 0x3f1d1d)
          return
        }
        const wave = Math.floor(elapsed * (6.5 * rate)) % 6
        mat.color.setHex(wave === idx ? 0xec8b53 : 0x66c282)
      })

      // Rising logit orbs feeding Softmax bars
      logitOrbs.forEach((o) => {
        o.mesh.visible = !isBroken && !isExploded && !res.isOom
        if (!o.mesh.visible) return
        const u = (elapsed * 0.85 * rate + o.phase) % 1
        o.mesh.position.set(o.x, 0.16 + u * 0.30, 0.24 - u * 0.10)
      })

      // Sampled token cube cycling around front-upper autoregressive feedback arc
      fbGuide.visible = !isBroken && !isExploded
      tokenCube.visible = !isBroken && !isExploded && !res.isOom
      if (tokenCube.visible) {
        const u = (elapsed * 0.42 * rate) % 1
        fbCurve.getPointAt(u, tokenCube.position)
        tokenCube.rotation.y = elapsed * 2.8
        tokenCube.rotation.x = elapsed * 1.4
      }
    },
  }
}
