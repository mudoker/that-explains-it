import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { attachInkOutline, createLigneClairePalette, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"
import { buildFluidWindWaves } from "@/lib/three/components/wind-waves"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"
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

  // 5. Multi-Effect Failure VFX (Default epicenter on Compressor; dynamically moves per fault!)
  attachFailureVfx(scene, parts, new THREE.Vector3(-1.12, -0.18, 0.05))
}
