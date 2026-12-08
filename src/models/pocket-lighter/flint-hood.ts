import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { createFireSpriteTexture } from "@/lib/three/components/failure-vfx"

/**
 * Pocket Lighter Flint Striker Assembly (16-Tooth Knurled Wheel, Brass Flint Tube,
 * 10-Coil Helical Flint Spring, Ferrocerium Flint Rod) + Perforated Windguard Chimney & Flame
 */
export function buildLighterFlintAndHood(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. FLINT STRIKER WHEEL + HELICAL FLINT SPRING + FERROCERIUM FLINT ROD (x = +0.20)
  const flintGroup = new THREE.Group()
  flintGroup.position.set(0.20, 0.16, 0)
  root.add(flintGroup)

  // Vertical Brass Flint Guide Tube extending down into tank
  const flintTube = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 1.38, 14), pal.amber)
  flintTube.position.y = -0.36
  attachInkOutline(flintTube, 18)
  flintGroup.add(flintTube)

  // 10-Coil Helical Steel Flint Compression Spring inside tube
  for (let c = 0; c < 10; c++) {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.010, 6, 12), pal.steel)
    coil.rotation.x = Math.PI / 2
    coil.position.y = -0.92 + c * 0.085
    flintGroup.add(coil)
  }

  // Dark Ferrocerium Flint Rod Pressed Against the Striker Wheel
  const flintRod = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.24, 10), pal.darkInk)
  flintRod.position.y = 0.28
  attachInkOutline(flintRod, 16)
  flintGroup.add(flintRod)

  // 16-Tooth Knurled Steel Spark Striker Wheel (Rotates around Z!)
  const wheelGroup = new THREE.Group()
  wheelGroup.position.y = 0.56
  flintGroup.add(wheelGroup)
  parts.rotorsZ.push(wheelGroup)

  const wheelCore = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.18, 22), pal.steel)
  wheelCore.rotation.x = Math.PI / 2
  attachInkOutline(wheelCore, 20)
  wheelGroup.add(wheelCore)

  for (let t = 0; t < 16; t++) {
    const a = (t / 16) * Math.PI * 2
    const knurl = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.045, 0.17), pal.darkInk)
    knurl.position.set(Math.cos(a) * 0.20, Math.sin(a) * 0.20, 0)
    knurl.rotation.z = a
    wheelGroup.add(knurl)
  }

  // Twin Side Thumb-Guard Cheek Flanges
  for (const zFlange of [-0.14, 0.14]) {
    const cheek = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.025, 20), pal.silver)
    cheek.rotation.x = Math.PI / 2
    cheek.position.set(0, 0.56, zFlange)
    attachInkOutline(cheek, 18)
    flintGroup.add(cheek)
  }
  tagPart(parts, "flint-striker", flintGroup)

  parts.explodables.push({
    mesh: flintGroup,
    basePos: flintGroup.position.clone(),
    explodeDir: new THREE.Vector3(0.95, 0.32, 0.35),
  })

  // 2. PERFORATED STAINLESS STEEL WINDGUARD CHIMNEY (Complete in Solid; opens in Section!)
  const hoodGroup = new THREE.Group()
  hoodGroup.position.set(-0.22, 0.58, 0)
  root.add(hoodGroup)

  const rearHood = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 0.035), pal.silver)
  rearHood.position.z = -0.25
  attachInkOutline(rearHood, 18)
  hoodGroup.add(rearHood)

  const leftHood = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.62, 0.52), pal.silver)
  leftHood.position.x = -0.27
  attachInkOutline(leftHood, 18)
  hoodGroup.add(leftHood)

  // Stamped Air-Intake Vent Holes on Windguard Chimney
  for (let r = 0; r < 3; r++) {
    for (let c = -1; c <= 1; c++) {
      const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.05, 10), pal.darkInk)
      vent.rotation.z = Math.PI / 2
      vent.position.set(-0.27, -0.14 + r * 0.14, c * 0.12)
      hoodGroup.add(vent)
    }
  }

  const frontHood = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.62, 0.035), pal.silver)
  frontHood.position.z = 0.25
  attachInkOutline(frontHood, 18)
  hoodGroup.add(frontHood)
  parts.cutawayShells.push(frontHood)
  tagPart(parts, "windguard-hood", hoodGroup)

  parts.explodables.push({
    mesh: hoodGroup,
    basePos: hoodGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 1.05, 0),
  })

  // 3. REALISTIC GLOWING ADDITIVE SPRITE JET FLAME (Hides automatically in Exploded view!)
  const fireTex = createFireSpriteTexture()
  const flameLayers: { y: number; sx: number; sy: number; color: number; opacity: number }[] = [
    { y: 1.04, sx: 0.24, sy: 0.34, color: 0x38bdf8, opacity: 0.92 }, // Inner hot blue base
    { y: 1.24, sx: 0.42, sy: 0.72, color: 0xffb347, opacity: 0.94 }, // Main luminous amber tongue
    { y: 1.34, sx: 0.36, sy: 0.86, color: 0xff6b2b, opacity: 0.82 }, // Flickering outer orange tip
    { y: 1.18, sx: 0.22, sy: 0.46, color: 0xfffbeb, opacity: 0.96 }, // Incandescent white-hot core
  ]
  for (const fl of flameLayers) {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: fireTex,
        color: fl.color,
        transparent: true,
        opacity: fl.opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
    sprite.position.set(-0.22, fl.y, 0)
    sprite.scale.set(fl.sx, fl.sy, 1)
    sprite.userData = { baseScaleX: fl.sx, baseScaleY: fl.sy, baseScaleZ: 1 }
    sprite.raycast = () => {}
    root.add(sprite)
    parts.flameRings.push(sprite)
  }
}
