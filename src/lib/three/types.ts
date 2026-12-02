import * as THREE from "three"

export interface WindWaveStrip {
  mesh: THREE.Mesh
  basePositions: Float32Array
  length: number
  phase: number
  amplitude: number
  wavelength: number
  speed: number
  texture: THREE.CanvasTexture
}

export interface SoundWaveRing {
  mesh: THREE.Mesh
  phase: number
  speed: number
  maxDist: number
  maxScale: number
}

export interface FailureParticle {
  mesh: THREE.Sprite
  origin: THREE.Vector3
  velocity: THREE.Vector3
  life: number
  maxLife: number
  seed: number
  kind: "smoke" | "fire" | "spark"
}

export interface MovingPartsState {
  rotorsZ: THREE.Object3D[]
  rotorsY: THREE.Object3D[]
  rotorsX: THREE.Object3D[]
  contraRotorsZ: THREE.Object3D[]
  orbitingUprightZ: THREE.Object3D[]
  masterRodGroup: THREE.Group | null
  connectingRods: { mesh: THREE.Group; piston: THREE.Object3D; pivot: THREE.Vector3 }[]
  camRingsZ: THREE.Object3D[]
  pistons: { mesh: THREE.Object3D; angleOffset: number; basePos: THREE.Vector3; cylIdx: number }[]
  rockerArms: {
    rockerIntake: THREE.Object3D
    rockerExhaust: THREE.Object3D
    springIntake: THREE.Mesh
    springExhaust: THREE.Mesh
    cylIdx: number
  }[]
  sparkFlashes: { mesh: THREE.Mesh; cylIdx: number }[]
  combustionKernels: { mesh: THREE.Mesh; cylIdx: number }[]
  flameRings: THREE.Object3D[]
  windWaves: WindWaveStrip[]
  soundWaves: SoundWaveRing[]
  droplets: { mesh: THREE.Mesh; basePos: THREE.Vector3; fallDist: number; phase: number }[]
  algoBars: { mesh: THREE.Mesh; baseH: number; idx: number }[]
  algoPointers: { mesh: THREE.Object3D; baseX: number; role: "pivot" | "left" | "right" }[]
  algoNodes: { mesh: THREE.Mesh; idx: number }[]
  cylinderHeads: THREE.Mesh[]
  highlightGroups: Record<string, THREE.Object3D[]>
  explodables: { mesh: THREE.Object3D; basePos: THREE.Vector3; explodeDir: THREE.Vector3 }[]
  cutawayShells: THREE.Object3D[]
  failureParticles: FailureParticle[]
  frostMeshes: THREE.Object3D[]
  brokenTiltParts: { obj: THREE.Object3D; baseRot: THREE.Euler; brokenRot: THREE.Euler }[]
  materials: THREE.Material[]
  clippingPlane: THREE.Plane
  failureEpicenter: THREE.Vector3
  inputUpdaters: ((
    inputs: Record<string, number>,
    ctx: { elapsed: number; dt: number; isBroken: boolean; isExploded: boolean }
  ) => void)[]
}

export function createEmptyMovingPartsState(): MovingPartsState {
  return {
    rotorsZ: [],
    rotorsY: [],
    rotorsX: [],
    contraRotorsZ: [],
    orbitingUprightZ: [],
    masterRodGroup: null,
    connectingRods: [],
    camRingsZ: [],
    pistons: [],
    rockerArms: [],
    sparkFlashes: [],
    combustionKernels: [],
    flameRings: [],
    windWaves: [],
    soundWaves: [],
    droplets: [],
    algoBars: [],
    algoPointers: [],
    algoNodes: [],
    cylinderHeads: [],
    highlightGroups: {},
    explodables: [],
    cutawayShells: [],
    failureParticles: [],
    frostMeshes: [],
    brokenTiltParts: [],
    materials: [],
    clippingPlane: new THREE.Plane(new THREE.Vector3(0, -1, 0), 0.15),
    failureEpicenter: new THREE.Vector3(0, 0.3, 0),
    inputUpdaters: [],
  }
}
