import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"

/**
 * Tesla Dual-Motor EV Structural Skateboard Chassis, 48-Cell 4680 Battery Pack,
 * Liquid Cooling Ribbons, BMS Penthouse & 400 V Orange HV Busbar Cables
 * Car longitudinal axis = X (Front = +X, Rear = -X, Axle = Z)
 */
export function buildTeslaChassisAndBattery(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. STRUCTURAL SKATEBOARD TRAY + FRONT & REAR MEGA-CAST ALUMINUM SUBFRAMES
  const chassisGroup = new THREE.Group()
  chassisGroup.position.set(0, -0.42, 0)
  root.add(chassisGroup)

  const skidPlate = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.06, 1.56), pal.slate)
  skidPlate.position.y = -0.10
  attachInkOutline(skidPlate, 18)
  chassisGroup.add(skidPlate)

  // Side Rocker Impact Crush Rails
  for (const zRail of [-0.82, 0.82]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.16, 0.10), pal.silver)
    rail.position.set(0, 0.0, zRail)
    attachInkOutline(rail, 18)
    chassisGroup.add(rail)
  }

  // Front & Rear Giga-Cast Aluminum Subframe Cradles
  for (const xSub of [-1.52, 1.52]) {
    const subframe = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 1.18), pal.silver)
    subframe.position.set(xSub, 0.02, 0)
    attachInkOutline(subframe, 18)
    chassisGroup.add(subframe)
  }

  // 2. STRUCTURAL 4680 LITHIUM-ION BATTERY PACK (48 Individual Cylindrical Cells!)
  const cellGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.18, 12)
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 12; col++) {
      const cell = new THREE.Mesh(cellGeo, (row + col) % 2 === 0 ? pal.skyBlue : pal.teal)
      cell.position.set(-0.98 + col * 0.178, 0.02, -0.52 + row * 0.346)
      chassisGroup.add(cell)
    }
  }

  // 4 Longitudinal Liquid-Cooling Serpentine Ribbons Between Cell Rows
  for (let r = 0; r < 4; r++) {
    const coolRibbon = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.14, 0.028), pal.silver)
    coolRibbon.position.set(0, 0.02, -0.35 + r * 0.346 - 0.17)
    chassisGroup.add(coolRibbon)
  }

  // Rear High-Voltage BMS Penthouse & Pyro-Fuse Contactor Box
  const penthouse = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.74), pal.darkInk)
  penthouse.position.set(-0.92, 0.18, 0)
  attachInkOutline(penthouse, 18)
  chassisGroup.add(penthouse)

  // 3. TWIN 400 V ORANGE HIGH-VOLTAGE DC BUSBAR CABLES (Penthouse -> Front & Rear Inverters)
  const frontHvCable = buildCurvedConduit({
    points: [
      new THREE.Vector3(-0.72, 0.18, 0.22),
      new THREE.Vector3(0.15, 0.16, 0.28),
      new THREE.Vector3(1.18, 0.14, 0.14),
    ],
    radius: 0.028,
    material: pal.sandyOrange,
  })
  chassisGroup.add(frontHvCable)

  const rearHvCable = buildCurvedConduit({
    points: [
      new THREE.Vector3(-1.05, 0.18, -0.18),
      new THREE.Vector3(-1.32, 0.16, -0.14),
    ],
    radius: 0.028,
    material: pal.sandyOrange,
  })
  chassisGroup.add(rearHvCable)

  // Front Octovalve Heat-Pump Thermal Management Manifold (Under Frunk!)
  const octovalve = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.24, 14), pal.copper)
  octovalve.position.set(1.74, 0.22, -0.24)
  attachInkOutline(octovalve, 18)
  chassisGroup.add(octovalve)

  tagPart(parts, "battery-4680", chassisGroup)
  parts.explodables.push({
    mesh: chassisGroup,
    basePos: chassisGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.82, 0),
  })
}
