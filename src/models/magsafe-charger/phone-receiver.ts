import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * Magnetically Snapped Smartphone Receiver Assembly (Snaps FLUSH against Puck in Solid!):
 *   - Titanium Frame with Side Tactile Buttons, USB-C Port & Triple Camera Lenses
 *   - Internal Logic Board (SoC Shield), Taptic Engine, L-Shaped Battery & 5-Turn Copper Rx Coil
 *   - Removable Back Glass (Solid = closed; Section = open internals!)
 */
export function buildMagSafePhoneReceiver(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // Snapped FLUSH against puck front face (zero floating gap in Solid mode!)
  const phoneGroup = new THREE.Group()
  phoneGroup.position.set(0, 0.26, 0.145)
  phoneGroup.rotation.x = -0.22
  root.add(phoneGroup)

  // 1. Machined Titanium Frame + Side Volume / Power Buttons + Front OLED Display
  const phoneFrame = new THREE.Mesh(new THREE.BoxGeometry(1.38, 2.48, 0.13), pal.slate)
  attachInkOutline(phoneFrame, 18)
  phoneGroup.add(phoneFrame)

  // Side Tactile Aluminum Buttons (Left Volume Up/Down + Action; Right Power)
  for (const yBtn of [0.56, 0.34, 0.12]) {
    const btn = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.05), pal.silver)
    btn.position.set(-0.70, yBtn, 0)
    phoneGroup.add(btn)
  }
  const pwrBtn = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.24, 0.05), pal.silver)
  pwrBtn.position.set(0.70, 0.36, 0)
  phoneGroup.add(pwrBtn)

  const oledScreen = new THREE.Mesh(new THREE.BoxGeometry(1.28, 2.38, 0.018), pal.darkInk)
  oledScreen.position.z = 0.072
  phoneGroup.add(oledScreen)

  // Dynamic Island Pill + Glowing MagSafe Charging Ring UI on Screen
  const island = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.012), pal.slate)
  island.position.set(0, 1.04, 0.084)
  phoneGroup.add(island)

  const screenRing = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.032, 8, 28), pal.sage)
  screenRing.position.z = 0.086
  phoneGroup.add(screenRing)

  // Rear Triple-Lens Pro Camera Plateau
  const camBump = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.055), pal.cream)
  camBump.position.set(-0.36, 0.88, -0.095)
  attachInkOutline(camBump, 18)
  phoneGroup.add(camBump)
  for (const [lx, ly] of [[-0.47, 0.99], [-0.25, 0.88], [-0.47, 0.77]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.016, 8, 16), pal.silver)
    ring.position.set(lx, ly, -0.125)
    phoneGroup.add(ring)
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.04, 14), pal.darkInk)
    lens.rotation.x = Math.PI / 2
    lens.position.set(lx, ly, -0.12)
    phoneGroup.add(lens)
  }

  // Removable Rear Frosted Glass Panel (Visible in Solid; opens in Section!)
  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.32, 2.40, 0.02), pal.cream)
  rearGlass.position.z = -0.078
  attachInkOutline(rearGlass, 18)
  phoneGroup.add(rearGlass)
  parts.cutawayShells.push(rearGlass)

  // 2. Internal 5-Turn Copper Qi2 Receiver Coil (Rx) + Synchronous Bridge Rectifier IC
  const rxGroup = new THREE.Group()
  rxGroup.position.set(0, -0.04, -0.045)
  phoneGroup.add(rxGroup)

  for (let t = 0; t < 5; t++) {
    const rxTurn = new THREE.Mesh(new THREE.TorusGeometry(0.12 + t * 0.068, 0.018, 8, 28), pal.amber)
    rxGroup.add(rxTurn)
  }
  const rectifier = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.036), pal.teal)
  rectifier.position.set(0.38, -0.62, 0)
  attachInkOutline(rectifier, 16)
  rxGroup.add(rectifier)
  tagPart(parts, "rx-coil", rxGroup)

  // 3. Internal Logic Board (SoC Shield), L-Shaped Li-Ion Battery & Bottom Taptic Engine
  const logicBoard = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.96, 0.045), pal.teal)
  logicBoard.position.set(-0.38, 0.16, 0.0)
  attachInkOutline(logicBoard, 18)
  phoneGroup.add(logicBoard)

  const phoneBatt = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.38, 0.055), pal.skyBlue)
  phoneBatt.position.set(0.16, -0.14, 0.0)
  attachInkOutline(phoneBatt, 18)
  phoneGroup.add(phoneBatt)

  const tapticEngine = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.22, 0.05), pal.copper)
  tapticEngine.position.set(-0.24, -0.96, 0.0)
  attachInkOutline(tapticEngine, 18)
  phoneGroup.add(tapticEngine)
  tagPart(parts, "phone-battery", phoneBatt)

  parts.explodables.push({
    mesh: phoneGroup,
    basePos: phoneGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.25, 1.18),
  })
}
