import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * Connected Wi-Fi 6E Client Laptop (Right Station x = +1.72):
 *   - Machined Aluminum Unibody Base, Recessed Keyboard & Glass Trackpad
 *   - Hinged Display Lid Facing the Router + Top-Bezel Internal Wi-Fi Antenna Bar
 *   - Live Wi-Fi Signal Arc Indicator on Screen
 */
export function buildConnectedLaptop(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  const laptopGroup = new THREE.Group()
  laptopGroup.position.set(1.72, -0.68, 0.08)
  laptopGroup.rotation.y = -0.42
  root.add(laptopGroup)

  // 1. Machined Aluminum Lower Deck + Recessed Keyboard + Trackpad
  const baseDeck = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.07, 0.84), pal.silver)
  attachInkOutline(baseDeck, 18)
  laptopGroup.add(baseDeck)

  const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.02, 0.36), pal.darkInk)
  keyboard.position.set(0, 0.04, -0.10)
  laptopGroup.add(keyboard)

  const trackpad = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.015, 0.22), pal.cream)
  trackpad.position.set(0, 0.04, 0.24)
  attachInkOutline(trackpad, 18)
  laptopGroup.add(trackpad)

  // 2. Angled Hinged Display Lid + Screen + Internal Top-Bezel Wi-Fi Antenna
  const lidGroup = new THREE.Group()
  lidGroup.position.set(0, 0.04, -0.40)
  lidGroup.rotation.x = -0.26
  laptopGroup.add(lidGroup)

  const lidShell = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.78, 0.045), pal.silver)
  lidShell.position.set(0, 0.39, 0)
  attachInkOutline(lidShell, 18)
  lidGroup.add(lidShell)

  const screen = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.68, 0.015), pal.darkInk)
  screen.position.set(0, 0.39, 0.026)
  lidGroup.add(screen)

  // Glowing Wi-Fi Signal Indicator Bars on Laptop Screen
  for (let b = 0; b < 3; b++) {
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(0.08 + b * 0.075, 0.014, 6, 16, Math.PI * 0.65),
      pal.skyBlue
    )
    arc.position.set(0, 0.34, 0.04)
    arc.rotation.z = Math.PI * 0.175
    lidGroup.add(arc)
  }

  // Internal Copper Wi-Fi Client Receiver Antenna Strip along Top Bezel
  const clientAnt = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.035, 0.02), pal.copper)
  clientAnt.position.set(0, 0.75, 0.01)
  lidGroup.add(clientAnt)

  tagPart(parts, "client-laptop", laptopGroup)

  parts.explodables.push({
    mesh: laptopGroup,
    basePos: laptopGroup.position.clone(),
    explodeDir: new THREE.Vector3(0.85, 0.22, 0),
  })
}
