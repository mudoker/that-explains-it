import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"

/**
 * 6-Layer Explodable 4K IPS / LED Optical Display Stack:
 *   1. Backlight Reflector + 24 Individual LED Emitters
 *   2. PMMA Light Guide Plate (LGP) + Diffusion Grid
 *   3. Dual Prism Brightness Enhancement Film (BEF)
 *   4. TFT Liquid Crystal Glass Substrate
 *   5. RGB Color Filter Sub-Pixel Matrix (36 Red / Green / Blue Sub-Pixel Bars!)
 *   6. Front Anti-Glare Polarizer Glass & Ultra-Thin Bezel Frame
 */
export function buildMonitorDisplayLayers(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  const yCenter = 0.28

  // 1. REAR BACKLIGHT FRAME + 24 INDIVIDUAL GLOWING EDGE-LIT LED EMITTERS (z = -0.05)
  const backlightGroup = new THREE.Group()
  backlightGroup.position.set(0, yCenter, -0.05)
  root.add(backlightGroup)

  const reflector = new THREE.Mesh(new THREE.BoxGeometry(3.16, 1.82, 0.03), pal.whiteShell)
  attachInkOutline(reflector, 18)
  backlightGroup.add(reflector)

  // Bottom & Top Edge-Lit LED Array Strips (24 individual bright LED emitters)
  for (let i = 0; i < 12; i++) {
    const xLed = -1.32 + i * 0.24
    for (const yLed of [-0.84, 0.84]) {
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.045, 0.04), pal.sandyOrange)
      led.position.set(xLed, yLed, 0.02)
      backlightGroup.add(led)
    }
  }
  tagPart(parts, "led-backlight", backlightGroup)

  // 2. PMMA LIGHT GUIDE PLATE (LGP) & PRISM DIFFUSER FILM (z = +0.02)
  const lgpGroup = new THREE.Group()
  lgpGroup.position.set(0, yCenter, 0.02)
  root.add(lgpGroup)

  const lgpMat = new THREE.MeshLambertMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide,
  })
  parts.materials.push(lgpMat)
  const lgpSheet = new THREE.Mesh(new THREE.BoxGeometry(3.12, 1.78, 0.022), lgpMat)
  attachInkOutline(lgpSheet, 18)
  lgpGroup.add(lgpSheet)
  tagPart(parts, "lgp-diffuser", lgpGroup)

  parts.explodables.push({
    mesh: lgpGroup,
    basePos: lgpGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, 0.45),
  })

  // 3. TFT LIQUID CRYSTAL & RGB SUB-PIXEL COLOR FILTER MATRIX (z = +0.08)
  const rgbGroup = new THREE.Group()
  rgbGroup.position.set(0, yCenter, 0.08)
  root.add(rgbGroup)

  const glassMat = new THREE.MeshLambertMaterial({
    color: 0x1e293b,
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
  })
  parts.materials.push(glassMat)
  const tftPlate = new THREE.Mesh(new THREE.BoxGeometry(3.12, 1.78, 0.02), glassMat)
  attachInkOutline(tftPlate, 18)
  rgbGroup.add(tftPlate)

  // 36 Crisp Red / Green / Blue Sub-Pixel Triad Bars (4 rows × 9 sub-pixels)
  const subColors = [pal.terracotta, pal.sage, pal.skyBlue]
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 9; col++) {
      const sub = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.30, 0.014), subColors[col % 3])
      sub.position.set(-1.12 + col * 0.28, -0.54 + row * 0.36, 0.015)
      rgbGroup.add(sub)
      if (row === 1 && col < 6) parts.algoNodes.push({ mesh: sub, idx: col })
    }
  }
  tagPart(parts, "rgb-liquid-crystal", rgbGroup)

  parts.explodables.push({
    mesh: rgbGroup,
    basePos: rgbGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, 0.98),
  })

  // 4. FRONT ANTI-GLARE POLARIZER GLASS & ULTRA-THIN BEZEL FRAME (z = +0.14)
  const bezelGroup = new THREE.Group()
  bezelGroup.position.set(0, yCenter, 0.14)
  root.add(bezelGroup)

  const frontGlassMat = new THREE.MeshLambertMaterial({
    color: 0x1a202c,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  })
  parts.materials.push(frontGlassMat)
  const polarizerGlass = new THREE.Mesh(new THREE.BoxGeometry(3.10, 1.76, 0.018), frontGlassMat)
  bezelGroup.add(polarizerGlass)
  parts.cutawayShells.push(polarizerGlass)

  // 4 Perimeter Ultra-Thin Matte Bezel Rails + Bottom Chin Status LED
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.07, 0.07), pal.darkInk)
  topBar.position.y = 0.92
  attachInkOutline(topBar, 18)
  bezelGroup.add(topBar)

  const botChin = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.12, 0.07), pal.darkInk)
  botChin.position.y = -0.94
  attachInkOutline(botChin, 18)
  bezelGroup.add(botChin)

  for (const xSide of [-1.60, 1.60]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.92, 0.07), pal.darkInk)
    rail.position.x = xSide
    attachInkOutline(rail, 18)
    bezelGroup.add(rail)
  }

  const powerLed = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.025, 0.02), pal.sandyOrange)
  powerLed.position.set(1.25, -0.94, 0.04)
  bezelGroup.add(powerLed)

  tagPart(parts, "front-polarizer", bezelGroup)
  parts.explodables.push({
    mesh: bezelGroup,
    basePos: bezelGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0, 1.52),
  })
}
