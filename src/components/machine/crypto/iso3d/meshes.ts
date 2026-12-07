import * as THREE from "three"

export const INK_HEX = 0x1e1b18

let cachedGradient: THREE.DataTexture | null = null
function getToonGradient(): THREE.DataTexture {
  if (cachedGradient) return cachedGradient
  const data = new Uint8Array([155, 215, 255])
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RedFormat)
  tex.minFilter = THREE.NearestFilter
  tex.magFilter = THREE.NearestFilter
  tex.needsUpdate = true
  cachedGradient = tex
  return tex
}

export function createCelMaterial(color: number, opts?: { opacity?: number; transparent?: boolean }) {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: getToonGradient(),
    side: THREE.DoubleSide,
    transparent: opts?.transparent ?? false,
    opacity: opts?.opacity ?? 1,
  })
}

export function addCelMesh(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  color: number,
  opts?: {
    pos?: [number, number, number]
    rot?: [number, number, number]
    edges?: boolean
    hull?: number
    castShadow?: boolean
    receiveShadow?: boolean
    opacity?: number
  }
): THREE.Mesh {
  const transparent = opts?.opacity !== undefined && opts.opacity < 1
  const mesh = new THREE.Mesh(geo, createCelMaterial(color, { transparent, opacity: opts?.opacity }))
  if (opts?.pos) mesh.position.set(...opts.pos)
  if (opts?.rot) mesh.rotation.set(...opts.rot)
  mesh.castShadow = opts?.castShadow ?? !transparent
  mesh.receiveShadow = opts?.receiveShadow ?? true

  if (opts?.edges !== false) {
    const edges = new THREE.EdgesGeometry(geo, 24)
    const line = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: INK_HEX, transparent: true, opacity: 0.9 })
    )
    mesh.add(line)
  }

  if (opts?.hull) {
    const hullMat = new THREE.MeshBasicMaterial({ color: INK_HEX, side: THREE.BackSide })
    const hull = new THREE.Mesh(geo, hullMat)
    hull.scale.setScalar(1 + opts.hull)
    mesh.add(hull)
  }

  parent.add(mesh)
  return mesh
}

/** Detailed 3D chibi-style Ligne Claire character facing the isometric camera */
export function buildIsoPerson3D(opts: {
  tunicColor?: number
  discColor?: number
  hairColor?: number
}): { group: THREE.Group; body: THREE.Group } {
  const group = new THREE.Group()
  const tunic = opts.tunicColor ?? 0x1f9e92
  const disc = opts.discColor ?? 0x4cc6b8
  const hair = opts.hairColor ?? 0x5c3d2e

  // 2-tier beveled standing pedestal
  addCelMesh(group, new THREE.CylinderGeometry(0.6, 0.64, 0.14, 24), disc, {
    pos: [0, 0.07, 0],
    edges: false,
    hull: 0.045,
  })
  addCelMesh(group, new THREE.CylinderGeometry(0.5, 0.54, 0.06, 24), tunic, {
    pos: [0, 0.16, 0],
    edges: false,
    hull: 0.04,
  })

  const body = new THREE.Group()
  body.rotation.y = Math.PI / 5 // Face toward isometric viewer
  group.add(body)

  // Shoes + Legs
  for (const lx of [-0.14, 0.14]) {
    addCelMesh(body, new THREE.BoxGeometry(0.16, 0.09, 0.24), 0x1e2530, {
      pos: [lx, 0.22, 0.04],
    })
    addCelMesh(body, new THREE.CapsuleGeometry(0.085, 0.22, 6, 10), 0x334155, {
      pos: [lx, 0.4, 0],
      edges: false,
      hull: 0.12,
    })
  }

  // Torso tunic + belt + white collar
  addCelMesh(body, new THREE.CapsuleGeometry(0.31, 0.44, 8, 16), tunic, {
    pos: [0, 0.86, 0],
    edges: false,
    hull: 0.065,
  })
  addCelMesh(body, new THREE.CylinderGeometry(0.32, 0.32, 0.08, 16), 0x1e2530, {
    pos: [0, 0.64, 0],
    edges: false,
  })
  addCelMesh(body, new THREE.TorusGeometry(0.18, 0.045, 8, 16), 0xfffdf9, {
    pos: [0, 1.15, 0.02],
    rot: [Math.PI / 2, 0, 0],
    edges: false,
  })

  // Left & Right arms
  addCelMesh(body, new THREE.CapsuleGeometry(0.08, 0.32, 6, 10), tunic, {
    pos: [-0.38, 0.84, 0.04],
    rot: [0, 0, 0.28],
    edges: false,
    hull: 0.14,
  })
  addCelMesh(body, new THREE.CapsuleGeometry(0.08, 0.32, 6, 10), tunic, {
    pos: [0.38, 0.86, 0.12],
    rot: [-0.42, 0, -0.28],
    edges: false,
    hull: 0.14,
  })

  // Detailed smartphone with glowing screen
  addCelMesh(body, new THREE.BoxGeometry(0.15, 0.24, 0.045), 0x2b3442, {
    pos: [0.46, 0.82, 0.26],
    rot: [-0.3, 0.35, 0],
  })
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.11, 0.18),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
  )
  screen.position.set(0.47, 0.82, 0.285)
  screen.rotation.set(-0.3, 0.35, 0)
  body.add(screen)

  // Head + sculpted hair + visible eyes
  addCelMesh(body, new THREE.SphereGeometry(0.28, 18, 14), 0xf5c7a3, {
    pos: [0, 1.45, 0],
    edges: false,
    hull: 0.075,
  })
  addCelMesh(
    body,
    new THREE.SphereGeometry(0.305, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.6),
    hair,
    {
      pos: [0, 1.49, -0.03],
      rot: [-0.32, 0, 0],
      edges: false,
      hull: 0.065,
    }
  )
  const eyeMat = new THREE.MeshBasicMaterial({ color: INK_HEX })
  const eyeGeo = new THREE.SphereGeometry(0.034, 8, 8)
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat)
  leftEye.position.set(-0.095, 1.44, 0.265)
  const rightEye = new THREE.Mesh(eyeGeo, eyeMat)
  rightEye.position.set(0.095, 1.44, 0.265)
  body.add(leftEye, rightEye)

  return { group, body }
}

