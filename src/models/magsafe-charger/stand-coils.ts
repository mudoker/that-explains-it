import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"

/**
 * MagSafe Qi2 Charging Stand Base, USB-C PD Cable, GaN Inverter PCB,
 * 18-Magnet Alignment Array & Flat Spiral Copper Transmitter Coil (Tx)
 */
export function buildMagSafeStandAndCoils(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. Weighted Machined Aluminum Base + GaN Power Control PCB + Rear USB-C PD Cable
  const standBase = new THREE.Group()
  standBase.position.set(0, -1.32, -0.25)
  root.add(standBase)

  const baseDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.96, 0.14, 32), pal.silver)
  attachInkOutline(baseDisc, 20)
  standBase.add(baseDisc)

  const ganPcb = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.04, 24), pal.teal)
  ganPcb.position.y = 0.09
  attachInkOutline(ganPcb, 18)
  standBase.add(ganPcb)

  // Angled Brushed Aluminum Neck Arm
  const neckArm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.55, 0.12), pal.silver)
  neckArm.position.set(0, 0.78, -0.18)
  neckArm.rotation.x = 0.22
  attachInkOutline(neckArm, 18)
  standBase.add(neckArm)

  // Rear USB-C PD Power Cable
  const usbCable = buildCurvedConduit({
    points: [
      new THREE.Vector3(0, 0.0, -0.94),
      new THREE.Vector3(0, -0.02, -1.45),
      new THREE.Vector3(0.45, -0.04, -1.85),
    ],
    radius: 0.032,
    material: pal.darkInk,
  })
  standBase.add(usbCable)
  tagPart(parts, "stand-base", standBase)

  parts.explodables.push({
    mesh: standBase,
    basePos: standBase.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.78, -0.55),
  })

  // 2. Tilted MagSafe Qi2 Transmitter Puck (18 Neodymium Magnets + Spiral Copper Tx Coil)
  const puckGroup = new THREE.Group()
  puckGroup.position.set(0, 0.18, -0.05)
  puckGroup.rotation.x = -0.22
  root.add(puckGroup)

  // Aluminum Rear Puck Shell + Ferrite Shielding Disc
  const puckShell = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.12, 32), pal.silver)
  puckShell.rotation.x = Math.PI / 2
  puckShell.position.z = -0.08
  attachInkOutline(puckShell, 20)
  puckGroup.add(puckShell)

  const ferriteDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.03, 28), pal.slate)
  ferriteDisc.rotation.x = Math.PI / 2
  ferriteDisc.position.z = 0.0
  puckGroup.add(ferriteDisc)

  // Flat Spiral Multi-Turn Copper Qi2 Transmitter Coil (Tx)
  for (let t = 0; t < 5; t++) {
    const turn = new THREE.Mesh(new THREE.TorusGeometry(0.14 + t * 0.068, 0.024, 8, 28), pal.copper)
    turn.position.z = 0.04
    attachInkOutline(turn, 22)
    puckGroup.add(turn)
  }
  tagPart(parts, "tx-coil", puckGroup)

  // 18 Neodymium Alignment Magnets in Circular Ring + Bottom Orientation Bar Magnet
  const magnetGroup = new THREE.Group()
  magnetGroup.position.z = 0.05
  puckGroup.add(magnetGroup)
  for (let m = 0; m < 18; m++) {
    const a = (m / 18) * Math.PI * 2
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.055, 0.032), pal.skyBlue)
    mag.position.set(Math.cos(a) * 0.54, Math.sin(a) * 0.54, 0)
    mag.rotation.z = a
    attachInkOutline(mag, 18)
    magnetGroup.add(mag)
  }
  const alignBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.032), pal.skyBlue)
  alignBar.position.set(0, -0.78, 0)
  attachInkOutline(alignBar, 18)
  magnetGroup.add(alignBar)
  tagPart(parts, "magnet-ring", magnetGroup)

  // Complete Front Soft-Touch Silicone Charging Pad Face (Visible in Solid; opens in Section!)
  const puckFace = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.025, 32), pal.whiteShell)
  puckFace.rotation.x = Math.PI / 2
  puckFace.position.z = 0.085
  attachInkOutline(puckFace, 20)
  puckGroup.add(puckFace)
  parts.cutawayShells.push(puckFace)

  parts.explodables.push({
    mesh: puckGroup,
    basePos: puckGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.15, -0.55),
  })
}
