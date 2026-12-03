import * as THREE from "three"
import { attachInkOutline } from "../materials"

export interface AxialFanOptions {
  bladeCount: number
  hubRadius: number
  outerRadius: number
  bladeChord: number
  pitchRad?: number
  hubMat: THREE.Material
  bladeMat: THREE.Material
  leadingEdgeMat?: THREE.Material
  includeGrille?: boolean
  grilleMat?: THREE.Material
  grilleZOffset?: number
}

/**
 * Reusable collision-safe axial fan assembly mounted on an UNROTATED Group
 * so rotating `rotorGroup.rotation.z` spins strictly around the Z axis.
 */
export function buildAxialFan(opts: AxialFanOptions): {
  root: THREE.Group
  rotor: THREE.Group
  blades: THREE.Object3D[]
} {
  const root = new THREE.Group()
  const rotor = new THREE.Group()
  root.add(rotor)

  const blades: THREE.Object3D[] = []
  const bladeLen = Math.max(0.05, opts.outerRadius - opts.hubRadius)
  const pitch = opts.pitchRad ?? 0.42

  // Central Hub Cylinder (leaf mesh rotated so axis aligns with Z)
  const hubMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(opts.hubRadius, opts.hubRadius * 1.05, 0.14, 20),
    opts.hubMat
  )
  hubMesh.rotation.x = Math.PI / 2
  attachInkOutline(hubMesh, 20)
  rotor.add(hubMesh)

  // Swept Tapered Airfoil Blades using ExtrudeGeometry for curved silhouette
  const shape = new THREE.Shape()
  const halfC = opts.bladeChord * 0.5
  shape.moveTo(-halfC * 0.65, 0)
  shape.quadraticCurveTo(-halfC * 1.05, bladeLen * 0.55, -halfC * 0.85, bladeLen)
  shape.quadraticCurveTo(0, bladeLen + halfC * 0.18, halfC * 0.85, bladeLen)
  shape.quadraticCurveTo(halfC * 1.05, bladeLen * 0.45, halfC * 0.65, 0)
  shape.closePath()

  const bladeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
  })
  bladeGeo.translate(0, 0, -0.011)

  for (let i = 0; i < opts.bladeCount; i++) {
    const angle = (i / opts.bladeCount) * Math.PI * 2
    const pivot = new THREE.Group()
    pivot.rotation.z = angle

    const bladeMesh = new THREE.Mesh(bladeGeo, opts.bladeMat)
    bladeMesh.position.y = opts.hubRadius * 0.92
    bladeMesh.rotation.y = pitch
    attachInkOutline(bladeMesh, 24)
    pivot.add(bladeMesh)

    if (opts.leadingEdgeMat) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.022, bladeLen * 0.94, 0.032),
        opts.leadingEdgeMat
      )
      strip.position.set(halfC * 0.78, opts.hubRadius + bladeLen * 0.46, 0.005)
      strip.rotation.y = pitch
      pivot.add(strip)
    }

    rotor.add(pivot)
    blades.push(pivot)
  }

  // Optional Concentric Wire Safety Grille (sits strictly in front at grilleZOffset)
  if (opts.includeGrille && opts.grilleMat) {
    const gz = opts.grilleZOffset ?? 0.12
    const grilleGroup = new THREE.Group()
    grilleGroup.position.z = gz
    for (const frac of [0.35, 0.62, 0.88, 1.05]) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(opts.outerRadius * frac, 0.012, 6, 32),
        opts.grilleMat
      )
      grilleGroup.add(ring)
    }
    for (let s = 0; s < 4; s++) {
      const sa = (s / 4) * Math.PI * 2 + Math.PI / 4
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(0.014, opts.outerRadius * 2.1, 0.014),
        opts.grilleMat
      )
      spoke.rotation.z = sa
      grilleGroup.add(spoke)
    }
    root.add(grilleGroup)
  }

  return { root, rotor, blades }
}
