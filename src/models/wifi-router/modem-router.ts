import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"

/**
 * Hyper-Detailed Fiber ONT Modem + Cat6 WAN Patch Cable + Wi-Fi 6E Tri-Band Router
 * 
 * Detailed Subsystems:
 *   1. Fiber ONT Modem (x = -1.78):
 *      - Weighted Pedestal Stand with anti-vibration silicone footpads
 *      - Beveled ABS Plastic Vertical Tower Housing with ventilation louvers
 *      - Recessed Front Status Display Visor with 6 discrete indicator LEDs (PWR, PON, LOS, LAN, TEL, WPS)
 *      - Optical Fiber Entry Chamber with Green SC/APC Ferrule Connector & Strain-Relief Boot
 *      - Internal Fiber Splice Tray with coiled slack storage spool tracks
 *      - Optical BOSA (Bi-directional Optical Sub-Assembly) Transceiver in TO-can metal shield
 *      - Internal GPON Gateway Motherboard with Finned SoC Heatsink, RAM, ROM & SMD Capacitors
 *      - Rear I/O Panel: Shielded 2.5G RJ45 Port, Optical SC/APC Port, DC 12V Barrel Jack, Power Rocker & Reset Pinhole
 *   2. Cat6 Snagless Gigabit Ethernet WAN Patch Cable:
 *      - Molded Strain-Relief RJ45 Boots with gold pin contacts clicking from Modem to Router
 *   3. Wi-Fi 6E Tri-Band Router (x = -0.15):
 *      - Stepped Lower Chassis Base with cooling slots & front indicator lightbar
 *      - Multi-layer Network PCB with Quad-Core SoC Heatsink (individual cooling fins)
 *      - 3 Perforated Metal RF Shield Cans with U.FL miniature coaxial antenna pigtail wires
 *      - 4 Articulated External Dipole Antennas with knurled brass collars & dual-axis rotary hinges
 *      - Rear 5-Port Gigabit Switch Block (1× Blue 2.5G WAN + 4× Yellow 1G LAN)
 *      - Removable Slotted Top Lid
 */
