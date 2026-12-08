import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * Flush-Laminated 6-Layer 4K IPS / LED Optical Display Stack (z in [-0.04, +0.10] in Solid!):
 *   1. Aluminum Reflector & 24 Edge-Lit LED Emitters on Heat-Spreader Bars (z = -0.03)
 *   2. PMMA Light Guide Plate (LGP) & Micro-Prism BEF Film (z = +0.005)
 *   3. TFT Liquid Crystal Glass & 48 RGB Sub-Pixel Triad Bars (z = +0.04)
 *   4. Front Anti-Glare Polarizer Glass & Ultra-Thin Bezel Frame (z = +0.085)
 * Explodes generously along +Z with zero collisions!
 */
export function buildMonitorDisplayLayers(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  const yCenter = 0.28

  // 1. REAR BACKLIGHT REFLECTOR + 24 EDGE-LIT LED EMITTERS ON COPPER HEAT BARS (z = -0.03)
  const backlightGroup = new THREE.Group()
  backlightGroup.position.set(0, yCenter, -0.03)
  root.add(backlightGroup)

  const reflector = new THREE.Mesh(new THREE.BoxGeometry(3.16, 1.82, 0.022), pal.whiteShell)
  attachInkOutline(reflector, 18)
  backlightGroup.add(reflector)

  for (const yBar of [-0.85, 0.85]) {
    const heatBar = new THREE.Mesh(new THREE.BoxGeometry(3.06, 0.07, 0.018), pal.copper)
    heatBar.position.set(0, yBar, 0.016)
    backlightGroup.add(heatBar)
    for (let i = 0; i < 12; i++) {
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.042, 0.024), pal.sandyOrange)
      led.position.set(-1.32 + i * 0.24, yBar, 0.024)
      backlightGroup.add(led)
    }
  }
  tagPart(parts, "led-backlight", backlightGroup)

  // 2. PMMA LIGHT GUIDE PLATE (LGP) & PRISM DIFFUSER FILM (z = +0.005)
  const lgpGroup = new THREE.Group()
  lgpGroup.position.set(0, yCenter, 0.005)
  root.add(lgpGroup)

  const lgpMat = new THREE.MeshLambertMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide,
  })
  parts.materials.push(lgpMat)
  const lgpSheet = new THREE.Mesh(new THREE.BoxGeometry(3.12, 1.78, 0.018), lgpMat)
  attachInkOutline(lgpSheet, 18)
  lgpGroup.add(lgpSheet)
  tagPart(parts, "lgp-diffuser", lgpGroup)

  parts.explodables.push({
    mesh: lgpGroup,
    basePos: lgpGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, 0.52),
  })

  // 3. TFT LIQUID CRYSTAL & 48 RGB SUB-PIXEL COLOR FILTER MATRIX (z = +0.04)
  const rgbGroup = new THREE.Group()
  rgbGroup.position.set(0, yCenter, 0.04)
  root.add(rgbGroup)

  const glassMat = new THREE.MeshLambertMaterial({
    color: 0x1e293b,
    transparent: true,
    opacity: 0.44,
    side: THREE.DoubleSide,
  })
  parts.materials.push(glassMat)
  const tftPlate = new THREE.Mesh(new THREE.BoxGeometry(3.12, 1.78, 0.016), glassMat)
  attachInkOutline(tftPlate, 18)
  rgbGroup.add(tftPlate)

  // 48 Crisp Red / Green / Blue Sub-Pixel Triad Bars (4 rows × 12 columns)
  const subColors = [pal.terracotta, pal.sage, pal.skyBlue]
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 12; col++) {
      const sub = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.30, 0.012), subColors[col % 3])
      sub.position.set(-1.32 + col * 0.24, -0.54 + row * 0.36, 0.012)
      rgbGroup.add(sub)
      if (row === 1 && col < 6) parts.algoNodes.push({ mesh: sub, idx: col })
    }
  }
  tagPart(parts, "rgb-liquid-crystal", rgbGroup)

  parts.explodables.push({
    mesh: rgbGroup,
    basePos: rgbGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, 1.05),
  })

  // 4. FRONT ANTI-GLARE POLARIZER GLASS & ULTRA-THIN BEZEL FRAME (z = +0.085)
  const bezelGroup = new THREE.Group()
  bezelGroup.position.set(0, yCenter, 0.085)
  root.add(bezelGroup)

  const frontGlassMat = new THREE.MeshLambertMaterial({
    color: 0x1a202c,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  })
  parts.materials.push(frontGlassMat)
  const polarizerGlass = new THREE.Mesh(new THREE.BoxGeometry(3.12, 1.78, 0.016), frontGlassMat)
  bezelGroup.add(polarizerGlass)
  parts.cutawayShells.push(polarizerGlass)

  const topBar = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.07, 0.055), pal.darkInk)
  topBar.position.y = 0.925
  attachInkOutline(topBar, 18)
  bezelGroup.add(topBar)

  const botChin = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.11, 0.055), pal.darkInk)
  botChin.position.y = -0.935
  attachInkOutline(botChin, 18)
  bezelGroup.add(botChin)

  for (const xSide of [-1.605, 1.605]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.92, 0.055), pal.darkInk)
    rail.position.x = xSide
    attachInkOutline(rail, 18)
    bezelGroup.add(rail)
  }

  const powerLed = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.022, 0.018), pal.sandyOrange)
  powerLed.position.set(1.25, -0.935, 0.032)
  bezelGroup.add(powerLed)

  tagPart(parts, "front-polarizer", bezelGroup)
  parts.explodables.push({
    mesh: bezelGroup,
    basePos: bezelGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, 1.58),
  })
}
