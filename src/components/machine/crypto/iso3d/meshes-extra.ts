import * as THREE from "three"
import { addCelMesh, INK_HEX } from "./meshes"

/** Detailed 3D Blockchain Block Cube with recessed cap, TX bars & hash indicator */
export function buildIsoBlockCube3D(color = 0xec8b53): THREE.Group {
  const g = new THREE.Group()
  addCelMesh(g, new THREE.BoxGeometry(0.72, 0.68, 0.72), color, { pos: [0, 0.34, 0] })
  addCelMesh(g, new THREE.BoxGeometry(0.56, 0.08, 0.56), 0xfffdf9, { pos: [0, 0.71, 0] })
  // Etched TX rows on front face
  for (let i = 0; i < 3; i++) {
    addCelMesh(g, new THREE.BoxGeometry(0.46, 0.07, 0.04), 0x1e2530, {
      pos: [0, 0.18 + i * 0.16, 0.365],
      edges: false,
    })
  }
  return g
}

/** Detailed 3D Armored Multi-Sig Vault with hinges, corner rivets, 4-spoke spinning wheel & LED bar */
export function buildIsoVault3D(unlocked = true): { group: THREE.Group; dial: THREE.Group } {
  const group = new THREE.Group()
  // Plinth + heavy steel vault body
  addCelMesh(group, new THREE.BoxGeometry(1.36, 0.14, 1.24), 0xddd3c0, { pos: [0, 0.07, 0] })
  addCelMesh(group, new THREE.BoxGeometry(1.22, 1.24, 1.12), 0x2b3442, { pos: [0, 0.76, 0] })
  // Recessed thick vault door
  addCelMesh(group, new THREE.BoxGeometry(0.96, 0.98, 0.1), 0xddd3c0, { pos: [0, 0.76, 0.56] })
  // Dual heavy hinges on left edge
  for (const hy of [0.46, 1.06]) {
    addCelMesh(group, new THREE.CylinderGeometry(0.06, 0.06, 0.18, 10), 0x64748b, {
      pos: [-0.54, hy, 0.56],
      edges: false,
      hull: 0.14,
    })
  }
  // Top status LED strip
  const ledStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.06, 0.05),
    new THREE.MeshBasicMaterial({ color: unlocked ? 0x42e3a4 : 0xf87171 })
  )
  ledStrip.position.set(0, 1.32, 0.57)
  group.add(ledStrip)

  // 4-spoke spinning chrome vault wheel
  const dial = new THREE.Group()
  dial.position.set(0.04, 0.76, 0.65)
  addCelMesh(dial, new THREE.TorusGeometry(0.24, 0.042, 8, 20), unlocked ? 0x66c282 : 0xf4b852, {
    edges: false,
    hull: 0.1,
  })
  addCelMesh(dial, new THREE.BoxGeometry(0.46, 0.055, 0.05), 0x475569, { edges: false })
  addCelMesh(dial, new THREE.BoxGeometry(0.055, 0.46, 0.05), 0x475569, { edges: false })
  addCelMesh(dial, new THREE.CylinderGeometry(0.08, 0.08, 0.09, 12), 0x1e2530, {
    rot: [Math.PI / 2, 0, 0],
    edges: false,
  })
  group.add(dial)

  return { group, dial }
}

/** Detailed 3D Physical Hardware Wallet Key Pod (Ledger / Trezor style) */
export function buildIsoHardwareKey3D(active = true): THREE.Group {
  const g = new THREE.Group()
  addCelMesh(g, new THREE.CylinderGeometry(0.36, 0.4, 0.1, 18), active ? 0x66c282 : 0xddd3c0, {
    pos: [0, 0.05, 0],
    edges: false,
    hull: 0.06,
  })
  // Metallic swivel cover + dark body
  addCelMesh(g, new THREE.BoxGeometry(0.46, 0.72, 0.16), 0x2b3442, { pos: [0, 0.52, 0] })
  addCelMesh(g, new THREE.BoxGeometry(0.52, 0.34, 0.2), 0xcac4b8, { pos: [0, 0.34, 0] })
  // Glowing OLED screen
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.32, 0.2),
    new THREE.MeshBasicMaterial({ color: active ? 0x42e3a4 : 0x94a3b8 })
  )
  screen.position.set(0, 0.66, 0.086)
  g.add(screen)
  // Top keychain ring
  addCelMesh(g, new THREE.TorusGeometry(0.11, 0.025, 8, 16), 0xf4b852, {
    pos: [0, 0.96, 0],
    edges: false,
  })
  return g
}

