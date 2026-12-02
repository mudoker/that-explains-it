import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { attachInkOutline, createLigneClairePalette } from "@/lib/three/materials"
import { buildFluidWindWaves } from "@/lib/three/components/wind-waves"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"
import { createLiveInstrumentPanel } from "@/lib/three/components/canvas-panel"
import { buildLighterTankAndValve } from "./tank-valve"
import { buildLighterFlintAndHood } from "./flint-hood"

/**
 * Windproof Flint & Butane Pocket Lighter Master Assembly (~140+ Discrete Sub-Meshes):
 *   - Pressurized Dual-Chamber Butane Tank, Cotton Dip Tube & Brass Refill Valve
 *   - Threaded Brass Jet Regulator Valve, Knurled Adjuster, Fork Lever & Return Spring
 *   - 16-Tooth Knurled Steel Striker Wheel, Brass Flint Tube, 10-Coil Spring & Flint Rod
 *   - Perforated Stainless Windguard Chimney + Dual-Zone Blue/Orange Jet Flame
 */
export function buildPocketLighterModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const root = new THREE.Group()
  scene.add(root)

  buildLighterTankAndValve(root, parts, pal)
  buildLighterFlintAndHood(root, parts, pal)

  // Horizontal Crosswind Gust Ribbons blowing across the Windguard & Flame (driven by `crosswind`!)
  buildFluidWindWaves(root, parts, {
    count: 5,
    length: 1.65,
    width: 0.028,
    amplitude: 0.04,
    wavelength: 0.72,
    speed: 2.2,
    colorHex: 0x38bdf8,
    origin: new THREE.Vector3(-1.15, 0.98, 0),
    direction: new THREE.Vector3(1, 0.08, 0).normalize(),
    spreadY: 0.36,
    spreadZ: 0.24,
    opacity: 0.52,
  })

  // 3D Rotating 3-Cup Crosswind Anemometer & Live Wind/Flame Gauge (x = -1.28)
  const anemGroup = new THREE.Group()
  anemGroup.position.set(-1.28, 0.25, 0)
  root.add(anemGroup)

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 1.45, 10), pal.slate)
  mast.position.y = -0.15
  attachInkOutline(mast, 16)
  anemGroup.add(mast)

  const mastBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.20, 0.04, 16), pal.darkInk)
  mastBase.position.y = -0.88
  attachInkOutline(mastBase, 16)
  anemGroup.add(mastBase)

  const cupRotor = new THREE.Group()
  cupRotor.position.y = 0.62
  anemGroup.add(cupRotor)

  for (let c = 0; c < 3; c++) {
    const a = (c / 3) * Math.PI * 2
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.018, 0.018), pal.silver)
    arm.position.set(Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12)
    arm.rotation.y = -a
    cupRotor.add(arm)

    const cup = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8, 0, Math.PI), pal.sandyOrange)
    cup.position.set(Math.cos(a) * 0.24, 0, Math.sin(a) * 0.24)
    cup.rotation.y = -a + Math.PI / 2
    attachInkOutline(cup, 16)
    cupRotor.add(cup)
  }

  const windPanel = createLiveInstrumentPanel(parts, {
    width: 0.78,
    height: 0.46,
    pxW: 240,
    pxH: 144,
    bezelMat: pal.darkInk,
  })
  windPanel.group.position.set(0, -0.20, 0.08)
  anemGroup.add(windPanel.group)

  let lastWindKey = ""
  parts.inputUpdaters.push((inputs, { dt, isExploded }) => {
    const wind = inputs["crosswind"] ?? 2
    const flow = inputs["gasFlow"] ?? 65
    const fuel = inputs["fuelLevel"] ?? 75
    const amb = inputs["ambientTemp"] ?? 22

    anemGroup.visible = !isExploded
    cupRotor.rotation.y += dt * wind * 1.45

    const key = `${wind}|${flow}|${fuel}|${amb}`
    if (key === lastWindKey) return
    lastWindKey = key

    if (!windPanel.ctx) return
    const c = windPanel.ctx
    c.fillStyle = "#0f172a"
    c.fillRect(0, 0, 240, 144)
    const tiltDeg = Math.round((Math.atan((wind * 0.45) / (1.5 + flow * 0.04)) * 180) / Math.PI)

    c.fillStyle = "#94a3b8"
    c.font = "bold 13px monospace"
    c.textAlign = "left"
    c.fillText("CROSSWIND ANEMOMETER", 12, 22)

    c.fillStyle = wind >= 8 ? "#ef4444" : wind > 0 ? "#38bdf8" : "#22c55e"
    c.font = "bold 30px monospace"
    c.fillText(`${wind} m/s`, 12, 60)

    c.fillStyle = "#ec8b53"
    c.font = "bold 16px monospace"
    c.fillText(`FLAME TILT: ${tiltDeg}°`, 12, 94)
    c.fillStyle = "#cbd5e1"
    c.font = "bold 13px monospace"
    c.fillText(`FUEL ${fuel}% · AMB ${amb}°C`, 12, 124)
    windPanel.texture.needsUpdate = true
  })

  attachFailureVfx(scene, parts, new THREE.Vector3(-0.22, 0.65, 0.12))
}
