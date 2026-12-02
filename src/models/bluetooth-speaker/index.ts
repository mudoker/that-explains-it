import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { attachInkOutline, createLigneClairePalette } from "@/lib/three/materials"
import { buildAcousticSoundWaves } from "@/lib/three/components/sound-waves"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"
import { createLiveInstrumentPanel } from "@/lib/three/components/canvas-panel"
import { buildSpeakerEnclosureAndElectronics } from "./enclosure-electronics"
import { buildSpeakerAcousticDrivers } from "./acoustic-drivers"

/**
 * Portable Bluetooth Speaker Master Assembly:
 *   - Sealed Acoustic Enclosure + Removable Front Woven Grille (complete in Solid, open in Section!)
 *   - Dual 18650 Li-Ion Pack + Bluetooth 5.3 SoC & Class-D DSP Amplifier PCB
 *   - Dual Neodymium Full-Range Drivers + Twin Side Passive Bass Radiators
 *   - Concentric Expanding Acoustic Sound Wavefront Rings (Zero irrelevant wind!)
 */
export function buildBluetoothSpeakerModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const root = new THREE.Group()
  scene.add(root)

  buildSpeakerEnclosureAndElectronics(root, parts, pal)
  buildSpeakerAcousticDrivers(root, parts, pal)

  // Concentric Expanding Acoustic Sound Wavefront Rings radiating forward from both drivers
  for (const xDrv of [-0.60, 0.60]) {
    buildAcousticSoundWaves(root, parts, {
      origin: new THREE.Vector3(xDrv, 0, 0.78),
      direction: new THREE.Vector3(0, 0, 1),
      count: 4,
      maxDist: 1.55,
      baseRadius: 0.36,
      maxScale: 1.85,
      colorHex: 0xec8b53,
      speed: 0.95,
      tubeRadius: 0.015,
    })
  }

  // Low-Frequency Sub-Bass Acoustic Wavefront Rings radiating from both side passive radiators
  for (const sign of [-1, 1]) {
    buildAcousticSoundWaves(root, parts, {
      origin: new THREE.Vector3(sign * 1.44, 0, 0),
      direction: new THREE.Vector3(sign, 0, 0),
      count: 3,
      maxDist: 1.15,
      baseRadius: 0.44,
      maxScale: 1.65,
      colorHex: 0x38bdf8,
      speed: 0.62,
      tubeRadius: 0.018,
    })
  }

  // 3D Acoustic Listener Ear / Head Reference & Live dB SPL Meter Stand (slides along +Z with Listener Distance!)
  const listenerGroup = new THREE.Group()
  listenerGroup.position.set(0, -0.15, 1.85)
  root.add(listenerGroup)

  // Acoustic Tripod Pedestal + Stylized Binaural Listener Head & Ear Cups
  const standPole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.72, 12), pal.slate)
  standPole.position.y = -0.36
  attachInkOutline(standPole, 16)
  listenerGroup.add(standPole)

  const standBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.04, 18), pal.darkInk)
  standBase.position.y = -0.72
  attachInkOutline(standBase, 18)
  listenerGroup.add(standBase)

  const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 16), pal.cream)
  headSphere.position.set(-0.34, 0.12, 0)
  attachInkOutline(headSphere, 20)
  listenerGroup.add(headSphere)

  for (const side of [-1, 1]) {
    const earCup = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.024, 8, 16), pal.sandyOrange)
    earCup.rotation.y = Math.PI / 2
    earCup.position.set(-0.34 + side * 0.21, 0.12, 0)
    attachInkOutline(earCup, 16)
    listenerGroup.add(earCup)
  }

  const splPanel = createLiveInstrumentPanel(parts, {
    width: 1.05,
    height: 0.62,
    pxW: 320,
    pxH: 190,
    bezelMat: pal.darkInk,
  })
  splPanel.group.position.set(0.38, 0.14, 0)
  listenerGroup.add(splPanel.group)

  let lastSplKey = ""
  parts.inputUpdaters.push((inputs, { elapsed, isBroken, isExploded }) => {
    const vol = inputs["volume"] ?? 75
    const freq = inputs["freq"] ?? 120
    const dist = inputs["listenDist"] ?? 1.0
    const bass = inputs["bassBoost"] ?? 2

    // Physically slide listener stand closer/farther along +Z (1.40 .. 3.10)
    listenerGroup.position.z = 1.40 + ((dist - 0.5) / 5.5) * 1.70
    listenerGroup.visible = !isExploded

    const beatBucket = Math.floor(elapsed * 8)
    const key = `${vol}|${freq}|${dist}|${bass}|${isBroken}|${beatBucket}`
    if (key === lastSplKey) return
    lastSplKey = key

    if (!splPanel.ctx) return
    const c = splPanel.ctx
    c.fillStyle = "#0f172a"
    c.fillRect(0, 0, 320, 190)

    if (isBroken) {
      c.fillStyle = "#ef4444"
      c.font = "bold 24px monospace"
      c.textAlign = "center"
      c.fillText("0.0 dB SPL · MUTE", 160, 100)
      splPanel.texture.needsUpdate = true
      return
    }

    const bassW = freq <= 180 ? bass : bass * 0.15
    const powerW = Math.max(0.5, (vol / 100) * (vol / 100) * 30 * Math.pow(10, bassW / 20))
    const spl = Math.max(40, 76 + 10 * Math.log10(powerW) - 20 * Math.log10(dist))
    const norm = Math.max(0.05, Math.min(1, (spl - 45) / 55))

    c.fillStyle = "#94a3b8"
    c.font = "bold 14px monospace"
    c.textAlign = "left"
    c.fillText(`LISTENER PROBE @ ${dist.toFixed(1)} m`, 14, 24)

    c.fillStyle = spl > 90 ? "#ef4444" : spl > 78 ? "#ec8b53" : "#22c55e"
    c.font = "bold 36px monospace"
    c.fillText(`${spl.toFixed(1)} dB`, 14, 68)

    // Animated VU Meter Bar
    const vuJitter = 0.92 + 0.08 * Math.sin(elapsed * (6 + Math.min(16, freq / 60)))
    const vuW = Math.round(292 * norm * vuJitter)
    c.fillStyle = "#1e293b"
    c.fillRect(14, 86, 292, 26)
    c.fillStyle = spl > 90 ? "#ef4444" : spl > 78 ? "#f59e0b" : "#22c55e"
    c.fillRect(14, 86, vuW, 26)

    c.fillStyle = "#cbd5e1"
    c.font = "bold 15px monospace"
    c.fillText(`TONE: ${freq} Hz · BASS EQ: ${bass >= 0 ? "+" : ""}${bass} dB`, 14, 144)
    c.fillStyle = "#38bdf8"
    c.fillText(`CLASS-D POWER: ${powerW.toFixed(1)} W`, 14, 170)
    splPanel.texture.needsUpdate = true
  })

  attachFailureVfx(scene, parts, new THREE.Vector3(-0.60, 0.05, 0.30))
}