/** Detailed 3D ASIC Mining Rig with dual spinning cooling fans & finned heatsink */
export function buildIsoAsicRig3D(): { group: THREE.Group; fans: THREE.Group[]; leds: THREE.Mesh[] } {
  const group = new THREE.Group()
  const fans: THREE.Group[] = []
  const leds: THREE.Mesh[] = []

  // Main brushed aluminum chassis + top PSU
  addCelMesh(group, new THREE.BoxGeometry(1.5, 0.92, 0.96), 0x3e4a5c, { pos: [0, 0.46, 0] })
  addCelMesh(group, new THREE.BoxGeometry(1.36, 0.24, 0.78), 0x2b3442, { pos: [0, 1.04, 0] })

  // Cooling fin ribs along top
  for (let i = -3; i <= 3; i++) {
    addCelMesh(group, new THREE.BoxGeometry(0.05, 0.08, 0.76), 0xcac4b8, {
      pos: [i * 0.18, 1.2, 0],
      edges: false,
    })
  }

  // Dual front intake fans
  for (const fx of [-0.38, 0.38]) {
    addCelMesh(group, new THREE.TorusGeometry(0.31, 0.045, 8, 20), 0x1e2530, {
      pos: [fx, 0.46, 0.49],
      edges: false,
    })
    const fan = new THREE.Group()
    fan.position.set(fx, 0.46, 0.5)
    addCelMesh(fan, new THREE.BoxGeometry(0.52, 0.09, 0.03), 0xec8b53, { edges: false })
    addCelMesh(fan, new THREE.BoxGeometry(0.09, 0.52, 0.03), 0xec8b53, { edges: false })
    addCelMesh(fan, new THREE.CylinderGeometry(0.08, 0.08, 0.06, 10), 0x1e2530, {
      rot: [Math.PI / 2, 0, 0],
      edges: false,
    })
    group.add(fan)
    fans.push(fan)
  }

  // Hashrate status LEDs
  for (let i = 0; i < 4; i++) {
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.04, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xec8b53 })
    )
    led.position.set(-0.45 + i * 0.3, 1.04, 0.41)
    group.add(led)
    leds.push(led)
  }

  return { group, fans, leds }
}

/** Detailed 3D DeFi AMM Liquidity Pool (2 dynamic reserve cylinders obeying x * y = k) */
export function buildIsoAmmPool3D(): {
  group: THREE.Group
  fillA: THREE.Mesh
  fillB: THREE.Mesh
} {
  const group = new THREE.Group()
  // Stone & brass pool base plinth
  addCelMesh(group, new THREE.BoxGeometry(2.5, 0.22, 1.5), 0xefe8da, { pos: [0, 0.11, 0] })
  addCelMesh(group, new THREE.BoxGeometry(2.2, 0.06, 1.24), 0xddd3c0, { pos: [0, 0.25, 0] })

  // Outer translucent tank shells
  addCelMesh(group, new THREE.CylinderGeometry(0.46, 0.46, 1.7, 20), 0xfffdf9, {
    pos: [-0.62, 1.12, 0],
    opacity: 0.28,
    edges: false,
  })
  addCelMesh(group, new THREE.CylinderGeometry(0.46, 0.46, 1.7, 20), 0xfffdf9, {
    pos: [0.62, 1.12, 0],
    opacity: 0.28,
    edges: false,
  })
  // Metallic tank caps & rims
  for (const cx of [-0.62, 0.62]) {
    addCelMesh(group, new THREE.TorusGeometry(0.47, 0.045, 8, 22), 0x2b3442, {
      pos: [cx, 1.97, 0],
      rot: [Math.PI / 2, 0, 0],
      edges: false,
    })
    addCelMesh(group, new THREE.TorusGeometry(0.47, 0.045, 8, 22), 0x2b3442, {
      pos: [cx, 0.29, 0],
      rot: [Math.PI / 2, 0, 0],
      edges: false,
    })
  }

  // Dynamic fluid columns (pivot at bottom via geometry translate)
  const geoA = new THREE.CylinderGeometry(0.39, 0.39, 1.0, 20)
  geoA.translate(0, 0.5, 0)
  const fillA = addCelMesh(group, geoA, 0x4a8fe7, { pos: [-0.62, 0.29, 0], edges: false })

  const geoB = new THREE.CylinderGeometry(0.39, 0.39, 1.0, 20)
  geoB.translate(0, 0.5, 0)
  const fillB = addCelMesh(group, geoB, 0xf4b852, { pos: [0.62, 0.29, 0], edges: false })

  // Connecting brass balance pipe
  addCelMesh(group, new THREE.CylinderGeometry(0.08, 0.08, 0.72, 12), 0xec8b53, {
    pos: [0, 0.55, 0],
    rot: [0, 0, Math.PI / 2],
    edges: false,
  })

  return { group, fillA, fillB }
}

