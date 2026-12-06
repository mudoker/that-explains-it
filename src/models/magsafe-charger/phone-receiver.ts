import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * Magnetically Snapped Smartphone Receiver Assembly:
 *   - Aluminum Frame & Front Display + Removable Back Glass (Solid vs Section!)
 *   - Matching Copper Qi2 Receiver Coil (Rx) + Bridge Rectifier IC
 *   - Internal L-Shaped Lithium-Ion Smartphone Battery Pack
 */
export function buildMagSafePhoneReceiver(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  const phoneGroup = new THREE.Group()
  phoneGroup.position.set(0, 0.22, 0.42)
  phoneGroup.rotation.x = -0.22
  root.add(phoneGroup)

  // 1. Machined Titanium Phone Frame + Front OLED Screen
  const phoneFrame = new THREE.Mesh(new THREE.BoxGeometry(1.38, 2.48, 0.14), pal.slate)
  attachInkOutline(phoneFrame, 18)
  phoneGroup.add(phoneFrame)

  const oledScreen = new THREE.Mesh(new THREE.BoxGeometry(1.28, 2.36, 0.02), pal.darkInk)
  oledScreen.position.z = 0.075
  phoneGroup.add(oledScreen)

  // Glowing Charging Ring Icon on Phone Screen
  const screenRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.032, 8, 28), pal.sage)
  screenRing.position.z = 0.095
  phoneGroup.add(screenRing)

  // Rear Camera Bump Module (Top Left on Back)
  const camBump = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.06), pal.cream)
  camBump.position.set(-0.36, 0.88, -0.10)
  attachInkOutline(camBump, 18)
  phoneGroup.add(camBump)
  for (const [lx, ly] of [[-0.46, 0.98], [-0.26, 0.88], [-0.46, 0.78]]) {
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.05, 14), pal.darkInk)
    lens.rotation.x = Math.PI / 2
    lens.position.set(lx, ly, -0.13)
    phoneGroup.add(lens)
  }

  // Removable Rear Glass Panel (Visible in Solid; opens in Section to show Rx Coil & Battery!)
  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.32, 2.40, 0.022), pal.cream)
  rearGlass.position.z = -0.085
  attachInkOutline(rearGlass, 18)
  phoneGroup.add(rearGlass)
  parts.cutawayShells.push(rearGlass)

  // 2. Copper Qi2 Receiver Coil (Rx) + Bridge Rectifier IC
  const rxGroup = new THREE.Group()
  rxGroup.position.set(0, -0.04, -0.05)
  phoneGroup.add(rxGroup)

  for (let t = 0; t < 4; t++) {
    const rxTurn = new THREE.Mesh(new THREE.TorusGeometry(0.15 + t * 0.078, 0.020, 8, 28), pal.amber)
    rxGroup.add(rxTurn)
  }
  const rectifier = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.04), pal.teal)
  rectifier.position.set(0.38, -0.58, 0)
  attachInkOutline(rectifier, 16)
  rxGroup.add(rectifier)
  tagPart(parts, "rx-coil", rxGroup)

  // 3. Internal Smartphone Lithium-Ion Battery Pack
  const phoneBatt = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.32, 0.06), pal.skyBlue)
  phoneBatt.position.set(0.08, -0.18, 0.01)
  attachInkOutline(phoneBatt, 18)
  phoneGroup.add(phoneBatt)
  tagPart(parts, "phone-battery", phoneBatt)

  parts.explodables.push({
    mesh: phoneGroup,
    basePos: phoneGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.25, 1.15),
  })
}