/** True 3D 4-legged steel lattice Cell / P2P Gossip Tower with animated 3D radio rings */
export function buildIsoCellTower3D(waveColor = 0x4cc6b8): {
  group: THREE.Group
  waves: THREE.Mesh[]
} {
  const group = new THREE.Group()

  const baseShape = new THREE.Shape()
  const s = 0.62
  baseShape.moveTo(-s, -s)
  baseShape.lineTo(s, -s)
  baseShape.lineTo(s, s)
  baseShape.lineTo(-s, s)
  baseShape.closePath()
  const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  })
  baseGeo.rotateX(-Math.PI / 2)
  addCelMesh(group, baseGeo, 0xefe8da, { pos: [0, 0.04, 0] })

  const height = 2.55
  const rBot = 0.34
  const rTop = 0.1
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]

  const strutMat = new THREE.MeshBasicMaterial({ color: 0x3b424c })
  const addStrut = (a: THREE.Vector3, b: THREE.Vector3, radius = 0.024) => {
    const dir = new THREE.Vector3().subVectors(b, a)
    const len = dir.length()
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 6), strutMat)
    cyl.position.copy(a).addScaledVector(dir, 0.5)
    cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize())
    cyl.castShadow = true
    group.add(cyl)
  }

  for (const [cx, cz] of corners) {
    addStrut(new THREE.Vector3(cx * rBot, 0.18, cz * rBot), new THREE.Vector3(cx * rTop, 0.18 + height, cz * rTop), 0.03)
  }

  const levels = 5
  for (let i = 0; i < levels; i++) {
    const t0 = i / levels
    const t1 = (i + 1) / levels
    const y0 = 0.18 + t0 * height
    const y1 = 0.18 + t1 * height
    const r0 = THREE.MathUtils.lerp(rBot, rTop, t0)
    const r1 = THREE.MathUtils.lerp(rBot, rTop, t1)
    for (let c = 0; c < 4; c++) {
      const [ax, az] = corners[c]
      const [bx, bz] = corners[(c + 1) % 4]
      const p00 = new THREE.Vector3(ax * r0, y0, az * r0)
      const p10 = new THREE.Vector3(bx * r0, y0, bz * r0)
      const p01 = new THREE.Vector3(ax * r1, y1, az * r1)
      const p11 = new THREE.Vector3(bx * r1, y1, bz * r1)
      addStrut(p00, p10, 0.018)
      addStrut(p00, p11, 0.014)
      addStrut(p10, p01, 0.014)
    }
  }

  addCelMesh(group, new THREE.CapsuleGeometry(0.055, 0.34, 6, 10), 0xfffdf9, {
    pos: [0, 0.18 + height + 0.22, 0],
    edges: false,
    hull: 0.16,
  })
  for (const side of [-0.18, 0.18]) {
    addCelMesh(group, new THREE.BoxGeometry(0.08, 0.32, 0.12), 0xfffdf9, {
      pos: [side, 0.18 + height + 0.12, 0],
    })
  }

  const waves: THREE.Mesh[] = []
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.025, 8, 28),
      new THREE.MeshBasicMaterial({ color: waveColor, transparent: true, opacity: 0.85 })
    )
    ring.rotation.x = Math.PI / 2
    ring.position.set(0, 0.18 + height + 0.18, 0)
    group.add(ring)
    waves.push(ring)
  }

  return { group, waves }
}

