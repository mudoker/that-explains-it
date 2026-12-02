import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { attachInkOutline, createLigneClairePalette, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"
import { buildFluidWindWaves } from "@/lib/three/components/wind-waves"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"
import { createLiveInstrumentPanel } from "@/lib/three/components/canvas-panel"
import { buildOutdoorCondenserUnit } from "./outdoor-unit"
import { buildIndoorEvaporatorUnit } from "./indoor-unit"

/**
 * Split-System Air Conditioner & Heat Pump Master Assembly:
 *   - Left  (x = -1.55): Outdoor Condenser & Rotary Inverter Compressor Unit
 *   - Center(x = -0.12): Architectural Wall Partition, Penetration Sleeve & Copper Line Set
 *   - Right (x = +1.45): Wall-Mounted Mini-Split Evaporator & Cross-Flow Blower Cassette
 */
export function buildSplitAcModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const root = new THREE.Group()
  scene.add(root)

  // 1. Outdoor Condenser & Compressor Sub-Assembly
  buildOutdoorCondenserUnit(root, parts, pal)

  // 2. Architectural Wall Partition + Penetration Grommet + Insulated Refrigerant Line Set
  const wallPartition = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.38, 1.38), pal.silver)
  wallPartition.position.set(-0.12, 0.15, -0.12)
  attachInkOutline(wallPartition, 20)
  root.add(wallPartition)

  // Wall penetration PVC sleeve collar where refrigerant & signal lines pass through
  const wallSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.22, 16), pal.cream)
  wallSleeve.rotation.z = Math.PI / 2
  wallSleeve.position.set(-0.12, 0.08, 0.0)
  attachInkOutline(wallSleeve, 18)
  root.add(wallSleeve)

  // High-Pressure Hot Liquid Copper Line (Terracotta)
  const liquidPipe = buildCurvedConduit({
    points: [
      new THREE.Vector3(-0.74, -0.63, 0.06),
      new THREE.Vector3(-0.42, -0.63, 0.08),
      new THREE.Vector3(-0.12, 0.10, 0.04),
      new THREE.Vector3(0.62, 0.56, 0.05),
    ],
    radius: 0.028,
    material: pal.terracotta,
    nutMat: pal.amber,
    addEndNuts: true,
  })
  root.add(liquidPipe)
  tagPart(parts, "refrigerant-lines", liquidPipe)

  // Low-Pressure Cold Suction Vapor Line (Insulated Sky-Blue)
  const suctionPipe = buildCurvedConduit({
    points: [
      new THREE.Vector3(-0.74, -0.75, 0.04),
      new THREE.Vector3(-0.36, -0.75, -0.02),
      new THREE.Vector3(-0.12, 0.02, -0.04),
      new THREE.Vector3(0.62, 0.44, -0.06),
    ],
    radius: 0.038,
    material: pal.skyBlue,
    nutMat: pal.amber,
    addEndNuts: true,
  })
  root.add(suctionPipe)
  tagPart(parts, "refrigerant-lines", suctionPipe)

  // 3-Wire Inverter Control & Power Communication Cable (Dark Ink)
  const controlCable = buildCurvedConduit({
    points: [
      new THREE.Vector3(-0.74, -0.48, -0.04),
      new THREE.Vector3(-0.40, -0.45, -0.08),
      new THREE.Vector3(-0.12, 0.15, -0.06),
      new THREE.Vector3(0.62, 0.66, -0.08),
    ],
    radius: 0.012,
    material: pal.darkInk,
  })
  root.add(controlCable)
  tagPart(parts, "refrigerant-lines", controlCable)

  // 3. Wall-Mounted Mini-Split Indoor Unit Sub-Assembly
  buildIndoorEvaporatorUnit(root, parts, pal)

  // 4. Silky Tapered Swirling Aerodynamic Wind Wisps (Zero flat strips or worms!)
  // Outdoor hot buoyant exhaust wisps discharging forward & upward from condenser fan
  buildFluidWindWaves(root, parts, {
    count: 7,
    length: 1.55,
    width: 0.036,
    amplitude: 0.095,
    wavelength: 0.85,
    speed: 2.4,
    colorHex: 0xec8b53,
    origin: new THREE.Vector3(-1.81, -0.31, 0.34),
    direction: new THREE.Vector3(-0.22, 0.16, 0.96).normalize(),
    spreadY: 0.48,
    spreadZ: 0.32,
    opacity: 0.74,
  })

  // Indoor chilled Coandă supply breeze sweeping forward & downward from discharge louvers
  buildFluidWindWaves(root, parts, {
    count: 8,
    length: 1.75,
    width: 0.038,
    amplitude: 0.10,
    wavelength: 0.92,
    speed: 2.1,
    colorHex: 0x38bdf8,
    origin: new THREE.Vector3(1.45, 0.24, 0.26),
    direction: new THREE.Vector3(0.08, -0.30, 0.95).normalize(),
    spreadY: 0.18,
    spreadZ: 0.95,
    opacity: 0.78,
  })

  // Indoor warm room-air return wisps curling gently into top intake slats
  buildFluidWindWaves(root, parts, {
    count: 5,
    length: 1.05,
    width: 0.032,
    amplitude: 0.075,
    wavelength: 0.78,
    speed: 1.6,
    colorHex: 0xf4a261,
    origin: new THREE.Vector3(1.45, 1.42, 0.48),
    direction: new THREE.Vector3(0.0, -0.72, -0.69).normalize(),
    spreadY: 0.14,
    spreadZ: 0.85,
    opacity: 0.56,
  })

  // 5. Physical 3D Reference Instruments:
  //    (A) Outdoor Ambient Thermometer Pillar (x = -2.62)
  //    (B) Indoor Wall Thermostat & Hygrometer Station (x = +1.45, y = -0.58)
  const outThermGroup = new THREE.Group()
  outThermGroup.position.set(-2.58, -0.05, 0.08)
  root.add(outThermGroup)

  const thermBack = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.05, 0.06), pal.whiteShell)
  attachInkOutline(thermBack, 18)
  outThermGroup.add(thermBack)

  const thermBulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), pal.terracotta)
  thermBulb.position.set(0, -0.40, 0.04)
  attachInkOutline(thermBulb, 18)
  outThermGroup.add(thermBulb)

  const thermMercury = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.72, 10), pal.terracotta)
  thermMercury.position.set(0, -0.04, 0.04)
  outThermGroup.add(thermMercury)

  const outPanel = createLiveInstrumentPanel(parts, {
    width: 0.68,
    height: 0.34,
    pxW: 220,
    pxH: 110,
    bezelMat: pal.darkInk,
  })
  outPanel.group.position.set(0, 0.78, 0.02)
  outThermGroup.add(outPanel.group)

  const inPanel = createLiveInstrumentPanel(parts, {
    width: 1.08,
    height: 0.66,
    pxW: 320,
    pxH: 196,
    bezelMat: pal.darkInk,
  })
  inPanel.group.position.set(1.45, -0.56, -0.14)
  root.add(inPanel.group)

  let lastAcKey = ""
  parts.inputUpdaters.push((inputs, { isBroken }) => {
    const outT = inputs["outdoorTemp"] ?? 35
    const setT = inputs["targetTemp"] ?? 22
    const fan = inputs["fanSpeed"] ?? 80
    const rh = inputs["roomRh"] ?? 60

    // Scale red thermometer column live with outdoor ambient temperature (22..46°C)
    const outNorm = Math.max(0.12, Math.min(1, (outT - 18) / 30))
    thermMercury.scale.y = outNorm
    thermMercury.position.y = -0.36 + outNorm * 0.36

    const key = `${outT}|${setT}|${fan}|${rh}|${isBroken}`
    if (key === lastAcKey) return
    lastAcKey = key

    if (outPanel.ctx) {
      const c = outPanel.ctx
      c.fillStyle = "#0f172a"
      c.fillRect(0, 0, 220, 110)
      c.fillStyle = "#94a3b8"
      c.font = "bold 15px monospace"
      c.textAlign = "center"
      c.fillText("OUTDOOR AMBIENT", 110, 28)
      c.fillStyle = outT >= 38 ? "#ef4444" : "#f59e0b"
      c.font = "bold 40px monospace"
      c.fillText(`${outT}°C`, 110, 82)
      outPanel.texture.needsUpdate = true
    }

    if (inPanel.ctx) {
      const c = inPanel.ctx
      c.fillStyle = "#0f172a"
      c.fillRect(0, 0, 320, 196)
      const supply = isBroken ? outT : Math.max(9, setT - 8.5 * (fan / 100))
      const drain = isBroken ? 0 : Math.max(0.1, (fan / 100) * 1.4 * (rh / 60))

      c.fillStyle = "#94a3b8"
      c.font = "bold 14px monospace"
      c.textAlign = "left"
      c.fillText("INDOOR THERMOSTAT & HYGROMETER", 14, 24)

      c.fillStyle = "#38bdf8"
      c.font = "bold 30px monospace"
      c.fillText(`SET ${setT}°C`, 14, 64)
      c.fillStyle = "#cbd5e1"
      c.font = "bold 16px monospace"
      c.fillText(`SUPPLY ${supply.toFixed(1)}°C`, 168, 60)

      // Room Humidity Bar (visibly grows/shrinks with Room Humidity 30..90% RH!)
      c.fillStyle = "#94a3b8"
      c.font = "bold 14px monospace"
      c.fillText(`ROOM HUMIDITY: ${rh}% RH`, 14, 102)
      c.fillStyle = "#1e293b"
      c.fillRect(14, 112, 292, 22)
      c.fillStyle = rh >= 75 ? "#38bdf8" : rh >= 50 ? "#22c55e" : "#f59e0b"
      c.fillRect(14, 112, Math.round(292 * (rh / 100)), 22)

      // Condensate Dew Extraction Rate
      c.fillStyle = "#ec8b53"
      c.font = "bold 16px monospace"
      c.fillText(`DEW DRAIN: ${drain.toFixed(2)} L/h · FAN ${fan}%`, 14, 170)
      inPanel.texture.needsUpdate = true
    }
  })

  // 6. Multi-Effect Failure VFX (Default epicenter on Compressor; dynamically moves per fault!)
  attachFailureVfx(scene, parts, new THREE.Vector3(-1.12, -0.18, 0.05))
}
