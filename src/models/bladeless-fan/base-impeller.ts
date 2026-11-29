import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * Bladeless Fan Pedestal Base, Brushless DC Motor, Mixed-Flow Turbo Impeller
 * & Helmholtz Acoustic Silencer Sub-Assembly (Complete closed cylinder in Solid; opens in Section!)
 */
export function buildBladelessBaseAndImpeller(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  const baseGroup = new THREE.Group()
  baseGroup.position.set(0, -1.25, 0)
  root.add(baseGroup)

  // 1. Weighted Anti-Slip Base Foot + Oscillation Gear Ring + Rear Power Cord Strain Relief
  const footPad = new THREE.Mesh(new THREE.CylinderGeometry(0.60, 0.64, 0.08, 32), pal.slate)
  footPad.position.y = -0.56
  attachInkOutline(footPad, 20)
  baseGroup.add(footPad)

  const oscRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.022, 8, 32), pal.amber)
  oscRing.rotation.x = Math.PI / 2
  oscRing.position.y = -0.50
  baseGroup.add(oscRing)

  // 2. Outer Pedestal Cylinder (Rear 210° fixed shell + Front 150° cutawayShell for complete Solid view!)
  const rearShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.54, 1.06, 32, 1, true, Math.PI * 0.42, Math.PI * 1.16),
    pal.whiteShell
  )
  attachInkOutline(rearShell, 22)
  baseGroup.add(rearShell)

  const frontCover = new THREE.Group()
  const frontArc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.54, 1.06, 24, 1, true, -Math.PI * 0.42, Math.PI * 0.84),
    pal.whiteShell
  )
  attachInkOutline(frontArc, 22)
  frontCover.add(frontArc)

  // Micro-intake perforation dots wrapped around lower base
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 16; col++) {
      const a = (col / 16) * Math.PI * 2
      const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 6), pal.darkInk)
      dot.rotation.z = Math.PI / 2
      dot.rotation.y = -a
      dot.position.set(Math.cos(a) * 0.535, -0.34 + row * 0.11, Math.sin(a) * 0.535)
      if (Math.sin(a) > 0.25) frontCover.add(dot)
      else baseGroup.add(dot)
    }
  }

  // Front Digital Speed LED Display & Tactile Power Button
  const ledBezel = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.03), pal.darkInk)
  ledBezel.position.set(0, 0.26, 0.52)
  attachInkOutline(ledBezel, 18)
  frontCover.add(ledBezel)

  const ledDigits = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.04, 0.015), pal.sandyOrange)
  ledDigits.position.set(0, 0.26, 0.538)
  frontCover.add(ledDigits)

  baseGroup.add(frontCover)
  parts.cutawayShells.push(frontCover)
  parts.explodables.push({
    mesh: frontCover,
    basePos: frontCover.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, 1.55),
  })
  tagPart(parts, "intake-base", baseGroup)

  // 3. Internal Brushless DC Motor, Copper Stator Windings & PCB Controller
  const motorGroup = new THREE.Group()
  motorGroup.position.y = -0.22
  baseGroup.add(motorGroup)

  const motorHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.28, 20), pal.slate)
  attachInkOutline(motorHousing, 20)
  motorGroup.add(motorHousing)

  // Exposed Copper Stator Coil Ring
  const statorCoils = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.045, 10, 20), pal.copper)
  statorCoils.rotation.x = Math.PI / 2
  statorCoils.position.y = 0.08
  attachInkOutline(statorCoils, 20)
  motorGroup.add(statorCoils)

  // Green/Teal Inverter Motor Control PCB + Capacitors
  const pcb = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.03, 24), pal.teal)
  pcb.position.y = -0.22
  attachInkOutline(pcb, 18)
  motorGroup.add(pcb)

  for (let c = 0; c < 4; c++) {
    const a = (c / 4) * Math.PI * 2 + 0.5
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.09, 10), pal.amber)
    cap.position.set(Math.cos(a) * 0.24, -0.16, Math.sin(a) * 0.24)
    attachInkOutline(cap, 16)
    motorGroup.add(cap)
  }
  tagPart(parts, "motor-pcb", motorGroup)
  parts.explodables.push({
    mesh: motorGroup,
    basePos: motorGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.58, 0.85),
  })

  // 4. 9-Blade Mixed-Flow Turbo Impeller (Spins around Y inside pedestal!)
  const impellerGroup = new THREE.Group()
  impellerGroup.position.y = 0.14
  baseGroup.add(impellerGroup)
  parts.rotorsY.push(impellerGroup)

  const hubCone = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.22, 0.24, 20), pal.sandyOrange)
  attachInkOutline(hubCone, 20)
  impellerGroup.add(hubCone)

  for (let b = 0; b < 9; b++) {
    const a = (b / 9) * Math.PI * 2
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.20, 0.022), pal.skyBlue)
    blade.position.set(Math.cos(a) * 0.26, -0.01, Math.sin(a) * 0.26)
    blade.rotation.y = -a + 0.42
    blade.rotation.x = 0.38
    attachInkOutline(blade, 18)
    impellerGroup.add(blade)
  }

  parts.brokenTiltParts.push({
    obj: impellerGroup,
    baseRot: impellerGroup.rotation.clone(),
    brokenRot: new THREE.Euler(0.32, 0, 0.28),
  })
  tagPart(parts, "turbo-impeller", impellerGroup)
  parts.explodables.push({
    mesh: impellerGroup,
    basePos: impellerGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.48, 0.92),
  })

  // 5. Helmholtz Acoustic Silencer Baffle Ring + Upper Diffuser Collar
  const silencerRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 10, 28), pal.silver)
  silencerRing.rotation.x = Math.PI / 2
  silencerRing.position.y = 0.36
  attachInkOutline(silencerRing, 20)
  baseGroup.add(silencerRing)

  const neckCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.52, 0.12, 28), pal.silver)
  neckCollar.position.y = 0.54
  attachInkOutline(neckCollar, 20)
  baseGroup.add(neckCollar)

  parts.explodables.push({
    mesh: baseGroup,
    basePos: baseGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.78, 0),
  })
}
