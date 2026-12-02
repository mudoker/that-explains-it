import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { attachInkOutline, createLigneClairePalette } from "@/lib/three/materials"
import { buildFluidWindWaves } from "@/lib/three/components/wind-waves"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"
import { createLiveInstrumentPanel } from "@/lib/three/components/canvas-panel"
import { buildDiffuserReservoirAndTransducer } from "./reservoir-transducer"
import { buildDiffuserMistChimney } from "./mist-chimney"

/**
 * Ultrasonic Humidifier & Essential Oil Diffuser Master Assembly:
 *   - Wood Base, 1.7 MHz Piezo Ceramic Disc, Oscillator PCB, Mini Blower & Water/Oil Tank
 *   - Matte Ceramic Teardrop Dome (complete in Solid; open in Section!) & Mist Chimney
 *   - Cool Rising Ultrasonic Micro-Mist Plume (Domain-appropriate mist!)
 */
export function buildUltrasonicDiffuserModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const root = new THREE.Group()
  scene.add(root)

  buildDiffuserReservoirAndTransducer(root, parts, pal)
  buildDiffuserMistChimney(root, parts, pal)

  // Delicate Cool Ultrasonic Mist Plume Drifting Upward Out of Top Chimney
  buildFluidWindWaves(root, parts, {
    count: 6,
    length: 1.55,
    width: 0.052,
    amplitude: 0.11,
    wavelength: 0.85,
    speed: 1.45,
    colorHex: 0xbae6fd,
    origin: new THREE.Vector3(0, 1.08, 0),
    direction: new THREE.Vector3(0, 1, 0),
    spreadY: 0.24,
    spreadZ: 0.24,
    opacity: 0.72,
  })

  // 3D Water Thermometer & Ultrasonic Piezo Droplet Microscope Diagnostic Station (x = +1.55)
  const diagGroup = new THREE.Group()
  diagGroup.position.set(1.58, -0.18, 0.14)
  root.add(diagGroup)

  const diagFoot = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.34), pal.darkInk)
  diagFoot.position.y = -0.92
  attachInkOutline(diagFoot, 16)
  diagGroup.add(diagFoot)

  const diagStem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.78, 10), pal.slate)
  diagStem.position.y = -0.52
  attachInkOutline(diagStem, 16)
  diagGroup.add(diagStem)

  const diagPanel = createLiveInstrumentPanel(parts, {
    width: 1.12,
    height: 0.78,
    pxW: 340,
    pxH: 240,
    bezelMat: pal.darkInk,
  })
  diagPanel.group.position.y = 0.22
  diagGroup.add(diagPanel.group)

  let lastDiffTime = -1
  parts.inputUpdaters.push((inputs, { elapsed, isBroken, isExploded }) => {
    diagGroup.visible = !isExploded
    if (!diagPanel.ctx) return
    if (lastDiffTime >= 0 && Math.abs(elapsed - lastDiffTime) < 0.04) return
    lastDiffTime = elapsed

    const freq = inputs["freqMhz"] ?? 1.7
    const waterT = inputs["waterTemp"] ?? 22
    const mist = inputs["mistLevel"] ?? 75
    const blower = inputs["blowerPct"] ?? 70
    const sigma = Math.max(0.068, 0.0756 - 0.00015 * waterT)
    const dp = 5.4 * Math.pow(sigma / 0.0723, 1 / 3) / Math.pow(freq, 2 / 3)

    const c = diagPanel.ctx
    c.fillStyle = "#0f172a"
    c.fillRect(0, 0, 340, 240)

    if (isBroken) {
      c.fillStyle = "#ef4444"
      c.font = "bold 22px monospace"
      c.textAlign = "center"
      c.fillText("DRY-RUN THERMAL CUTOFF", 170, 125)
      diagPanel.texture.needsUpdate = true
      return
    }

    // 1. Water Temperature Thermometer Bar (10..40°C)
    const tNorm = Math.max(0, Math.min(1, (waterT - 10) / 30))
    c.fillStyle = "#94a3b8"
    c.font = "bold 13px monospace"
    c.textAlign = "left"
    c.fillText(`WATER TEMP: ${waterT}°C  (σ=${(sigma * 1000).toFixed(1)} mN/m)`, 14, 24)
    c.fillStyle = "#1e293b"
    c.fillRect(14, 34, 312, 18)
    c.fillStyle = tNorm > 0.65 ? "#f59e0b" : tNorm > 0.35 ? "#38bdf8" : "#0ea5e9"
    c.fillRect(14, 34, Math.round(312 * Math.max(0.08, tNorm)), 18)

    // 2. Live Piezo Oscilloscope Waveform (wavelength tightens from 1.2 MHz -> 2.4 MHz!)
    c.fillStyle = "#94a3b8"
    c.fillText(`PIEZO DRIVE: ${freq.toFixed(1)} MHz · MIST ${mist}%`, 14, 78)
    c.strokeStyle = "#ec8b53"
    c.lineWidth = 3
    c.beginPath()
    const cycles = 3 + ((freq - 1.2) / 1.2) * 9
    const amp = 8 + (mist / 100) * 18
    for (let x = 0; x <= 190; x += 3) {
      const y = 114 + Math.sin((x / 190) * Math.PI * 2 * cycles - elapsed * (4 + freq * 3)) * amp
      if (x === 0) c.moveTo(14 + x, y)
      else c.lineTo(14 + x, y)
    }
    c.stroke()

    // 3. Magnified Droplet Microscope Reticle (circle shrinks visibly as f rises!)
    c.strokeStyle = "#334155"
    c.lineWidth = 2
    c.beginPath()
    c.arc(272, 128, 44, 0, Math.PI * 2)
    c.stroke()

    const dropPx = Math.max(9, Math.min(38, (dp - 2.4) * 10 + 12))
    c.fillStyle = "#38bdf8"
    c.beginPath()
    c.arc(272, 128, dropPx, 0, Math.PI * 2)
    c.fill()

    c.fillStyle = "#f8fafc"
    c.font = "bold 15px monospace"
    c.textAlign = "center"
    c.fillText(`${dp.toFixed(1)} µm`, 272, 194)

    c.textAlign = "left"
    c.fillStyle = "#38bdf8"
    c.font = "bold 14px monospace"
    c.fillText(`BLOWER LIFT: ${blower}%`, 14, 194)
    c.fillStyle = "#94a3b8"
    c.font = "12px monospace"
    c.fillText("LIVE PIEZO & DROPLET RETICLE", 14, 222)
    diagPanel.texture.needsUpdate = true
  })

  attachFailureVfx(scene, parts, new THREE.Vector3(0, -0.65, 0.12))
}