/** Detailed 3D beveled rounded-square hub tile with recessed inlay, corner bolts & 3D emblem */
export function buildIsoHubTile3D(opts: {
  color?: number
  accentColor?: number
  emblem?: "network" | "coin" | "bolt"
}): THREE.Group {
  const group = new THREE.Group()
  const r = 0.24
  const w = 0.74
  const shape = new THREE.Shape()
  shape.moveTo(-w + r, -w)
  shape.lineTo(w - r, -w)
  shape.quadraticCurveTo(w, -w, w, -w + r)
  shape.lineTo(w, w - r)
  shape.quadraticCurveTo(w, w, w - r, w)
  shape.lineTo(-w + r, w)
  shape.quadraticCurveTo(-w, w, -w, w - r)
  shape.lineTo(-w, -w + r)
  shape.quadraticCurveTo(-w, -w, -w + r, -w)

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 3,
  })
  geo.rotateX(-Math.PI / 2)
  addCelMesh(group, geo, opts.color ?? 0xefe8da, { pos: [0, 0.06, 0] })

  // Recessed top technical plate + 4 corner bolts
  addCelMesh(group, new THREE.BoxGeometry(1.06, 0.04, 1.06), 0xddd3c0, { pos: [0, 0.345, 0] })
  for (const [bx, bz] of [
    [-0.44, -0.44],
    [0.44, -0.44],
    [-0.44, 0.44],
    [0.44, 0.44],
  ]) {
    addCelMesh(group, new THREE.CylinderGeometry(0.04, 0.04, 0.05, 6), 0x575047, {
      pos: [bx, 0.365, bz],
      edges: false,
    })
  }

  const accent = opts.accentColor ?? 0xec8b53
  if (opts.emblem === "coin") {
    addCelMesh(group, new THREE.CylinderGeometry(0.34, 0.34, 0.09, 22), 0xf4b852, {
      pos: [0, 0.42, 0],
      edges: false,
      hull: 0.08,
    })
    addCelMesh(group, new THREE.TorusGeometry(0.24, 0.028, 8, 20), 0xd98a1e, {
      pos: [0, 0.47, 0],
      rot: [Math.PI / 2, 0, 0],
      edges: false,
    })
  } else if (opts.emblem === "bolt") {
    const boltShape = new THREE.Shape()
    boltShape.moveTo(0.06, 0.32)
    boltShape.lineTo(-0.22, -0.02)
    boltShape.lineTo(0.0, -0.02)
    boltShape.lineTo(-0.08, -0.32)
    boltShape.lineTo(0.24, 0.04)
    boltShape.lineTo(0.02, 0.04)
    boltShape.closePath()
    const boltGeo = new THREE.ExtrudeGeometry(boltShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    })
    boltGeo.rotateX(-Math.PI / 2)
    addCelMesh(group, boltGeo, accent, { pos: [0, 0.39, 0] })
  } else {
    addCelMesh(group, new THREE.BoxGeometry(0.24, 0.16, 0.24), accent, { pos: [0, 0.44, -0.22] })
    addCelMesh(group, new THREE.BoxGeometry(0.2, 0.14, 0.2), 0x4cc6b8, { pos: [-0.26, 0.43, 0.22] })
    addCelMesh(group, new THREE.BoxGeometry(0.2, 0.14, 0.2), 0x4cc6b8, { pos: [0.26, 0.43, 0.22] })
    addCelMesh(group, new THREE.BoxGeometry(0.56, 0.03, 0.04), 0x1e1b18, { pos: [0, 0.38, 0.02], edges: false })
  }

  return group
}

