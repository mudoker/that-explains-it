import * as THREE from "three"
import { addCelMesh, INK_HEX } from "./meshes"

/** Instantly recognizable 3D Padlock (closed or unlocked shackle) */
export function buildIsoPadlock3D(opts?: {
  bodyColor?: number
  unlocked?: boolean
}): THREE.Group {
  const g = new THREE.Group()
  const bodyColor = opts?.bodyColor ?? 0xf4b852

  // Ground pedestal
  addCelMesh(g, new THREE.CylinderGeometry(0.54, 0.58, 0.1, 20), 0xefe8da, {
    pos: [0, 0.05, 0],
    edges: false,
    hull: 0.05,
  })
  // Heavy padlock body
  addCelMesh(g, new THREE.BoxGeometry(0.84, 0.68, 0.36), bodyColor, {
    pos: [0, 0.46, 0],
  })
  // Keyhole recessed on front face
  addCelMesh(g, new THREE.CylinderGeometry(0.08, 0.08, 0.06, 12), INK_HEX, {
    pos: [0, 0.52, 0.18],
    rot: [Math.PI / 2, 0, 0],
    edges: false,
  })
  addCelMesh(g, new THREE.BoxGeometry(0.07, 0.18, 0.06), INK_HEX, {
    pos: [0, 0.38, 0.18],
    edges: false,
  })
  // Thick steel U-shackle arch
  const shackle = new THREE.Group()
  shackle.position.set(opts?.unlocked ? 0.18 : 0, 0.8, 0)
  if (opts?.unlocked) shackle.rotation.z = -0.35
  addCelMesh(shackle, new THREE.TorusGeometry(0.26, 0.065, 10, 20, Math.PI), 0xcac4b8, {
    pos: [0, 0.14, 0],
    edges: false,
    hull: 0.14,
  })
  addCelMesh(shackle, new THREE.CylinderGeometry(0.065, 0.065, 0.22, 10), 0xcac4b8, {
    pos: [-0.26, 0.04, 0],
    edges: false,
    hull: 0.14,
  })
  addCelMesh(shackle, new THREE.CylinderGeometry(0.065, 0.065, 0.22, 10), 0xcac4b8, {
    pos: [0.26, opts?.unlocked ? 0.12 : 0.04, 0],
    edges: false,
    hull: 0.14,
  })
  g.add(shackle)

  return g
}

/** Instantly recognizable 3D Heraldic Security Shield on pedestal */
export function buildIsoShield3D(opts?: {
  color?: number
  accentColor?: number
}): THREE.Group {
  const g = new THREE.Group()
  const color = opts?.color ?? 0x66c282
  const accent = opts?.accentColor ?? 0xfffdf9

  addCelMesh(g, new THREE.CylinderGeometry(0.52, 0.56, 0.1, 20), 0xefe8da, {
    pos: [0, 0.05, 0],
    edges: false,
    hull: 0.05,
  })

  // Extruded pointed shield silhouette
  const shape = new THREE.Shape()
  shape.moveTo(0, 0.96)
  shape.lineTo(0.46, 0.78)
  shape.quadraticCurveTo(0.46, 0.28, 0, -0.02)
  shape.quadraticCurveTo(-0.46, 0.28, -0.46, 0.78)
  shape.closePath()
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 2,
  })
  geo.translate(0, 0.18, -0.08)
  addCelMesh(g, geo, color)

  // Raised center checkmark / crest bar on shield face
  addCelMesh(g, new THREE.BoxGeometry(0.14, 0.36, 0.06), accent, {
    pos: [0.06, 0.62, 0.12],
    rot: [0, 0, -0.58],
    edges: false,
  })
  addCelMesh(g, new THREE.BoxGeometry(0.14, 0.22, 0.06), accent, {
    pos: [-0.1, 0.54, 0.12],
    rot: [0, 0, 0.68],
    edges: false,
  })

  return g
}

/** Instantly recognizable 3D Signature / Notary Stamp on a parchment scroll */
export function buildIsoStamp3D(sealColor = 0xec8b53): THREE.Group {
  const g = new THREE.Group()
  // Parchment document base
  addCelMesh(g, new THREE.BoxGeometry(1.1, 0.08, 0.86), 0xfffdf9, { pos: [0, 0.04, 0] })
  // Wax seal dot on document
  addCelMesh(g, new THREE.CylinderGeometry(0.2, 0.22, 0.05, 16), sealColor, {
    pos: [0.24, 0.1, 0.18],
    edges: false,
    hull: 0.1,
  })
  // Brass stamp base + turned wooden handle
  addCelMesh(g, new THREE.CylinderGeometry(0.28, 0.3, 0.14, 18), 0xf4b852, {
    pos: [-0.14, 0.16, -0.08],
    edges: false,
    hull: 0.08,
  })
  addCelMesh(g, new THREE.CylinderGeometry(0.1, 0.18, 0.38, 14), 0xbc6929, {
    pos: [-0.14, 0.42, -0.08],
    edges: false,
    hull: 0.1,
  })
  addCelMesh(g, new THREE.SphereGeometry(0.16, 14, 12), 0xbc6929, {
    pos: [-0.14, 0.68, -0.08],
    edges: false,
    hull: 0.1,
  })
  return g
}

/** Instantly recognizable 3D Binary Merkle Tree Pyramid (4 leaves -> 2 branches -> 1 gold Root) */
export function buildIsoMerkleTree3D(): THREE.Group {
  const g = new THREE.Group()
  addCelMesh(g, new THREE.BoxGeometry(1.4, 0.1, 0.9), 0xefe8da, { pos: [0, 0.05, 0] })

  const leafX = [-0.52, -0.18, 0.18, 0.52]
  leafX.forEach((x, i) => {
    addCelMesh(g, new THREE.BoxGeometry(0.22, 0.22, 0.22), i === 0 ? 0xec8b53 : 0x4cc6b8, {
      pos: [x, 0.22, 0],
    })
  })
  const midX = [-0.35, 0.35]
  midX.forEach((x, i) => {
    addCelMesh(g, new THREE.BoxGeometry(0.26, 0.26, 0.26), i === 0 ? 0xec8b53 : 0x4a8fe7, {
      pos: [x, 0.64, 0],
    })
  })
  // Golden Merkle Root at apex
  addCelMesh(g, new THREE.BoxGeometry(0.32, 0.32, 0.32), 0xf4b852, { pos: [0, 1.08, 0] })

  // Connecting tree branches
  const linePts = [
    new THREE.Vector3(-0.52, 0.33, 0), new THREE.Vector3(-0.35, 0.51, 0),
    new THREE.Vector3(-0.18, 0.33, 0), new THREE.Vector3(-0.35, 0.51, 0),
    new THREE.Vector3(0.18, 0.33, 0), new THREE.Vector3(0.35, 0.51, 0),
    new THREE.Vector3(0.52, 0.33, 0), new THREE.Vector3(0.35, 0.51, 0),
    new THREE.Vector3(-0.35, 0.77, 0), new THREE.Vector3(0, 0.92, 0),
    new THREE.Vector3(0.35, 0.77, 0), new THREE.Vector3(0, 0.92, 0),
  ]
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(linePts), new THREE.LineBasicMaterial({ color: INK_HEX })))

  return g
}
