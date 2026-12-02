import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"

/**
 * Magnetically Snapped Smartphone Receiver Master Assembly:
 *   - Machined Titanium Frame with Antenna Isolation Slits, Volume/Action/Power Buttons & USB-C Port
 *   - Dual-Cell L-Shaped Li-ion Battery with Pull Tabs, BMS Protection Board & Laser Cell Markings
 *   - Stacked Motherboard with Stamped Metal EMI Shield Cans (SoC & 5G Modem) + Synchronous Rectifier IC
 *   - Pro Triple-Lens Camera System with Folded Periscope Telephoto Prism & LiDAR Scanner
 *   - Taptic Engine Linear Resonant Actuator with Tungsten Weight & Bottom Speaker Acoustic Chamber
 *   - Qi2 Copper Rx Coil with Nanocrystalline Ferrite Shield & 18-Magnet Attraction Ring
 *   - Complete Internal Wiring Harness: Amber Flex Ribbons (Rx-to-Board, Battery, Camera, Sub-board) & Dual Coaxial RF Cables
 */
export function buildMagSafePhoneReceiver(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // Snapped flush against puck front face (angle -0.22 matches stand puck).
  // The small z overlap closes the seam between the rear glass and the silicone face.
  const phoneGroup = new THREE.Group()
  phoneGroup.position.set(0, 0.26, 0.13)
  phoneGroup.rotation.x = -0.22
  root.add(phoneGroup)

  // 1. MACHINED TITANIUM CHASSIS FRAME
  const phoneFrame = new THREE.Mesh(new THREE.BoxGeometry(1.38, 2.48, 0.13), pal.slate)
  attachInkOutline(phoneFrame, 18)
  phoneGroup.add(phoneFrame)

  // Antenna isolation band slits (machined resin inserts on perimeter)
  const bandLocations = [
    { x: -0.69, y: 0.90, z: 0, w: 0.02, h: 0.03, d: 0.132 },
    { x: -0.69, y: -0.75, z: 0, w: 0.02, h: 0.03, d: 0.132 },
    { x: 0.69, y: 0.90, z: 0, w: 0.02, h: 0.03, d: 0.132 },
    { x: 0.69, y: -0.75, z: 0, w: 0.02, h: 0.03, d: 0.132 },
    { x: 0.35, y: -1.24, z: 0, w: 0.03, h: 0.02, d: 0.132 },
    { x: -0.35, y: -1.24, z: 0, w: 0.03, h: 0.02, d: 0.132 },
  ]
  for (const b of bandLocations) {
    const bandMesh = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), pal.darkInk)
    bandMesh.position.set(b.x, b.y, b.z)
    phoneGroup.add(bandMesh)
  }

  // Left Tactile Titanium Buttons: Action Button + Volume Up + Volume Down
  const actionBtn = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.10, 0.05), pal.amber)
  actionBtn.position.set(-0.70, 0.68, 0)
  attachInkOutline(actionBtn, 16)
  phoneGroup.add(actionBtn)

  for (const yBtn of [0.46, 0.24]) {
    const volBtn = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.05), pal.silver)
    volBtn.position.set(-0.70, yBtn, 0)
    attachInkOutline(volBtn, 16)
    phoneGroup.add(volBtn)
  }

  // Right Side Power / Siri Button
  const pwrBtn = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.26, 0.05), pal.silver)
  pwrBtn.position.set(0.70, 0.36, 0)
  attachInkOutline(pwrBtn, 16)
  phoneGroup.add(pwrBtn)

  // Bottom USB-C Port Cutout & CNC Acoustic Speaker/Mic Grille Holes
  const bottomPort = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.06), pal.darkInk)
  bottomPort.position.set(0, -1.24, 0)
  phoneGroup.add(bottomPort)

  for (let s = 0; s < 4; s++) {
    const micHole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 8), pal.darkInk)
    micHole.position.set(-0.28 + s * 0.05, -1.24, 0)
    phoneGroup.add(micHole)

    const spkHole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 8), pal.darkInk)
    spkHole.position.set(0.14 + s * 0.05, -1.24, 0)
    phoneGroup.add(spkHole)
  }

  // 2. FRONT OLED DISPLAY & MAGSAFE CHARGING UI
  const oledScreen = new THREE.Mesh(new THREE.BoxGeometry(1.28, 2.38, 0.018), pal.darkInk)
  oledScreen.position.z = 0.072
  phoneGroup.add(oledScreen)

  // Dynamic Island Sensor Pill
  const island = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.014), pal.slate)
  island.position.set(0, 1.04, 0.084)
  attachInkOutline(island, 16)
  phoneGroup.add(island)

  // MagSafe Lock-On Battery Ring UI Graphic (Live color & scale!)
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x22c55e })
  parts.materials.push(ringMat)
  const screenRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.036, 8, 32), ringMat)
  screenRing.position.set(0, 0.12, 0.086)
  phoneGroup.add(screenRing)

  const chargeBarBg = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.08),
    new THREE.MeshBasicMaterial({ color: 0x1e293b })
  )
  chargeBarBg.position.set(0, -0.42, 0.084)
  phoneGroup.add(chargeBarBg)

  const chargeBarMat = new THREE.MeshBasicMaterial({ color: 0x22c55e })
  parts.materials.push(chargeBarMat)
  const batteryPercentBar = new THREE.Mesh(new THREE.PlaneGeometry(0.70, 0.056), chargeBarMat)
  batteryPercentBar.position.set(0, -0.42, 0.088)
  phoneGroup.add(batteryPercentBar)
  phoneGroup.add(batteryPercentBar)

  // 3. REMOVABLE REAR FROSTED GLASS COVER (cutawayShell so Section opens phone interior!)
  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.32, 2.40, 0.02), pal.cream)
  rearGlass.position.z = -0.078
  attachInkOutline(rearGlass, 18)
  phoneGroup.add(rearGlass)
  parts.cutawayShells.push(rearGlass)

  // 4. AUTHENTIC L-SHAPED LI-ION BATTERY POUCH WITH MARKINGS & PULL TABS
  const batteryGroup = new THREE.Group()
  phoneGroup.add(batteryGroup)

  // Main vertical pouch cell
  const battMainCell = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.18, 0.052), pal.steel)
  battMainCell.position.set(0.20, 0.02, 0.0)
  attachInkOutline(battMainCell, 18)
  batteryGroup.add(battMainCell)

  // Lower horizontal pouch extension forming the iconic L-shape
  const battLowerCell = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.44, 0.052), pal.steel)
  battLowerCell.position.set(0.10, -0.66, 0.0)
  attachInkOutline(battLowerCell, 18)
  batteryGroup.add(battLowerCell)

  // Black perimeter sealing tape along battery contours
  const battTapeTop = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.04, 0.054), pal.darkInk)
  battTapeTop.position.set(0.20, 0.62, 0.0)
  batteryGroup.add(battTapeTop)

  const battTapeMid = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.36, 0.054), pal.darkInk)
  battTapeMid.position.set(-0.35, -0.66, 0.0)
  batteryGroup.add(battTapeMid)

  // Battery Management System (BMS) PCB at top of battery
  const bmsPcb = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.065, 0.038), pal.teal)
  bmsPcb.position.set(0.20, 0.66, 0.0)
  attachInkOutline(bmsPcb, 16)
  batteryGroup.add(bmsPcb)

  // Gold battery terminal contacts
  for (let tc = 0; tc < 3; tc++) {
    const contact = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.015), pal.amber)
    contact.position.set(0.12 + tc * 0.06, 0.68, 0.02)
    batteryGroup.add(contact)
  }

  // Laser-etched cell specifications marking strip
  const battLabel = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.005), pal.silver)
  battLabel.position.set(0.20, 0.12, -0.028)
  batteryGroup.add(battLabel)

  // White stretch-release adhesive pull tabs (top & bottom)
  for (const py of [0.63, -0.89]) {
    const pullTab = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.012), pal.whiteShell)
    pullTab.position.set(0.20, py, -0.028)
    batteryGroup.add(pullTab)
  }

  tagPart(parts, "phone-battery", batteryGroup)

  // 5. HIGH-DENSITY STACKED MOTHERBOARD (LOGIC BOARD) WITH METAL SHIELD CANS
  const logicGroup = new THREE.Group()
  phoneGroup.add(logicGroup)

  // Main multi-layer logic board substrate
  const logicBoard = new THREE.Mesh(new THREE.BoxGeometry(0.44, 1.28, 0.042), pal.teal)
  logicBoard.position.set(-0.38, 0.06, 0.0)
  attachInkOutline(logicBoard, 18)
  logicGroup.add(logicBoard)

  // Stamped Stainless Steel EMI/RF Shield Can - Application Processor (A-Series SoC)
  const socShield = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.032), pal.silver)
  socShield.position.set(-0.38, 0.38, -0.024)
  attachInkOutline(socShield, 16)
  logicGroup.add(socShield)

  // Micro-perforated thermal vent dots on SoC shield
  for (let vx = -0.12; vx <= 0.12; vx += 0.06) {
    for (let vy = -0.14; vy <= 0.14; vy += 0.07) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 0.008), pal.darkInk)
      vent.position.set(-0.38 + vx, 0.38 + vy, -0.04)
      logicGroup.add(vent)
    }
  }

  // Stamped Shield Can - 5G Baseband Modem & Power Management IC (PMIC)
  const modemShield = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.032), pal.silver)
  modemShield.position.set(-0.38, -0.10, -0.024)
  attachInkOutline(modemShield, 16)
  logicGroup.add(modemShield)

  // Synchronous Bridge Rectifier & Qi2 Wireless Power Management IC
  const rectifier = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.034), pal.darkInk)
  rectifier.position.set(-0.38, -0.42, -0.024)
  attachInkOutline(rectifier, 16)
  logicGroup.add(rectifier)

  // Exposed copper thermal dissipation pad under rectifier
  const rectifierPad = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.20, 0.008), pal.copper)
  rectifierPad.position.set(-0.38, -0.42, -0.015)
  logicGroup.add(rectifierPad)

  // Decoupling capacitor arrays along logic board edge
  for (let cap = 0; cap < 10; cap++) {
    const smdCap = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.018, 0.016), pal.amber)
    smdCap.position.set(-0.55, 0.45 - cap * 0.09, -0.022)
    logicGroup.add(smdCap)
  }

  // Gold-plated test points and debug pads
  for (let tp = 0; tp < 6; tp++) {
    const testPoint = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.005, 8), pal.amber)
    testPoint.rotation.x = Math.PI / 2
    testPoint.position.set(-0.22, 0.30 - tp * 0.10, -0.024)
    logicGroup.add(testPoint)
  }

  // 6. PRO TRIPLE-CAMERA SYSTEM WITH FOLDED PERISCOPE TELEPHOTO & LIDAR
  const cameraGroup = new THREE.Group()
  phoneGroup.add(cameraGroup)

  // Rear camera glass bump plateau
  const camBump = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.50, 0.055), pal.cream)
  camBump.position.set(-0.36, 0.88, -0.095)
  attachInkOutline(camBump, 18)
  cameraGroup.add(camBump)

  // Stamped camera housing bracket inside phone
  const camBracket = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.045), pal.steel)
  camBracket.position.set(-0.36, 0.88, -0.02)
  attachInkOutline(camBracket, 16)
  cameraGroup.add(camBracket)

  // Main 24mm Wide Camera with Optical Image Stabilization (OIS) voice coils
  const mainLensRing = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.018, 8, 20), pal.silver)
  mainLensRing.position.set(-0.47, 0.99, -0.125)
  cameraGroup.add(mainLensRing)

  const mainLens = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 16), pal.darkInk)
  mainLens.rotation.x = Math.PI / 2
  mainLens.position.set(-0.47, 0.99, -0.12)
  cameraGroup.add(mainLens)

  // 13mm Ultra-Wide Camera Module
  const uwLensRing = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.018, 8, 20), pal.silver)
  uwLensRing.position.set(-0.47, 0.77, -0.125)
  cameraGroup.add(uwLensRing)

  const uwLens = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.04, 16), pal.darkInk)
  uwLens.rotation.x = Math.PI / 2
  uwLens.position.set(-0.47, 0.77, -0.12)
  cameraGroup.add(uwLens)

  // Folded Periscope Telephoto Camera Module with Rectangular Entrance Prism
  const periLensRing = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.018, 8, 20), pal.silver)
  periLensRing.position.set(-0.25, 0.88, -0.125)
  cameraGroup.add(periLensRing)

  const periPrism = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, 0.04), pal.darkInk)
  periPrism.position.set(-0.25, 0.88, -0.12)
  cameraGroup.add(periPrism)

  // Internal periscope sensor tunnel extending sideways inside the bracket
  const periTunnel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.04), pal.silver)
  periTunnel.position.set(-0.16, 0.88, -0.02)
  attachInkOutline(periTunnel, 16)
  cameraGroup.add(periTunnel)

  // LiDAR Optical Scanner (Black dual-aperture round sensor)
  const lidarScanner = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.03, 12), pal.darkInk)
  lidarScanner.rotation.x = Math.PI / 2
  lidarScanner.position.set(-0.25, 0.72, -0.11)
  attachInkOutline(lidarScanner, 16)
  cameraGroup.add(lidarScanner)

  // True Tone Dual-LED Flash (Amber and Warm White LEDs)
  const flashDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 12), pal.amber)
  flashDisc.rotation.x = Math.PI / 2
  flashDisc.position.set(-0.25, 1.04, -0.11)
  cameraGroup.add(flashDisc)

  // 7. TAPTIC ENGINE LINEAR RESONANT ACTUATOR & BOTTOM ACOUSTIC CHAMBER
  const bottomGroup = new THREE.Group()
  phoneGroup.add(bottomGroup)

  // Taptic Engine stainless steel enclosure
  const tapticHousing = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.048), pal.silver)
  tapticHousing.position.set(-0.24, -0.98, 0.0)
  attachInkOutline(tapticHousing, 18)
  bottomGroup.add(tapticHousing)

  // Internal horizontal tungsten resonant weight visible through cutaway
  const tungstenWeight = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.10, 0.036), pal.steel)
  tungstenWeight.position.set(-0.24, -0.98, 0.0)
  attachInkOutline(tungstenWeight, 16)
  bottomGroup.add(tungstenWeight)

  // Copper spring suspension coils at ends of tungsten weight
  for (const sx of [-0.46, -0.02]) {
    const tapticSpring = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.012, 6, 12), pal.copper)
    tapticSpring.position.set(sx, -0.98, 0.0)
    bottomGroup.add(tapticSpring)
  }

  // Bottom Loudspeaker Acoustic Chamber
  const speakerChamber = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.18, 0.048), pal.darkInk)
  speakerChamber.position.set(0.32, -0.98, 0.0)
  attachInkOutline(speakerChamber, 18)
  bottomGroup.add(speakerChamber)

  // 8. QI2 COPPER RECEIVER (Rx) COIL & 18-MAGNET ATTRACTION RING
  const rxGroup = new THREE.Group()
  rxGroup.position.set(0, -0.04, -0.045)
  phoneGroup.add(rxGroup)

  // Ultra-thin Nanocrystalline Ferrite Magnetic Shielding Disc
  const rxFerriteDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.015, 32), pal.slate)
  rxFerriteDisc.rotation.x = Math.PI / 2
  rxFerriteDisc.position.z = 0.012
  attachInkOutline(rxFerriteDisc, 18)
  rxGroup.add(rxFerriteDisc)

  // 6-Turn Flat Spiral Copper Receiver Coil (inductor capturing magnetic flux)
  for (let t = 0; t < 6; t++) {
    const rxTurn = new THREE.Mesh(new THREE.TorusGeometry(0.11 + t * 0.062, 0.016, 6, 28), pal.copper)
    rxTurn.position.z = -0.005
    attachInkOutline(rxTurn, 22)
    rxGroup.add(rxTurn)
  }

  // 18 Neodymium Polar Attraction Magnets (align phone precisely to charger puck)
  const phoneMagnetRing = new THREE.Group()
  phoneMagnetRing.position.z = 0.002
  rxGroup.add(phoneMagnetRing)

  for (let m = 0; m < 18; m++) {
    const a = (m / 18) * Math.PI * 2
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.048, 0.022), pal.skyBlue)
    mag.position.set(Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0)
    mag.rotation.z = a
    attachInkOutline(mag, 16)
    phoneMagnetRing.add(mag)
  }

  // Alignment Magnet at bottom
  const phoneAlignBar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.18, 0.022), pal.skyBlue)
  phoneAlignBar.position.set(0, -0.74, 0)
  attachInkOutline(phoneAlignBar, 16)
  phoneMagnetRing.add(phoneAlignBar)

  tagPart(parts, "rx-coil", rxGroup)

  // 9. INTRICATE INTERNAL WIRING HARNESS & POLYIMIDE FLEX RIBBONS
  const wiringGroup = new THREE.Group()
  phoneGroup.add(wiringGroup)

  // (A) Wireless Charging Rx-to-Motherboard Polyimide Flex Ribbon
  // Wide golden/amber ribbon routing from the Rx coil terminals to the rectifier connector socket
  const rxFlexRibbon = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.008), pal.amber)
  rxFlexRibbon.position.set(-0.24, -0.26, -0.038)
  rxFlexRibbon.rotation.z = -0.22
  attachInkOutline(rxFlexRibbon, 16)
  wiringGroup.add(rxFlexRibbon)

  // Miniature Board-to-Board (B2B) Connector Bracket with Gold Pins
  const rxB2BConnector = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.045, 0.018), pal.darkInk)
  rxB2BConnector.position.set(-0.28, -0.42, -0.032)
  attachInkOutline(rxB2BConnector, 16)
  wiringGroup.add(rxB2BConnector)

  const rxB2BLatch = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.015, 0.022), pal.amber)
  rxB2BLatch.position.set(-0.28, -0.42, -0.030)
  wiringGroup.add(rxB2BLatch)

  // (B) Battery Flex Ribbon Connector (BMS to Logic Board)
  const battFlexRibbon = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.008), pal.amber)
  battFlexRibbon.position.set(-0.06, 0.65, -0.015)
  attachInkOutline(battFlexRibbon, 16)
  wiringGroup.add(battFlexRibbon)

  const battConnectorSocket = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.02), pal.darkInk)
  battConnectorSocket.position.set(-0.18, 0.65, -0.015)
  attachInkOutline(battConnectorSocket, 16)
  wiringGroup.add(battConnectorSocket)

  // (C) Triple Camera Multi-Lane Flex Ribbon (Under camera plateau to upper logic board)
  const camFlex1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.008), pal.amber)
  camFlex1.position.set(-0.36, 0.64, -0.016)
  attachInkOutline(camFlex1, 16)
  wiringGroup.add(camFlex1)

  const camConnector1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.018), pal.darkInk)
  camConnector1.position.set(-0.36, 0.54, -0.016)
  attachInkOutline(camConnector1, 16)
  wiringGroup.add(camConnector1)

  // (D) Bottom Sub-Board & Taptic Engine Flex Cable (Connecting bottom assembly to board)
  const bottomFlex = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.38, 0.008), pal.amber)
  bottomFlex.position.set(-0.46, -0.74, -0.016)
  attachInkOutline(bottomFlex, 16)
  wiringGroup.add(bottomFlex)

  const bottomConnector = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.018), pal.darkInk)
  bottomConnector.position.set(-0.46, -0.56, -0.016)
  wiringGroup.add(bottomConnector)

  // (E) Micro-Coaxial RF Antenna Cables (Routed along perimeter channels)
  // Black Cellular 5G RF Coaxial Cable
  const blackCoax = buildCurvedConduit({
    points: [
      new THREE.Vector3(-0.62, 0.85, -0.015),
      new THREE.Vector3(-0.62, 0.10, -0.015),
      new THREE.Vector3(-0.62, -0.72, -0.015),
      new THREE.Vector3(-0.52, -1.14, -0.015),
    ],
    radius: 0.009,
    material: pal.darkInk,
  })
  wiringGroup.add(blackCoax)

  // Blue Wi-Fi/Bluetooth/GPS RF Coaxial Cable
  const blueCoax = buildCurvedConduit({
    points: [
      new THREE.Vector3(0.62, 0.85, -0.015),
      new THREE.Vector3(0.62, 0.10, -0.015),
      new THREE.Vector3(0.62, -0.72, -0.015),
      new THREE.Vector3(0.48, -1.14, -0.015),
    ],
    radius: 0.009,
    material: pal.skyBlue,
  })
  wiringGroup.add(blueCoax)

  // Brass Micro-Coaxial Snap Connectors (U.FL / IPEX sockets at cable terminations)
  for (const [cx, cy] of [
    [-0.62, 0.85],
    [-0.52, -1.14],
    [0.62, 0.85],
    [0.48, -1.14],
  ]) {
    const snapPlug = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.015, 8), pal.amber)
    snapPlug.rotation.x = Math.PI / 2
    snapPlug.position.set(cx, cy, -0.015)
    wiringGroup.add(snapPlug)
  }

  const basePhonePos = phoneGroup.position.clone()
  parts.explodables.push({
    mesh: phoneGroup,
    basePos: basePhonePos,
    explodeDir: new THREE.Vector3(0, 0.25, 1.55),
  })

  // Physically shift smartphone air gap (`coilGap`) & lateral offset (`coilOffset`),
  // AND update the live MagSafe OLED charging ring + power meter bar!
  parts.inputUpdaters.push((inputs, { elapsed, isExploded, isBroken }) => {
    const pIn = inputs["inputPower"] ?? 18
    const gapMm = inputs["coilGap"] ?? 2.5
    const offsetMm = inputs["coilOffset"] ?? 0
    const amb = inputs["ambientTemp"] ?? 24

    const gapDeltaZ = ((gapMm - 1.5) / 4.5) * 0.42
    const offsetDeltaX = (offsetMm / 8) * 0.44
    phoneGroup.position.set(
      basePhonePos.x + offsetDeltaX,
      basePhonePos.y + (isExploded ? 0.25 : 0) + gapDeltaZ * 0.22,
      basePhonePos.z + (isExploded ? 1.55 : 0) + gapDeltaZ
    )

    if (isBroken) {
      ringMat.color.setHex(0xef4444)
      chargeBarMat.color.setHex(0xef4444)
      screenRing.scale.setScalar(0.85)
      batteryPercentBar.scale.x = 0.04
      batteryPercentBar.position.x = -0.33
      return
    }

    const eff = Math.max(0.38, Math.min(0.89, 0.89 - (gapMm - 1.5) * 0.055 - Math.pow(offsetMm / 10, 2) * 0.30))
    const rawOut = pIn * eff
    const coilTemp = amb + (pIn - rawOut) * 4.2
    const derate = coilTemp > 44 ? Math.max(0.65, 1 - (coilTemp - 44) * 0.025) : 1
    const pOut = rawOut * derate
    const ratio = Math.max(0.08, Math.min(1, pOut / 17.5))

    const statusHex = coilTemp > 46 || ratio < 0.35 ? 0xef4444 : ratio < 0.65 ? 0xf59e0b : 0x22c55e
    ringMat.color.setHex(statusHex)
    chargeBarMat.color.setHex(statusHex)

    const pulse = 0.92 + 0.14 * Math.sin(elapsed * (2.5 + ratio * 6))
    screenRing.scale.setScalar((0.72 + ratio * 0.36) * pulse)
    batteryPercentBar.scale.x = ratio
    batteryPercentBar.position.x = -0.35 * (1 - ratio)
  })
}
