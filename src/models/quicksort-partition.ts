import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { attachInkOutline, createLigneClairePalette, tagPart } from "@/lib/three/materials"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"

const BAR_HEIGHTS = [0.65, 1.35, 0.42, 1.55, 0.88, 1.15, 0.52, 1.48, 0.96, 1.24, 0.74, 1.05]

/**
 * QuickSort Divide & Conquer Mechanical Workbench (Strict Z-Layer Separation, Zero Clipping!):
 * y = -0.75 : Machined Base Sorting Plinth
 * z =  0.00 : 12 Calibrated Alloy Element Bars strictly resting on plinth top (y = -0.62)
 * z = +0.44 : Front Dual Sliding Caliper Guide Rail (Left i & Right j pointers)
 * y = +1.30 : Overhead Sandy-Orange Pivot Gantry Frame
 * x = +2.35 : Side Recursion Call-Stack Tower
 */
export function buildQuickSortModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const root = new THREE.Group()
  scene.add(root)

  // --- 1. MACHINED BASE PLINTH + END BRACKETS & SCALE TICKS (y in [-0.84, -0.62]) ---
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.38, 0.22, 1.26), pal.cream)
  plinth.position.set(0, -0.73, 0)
  attachInkOutline(plinth, 20)
  root.add(plinth)

  for (const xEnd of [-2.06, 2.06]) {
    const railBlock = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.28, 0.14), pal.slate)
    railBlock.position.set(xEnd, -0.52, 0.44)
    attachInkOutline(railBlock, 18)
    root.add(railBlock)
  }

  // --- 2. 12 CALIBRATED ELEMENT BARS (Base sits flush on y = -0.62) ---
  const spacing = 0.31
  const startX = -((BAR_HEIGHTS.length - 1) * spacing) / 2
  BAR_HEIGHTS.forEach((h, idx) => {
    const isPivot = idx === 5
    const barMat = isPivot ? pal.sandyOrange : idx % 2 === 0 ? pal.skyBlue : pal.lavender
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.22, h, 0.22), barMat)
    bar.position.set(startX + idx * spacing, -0.62 + h / 2, 0)
    attachInkOutline(bar, 18)
    root.add(bar)
    parts.algoBars.push({ mesh: bar, baseH: h, idx })
    tagPart(parts, "array-bars", bar)
  })

  // --- 3. OVERHEAD PIVOT CLAMP GANTRY (Strictly clear above tallest bar at y = +1.28) ---
  const gantryGroup = new THREE.Group()
  root.add(gantryGroup)
  for (const xCol of [-2.02, 2.02]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.92, 0.18), pal.slate)
    col.position.set(xCol, 0.34, -0.35)
    attachInkOutline(col, 18)
    gantryGroup.add(col)
  }
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(4.18, 0.14, 0.22), pal.slate)
  topBeam.position.set(0, 1.28, -0.35)
  attachInkOutline(topBeam, 18)
  gantryGroup.add(topBeam)

  const pivotClamp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.42), pal.sandyOrange)
  pivotClamp.position.set(startX + 5 * spacing, 1.18, -0.14)
  attachInkOutline(pivotClamp, 18)
  gantryGroup.add(pivotClamp)
  parts.algoPointers.push({ mesh: pivotClamp, baseX: pivotClamp.position.x, role: "pivot" })
  tagPart(parts, "pivot-crane", gantryGroup)

  parts.explodables.push({
    mesh: gantryGroup,
    basePos: gantryGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.65, -0.45),
  })

  // --- 4. FRONT DUAL SLIDING CALIPER RAIL (Disjoint Front Plane z = +0.44) ---
  const frontRail = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 4.1, 12), pal.silver)
  frontRail.rotation.z = Math.PI / 2
  frontRail.position.set(0, -0.42, 0.44)
  attachInkOutline(frontRail, 18)
  root.add(frontRail)

  const leftCaliper = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 4), pal.teal)
  leftCaliper.position.set(startX + 2 * spacing, -0.26, 0.44)
  attachInkOutline(leftCaliper, 18)
  root.add(leftCaliper)
  parts.algoPointers.push({ mesh: leftCaliper, baseX: leftCaliper.position.x, role: "left" })
  tagPart(parts, "caliper-pointers", leftCaliper)

  const rightCaliper = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 4), pal.terracotta)
  rightCaliper.position.set(startX + 9 * spacing, -0.26, 0.44)
  attachInkOutline(rightCaliper, 18)
  root.add(rightCaliper)
  parts.algoPointers.push({ mesh: rightCaliper, baseX: rightCaliper.position.x, role: "right" })
  tagPart(parts, "caliper-pointers", rightCaliper)

  // --- 5. SIDE RECURSION CALL-STACK TOWER + DUAL GUIDE RODS (x = +2.55, Zero Overlap!) ---
  const stackGroup = new THREE.Group()
  stackGroup.position.set(2.55, -0.62, 0)
  root.add(stackGroup)

  for (const zRod of [-0.22, 0.22]) {
    const guideRod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.05, 8), pal.steel)
    guideRod.position.set(0, 0.50, zRod)
    stackGroup.add(guideRod)
  }

  for (let f = 0; f < 4; f++) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.16, 0.58), f === 3 ? pal.terracotta : pal.amber)
    frame.position.y = 0.08 + f * 0.22
    attachInkOutline(frame, 18)
    stackGroup.add(frame)
    tagPart(parts, "stack-tower", frame)
    if (f === 3) {
      parts.brokenTiltParts.push({
        obj: frame,
        baseRot: frame.rotation.clone(),
        brokenRot: new THREE.Euler(0.35, 0.2, -0.45),
      })
    }
  }

  attachFailureVfx(scene, parts, new THREE.Vector3(2.55, 0.35, 0))
}
