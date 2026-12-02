import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"

/**
 * Hyper-Detailed Fiber ONT Modem + Cat6 WAN Patch Cable + Wi-Fi 6E Tri-Band Router
 *
 * Exploded Sub-Assemblies (12 distinct annotated parts, zero collisions):
 *   1. Fiber ONT Modem (x = -1.78, explodes left):
 *      - Modem Outer Shell & Status Visor (`isp-modem`, opens in Section & lifts in Exploded!)
 *      - GPON Motherboard, SoC Heatsink, RAM, Flash & VRM (`ont-pcb`)
 *      - Optical BOSA Transceiver, SC/APC Ferrule & Fiber Slack Spool (`ont-optical-bosa`)
 *   2. Cat6 Gigabit Ethernet WAN Patch Cable (`ethernet-wan`)
 *   3. Wi-Fi 6E Tri-Band Router (x = -0.15):
 *      - Lower Vented Chassis Base & Front LED Lightbar (`router-chassis`, explodes -Y)
 *      - 6-Layer PCB, Quad-Core SoC, DDR4, NAND, 2.5G PHY, VRM & Tri-Band Radio Dies (`router-soc`)
 *      - 3× Perforated EMI RF Shield Cans & U.FL Coaxial Pigtails (`rf-shield-cans`, explodes +Y/+Z)
 *      - CNC Aluminum Heatsink & Copper Heatpipe Spreader (`soc-heatsink`, explodes +Y)
 *      - Rear 5-Port Switch (2.5G WAN + 4× 1G LAN), USB 3.2 & DC 12V Panel (`rear-io-switch`, explodes -Z)
 *      - Vented Clamshell Top Enclosure Shell (`router-top-lid`, explodes high +Y & hides in Section)
 *      - 4× High-Gain MIMO Dipole Antennas & RP-SMA Bar (`mimo-antennas`, explodes +Y/-Z)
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

  // 1B. Removable Vertical Tower Shell + Top Cap + Front LED Visor (Opens in Exploded & Section!)
  const modemShellGroup = new THREE.Group()
  modemGroup.add(modemShellGroup)

  const mainChassis = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.94, 0.68), pal.whiteShell)
  mainChassis.position.set(0, 0.01, 0)
  attachInkOutline(mainChassis, 16)
  modemShellGroup.add(mainChassis)

  const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.04, 0.69), pal.slate)
  topCap.position.set(0, 0.49, 0)
  attachInkOutline(topCap, 18)
  modemShellGroup.add(topCap)

  for (const side of [-1, 1]) {
    for (let row = 0; row < 12; row++) {
      const ventSlot = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.018, 0.44), pal.darkInk)
      ventSlot.position.set(side * 0.204, 0.32 - row * 0.052, 0)
      modemShellGroup.add(ventSlot)
    }
  }

  for (let topSlot = -5; topSlot <= 5; topSlot++) {
    const grillBar = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.01, 0.024), pal.darkInk)
    grillBar.position.set(0, 0.512, topSlot * 0.052)
    modemShellGroup.add(grillBar)
  }

  // Recessed Front Status Display Panel with 6 Status LEDs
  const frontVisor = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.82, 0.18), pal.darkInk)
  frontVisor.position.set(0.202, 0.02, 0.18)
  attachInkOutline(frontVisor, 18)
  modemShellGroup.add(frontVisor)

  const brandPill = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.04, 0.12), pal.claudeOrange)
  brandPill.position.set(0.216, 0.38, 0.18)
  attachInkOutline(brandPill, 16)
  modemShellGroup.add(brandPill)

  const ledConfigs = [
    { color: pal.sage, y: 0.30 },
    { color: pal.sage, y: 0.22 },
    { color: pal.terracotta, y: 0.14 },
    { color: pal.amber, y: 0.06 },
    { color: pal.sage, y: -0.02 },
    { color: pal.skyBlue, y: -0.10 },
  ]
  ledConfigs.forEach(({ color, y }) => {
    const ledLens = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.015, 12), color)
    ledLens.rotation.z = Math.PI / 2
    ledLens.position.set(0.216, y, 0.18)
    modemShellGroup.add(ledLens)

    const ledBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.008, 12), pal.slate)
    ledBezel.rotation.z = Math.PI / 2
    ledBezel.position.set(0.214, y, 0.18)
    modemShellGroup.add(ledBezel)

    const textBar = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.012, 0.045), pal.cream)
    textBar.position.set(0.216, y, 0.13)
    modemShellGroup.add(textBar)
  })

  const wpsBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.012, 14), pal.slate)
  wpsBtn.rotation.z = Math.PI / 2
  wpsBtn.position.set(0.215, -0.22, 0.18)
  attachInkOutline(wpsBtn, 16)
  modemShellGroup.add(wpsBtn)

  const specPlaque = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.005), pal.cream)
  specPlaque.position.set(0, 0.34, -0.342)
  attachInkOutline(specPlaque, 16)
  modemShellGroup.add(specPlaque)

  for (let bar = -5; bar <= 5; bar++) {
    const barLine = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.09, 0.003), pal.darkInk)
    barLine.position.set(bar * 0.018, 0.34, -0.346)
    modemShellGroup.add(barLine)
  }

  parts.cutawayShells.push(modemShellGroup)
  tagPart(parts, "isp-modem", modemShellGroup)
  tagPart(parts, "isp-modem", standGroup)

  parts.explodables.push({
    mesh: modemShellGroup,
    basePos: modemShellGroup.position.clone(),
    explodeDir: new THREE.Vector3(-0.32, 0.96, 0),
  })

  // 1C. Internal GPON Gateway Motherboard, Finned SoC, RAM, Flash & VRM
  const modemPcbGroup = new THREE.Group()
  modemGroup.add(modemPcbGroup)

  const modemPcb = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.84, 0.58), pal.teal)
  modemPcb.position.set(-0.02, 0.01, 0)
  attachInkOutline(modemPcb, 18)
  modemPcbGroup.add(modemPcb)

  const modemSoc = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, 0.18), pal.slate)
  modemSoc.position.set(0.03, 0.12, -0.06)
  attachInkOutline(modemSoc, 18)
  modemPcbGroup.add(modemSoc)

  for (let f = 0; f < 6; f++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.01, 0.17), pal.silver)
    fin.position.set(0.06, 0.05 + f * 0.028, -0.06)
    modemPcbGroup.add(fin)
  }

  const ramChip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 0.14), pal.darkInk)
  ramChip.position.set(0.02, -0.06, -0.06)
  attachInkOutline(ramChip, 16)
  modemPcbGroup.add(ramChip)

  const flashChip = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.05, 0.07), pal.darkInk)
  flashChip.position.set(0.02, -0.16, -0.06)
  modemPcbGroup.add(flashChip)

  for (let c = 0; c < 3; c++) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 12), pal.steel)
    cap.position.set(0.03, 0.28 - c * 0.075, 0.18)
    attachInkOutline(cap, 18)
    modemPcbGroup.add(cap)
  }

  const inductor = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.016, 8, 16), pal.copper)
  inductor.rotation.y = Math.PI / 2
  inductor.position.set(0.03, 0.04, 0.18)
  attachInkOutline(inductor, 18)
  modemPcbGroup.add(inductor)

  // Rear RJ45, DC Barrel Jack, Rocker Switch & Reset on Modem PCB
  const rj45Jack = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.16), pal.steel)
  rj45Jack.position.set(0, -0.10, -0.34)
  attachInkOutline(rj45Jack, 18)
  modemPcbGroup.add(rj45Jack)

  const rj45Aperture = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.10, 0.02), pal.darkInk)
  rj45Aperture.position.set(0, -0.10, -0.421)
  modemPcbGroup.add(rj45Aperture)

  const dcJack = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 14), pal.darkInk)
  dcJack.rotation.x = Math.PI / 2
  dcJack.position.set(0, -0.38, -0.345)
  attachInkOutline(dcJack, 18)
  modemPcbGroup.add(dcJack)

  const dcPin = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.03, 8), pal.silver)
  dcPin.rotation.x = Math.PI / 2
  dcPin.position.set(0, -0.38, -0.36)
  modemPcbGroup.add(dcPin)

  const pwrSwitchHousing = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.03), pal.darkInk)
  pwrSwitchHousing.position.set(0, 0.08, -0.345)
  modemPcbGroup.add(pwrSwitchHousing)

  const pwrRocker = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.02), pal.terracotta)
  pwrRocker.position.set(0, 0.08, -0.36)
  attachInkOutline(pwrRocker, 16)
  modemPcbGroup.add(pwrRocker)

  const resetHole = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.02, 8), pal.darkInk)
  resetHole.rotation.x = Math.PI / 2
  resetHole.position.set(0, 0.22, -0.345)
  modemPcbGroup.add(resetHole)

  tagPart(parts, "ont-pcb", modemPcbGroup)

  // 1D. Optical BOSA Transceiver + SC/APC Ferrule + Fiber Slack Spool (Explodes cleanly out +X!)
  const bosaAssembly = new THREE.Group()
  modemGroup.add(bosaAssembly)

  const bosaCan = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 14), pal.silver)
  bosaCan.rotation.x = Math.PI / 2
  bosaCan.position.set(0.03, -0.28, -0.10)
  attachInkOutline(bosaCan, 18)
  bosaAssembly.add(bosaCan)

  const bosaReceptacle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.09), pal.slate)
  bosaReceptacle.position.set(0.03, -0.28, -0.18)
  attachInkOutline(bosaReceptacle, 18)
  bosaAssembly.add(bosaReceptacle)

  const scPort = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.10), pal.sage)
  scPort.position.set(0, -0.28, -0.34)
  attachInkOutline(scPort, 18)
  bosaAssembly.add(scPort)

  const scConnector = new THREE.Group()
  scConnector.position.set(0, -0.28, -0.40)
  bosaAssembly.add(scConnector)

  const scBody = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.14), pal.sage)
  attachInkOutline(scBody, 18)
  scConnector.add(scBody)

  const scLatch = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.08), pal.sage)
  scLatch.position.set(0, 0.05, 0.01)
  attachInkOutline(scLatch, 16)
  scConnector.add(scLatch)

  const scBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.035, 0.12, 10), pal.sage)
  scBoot.rotation.x = -Math.PI / 2
  scBoot.position.set(0, 0, -0.11)
  attachInkOutline(scBoot, 18)
  scConnector.add(scBoot)

  // Internal Fiber Coiled Slack Spool Tray
  const spoolCore = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.035, 16), pal.slate)
  spoolCore.rotation.z = Math.PI / 2
  spoolCore.position.set(-0.06, -0.28, 0.12)
  attachInkOutline(spoolCore, 18)
  bosaAssembly.add(spoolCore)

  for (let loop = 0; loop < 3; loop++) {
    const fiberLoop = new THREE.Mesh(
      new THREE.TorusGeometry(0.095 + loop * 0.014, 0.005, 6, 24),
      pal.amber
    )
    fiberLoop.rotation.y = Math.PI / 2
    fiberLoop.position.set(-0.06, -0.28, 0.12)
    bosaAssembly.add(fiberLoop)
  }

  tagPart(parts, "ont-optical-bosa", bosaAssembly)

  parts.explodables.push({
    mesh: bosaAssembly,
    basePos: bosaAssembly.position.clone(),
    explodeDir: new THREE.Vector3(0.48, -0.08, 0.42),
  })

  // Incoming ISP Single-Mode Yellow Fiber Patch Cord
  const incomingFiber = buildCurvedConduit({
    points: [
      new THREE.Vector3(-1.78, -0.78, -0.92),
      new THREE.Vector3(-1.78, -0.76, -0.78),
      new THREE.Vector3(-1.78, -0.68, -0.72),
      new THREE.Vector3(-1.78, -0.60, -0.64),
      new THREE.Vector3(-1.78, -0.60, -0.57),
    ],
    radius: 0.015,
    material: pal.amber,
  })
  root.add(incomingFiber)
  tagPart(parts, "ont-optical-bosa", incomingFiber)

  parts.explodables.push({
    mesh: modemGroup,
    basePos: modemGroup.position.clone(),
    explodeDir: new THREE.Vector3(-1.05, 0, 0),
  })

  // =========================================================================
  // 2. CAT6 GIGABIT ETHERNET WAN PATCH CABLE (Modem LAN -> Router WAN)
  // =========================================================================
  const ethCableGroup = new THREE.Group()
  root.add(ethCableGroup)

  const ethPoints = [
    new THREE.Vector3(-1.78, -0.42, -0.46),
    new THREE.Vector3(-1.78, -0.44, -0.68),
    new THREE.Vector3(-1.52, -0.58, -0.82),
    new THREE.Vector3(-1.12, -0.64, -0.84),
    new THREE.Vector3(-0.74, -0.61, -0.78),
    new THREE.Vector3(-0.63, -0.595, -0.68),
    new THREE.Vector3(-0.63, -0.595, -0.58),
  ]

  const ethConduit = buildCurvedConduit({
    points: ethPoints,
    radius: 0.024,
    material: pal.skyBlue,
  })
  ethCableGroup.add(ethConduit)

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

  // -------------------------------------------------------------------------
  // 3A. LOWER CHASSIS BASE, RUBBER FEET & FRONT LED LIGHTBAR (Explodes -Y!)
  // -------------------------------------------------------------------------
  const baseChassisGroup = new THREE.Group()
  routerGroup.add(baseChassisGroup)

  const routerBase = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.18, 0.96), pal.darkInk)
  routerBase.position.y = -0.09
  attachInkOutline(routerBase, 18)
  baseChassisGroup.add(routerBase)

  for (const [fx, fz] of [[-0.54, -0.38], [0.54, -0.38], [-0.54, 0.38], [0.54, 0.38]]) {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.048, 0.022, 12), pal.slate)
    pad.position.set(fx, -0.19, fz)
    baseChassisGroup.add(pad)
  }

  for (let s = -5; s <= 5; s++) {
    const intake = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.08, 0.72), pal.slate)
    intake.position.set(s * 0.11, -0.09, 0)
    baseChassisGroup.add(intake)
  }

  // Front Status LED Lightbar (Internet, 2.4G, 5G, 6G, Mesh Link)
  const lightbarHousing = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.032, 0.022), pal.slate)
  lightbarHousing.position.set(0, -0.02, 0.485)
  attachInkOutline(lightbarHousing, 16)
  baseChassisGroup.add(lightbarHousing)

  for (let i = 0; i < 5; i++) {
    const statusLed = new THREE.Mesh(
      new THREE.CylinderGeometry(0.013, 0.013, 0.01, 10),
      i === 0 ? pal.sage : pal.iceBlue
    )
    statusLed.rotation.x = Math.PI / 2
    statusLed.position.set(-0.28 + i * 0.14, -0.02, 0.496)
    baseChassisGroup.add(statusLed)
  }

  tagPart(parts, "router-chassis", baseChassisGroup)
  parts.explodables.push({
    mesh: baseChassisGroup,
    basePos: baseChassisGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.56, 0),
  })

  // -------------------------------------------------------------------------
  // 3B. 6-LAYER MOTHERBOARD: QUAD-CORE SoC, DDR4, FLASH, 2.5G PHY, VRM & RADIO DIES
  // -------------------------------------------------------------------------
  const pcbGroup = new THREE.Group()
  routerGroup.add(pcbGroup)

  const pcb = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.038, 0.86), pal.teal)
  pcb.position.y = 0.03
  attachInkOutline(pcb, 18)
  pcbGroup.add(pcb)

  // Gold copper PCB ground bus strips & mounting holes
  for (const xStrip of [-0.55, 0.55]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.042, 0.80), pal.copper)
    strip.position.set(xStrip, 0.03, 0)
    pcbGroup.add(strip)
  }

  // Quad-Core 2.2 GHz ARM Network SoC Substrate + Silicon Die + Heatspreader
  const socSubstrate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.024, 0.32), pal.darkInk)
  socSubstrate.position.set(0, 0.06, -0.04)
  attachInkOutline(socSubstrate, 16)
  pcbGroup.add(socSubstrate)

  const socDie = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.018, 0.18), pal.silver)
  socDie.position.set(0, 0.078, -0.04)
  attachInkOutline(socDie, 16)
  pcbGroup.add(socDie)

  // 2× DDR4-3200 DRAM Memory Modules flanking the SoC
  for (const dx of [-0.26, 0.26]) {
    const dram = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.22), pal.darkInk)
    dram.position.set(dx, 0.06, -0.04)
    attachInkOutline(dram, 16)
    pcbGroup.add(dram)
  }

  // 256 MB SPI-NAND Firmware Flash IC + 2.5G Multi-Gig Ethernet PHY IC
  const nandFlash = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.09), pal.slate)
  nandFlash.position.set(0.38, 0.06, -0.24)
  attachInkOutline(nandFlash, 16)
  pcbGroup.add(nandFlash)

  const phyChip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.022, 0.14), pal.darkInk)
  phyChip.position.set(-0.28, 0.06, -0.28)
  attachInkOutline(phyChip, 16)
  pcbGroup.add(phyChip)

  // 4-Phase VRM Power Delivery Stage (Ferrite Chokes + Solid Polymer Capacitors)
  for (let v = 0; v < 4; v++) {
    const choke = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.042, 0.065), pal.slate)
    choke.position.set(-0.46, 0.07, -0.26 + v * 0.105)
    attachInkOutline(choke, 16)
    pcbGroup.add(choke)

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.055, 10), pal.silver)
    cap.position.set(-0.37, 0.075, -0.26 + v * 0.105)
    attachInkOutline(cap, 16)
    pcbGroup.add(cap)
  }

  // 3 Exposed Tri-Band Wi-Fi 6E Radio Transceiver Dies + FEM PA/LNA Chips (Revealed when Shield Cans Lift!)
  const rfCoords = [-0.38, 0, 0.38]
  const bandColors = [pal.skyBlue, pal.claudeOrange, pal.lavender]
  for (let rf = 0; rf < 3; rf++) {
    const radioIc = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.022, 0.12), bandColors[rf])
    radioIc.position.set(rfCoords[rf], 0.06, 0.24)
    attachInkOutline(radioIc, 16)
    pcbGroup.add(radioIc)

    for (const fx of [-0.08, 0.08]) {
      const femChip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.018, 0.045), pal.darkInk)
      femChip.position.set(rfCoords[rf] + fx, 0.058, 0.14)
      pcbGroup.add(femChip)
    }
  }

  tagPart(parts, "router-soc", pcbGroup)

  // -------------------------------------------------------------------------
  // 3C. 3× PERFORATED EMI RF SHIELD CANS + U.FL COAXIAL PIGTAILS (Explodes +Y/+Z!)
  // -------------------------------------------------------------------------
  const rfShieldGroup = new THREE.Group()
  routerGroup.add(rfShieldGroup)

  for (let rf = 0; rf < 3; rf++) {
    const can = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.068, 0.22), pal.amber)
    can.position.set(rfCoords[rf], 0.09, 0.24)
    attachInkOutline(can, 18)
    rfShieldGroup.add(can)

    for (let h = -1; h <= 1; h++) {
      for (let w = -1; w <= 1; w++) {
        const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.005, 8), pal.darkInk)
        dot.position.set(rfCoords[rf] + w * 0.06, 0.126, 0.24 + h * 0.06)
        rfShieldGroup.add(dot)
      }
    }
  }

  // U.FL Miniature Coaxial RF Pigtail Cables routing from RF Cans to Antenna Bases
  const antennaXs = [-0.52, -0.18, 0.18, 0.52]
  const pigtailStarts = [-0.38, -0.13, 0.13, 0.38]
  antennaXs.forEach((tx, idx) => {
    const pigtail = buildCurvedConduit({
      points: [
        new THREE.Vector3(pigtailStarts[idx], 0.10, 0.22),
        new THREE.Vector3((pigtailStarts[idx] + tx) / 2, 0.145, -0.06),
        new THREE.Vector3(tx, 0.185, -0.46),
      ],
      radius: 0.007,
      material: pal.copper,
    })
    rfShieldGroup.add(pigtail)
  })

  tagPart(parts, "rf-shield-cans", rfShieldGroup)
  parts.explodables.push({
    mesh: rfShieldGroup,
    basePos: rfShieldGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.42, 0.28),
  })

  // -------------------------------------------------------------------------
  // 3D. CNC EXTRUDED ALUMINUM SoC HEATSINK + COPPER HEATPIPE (Explodes +Y!)
  // -------------------------------------------------------------------------
  const heatsinkGroup = new THREE.Group()
  routerGroup.add(heatsinkGroup)

  const hsPlate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.026, 0.42), pal.silver)
  hsPlate.position.set(0, 0.102, -0.06)
  attachInkOutline(hsPlate, 18)
  heatsinkGroup.add(hsPlate)

  // Copper Heatpipe linking SoC center to 2.5G PHY & VRM zone
  const heatpipe = buildCurvedConduit({
    points: [
      new THREE.Vector3(-0.24, 0.11, -0.22),
      new THREE.Vector3(-0.10, 0.115, -0.06),
      new THREE.Vector3(0.18, 0.115, -0.04),
    ],
    radius: 0.016,
    material: pal.copper,
  })
  heatsinkGroup.add(heatpipe)

  // 12 CNC Aluminum Cooling Fins
  for (let finIdx = 0; finIdx < 12; finIdx++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.088, 0.016), pal.silver)
    fin.position.set(0, 0.156, -0.24 + finIdx * 0.033)
    attachInkOutline(fin, 16)
    heatsinkGroup.add(fin)
  }

  // 4 Brass Spring-Loaded Mounting Screws
  for (const [sx, sz] of [[-0.20, -0.24], [0.20, -0.24], [-0.20, 0.12], [0.20, 0.12]]) {
    const standoff = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.05, 8), pal.copper)
    standoff.position.set(sx, 0.10, sz)
    heatsinkGroup.add(standoff)
  }

  tagPart(parts, "soc-heatsink", heatsinkGroup)
  parts.explodables.push({
    mesh: heatsinkGroup,
    basePos: heatsinkGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.78, -0.06),
  })

  // -------------------------------------------------------------------------
  // 3E. REAR 5-PORT SWITCH BLOCK (2.5G WAN + 4× 1G LAN), USB 3.2 & DC 12V (Explodes -Z!)
  // -------------------------------------------------------------------------
  const rearIoGroup = new THREE.Group()
  routerGroup.add(rearIoGroup)

  const ioBackplate = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.16, 0.02), pal.darkInk)
  ioBackplate.position.set(0, -0.075, -0.475)
  attachInkOutline(ioBackplate, 16)
  rearIoGroup.add(ioBackplate)

  const rearPortXs = [-0.48, -0.28, -0.08, 0.12, 0.32]
  rearPortXs.forEach((x, index) => {
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.135, 0.075), pal.slate)
    housing.position.set(x, -0.075, -0.495)
    attachInkOutline(housing, 16)
    rearIoGroup.add(housing)

    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.082, 0.012), pal.darkInk)
    mouth.position.set(x, -0.075, -0.538)
    rearIoGroup.add(mouth)

    const colorKey = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.012, 0.006), index === 0 ? pal.skyBlue : pal.amber)
    colorKey.position.set(x, -0.114, -0.546)
    rearIoGroup.add(colorKey)

    for (let contact = 0; contact < 5; contact++) {
      const pin = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.004, 0.004), pal.silver)
      pin.position.set(x - 0.026 + contact * 0.013, -0.048, -0.545)
      rearIoGroup.add(pin)
    }

    const label = new THREE.Mesh(new THREE.BoxGeometry(index === 0 ? 0.10 : 0.065, 0.012, 0.006), index === 0 ? pal.skyBlue : pal.amber)
    label.position.set(x, 0.012, -0.538)
    rearIoGroup.add(label)
  })

  // USB 3.2 Gen1 Type-A Port + DC 12V Barrel Jack on Far Right of Rear I/O
  const usbShell = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.065, 0.075), pal.silver)
  usbShell.position.set(0.49, -0.045, -0.495)
  attachInkOutline(usbShell, 16)
  rearIoGroup.add(usbShell)

  const usbTongue = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.016, 0.04), pal.skyBlue)
  usbTongue.position.set(0.49, -0.045, -0.525)
  rearIoGroup.add(usbTongue)

  const routerDcJack = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.055, 12), pal.darkInk)
  routerDcJack.rotation.x = Math.PI / 2
  routerDcJack.position.set(0.49, -0.125, -0.50)
  attachInkOutline(routerDcJack, 16)
  rearIoGroup.add(routerDcJack)

  tagPart(parts, "rear-io-switch", rearIoGroup)
  parts.explodables.push({
    mesh: rearIoGroup,
    basePos: rearIoGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, -0.10, -0.62),
  })

  // -------------------------------------------------------------------------
  // 3F. FLUSH CLAMSHELL TOP ROUTER ENCLOSURE SHELL (Hides in Section, Explodes High +Y!)
  // -------------------------------------------------------------------------
  const topLid = new THREE.Group()

  const lidRoof = new THREE.Mesh(new THREE.BoxGeometry(1.30, 0.04, 0.98), pal.whiteShell)
  lidRoof.position.y = 0.215
  attachInkOutline(lidRoof, 18)
  topLid.add(lidRoof)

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

  for (let v = -4; v <= 4; v++) {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.018, 0.038), pal.slate)
    vent.position.set(0, 0.24, v * 0.088)
    topLid.add(vent)
  }

  routerGroup.add(topLid)
  parts.cutawayShells.push(topLid)
  tagPart(parts, "router-top-lid", topLid)

  parts.explodables.push({
    mesh: topLid,
    basePos: topLid.position.clone(),
    explodeDir: new THREE.Vector3(0, 1.38, 0),
  })

  // -------------------------------------------------------------------------
  // 3G. 4 HIGH-GAIN DUAL-BAND DIPOLE ANTENNAS ON REAR BRACKET BAR (Explodes +Y/-Z!)
  // -------------------------------------------------------------------------
  const antennaGroup = new THREE.Group()
  routerGroup.add(antennaGroup)

  const antBracketBar = new THREE.Mesh(new THREE.BoxGeometry(1.20, 0.06, 0.08), pal.slate)
  antBracketBar.position.set(0, 0.19, -0.50)
  attachInkOutline(antBracketBar, 18)
  antennaGroup.add(antBracketBar)

  const antConfigs: [number, number, number][] = antennaXs.map((x) => [x, -0.51, x < 0 ? 0.045 : -0.045])
  const antennaMasts: THREE.Group[] = []

  for (const [ax, az, tiltZ] of antConfigs) {
    const singleAntenna = new THREE.Group()
    singleAntenna.position.set(ax, 0.25, az)
    antennaGroup.add(singleAntenna)

    const smaBase = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.08, 14), pal.copper)
    attachInkOutline(smaBase, 18)
    singleAntenna.add(smaBase)

    const hingeKnuckle = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), pal.darkInk)
    hingeKnuckle.position.y = 0.065
    attachInkOutline(hingeKnuckle, 18)
    singleAntenna.add(hingeKnuckle)

    const mastGroup = new THREE.Group()
    mastGroup.position.set(0, 0.065, 0)
    mastGroup.rotation.z = tiltZ
    singleAntenna.add(mastGroup)
    antennaMasts.push(mastGroup)

    const paddle = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.05, 0.12), pal.darkInk)
    paddle.position.y = 0.54
    attachInkOutline(paddle, 18)
    mastGroup.add(paddle)

    const innerDipole = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.82, 0.03), pal.copper)
    innerDipole.position.y = 0.54
    mastGroup.add(innerDipole)

    const tipCap = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, 0.125), pal.sandyOrange)
    tipCap.position.y = 1.05
    attachInkOutline(tipCap, 18)
    mastGroup.add(tipCap)
  }

  tagPart(parts, "mimo-antennas", antennaGroup)

  parts.explodables.push({
    mesh: antennaGroup,
    basePos: antennaGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.88, -0.92),
  })

  // Physically fold inactive MIMO dipole antennas back when `mimoStreams` < 4!
  parts.inputUpdaters.push((inputs) => {
    const activeStreams = Math.round(inputs["mimoStreams"] ?? 4)
    antennaMasts.forEach((mast, idx) => {
      const active = idx < activeStreams
      mast.rotation.x = active ? 0 : -0.52
    })
  })
}
