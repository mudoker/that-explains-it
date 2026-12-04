import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { attachInkOutline, createLigneClairePalette, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"

const NODE_COORDS: [number, number][] = [
  [-1.65, 0.0],   // 0: Source S
  [-0.85, -0.95], // 1: A
  [-0.85, 0.95],  // 2: B
  [0.0, 0.0],     // 3: C (Center hub)
  [0.85, -1.0],   // 4: D
  [0.85, 1.0],    // 5: E
  [1.65, -0.45],  // 6: F
  [1.65, 0.55],   // 7: Target T
]

const EDGES: [number, number, boolean][] = [
  [0, 1, true], [0, 2, false], [1, 3, true], [2, 3, false],
  [1, 4, false], [2, 5, false], [3, 4, true], [3, 5, false],
  [4, 6, true], [5, 7, false], [6, 7, true], [3, 7, false],
]

/**
 * Dijkstra's Shortest-Path Weighted Graph Network (Grounded Drafting Board, Zero Clipping!)
 */
export function buildDijkstraModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const root = new THREE.Group()
  scene.add(root)

  // Grounded Machined Board + Corner Brass Feet strictly below pedestals (y in [-0.46, -0.26])
  const board = new THREE.Mesh(new THREE.BoxGeometry(4.42, 0.20, 3.02), pal.cream)
  board.position.y = -0.36
  attachInkOutline(board, 20)
  root.add(board)

  for (const sx of [-2.08, 2.08]) {
    for (const sz of [-1.38, 1.38]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.24, 6), pal.amber)
      bolt.position.set(sx, -0.36, sz)
      attachInkOutline(bolt, 16)
      root.add(bolt)
    }
  }

  // 8 Octagonal Vertex Pedestals sitting flush on y = -0.26
  NODE_COORDS.forEach(([x, z], idx) => {
    const isSource = idx === 0
    const isTarget = idx === 7
    const mat = isSource ? pal.teal : isTarget ? pal.sandyOrange : pal.skyBlue

    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.36, 8), mat)
    pedestal.position.set(x, -0.08, z)
    attachInkOutline(pedestal, 18)
    root.add(pedestal)
    tagPart(parts, "graph-nodes", pedestal)

    const baseCollar = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.022, 6, 16), pal.darkInk)
    baseCollar.rotation.x = Math.PI / 2
    baseCollar.position.set(x, -0.25, z)
    root.add(baseCollar)

    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 8), pal.whiteShell)
    cap.position.set(x, 0.16, z)
    attachInkOutline(cap, 18)
    root.add(cap)
    parts.algoNodes.push({ mesh: cap, idx })
    tagPart(parts, "graph-nodes", cap)

    if (idx === 3) {
      parts.brokenTiltParts.push({
        obj: pedestal,
        baseRot: pedestal.rotation.clone(),
        brokenRot: new THREE.Euler(0.3, 0, -0.35),
      })
    }
  })

  // Curved Weighted Optical Edge Conduits with Midpoint Brass Weight Collars
  const edgesGroup = new THREE.Group()
  root.add(edgesGroup)

  EDGES.forEach(([u, v, isSpt]) => {
    const [x1, z1] = NODE_COORDS[u]
    const [x2, z2] = NODE_COORDS[v]
    const midX = (x1 + x2) / 2
    const midZ = (z1 + z2) / 2
    const archY = isSpt ? 0.38 : 0.18

    const conduit = buildCurvedConduit({
      points: [
        new THREE.Vector3(x1, 0.04, z1),
        new THREE.Vector3(midX, archY, midZ),
        new THREE.Vector3(x2, 0.04, z2),
      ],
      radius: isSpt ? 0.042 : 0.026,
      material: isSpt ? pal.sandyOrange : pal.copper,
    })
    edgesGroup.add(conduit)
    tagPart(parts, isSpt ? "spt-backbone" : "weighted-conduits", conduit)

    // Calibrated Brass Weight Collar Ring at midpoint apex
    const collar = new THREE.Mesh(new THREE.TorusGeometry(isSpt ? 0.075 : 0.055, 0.02, 8, 16), pal.amber)
    collar.position.set(midX, archY, midZ)
    attachInkOutline(collar, 18)
    edgesGroup.add(collar)
    tagPart(parts, "weight-collars", collar)
  })

  parts.explodables.push({
    mesh: edgesGroup,
    basePos: edgesGroup.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.65, 0),
  })

  attachFailureVfx(scene, parts, new THREE.Vector3(0, 0.35, 0))
}
