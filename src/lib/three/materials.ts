import * as THREE from "three"
import type { MovingPartsState } from "./types"

export interface LigneClairePalette {
  skyBlue: THREE.MeshLambertMaterial
  copper: THREE.MeshLambertMaterial
  amber: THREE.MeshLambertMaterial
  sandyOrange: THREE.MeshLambertMaterial
  claudeOrange: THREE.MeshLambertMaterial
  terracotta: THREE.MeshLambertMaterial
  lavender: THREE.MeshLambertMaterial
  sage: THREE.MeshLambertMaterial
  cream: THREE.MeshLambertMaterial
  whiteShell: THREE.MeshLambertMaterial
  slate: THREE.MeshLambertMaterial
  darkInk: THREE.MeshLambertMaterial
  teal: THREE.MeshLambertMaterial
  silver: THREE.MeshLambertMaterial
  steel: THREE.MeshLambertMaterial
  iceBlue: THREE.MeshLambertMaterial
  sparkGlow: THREE.MeshBasicMaterial
  flameCore: THREE.MeshBasicMaterial
}

export function createLigneClairePalette(partsState: MovingPartsState): LigneClairePalette {
  const make = (hex: number) => {
    const mat = new THREE.MeshLambertMaterial({
      color: hex,
      side: THREE.DoubleSide,
    })
    partsState.materials.push(mat)
    return mat
  }

  return {
    skyBlue: make(0xa6c8f0),
    copper: make(0xbc6929),
    amber: make(0xf5c378),
    sandyOrange: make(0xec8b53),
    claudeOrange: make(0xec8b53),
    terracotta: make(0xdf6347),
    lavender: make(0xd6c4ee),
    sage: make(0xb8dfb0),
    cream: make(0xeae3d4),
    whiteShell: make(0xf7f4ec),
    slate: make(0x6b7485),
    darkInk: make(0x1a202c),
    teal: make(0x0f827d),
    silver: make(0xcac4b8),
    steel: make(0x929ba8),
    iceBlue: make(0xbae6fd),
    sparkGlow: new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    flameCore: new THREE.MeshBasicMaterial({ color: 0xff8c32, transparent: true, opacity: 0.9 }),
  }
}

export function attachInkOutline(mesh: THREE.Mesh, thresholdAngle = 22, inkColor = 0x1a202c) {
  const edgesGeo = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle)
  const lineMat = new THREE.LineBasicMaterial({
    color: inkColor,
    transparent: true,
    opacity: 0.9,
  })
  const lines = new THREE.LineSegments(edgesGeo, lineMat)
  lines.raycast = () => {} // Never intercept pointer clicks on outlines
  mesh.add(lines)
  return lines
}

export function tagPart(partsState: MovingPartsState, partId: string, obj: THREE.Object3D) {
  if (!partsState.highlightGroups[partId]) {
    partsState.highlightGroups[partId] = []
  }
  partsState.highlightGroups[partId].push(obj)

  // Isolate material instances per partId so hovering highlights ONLY this part
  // without bleeding onto or being overwritten by other parts sharing palette materials.
  const clonedBySource = new Map<THREE.Material, THREE.Material>()
  obj.traverse((child) => {
    child.userData.partId = partId
    if (!(child instanceof THREE.Mesh)) return
    const cloneMat = (mat: THREE.Material) => {
      if (mat.userData.__taggedPartId === partId) return mat
      let cloned = clonedBySource.get(mat)
      if (!cloned) {
        cloned = mat.clone()
        cloned.userData = { ...mat.userData, __taggedPartId: partId }
        clonedBySource.set(mat, cloned)
        partsState.materials.push(cloned)
      }
      return cloned
    }
    if (Array.isArray(child.material)) {
      child.material = child.material.map(cloneMat)
    } else if (child.material) {
      child.material = cloneMat(child.material)
    }
  })
}