/** True 3D 3-tower dark slate server rack / miner / full-node cluster with animated LEDs */
export function buildIsoServerCluster3D(danger = false): {
  group: THREE.Group
  leds: THREE.Mesh[]
} {
  const group = new THREE.Group()
  const leds: THREE.Mesh[] = []
  for (const [ox, oz] of [
    [-0.64, 0],
    [0, 0],
    [0.64, 0],
  ] as [number, number][]) {
    addCelMesh(group, new THREE.BoxGeometry(0.52, 1.4, 0.74), 0x2b3442, {
      pos: [ox, 0.7, oz],
    })
    addCelMesh(group, new THREE.BoxGeometry(0.46, 0.06, 0.66), 0x3e4a5c, {
      pos: [ox, 1.43, oz],
    })
    for (let row = 0; row < 5; row++) {
      const ry = 0.24 + row * 0.23
      addCelMesh(group, new THREE.BoxGeometry(0.34, 0.06, 0.04), 0x475569, {
        pos: [ox - 0.04, ry, oz + 0.375],
        edges: false,
      })
      const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.038, 8, 8),
        new THREE.MeshBasicMaterial({ color: danger ? 0xf87171 : 0x42e3a4 })
      )
      led.position.set(ox + 0.17, ry, oz + 0.39)
      group.add(led)
      leds.push(led)
    }
  }
  return { group, leds }
}

/** Detailed 3D neoclassical bank temple with stairs, columns, double door, pediment & gold seal */
export function buildIsoBankBuilding3D(): THREE.Group {
  const group = new THREE.Group()
  addCelMesh(group, new THREE.BoxGeometry(2.1, 0.16, 1.56), 0xddd3c0, { pos: [0, 0.08, 0] })
  addCelMesh(group, new THREE.BoxGeometry(1.88, 0.14, 1.38), 0xefe8da, { pos: [0, 0.23, 0] })
  addCelMesh(group, new THREE.BoxGeometry(1.36, 0.94, 0.94), 0xc2b6a1, { pos: [0, 0.77, -0.04] })
  // Dark bronze double vault door
  addCelMesh(group, new THREE.BoxGeometry(0.42, 0.62, 0.06), 0x2b3442, { pos: [0, 0.61, 0.44] })

  for (const cx of [-0.74, -0.37, 0, 0.37, 0.74]) {
    addCelMesh(group, new THREE.CylinderGeometry(0.068, 0.078, 0.92, 12), 0xefe8da, {
      pos: [cx, 0.76, 0.57],
      edges: false,
      hull: 0.1,
    })
    addCelMesh(group, new THREE.BoxGeometry(0.18, 0.07, 0.18), 0xddd3c0, { pos: [cx, 1.21, 0.57] })
  }
  for (const cz of [-0.46, 0.06]) {
    for (const cx of [-0.74, 0.74]) {
      addCelMesh(group, new THREE.CylinderGeometry(0.068, 0.078, 0.92, 12), 0xefe8da, {
        pos: [cx, 0.76, cz],
        edges: false,
        hull: 0.1,
      })
    }
  }

  addCelMesh(group, new THREE.BoxGeometry(1.92, 0.14, 1.42), 0xefe8da, { pos: [0, 1.29, 0] })
  const roofShape = new THREE.Shape()
  roofShape.moveTo(-1.0, 0)
  roofShape.lineTo(1.0, 0)
  roofShape.lineTo(0, 0.64)
  roofShape.closePath()
  const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 1.48, bevelEnabled: false })
  roofGeo.translate(0, 0, -0.74)
  addCelMesh(group, roofGeo, 0xd4cab7, { pos: [0, 1.36, 0] })

  addCelMesh(group, new THREE.CylinderGeometry(0.15, 0.15, 0.06, 18), 0xf4b852, {
    pos: [0, 1.58, 0.75],
    rot: [Math.PI / 2, 0, 0],
    edges: false,
    hull: 0.1,
  })
  return group
}
