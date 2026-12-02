import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import type { LigneClairePalette } from "@/lib/three/materials"
import { attachInkOutline, tagPart } from "@/lib/three/materials"
import { createFireSpriteTexture } from "@/lib/three/components/failure-vfx"

/**
 * Pocket Lighter Flint Striker Assembly (16-Tooth Knurled Wheel on Flush Fork Brackets,
 * Brass Flint Tube, 10-Coil Helical Flint Spring, Ferrocerium Flint Rod)
 * + Curved Wrap-Around Stainless Windguard Chimney Seated Flush on Top Collar + Sprite Flame
 */
export function buildLighterFlintAndHood(
  root: THREE.Group,
  parts: MovingPartsState,
  pal: LigneClairePalette
) {
  // 1. FLINT STRIKER WHEEL + FLUSH FORK BRACKETS + HELICAL FLINT SPRING (x = +0.12)
  const flintGroup = new THREE.Group()
  flintGroup.position.set(0.12, 0.20, 0)
  root.add(flintGroup)

  // Vertical Brass Flint Guide Tube extending down into tank
  const flintTube = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 1.38, 14), pal.amber)
  flintTube.position.y = -0.44
  attachInkOutline(flintTube, 18)
  flintGroup.add(flintTube)

  // 10-Coil Helical Steel Flint Compression Spring inside tube
  for (let c = 0; c < 10; c++) {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.009, 6, 12), pal.steel)
    coil.rotation.x = Math.PI / 2
    coil.position.y = -0.98 + c * 0.085
    flintGroup.add(coil)
  }

  // Dark Ferrocerium Flint Rod Pressed Directly Against the Striker Wheel
  const flintRod = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.24, 10), pal.darkInk)
  flintRod.position.y = 0.24
  attachInkOutline(flintRod, 16)
  flintGroup.add(flintRod)

  // Twin Flush Fork Brackets Anchored Directly Into Top Collar (y=0.00 -> y=0.46)
  for (const zFork of [-0.145, 0.145]) {
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.03), pal.silver)
    bracket.position.set(0, 0.24, zFork)
    attachInkOutline(bracket, 18)
    flintGroup.add(bracket)
  }
  const axlePin = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.34, 12), pal.darkInk)
  axlePin.rotation.x = Math.PI / 2
  axlePin.position.y = 0.44
  flintGroup.add(axlePin)

  // 16-Tooth Knurled Steel Spark Striker Wheel (Rotates around Z!)
  const wheelGroup = new THREE.Group()
  wheelGroup.position.y = 0.44
  flintGroup.add(wheelGroup)
  parts.rotorsZ.push(wheelGroup)

  const wheelCore = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.16, 22), pal.steel)
  wheelCore.rotation.x = Math.PI / 2
  attachInkOutline(wheelCore, 20)
  wheelGroup.add(wheelCore)

  for (let t = 0; t < 16; t++) {
    const a = (t / 16) * Math.PI * 2
    const knurl = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.042, 0.15), pal.darkInk)
    knurl.position.set(Math.cos(a) * 0.19, Math.sin(a) * 0.19, 0)
    knurl.rotation.z = a
    wheelGroup.add(knurl)
  }

  for (const zFlange of [-0.11, 0.11]) {
    const cheek = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.022, 20), pal.silver)
    cheek.rotation.x = Math.PI / 2
    cheek.position.set(0, 0.44, zFlange)
    attachInkOutline(cheek, 18)
    flintGroup.add(cheek)
  }
  tagPart(parts, "flint-striker", flintGroup)

  parts.explodables.push({
    mesh: flintGroup,
    basePos: flintGroup.position.clone(),
    explodeDir: new THREE.Vector3(0.95, 0.32, 0.35),
  })

  // 2. CURVED WRAP-AROUND STAINLESS WINDGUARD CHIMNEY (100% Closed in Solid; opens in Section!)
  const hoodGroup = new THREE.Group()
  hoodGroup.position.set(-0.24, 0.20, 0)
  root.add(hoodGroup)

  // Fixed Rear-Left Curved Shell (from -Z around to -X: theta = PI to 1.5*PI) + Back Cheek
  const curvedRear = new THREE.Mesh(
    new THREE.CylinderGeometry(0.265, 0.265, 0.56, 20, 1, true, Math.PI, Math.PI * 0.5),
    pal.silver
  )
  curvedRear.position.y = 0.28
  attachInkOutline(curvedRear, 22)
  hoodGroup.add(curvedRear)

  const backCheek = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.56, 0.024), pal.silver)
  backCheek.position.set(0.13, 0.28, -0.253)
  attachInkOutline(backCheek, 18)
  hoodGroup.add(backCheek)

  // Removable Front Windguard Shield (Front-Left Curve + Front Cheek — 100% closed in Solid!)
  const frontShield = new THREE.Group()
  const curvedFront = new THREE.Mesh(
    new THREE.CylinderGeometry(0.265, 0.265, 0.56, 20, 1, true, Math.PI * 1.5, Math.PI * 0.5),
    pal.silver
  )
  curvedFront.position.y = 0.28
  attachInkOutline(curvedFront, 22)
  frontShield.add(curvedFront)

  const frontCheek = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.56, 0.024), pal.silver)
  frontCheek.position.set(0.13, 0.28, 0.253)
  attachInkOutline(frontCheek, 18)
  frontShield.add(frontCheek)

  hoodGroup.add(frontShield)
  parts.cutawayShells.push(frontShield)

  // Stamped Top Windguard Deck with Central Flame Orifice & Polished Rim Collar
  const topDeck = new THREE.Mesh(new THREE.RingGeometry(0.145, 0.265, 24), pal.silver)
  topDeck.rotation.x = -Math.PI / 2
  topDeck.position.y = 0.56
  attachInkOutline(topDeck, 20)
  hoodGroup.add(topDeck)

  const topRim = new THREE.Mesh(new THREE.TorusGeometry(0.265, 0.016, 8, 24), pal.whiteShell)
  topRim.rotation.x = Math.PI / 2
  topRim.position.y = 0.56
  hoodGroup.add(topRim)

  // Side Air-Intake Vents seated flush along the curved -X left nose of the windguard
  for (const theta of [Math.PI * 1.28, Math.PI * 1.5, Math.PI * 1.72]) {
    for (const yVent of [0.22, 0.38]) {
      const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.032, 10), pal.darkInk)
      vent.rotation.x = Math.PI / 2
      vent.rotation.z = -theta
      vent.position.set(Math.sin(theta) * 0.265, yVent, Math.cos(theta) * 0.265)
      if (theta > Math.PI * 1.5) frontShield.add(vent)
      else hoodGroup.add(vent)
    }
  }
  tagPart(parts, "windguard-hood", hoodGroup)

  parts.explodables.push({
    mesh: hoodGroup,
    basePos: hoodGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 1.05, 0),
  })

  // 3. REALISTIC GLOWING ADDITIVE SPRITE JET FLAME (Hides automatically in Exploded view!)
  const fireTex = createFireSpriteTexture()
  const flameLayers: { y: number; sx: number; sy: number; color: number; opacity: number }[] = [
    { y: 0.86, sx: 0.22, sy: 0.30, color: 0x38bdf8, opacity: 0.92 },
    { y: 1.04, sx: 0.40, sy: 0.68, color: 0xffb347, opacity: 0.94 },
    { y: 1.14, sx: 0.34, sy: 0.82, color: 0xff6b2b, opacity: 0.82 },
    { y: 0.98, sx: 0.20, sy: 0.42, color: 0xfffbeb, opacity: 0.96 },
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
    sprite.position.set(-0.24, fl.y, 0)
    sprite.scale.set(fl.sx, fl.sy, 1)
    sprite.userData = { baseX: -0.24, baseY: fl.y, baseScaleX: fl.sx, baseScaleY: fl.sy, baseScaleZ: 1 }
    sprite.raycast = () => {}
    root.add(sprite)
    parts.flameRings.push(sprite)
  }
}
