import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * Connected Wi-Fi 6E Client Laptop (Right Station x = +1.72):
 *   - Machined Aluminum Unibody Base with rubber feet & side USB-C/Thunderbolt ports
 *   - Recessed Keyboard Deck with individual chiclet key rows, spacebar & laser speaker grills
 *   - Glass Trackpad with precision tactile border
 *   - Angled Display Lid with edge-to-edge glass screen & webcam indicator dot
 *   - Internal Dual-Band Copper Slot-Antenna Array along top bezel
 *   - Screen Signal Arc Meter receiving beamformed RF waves
 */
export function buildConnectedLaptop(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  const laptopGroup = new THREE.Group()
  laptopGroup.position.set(2.18, -0.66, 0.08)
  laptopGroup.rotation.y = -0.42
  root.add(laptopGroup)

  // 1. Machined Aluminum Unibody Lower Deck
  const baseDeck = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.065, 0.88), pal.silver)
  attachInkOutline(baseDeck, 18)
  laptopGroup.add(baseDeck)

  // 4 Rubber Foot Pads on bottom
  for (const [fx, fz] of [[-0.50, -0.36], [-0.50, 0.36], [0.50, -0.36], [0.50, 0.36]]) {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 12), pal.darkInk)
    foot.position.set(fx, -0.038, fz)
    laptopGroup.add(foot)
  }

  // Side USB-C / Thunderbolt Ports (Left edge)
  for (let p = 0; p < 2; p++) {
    const port = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.018, 0.045), pal.darkInk)
    port.position.set(-0.612, 0.005, -0.18 + p * 0.10)
    laptopGroup.add(port)
  }

  // Recessed Keyboard Well
  const keyboardWell = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.015, 0.44), pal.cream)
  keyboardWell.position.set(0, 0.036, -0.12)
  attachInkOutline(keyboardWell, 18)
  laptopGroup.add(keyboardWell)

  // 5 Rows of Chiclet Keys + Spacebar
  for (let r = 0; r < 5; r++) {
    const keyRow = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.012, 0.055), pal.darkInk)
    keyRow.position.set(0, 0.046, -0.28 + r * 0.075)
    laptopGroup.add(keyRow)
  }

  // Stereo Speaker Perforation Strips (Flanking the keyboard)
  for (const side of [-1, 1]) {
    for (let h = 0; h < 6; h++) {
      const grillDot = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.006, 0.018), pal.slate)
      grillDot.position.set(side * 0.54, 0.036, -0.25 + h * 0.065)
      laptopGroup.add(grillDot)
    }
  }

  // Precision Glass Trackpad
  const trackpad = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.012, 0.26), pal.cream)
  trackpad.position.set(0, 0.036, 0.24)
  attachInkOutline(trackpad, 18)
  laptopGroup.add(trackpad)

  // 2. Angled Hinged Display Assembly
  const lidGroup = new THREE.Group()
  lidGroup.position.set(0, 0.035, -0.42)
  lidGroup.rotation.x = -0.28
  laptopGroup.add(lidGroup)

  // Cylindrical Display Hinge Barrel
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.04, 14), pal.darkInk)
  hinge.rotation.z = Math.PI / 2
  attachInkOutline(hinge, 18)
  lidGroup.add(hinge)

  // Aluminum Display Enclosure Shell
  const lidShell = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.82, 0.038), pal.silver)
  lidShell.position.set(0, 0.41, 0)
  attachInkOutline(lidShell, 18)
  lidGroup.add(lidShell)

  // Glass Screen Panel with Dark Border Bezel
  const screenGlass = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.72, 0.012), pal.darkInk)
  screenGlass.position.set(0, 0.41, 0.022)
  attachInkOutline(screenGlass, 18)
  lidGroup.add(screenGlass)

  // Centered Webcam Indicator & Ambient Light Sensor at Top Bezel
  const webcamDot = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.006, 8), pal.skyBlue)
  webcamDot.rotation.x = Math.PI / 2
  webcamDot.position.set(0, 0.795, 0.022)
  lidGroup.add(webcamDot)

  // Live Wi-Fi Signal Indicator Arcs + Center Dot + Throughput Meter Bar on Screen
  const signalArcMats: THREE.MeshBasicMaterial[] = []
  for (let b = 0; b < 3; b++) {
    const arcMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    parts.materials.push(arcMat)
    signalArcMats.push(arcMat)
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(0.085 + b * 0.075, 0.016, 6, 18, Math.PI * 0.65),
      arcMat
    )
    arc.position.set(0, 0.36, 0.034)
    arc.rotation.z = Math.PI * 0.175
    lidGroup.add(arc)
  }

  const signalDotMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  parts.materials.push(signalDotMat)
  const signalDot = new THREE.Mesh(new THREE.CircleGeometry(0.026, 12), signalDotMat)
  signalDot.position.set(0, 0.36, 0.035)
  lidGroup.add(signalDot)

  // Live Throughput Bar underneath Wi-Fi icon on Laptop Screen
  const barBg = new THREE.Mesh(
    new THREE.PlaneGeometry(0.64, 0.052),
    new THREE.MeshBasicMaterial({ color: 0x1e293b })
  )
  barBg.position.set(0, 0.18, 0.033)
  lidGroup.add(barBg)

  const barFillMat = new THREE.MeshBasicMaterial({ color: 0x22c55e })
  parts.materials.push(barFillMat)
  const barFill = new THREE.Mesh(new THREE.PlaneGeometry(0.60, 0.036), barFillMat)
  barFill.position.set(0, 0.18, 0.036)
  lidGroup.add(barFill)

  // Internal Copper Wi-Fi 6E Receiver Antenna Array along Top Bezel
  const laptopAntGroup = new THREE.Group()
  lidGroup.add(laptopAntGroup)

  const antLeft = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.012), pal.copper)
  antLeft.position.set(-0.28, 0.78, 0.006)
  attachInkOutline(antLeft, 16)
  laptopAntGroup.add(antLeft)

  const antRight = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.012), pal.copper)
  antRight.position.set(0.28, 0.78, 0.006)
  attachInkOutline(antRight, 16)
  laptopAntGroup.add(antRight)

  tagPart(parts, "client-laptop", baseDeck)
  tagPart(parts, "client-laptop", lidShell)
  tagPart(parts, "laptop-antenna", laptopAntGroup)

  const baseLaptopPos = laptopGroup.position.clone()
  parts.explodables.push({
    mesh: laptopGroup,
    basePos: baseLaptopPos,
    explodeDir: new THREE.Vector3(0.85, 0.22, 0),
  })

  // Slide client laptop closer/farther (collision-free from walls!) & update live on-screen signal meter!
  parts.inputUpdaters.push((inputs, { isExploded, isBroken }) => {
    const bw = inputs["channelBw"] ?? 160
    const distM = inputs["distance"] ?? 4
    const walls = inputs["walls"] ?? 1
    const streams = inputs["mimoStreams"] ?? 4

    const offsetX = ((distM - 4) / 14) * 0.95
    laptopGroup.position.x = Math.max(1.96, baseLaptopPos.x + offsetX) + (isExploded ? 0.85 : 0)

    if (isBroken) {
      signalDotMat.color.setHex(0xef4444)
      signalArcMats.forEach((m) => m.color.setHex(0x334155))
      barFill.scale.x = 0.04
      barFillMat.color.setHex(0xef4444)
      return
    }

    const snr = Math.max(4, 44 - distM * 1.4 - walls * 6.5)
    const mbps = bw * Math.log2(1 + snr) * 1.65 * (streams / 4)
    const ratio = Math.max(0.06, Math.min(1, mbps / 1700))

    // 3-bar signal strength color & active count
    const activeBars = snr >= 28 ? 3 : snr >= 17 ? 2 : 1
    const sigHex = activeBars === 3 ? 0x22c55e : activeBars === 2 ? 0xf59e0b : 0xef4444
    signalDotMat.color.setHex(sigHex)
    signalArcMats.forEach((m, idx) => {
      m.color.setHex(idx < activeBars ? sigHex : 0x334155)
    })

    // Live throughput progress bar width & color
    barFill.scale.x = ratio
    barFill.position.x = -0.30 * (1 - ratio)
    barFillMat.color.setHex(ratio > 0.6 ? 0x22c55e : ratio > 0.28 ? 0xf59e0b : 0xef4444)
  })
}