export function buildModemAndWifiRouter(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // =========================================================================
  // 1. FIBER OPTIC TERMINATION (ONT) / BROADBAND MODEM (Station x = -1.78)
  // =========================================================================
  const modemGroup = new THREE.Group()
  modemGroup.position.set(-1.78, -0.32, 0)
  root.add(modemGroup)

  // 1A. Weighted Stabilizer Base Stand with Rubber Footpads
  const standGroup = new THREE.Group()
  modemGroup.add(standGroup)

  const standFoot = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.05, 0.82), pal.darkInk)
  standFoot.position.set(0, -0.48, 0)
  attachInkOutline(standFoot, 18)
  standGroup.add(standFoot)

  // 4 Anti-skid rubber feet pads
  const footCoords: [number, number][] = [
    [-0.23, -0.34],
    [-0.23, 0.34],
    [0.23, -0.34],
    [0.23, 0.34],
  ]
  for (const [fx, fz] of footCoords) {
    const rubberFoot = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.015, 12), pal.slate)
    rubberFoot.position.set(fx, -0.51, fz)
    standGroup.add(rubberFoot)
  }

  // 1B. Main Vertical Tower Housing (Matte ABS Plastic Enclosure)
  const mainChassis = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.94, 0.68), pal.whiteShell)
  mainChassis.position.set(0, 0.01, 0)
  attachInkOutline(mainChassis, 16)
  modemGroup.add(mainChassis)

  // Top Aerodynamic Cap with Ventilation Bevel
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.04, 0.69), pal.slate)
  topCap.position.set(0, 0.49, 0)
  attachInkOutline(topCap, 18)
  modemGroup.add(topCap)

  // Side Cooling Ventilation Louvers (Left & Right Flanks)
  for (const side of [-1, 1]) {
    for (let row = 0; row < 12; row++) {
      const ventSlot = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.018, 0.44), pal.darkInk)
      ventSlot.position.set(side * 0.204, 0.32 - row * 0.052, 0)
      modemGroup.add(ventSlot)
    }
  }

  // Top Exhaust Air Grille Slots
  for (let topSlot = -5; topSlot <= 5; topSlot++) {
    const grillBar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.01, 0.024), pal.darkInk)
    grillBar.position.set(0, 0.512, topSlot * 0.052)
    modemGroup.add(grillBar)
  }

  // 1C. Recessed Front Status Display Panel with 6 Status LEDs
  const frontVisor = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.82, 0.18), pal.darkInk)
  frontVisor.position.set(0.202, 0.02, 0.18)
  attachInkOutline(frontVisor, 18)
  modemGroup.add(frontVisor)

  // Screen-Printed ISP Brand Emblem
  const brandPill = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.04, 0.12), pal.claudeOrange)
  brandPill.position.set(0.216, 0.38, 0.18)
  attachInkOutline(brandPill, 16)
  modemGroup.add(brandPill)

  // 6 Precision Status LEDs: PWR, PON (Optical), LOS (Alarm), LAN 2.5G, TEL, WPS
  const ledConfigs = [
    { label: "PWR", color: pal.sage, y: 0.30 },          // Steady Green: DC Power nominal
    { label: "PON", color: pal.sage, y: 0.22 },          // Pulsing Green: GPON OLT sync achieved
    { label: "LOS", color: pal.terracotta, y: 0.14 },    // Red LED: Loss of Optical Signal detector
    { label: "LAN", color: pal.amber, y: 0.06 },         // Amber LED: 2.5G Active traffic activity
    { label: "TEL", color: pal.sage, y: -0.02 },         // Green LED: VoIP SIP registration
    { label: "WPS", color: pal.skyBlue, y: -0.10 },      // Soft Blue: Pair security button
  ]

  ledConfigs.forEach(({ color, y }) => {
    // Diffused acrylic lens
    const ledLens = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.015, 12), color)
    ledLens.rotation.z = Math.PI / 2
    ledLens.position.set(0.216, y, 0.18)
    modemGroup.add(ledLens)

    // Dark bezel ring around LED
    const ledBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.008, 12), pal.slate)
    ledBezel.rotation.z = Math.PI / 2
    ledBezel.position.set(0.214, y, 0.18)
    modemGroup.add(ledBezel)

    // Silkscreen white text indicator stripe
    const textBar = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.012, 0.045), pal.cream)
    textBar.position.set(0.216, y, 0.13)
    modemGroup.add(textBar)
  })

  // WPS Push Button on Front Panel
  const wpsBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.012, 14), pal.slate)
  wpsBtn.rotation.z = Math.PI / 2
  wpsBtn.position.set(0.215, -0.22, 0.18)
  attachInkOutline(wpsBtn, 16)
  modemGroup.add(wpsBtn)

  // 1D. Internal Modem Electronics & Optical Engine (Visible in Cutaway & X-Ray)
  const modemInternals = new THREE.Group()
  modemGroup.add(modemInternals)

  // Multi-layer Green FR-4 Fiber Gateway Motherboard
  const modemPcb = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.84, 0.58), pal.teal)
  modemPcb.position.set(-0.02, 0.01, 0)
  attachInkOutline(modemPcb, 18)
  modemInternals.add(modemPcb)

  // GPON/DOCSIS Gateway Processor SoC with Finned Heat Sink
  const modemSoc = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.18), pal.slate)
  modemSoc.position.set(0.03, 0.12, -0.06)
  attachInkOutline(modemSoc, 18)
  modemInternals.add(modemSoc)

  // 6 Cooling Fins on Modem SoC
  for (let f = 0; f < 6; f++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.01, 0.17), pal.silver)
    fin.position.set(0.06, 0.05 + f * 0.028, -0.06)
    modemInternals.add(fin)
  }

  // RAM & SPI NOR Flash Memory Chips
  const ramChip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 0.14), pal.darkInk)
  ramChip.position.set(0.02, -0.06, -0.06)
  attachInkOutline(ramChip, 16)
  modemInternals.add(ramChip)

  const flashChip = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.05, 0.07), pal.darkInk)
  flashChip.position.set(0.02, -0.16, -0.06)
  modemInternals.add(flashChip)

  // Power Regulation Stage: 3 Cylindrical Electrolytic Capacitors & Toroidal Inductor
  for (let c = 0; c < 3; c++) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 12), pal.steel)
    cap.position.set(0.03, 0.28 - c * 0.075, 0.18)
    attachInkOutline(cap, 18)
    modemInternals.add(cap)
  }

  const inductor = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.016, 8, 16), pal.copper)
  inductor.rotation.y = Math.PI / 2
  inductor.position.set(0.03, 0.04, 0.18)
  attachInkOutline(inductor, 18)
  modemInternals.add(inductor)

  // Optical BOSA (Bi-directional Optical Sub-Assembly) Transceiver Module
  const bosaGroup = new THREE.Group()
  bosaGroup.position.set(0.03, -0.28, -0.10)
  modemInternals.add(bosaGroup)

  const bosaCan = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.12, 14), pal.silver)
  bosaCan.rotation.x = Math.PI / 2
  attachInkOutline(bosaCan, 18)
  bosaGroup.add(bosaCan)

  const bosaReceptacle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.09), pal.slate)
  bosaReceptacle.position.set(0, 0, -0.08)
  attachInkOutline(bosaReceptacle, 18)
  bosaGroup.add(bosaReceptacle)

  // Internal Fiber Coiled Slack Spool Tray (Protects 900µm buffered fiber bend radius)
  const spoolCore = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.035, 16), pal.slate)
  spoolCore.rotation.z = Math.PI / 2
  spoolCore.position.set(-0.06, -0.28, 0.12)
  attachInkOutline(spoolCore, 18)
  modemInternals.add(spoolCore)

  for (let loop = 0; loop < 3; loop++) {
    const fiberLoop = new THREE.Mesh(
      new THREE.TorusGeometry(0.095 + loop * 0.014, 0.005, 6, 24),
      pal.amber
    )
    fiberLoop.rotation.y = Math.PI / 2
    fiberLoop.position.set(-0.06, -0.28, 0.12)
    modemInternals.add(fiberLoop)
  }

  // 1E. Rear Panel Ports & Service Details (Back Face of Modem)
  const rearGroup = new THREE.Group()
  modemGroup.add(rearGroup)

  // 2.5 Gbps RJ45 LAN/WAN Jack with Metallic Shield Cage & Contact Pins
  const rj45Jack = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.16), pal.steel)
  rj45Jack.position.set(0, -0.10, -0.34)
  attachInkOutline(rj45Jack, 18)
  rearGroup.add(rj45Jack)

  const rj45Aperture = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.10, 0.02), pal.darkInk)
  rj45Aperture.position.set(0, -0.10, -0.421)
  rearGroup.add(rj45Aperture)

  // Optical SC/APC Fiber Receptacle (Green Body with Spring Dust Shutter)
  const scPort = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.10), pal.sage)
  scPort.position.set(0, -0.28, -0.34)
  attachInkOutline(scPort, 18)
  rearGroup.add(scPort)

  // DC 12V Barrel Power Jack (Concentric Jack with center metal pin)
  const dcJack = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 14), pal.darkInk)
  dcJack.rotation.x = Math.PI / 2
  dcJack.position.set(0, -0.38, -0.345)
  attachInkOutline(dcJack, 18)
  rearGroup.add(dcJack)

  const dcPin = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.03, 8), pal.silver)
  dcPin.rotation.x = Math.PI / 2
  dcPin.position.set(0, -0.38, -0.36)
  rearGroup.add(dcPin)

  // Rocker Power Switch (Red Accented Toggle)
  const pwrSwitchHousing = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.03), pal.darkInk)
  pwrSwitchHousing.position.set(0, 0.08, -0.345)
  rearGroup.add(pwrSwitchHousing)

  const pwrRocker = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.02), pal.terracotta)
  pwrRocker.position.set(0, 0.08, -0.36)
  attachInkOutline(pwrRocker, 16)
  rearGroup.add(pwrRocker)

  // Recessed Factory Reset Pinhole
  const resetHole = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.02, 8), pal.darkInk)
  resetHole.rotation.x = Math.PI / 2
  resetHole.position.set(0, 0.22, -0.345)
  rearGroup.add(resetHole)

  // Barcode / MAC Serial Specification Label Plaque
  const specPlaque = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.005), pal.cream)
  specPlaque.position.set(0, 0.34, -0.342)
  attachInkOutline(specPlaque, 16)
  rearGroup.add(specPlaque)

  for (let bar = -5; bar <= 5; bar++) {
    const barLine = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.09, 0.003), pal.darkInk)
    barLine.position.set(bar * 0.018, 0.34, -0.346)
    rearGroup.add(barLine)
  }

  // 1F. Incoming ISP Single-Mode Yellow Fiber Patch Cord with Green SC/APC Connector
  const scConnector = new THREE.Group()
  scConnector.position.set(0, -0.28, -0.40)
  modemGroup.add(scConnector)

  const scBody = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.14), pal.sage)
  attachInkOutline(scBody, 18)
  scConnector.add(scBody)

  const scLatch = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.08), pal.sage)
  scLatch.position.set(0, 0.05, 0.01)
  attachInkOutline(scLatch, 16)
  scConnector.add(scLatch)

  // Tapered strain relief widens into the plug and narrows toward the cable.
  const scBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.035, 0.12, 10), pal.sage)
  scBoot.rotation.x = -Math.PI / 2
  scBoot.position.set(0, 0, -0.11)
  attachInkOutline(scBoot, 18)
  scConnector.add(scBoot)

  // Realistic Yellow Single-Mode Fiber Cable (entering from wall/back)
  const incomingFiber = buildCurvedConduit({
    points: [
      new THREE.Vector3(-1.78, -0.78, -0.92),
      new THREE.Vector3(-1.78, -0.76, -0.78),
      new THREE.Vector3(-1.78, -0.68, -0.72),
      new THREE.Vector3(-1.78, -0.60, -0.64),
      // The cable enters the narrow end of the SC/APC strain relief.
      new THREE.Vector3(-1.78, -0.60, -0.57),
    ],
    radius: 0.015,
    material: pal.amber,
  })
  root.add(incomingFiber)

  tagPart(parts, "isp-modem", modemGroup)

  parts.explodables.push({
    mesh: modemGroup,
    basePos: modemGroup.position.clone(),
    explodeDir: new THREE.Vector3(-0.95, 0, 0),
  })

  // =========================================================================
  // 2. CAT6 GIGABIT ETHERNET WAN PATCH CABLE (Modem LAN -> Router WAN)
  // =========================================================================
  const ethCableGroup = new THREE.Group()
  root.add(ethCableGroup)

  const ethPoints = [
    new THREE.Vector3(-1.78, -0.42, -0.46),   // Seated flush in modem rear RJ45 aperture
    new THREE.Vector3(-1.78, -0.44, -0.68),   // Exits straight out rear (-Z), clearing modem wall
    new THREE.Vector3(-1.52, -0.58, -0.82),   // Sweeps cleanly behind modem & router
    new THREE.Vector3(-1.12, -0.64, -0.84),   // Rests neatly on desk behind units
    new THREE.Vector3(-0.74, -0.61, -0.78),   // Curves cleanly toward router WAN port
    new THREE.Vector3(-0.63, -0.595, -0.68),  // Approaches straight from rear (-Z)
    new THREE.Vector3(-0.63, -0.595, -0.58),  // Seated flush in router rear WAN RJ45 port
  ]

  const ethConduit = buildCurvedConduit({
    points: ethPoints,
    radius: 0.024,
    material: pal.skyBlue,
  })
  ethCableGroup.add(ethConduit)

  // Snagless Molded RJ45 Strain-Relief Connector Boots on both ends
  const startBoot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.12), pal.skyBlue)
  startBoot.position.set(-1.78, -0.42, -0.48)
  attachInkOutline(startBoot, 18)
  ethCableGroup.add(startBoot)

  const endBoot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.12), pal.skyBlue)
  endBoot.position.set(-0.63, -0.595, -0.58)
  attachInkOutline(endBoot, 18)
  ethCableGroup.add(endBoot)

  tagPart(parts, "ethernet-wan", ethCableGroup)

  // =========================================================================
  // 3. WI-FI 6E TRI-BAND ROUTER (Center Station x = -0.15)
  // =========================================================================
  const routerGroup = new THREE.Group()
  routerGroup.position.set(-0.15, -0.52, 0)
  root.add(routerGroup)

  // 3A. Lower Chassis Base with Chamfered Perimeter & Anti-Skid Feet
  const routerBase = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.18, 0.96), pal.darkInk)
  routerBase.position.y = -0.09
  attachInkOutline(routerBase, 18)
  routerGroup.add(routerBase)

  // Lower Air Intake Slots on Router Base
  for (let s = -5; s <= 5; s++) {
    const intake = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.08, 0.72), pal.slate)
    intake.position.set(s * 0.11, -0.09, 0)
    routerGroup.add(intake)
  }

  // Front Status LED Lightbar (Internet, 2.4G, 5G, 6G, Mesh Link)
  const lightbarHousing = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.03, 0.02), pal.darkInk)
  lightbarHousing.position.set(0, -0.02, 0.485)
  attachInkOutline(lightbarHousing, 16)
  routerGroup.add(lightbarHousing)

  for (let i = 0; i < 5; i++) {
    const statusLed = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.008, 10),
      i === 0 ? pal.sage : pal.iceBlue
    )
    statusLed.rotation.x = Math.PI / 2
    statusLed.position.set(-0.28 + i * 0.14, -0.02, 0.495)
    routerGroup.add(statusLed)
  }

  // 3B. Multi-Layer High-Frequency Router Motherboard
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.038, 0.86), pal.teal)
  pcb.position.y = 0.03
  attachInkOutline(pcb, 18)
  routerGroup.add(pcb)

  // Quad-Core Network Processor SoC with Finned Extruded Aluminum Heatsink
  const socBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.36), pal.darkInk)
  socBase.position.set(0, 0.07, -0.04)
  attachInkOutline(socBase, 18)
  routerGroup.add(socBase)

  // 10 Individual CNC Aluminum Heatsink Cooling Fins
  for (let finIdx = 0; finIdx < 10; finIdx++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.10, 0.018), pal.silver)
    fin.position.set(0, 0.14, -0.20 + finIdx * 0.036)
    attachInkOutline(fin, 16)
    routerGroup.add(fin)
  }

  // 3 Perforated RF Shield Cans (2.4 GHz, 5 GHz High-Band, 6 GHz Wi-Fi 6E Radios)
  const rfCoords = [-0.38, 0, 0.38]
  for (let rf = 0; rf < 3; rf++) {
    const can = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.075, 0.22), pal.amber)
    can.position.set(rfCoords[rf], 0.085, 0.24)
    attachInkOutline(can, 18)
    routerGroup.add(can)

    // Stamped Ventilation Dot Array on Top of Shield Cans
    for (let h = -1; h <= 1; h++) {
      for (let w = -1; w <= 1; w++) {
        const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.005, 8), pal.darkInk)
        dot.position.set(rfCoords[rf] + w * 0.06, 0.125, 0.24 + h * 0.06)
        routerGroup.add(dot)
      }
    }
  }

  // U.FL Miniature Coaxial RF Pigtail Cables routing to Antenna Bases
  const antennaXs = [-0.52, -0.18, 0.18, 0.52]
  const pigtailStarts = [-0.38, -0.13, 0.13, 0.38]
  antennaXs.forEach((tx, idx) => {
    const pigtail = buildCurvedConduit({
      points: [
        new THREE.Vector3(pigtailStarts[idx], 0.10, 0.22),
        new THREE.Vector3((pigtailStarts[idx] + tx) / 2, 0.15, -0.06),
        new THREE.Vector3(tx, 0.19, -0.49),
      ],
      radius: 0.007,
      material: pal.copper,
    })
    routerGroup.add(pigtail)
  })

  // Rear five-port switch: recessed sockets sit flush in the rear chassis face.
  const rearPortXs = [-0.48, -0.24, 0, 0.24, 0.48]
  rearPortXs.forEach((x, index) => {
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.15, 0.075), pal.slate)
    housing.position.set(x, -0.075, -0.49)
    attachInkOutline(housing, 16)
    routerGroup.add(housing)

    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.088, 0.012), pal.darkInk)
    mouth.position.set(x, -0.075, -0.533)
    routerGroup.add(mouth)

    const colorKey = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.012, 0.006), index === 0 ? pal.skyBlue : pal.amber)
    colorKey.position.set(x, -0.116, -0.542)
    routerGroup.add(colorKey)

    for (let contact = 0; contact < 5; contact++) {
      const pin = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.004, 0.004), pal.silver)
      pin.position.set(x - 0.028 + contact * 0.014, -0.048, -0.541)
      routerGroup.add(pin)
    }

    const label = new THREE.Mesh(new THREE.BoxGeometry(index === 0 ? 0.11 : 0.07, 0.012, 0.006), index === 0 ? pal.skyBlue : pal.amber)
    label.position.set(x, 0.018, -0.535)
    routerGroup.add(label)
  })

  tagPart(parts, "router-soc", pcb)
  tagPart(parts, "router-soc", socBase)

  // 3C. Flush Clamshell Top Router Enclosure Shell (100% sealed down to y = 0.00 in Solid; opens in Section!)
  const topLid = new THREE.Group()

  // Top roof plate sitting above heatsink (y = 0.215)
  const lidRoof = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.04, 0.98), pal.whiteShell)
  lidRoof.position.y = 0.215
  attachInkOutline(lidRoof, 18)
  topLid.add(lidRoof)

  // 4 Flush Perimeter Side Skirts extending down to y = 0.00 to seal seamlessly onto routerBase!
  const frontSkirt = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.20, 0.03), pal.whiteShell)
  frontSkirt.position.set(0, 0.10, 0.475)
  attachInkOutline(frontSkirt, 18)
  topLid.add(frontSkirt)

  const rearSkirt = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.20, 0.03), pal.whiteShell)
  rearSkirt.position.set(0, 0.10, -0.475)
  attachInkOutline(rearSkirt, 18)
  topLid.add(rearSkirt)

  for (const side of [-1, 1]) {
    const sideSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.20, 0.92), pal.whiteShell)
    sideSkirt.position.set(side * 0.635, 0.10, 0)
    attachInkOutline(sideSkirt, 18)
    topLid.add(sideSkirt)
  }

  // Aerodynamic Chevron Heat Ventilation Louvers along Center Ridge
  for (let v = -4; v <= 4; v++) {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.018, 0.038), pal.slate)
    vent.position.set(0, 0.24, v * 0.088)
    topLid.add(vent)
  }

  routerGroup.add(topLid)
  parts.cutawayShells.push(topLid)

  parts.explodables.push({
    mesh: topLid,
    basePos: topLid.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.92, 0),
  })

  // 3D. 4 High-Gain Dual-Band Dipole Antennas Mounted Flush on Rear Bracket Bar
  const antennaGroup = new THREE.Group()
  routerGroup.add(antennaGroup)

  const antBracketBar = new THREE.Mesh(new THREE.BoxGeometry(1.20, 0.06, 0.08), pal.slate)
  antBracketBar.position.set(0, 0.19, -0.50)
  attachInkOutline(antBracketBar, 18)
  antennaGroup.add(antBracketBar)

  const antConfigs: [number, number, number][] = antennaXs.map((x) => [x, -0.51, x < 0 ? 0.045 : -0.045])

  for (const [ax, az, tiltZ] of antConfigs) {
    const singleAntenna = new THREE.Group()
    // Seated flush on top of the rear antenna bracket bar!
    singleAntenna.position.set(ax, 0.25, az)
    antennaGroup.add(singleAntenna)

    // Knurled Gold-Plated RP-SMA Base Collar
    const smaBase = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.08, 14), pal.copper)
    attachInkOutline(smaBase, 18)
    singleAntenna.add(smaBase)

    // Dual-Axis Swivel & Tilt Hinge Joint Knuckle
    const hingeKnuckle = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), pal.darkInk)
    hingeKnuckle.position.y = 0.065
    attachInkOutline(hingeKnuckle, 18)
    singleAntenna.add(hingeKnuckle)

    // Rotating Paddle Mast with Tapered Aerodynamic Leading Edge
    const mastGroup = new THREE.Group()
    mastGroup.position.set(0, 0.065, 0)
    mastGroup.rotation.z = tiltZ
    singleAntenna.add(mastGroup)

    const paddle = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.05, 0.12), pal.darkInk)
    paddle.position.y = 0.54
    attachInkOutline(paddle, 18)
    mastGroup.add(paddle)

    // Inner Radiating Copper Dipole Element (visible through outline)
    const innerDipole = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.82, 0.03), pal.copper)
    innerDipole.position.y = 0.54
    mastGroup.add(innerDipole)

    // Orange Accent Frequency Identification Cap at the Tip
    const tipCap = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.125), pal.sandyOrange)
    tipCap.position.y = 1.05
    attachInkOutline(tipCap, 18)
    mastGroup.add(tipCap)
  }

  tagPart(parts, "mimo-antennas", antennaGroup)

  parts.explodables.push({
    mesh: antennaGroup,
    basePos: antennaGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.70, -0.70),
  })
}
