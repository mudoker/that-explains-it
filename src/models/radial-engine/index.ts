import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { createLigneClairePalette } from "@/lib/three/materials"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"
import { buildRadialCrankcaseAndRods } from "./crankcase-rods"
import { buildRadialCylinders } from "./cylinders"

/**
 * 9-Cylinder Aircraft Radial Engine Master Assembly
 * Strict Disjoint Z-Layer Stack (Zero Collisions!):
 *   z = -0.44 : Rear Supercharger & Induction Manifold Runners
 *   z =  0.00 : Crankcase + Crankpin + H-Beam Master Rod & 8 Slave Rods (UNROTATED XY!)
 *   z = +0.29 : Ignition Harness Ring
 *   z = +0.35 : Reverse-Rotating 4-Lobe Planetary Cam Ring
 *   z = +0.44 : Front Pushrod Tubes & Gland Seals
 */
export function buildRadialEngineModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const engineGroup = new THREE.Group()
  scene.add(engineGroup)

  buildRadialCrankcaseAndRods(engineGroup, parts, pal)
  buildRadialCylinders(engineGroup, parts, pal)

  // Multi-Effect Failure VFX (Default epicenter on Cylinder #1 Master Rod Hub; tracks active fault!)
  attachFailureVfx(scene, parts, new THREE.Vector3(0, 0.45, 0.25))
}