export function buildIsoPacket3D(kind: "envelope" | "coin" | "bolt" | "conflict"): THREE.Group {
  const g = new THREE.Group()
  if (kind === "coin") {
    addCelMesh(g, new THREE.CylinderGeometry(0.24, 0.24, 0.08, 18), 0xf4b852, {
      edges: false,
      hull: 0.1,
    })
    addCelMesh(g, new THREE.TorusGeometry(0.16, 0.025, 8, 16), 0xd98a1e, {
      pos: [0, 0.045, 0],
      rot: [Math.PI / 2, 0, 0],
      edges: false,
    })
  } else if (kind === "bolt") {
    const boltShape = new THREE.Shape()
    boltShape.moveTo(0.05, 0.24)
    boltShape.lineTo(-0.16, -0.02)
    boltShape.lineTo(0.0, -0.02)
    boltShape.lineTo(-0.06, -0.24)
    boltShape.lineTo(0.18, 0.03)
    boltShape.lineTo(0.02, 0.03)
    boltShape.closePath()
    const geo = new THREE.ExtrudeGeometry(boltShape, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 1 })
    geo.rotateX(-Math.PI / 2)
    addCelMesh(g, geo, 0xec8b53)
  } else if (kind === "conflict") {
    // Unmistakable Red Warning/Tamper Packet with bold white X cross on top
    addCelMesh(g, new THREE.BoxGeometry(0.46, 0.1, 0.34), 0xe86a5d, { edges: true })
    addCelMesh(g, new THREE.BoxGeometry(0.32, 0.03, 0.06), 0xfffdf9, {
      pos: [0, 0.06, 0],
      rot: [0, Math.PI / 4, 0],
      edges: false,
    })
    addCelMesh(g, new THREE.BoxGeometry(0.32, 0.03, 0.06), 0xfffdf9, {
      pos: [0, 0.06, 0],
      rot: [0, -Math.PI / 4, 0],
      edges: false,
    })
  } else {
    // Unmistakable Sealed 3D Letter Envelope with dark ink V-flap & orange wax seal
    addCelMesh(g, new THREE.BoxGeometry(0.48, 0.08, 0.34), 0xfffdf9, { edges: true })
    const flapPts = [
      new THREE.Vector3(-0.23, 0.048, -0.16),
      new THREE.Vector3(0, 0.048, 0.03),
      new THREE.Vector3(0, 0.048, 0.03),
      new THREE.Vector3(0.23, 0.048, -0.16),
    ]
    const flapGeo = new THREE.BufferGeometry().setFromPoints(flapPts)
    g.add(new THREE.LineSegments(flapGeo, new THREE.LineBasicMaterial({ color: INK_HEX })))
    addCelMesh(g, new THREE.CylinderGeometry(0.065, 0.065, 0.035, 12), 0xec8b53, {
      pos: [0, 0.055, 0.02],
      edges: false,
      hull: 0.14,
    })
  }
  return g
}

export function buildIsoArrow3D(
  start: [number, number, number],
  end: [number, number, number],
  color = INK_HEX
): THREE.Group {
  const g = new THREE.Group()
  const a = new THREE.Vector3(...start)
  const b = new THREE.Vector3(...end)
  const dir = new THREE.Vector3().subVectors(b, a)
  const len = Math.max(0.1, dir.length() - 0.28)
  const norm = dir.clone().normalize()

  const mat = new THREE.MeshBasicMaterial({ color })
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.025, len), mat)
  shaft.position.copy(a).addScaledVector(norm, len * 0.5)
  shaft.lookAt(b)
  g.add(shaft)

  const head = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 4), mat)
  head.position.copy(b).addScaledVector(norm, -0.14)
  head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), norm)
  g.add(head)
  return g
}
