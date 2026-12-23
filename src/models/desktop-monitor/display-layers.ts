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
    explodeDir: new THREE.Vector3(0, 0, 0.62),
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
    explodeDir: new THREE.Vector3(0, 0, 1.28),
  })

  // 4. FRONT ANTI-GLARE POLARIZER GLASS & ULTRA-THIN BEZEL FRAME (z = +0.085)
  const bezelGroup = new THREE.Group()
  bezelGroup.position.set(0, yCenter, 0.085)
  root.add(bezelGroup)

  const frontGlassMat = new THREE.MeshLambertMaterial({
    color: 0x1a202c,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
  })
  parts.materials.push(frontGlassMat)
  const polarizerGlass = new THREE.Mesh(new THREE.BoxGeometry(3.12, 1.78, 0.016), frontGlassMat)
  bezelGroup.add(polarizerGlass)
  parts.cutawayShells.push(polarizerGlass)

  // Live Rendered 4K Display CanvasTexture (2× supersampled + 16× anisotropic filtering!)
  const logicalW = 512
  const logicalH = 288
  const canvas = document.createElement("canvas")
  canvas.width = logicalW * 2
  canvas.height = logicalH * 2
  const ctx2d = canvas.getContext("2d")
  if (ctx2d) ctx2d.scale(2, 2)
  const screenTex = new THREE.CanvasTexture(canvas)
  screenTex.colorSpace = THREE.SRGBColorSpace
  screenTex.anisotropy = 16
  screenTex.generateMipmaps = true
  screenTex.minFilter = THREE.LinearMipmapLinearFilter
  screenTex.magFilter = THREE.LinearFilter
  const screenMat = new THREE.MeshBasicMaterial({
    map: screenTex,
    transparent: true,
    opacity: 0.96,
    side: THREE.FrontSide,
  })
  parts.materials.push(screenMat)
  const liveScreen = new THREE.Mesh(new THREE.PlaneGeometry(3.08, 1.74), screenMat)
  liveScreen.position.z = 0.012
  bezelGroup.add(liveScreen)

  let lastDrawTime = -1
  parts.inputUpdaters.push((inputs, { elapsed, isBroken }) => {
    if (!ctx2d) return
    // Throttle canvas repaint to ~30 fps for crisp motion without overhead
    if (lastDrawTime >= 0 && Math.abs(elapsed - lastDrawTime) < 0.033) return
    lastDrawTime = elapsed

    const bright = inputs["brightness"] ?? 75
    const hz = inputs["refreshHz"] ?? 144
    const bpc = inputs["colorDepth"] ?? 10
    const od = inputs["overdrive"] ?? 2
    const nits = Math.round(60 + bright * 4.4)
    const lum = Math.max(0.14, bright / 100)

    const w = logicalW
    const h = logicalH
    ctx2d.clearRect(0, 0, w, h)

    if (isBroken) {
      ctx2d.fillStyle = "#090d16"
      ctx2d.fillRect(0, 0, w, h)
      ctx2d.fillStyle = "#ef4444"
      ctx2d.font = "bold 20px monospace"
      ctx2d.textAlign = "center"
      ctx2d.fillText("NO SIGNAL · BACKLIGHT / PSU FAULT", w / 2, h / 2)
      screenTex.needsUpdate = true
      return
    }

    // 1. Background scaled by LED Backlight brightness
    ctx2d.fillStyle = "#0f172a"
    ctx2d.fillRect(0, 0, w, h)

    // 2. Color Depth Banding vs. Smooth HDR Gradient Band (8-bit shows distinct bands, 12-bit is silky smooth!)
    const steps = bpc <= 8 ? 9 : bpc <= 10 ? 22 : 120
    const gradY = 58
    const gradH = 92
    const segW = (w - 48) / steps
    for (let i = 0; i < steps; i++) {
      const t = i / Math.max(1, steps - 1)
      const r = Math.round((25 + 220 * Math.sin(t * Math.PI * 0.9)) * lum)
      const g = Math.round((65 + 175 * Math.sin((t + 0.32) * Math.PI * 0.85)) * lum)
      const b = Math.round((130 + 125 * (1 - t * 0.6)) * lum)
      ctx2d.fillStyle = `rgb(${r},${g},${b})`
      ctx2d.fillRect(24 + i * segW, gradY, Math.ceil(segW) + 1, gradH)
    }

    // 3. Motion-Test Sweep Bar (speed scales with Refresh Hz; ghosting trail shrinks with Overdrive 0..3!)
    const trackY = 176
    const trackH = 54
    ctx2d.fillStyle = `rgba(30,41,59,${0.9})`
    ctx2d.fillRect(24, trackY, w - 48, trackH)

    const speed = 0.45 + (hz / 240) * 1.35
    const pos = ((elapsed * speed) % 1) * (w - 96) + 32
    const ghostCount = Math.max(0, 5 - od * 2)
    for (let g = ghostCount; g >= 1; g--) {
      const alpha = (0.34 / (g + 0.4)) * lum
      ctx2d.fillStyle = `rgba(236, 139, 83, ${alpha.toFixed(2)})`
      ctx2d.fillRect(Math.max(24, pos - g * 16), trackY + 8, 36, trackH - 16)
    }
    ctx2d.fillStyle = `rgb(${Math.round(236 * lum)}, ${Math.round(139 * lum)}, ${Math.round(83 * lum)})`
    ctx2d.fillRect(pos, trackY + 6, 38, trackH - 12)

    // 4. Live On-Screen Telemetry Header & Footer
    ctx2d.fillStyle = `rgba(248,250,252,${(0.35 + lum * 0.65).toFixed(2)})`
    ctx2d.font = "bold 16px monospace"
    ctx2d.textAlign = "left"
    ctx2d.fillText(`4K UHD · ${hz} Hz · ${bpc}-BIT COLOR`, 24, 36)
    ctx2d.textAlign = "right"
    ctx2d.fillStyle = `rgba(236,139,83,${(0.4 + lum * 0.6).toFixed(2)})`
    ctx2d.fillText(`${nits} NITS (${bright}%)`, w - 24, 36)

    ctx2d.textAlign = "left"
    ctx2d.font = "13px monospace"
    ctx2d.fillStyle = `rgba(148,163,184,${(0.4 + lum * 0.6).toFixed(2)})`
    ctx2d.fillText(`COLOR GRADIENT: ${bpc <= 8 ? "8-BIT BANDING" : bpc <= 10 ? "10-BIT WIDE GAMUT" : "12-BIT HDR SMOOTH"}`, 24, 166)
    ctx2d.fillText(`OVERDRIVE LV.${od}: ${od === 0 ? "HEAVY GHOSTING" : od === 3 ? "ZERO BLUR (0.9 ms)" : "BALANCED GtG"}`, 24, 256)

    // Brightness dimmer scrim
    if (lum < 0.98) {
      ctx2d.fillStyle = `rgba(0,0,0,${((1 - lum) * 0.72).toFixed(2)})`
      ctx2d.fillRect(0, 0, w, h)
    }

    screenTex.needsUpdate = true
  })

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
    explodeDir: new THREE.Vector3(0, 0, 1.92),
  })
}
