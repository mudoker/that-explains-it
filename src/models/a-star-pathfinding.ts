import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { attachInkOutline, createLigneClairePalette, tagPart } from "@/lib/three/materials"
import { buildCurvedConduit } from "@/lib/three/components/wire-pipe"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"

const WALL_SET = new Set(["2,1", "2,2", "2,3", "2,4", "4,3", "4,4", "4,5", "4,6", "5,2", "6,2"])
const OPTIMAL_PATH: [number, number][] = [
  [0, 0], [1, 0], [1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [2, 5],
  [3, 5], [3, 4], [3, 3], [3, 2], [3, 1], [4, 1], [5, 1], [6, 1],
  [7, 1], [7, 2], [7, 3], [7, 4], [7, 5], [7, 6], [7, 7],
]

/**
 * A* Heuristic Pathfinding 8x8 Isometric Terrain Grid (Strictly Grounded on Plinth, Zero Clipping!)
 */
export function buildAStarModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const root = new THREE.Group()
  scene.add(root)

  const cellSize = 0.42
  const half = (8 * cellSize) / 2 - cellSize / 2

  // Grounded Machined Drafting Plinth strictly BELOW tiles (y in [-0.36, -0.14])
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.76, 0.22, 3.76), pal.cream)
  plinth.position.y = -0.25
  attachInkOutline(plinth, 20)
  root.add(plinth)
  tagPart(parts, "terrain-grid", plinth)

  // Corner Brass Leveling Feet & Chamfered Perimeter Trim Brackets
  for (const sx of [-1.80, 1.80]) {
    for (const sz of [-1.80, 1.80]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.26, 6), pal.amber)
      bolt.position.set(sx, -0.25, sz)
      attachInkOutline(bolt, 16)
      root.add(bolt)
    }
  }

  const pathSet = new Set(OPTIMAL_PATH.map(([x, z]) => `${x},${z}`))
  let nodeIdx = 0

  for (let gx = 0; gx < 8; gx++) {
    for (let gz = 0; gz < 8; gz++) {
      const wx = gx * cellSize - half
      const wz = gz * cellSize - half
      const key = `${gx},${gz}`
      const isStart = gx === 0 && gz === 0
      const isGoal = gx === 7 && gz === 7
      const isWall = WALL_SET.has(key)
      const isPath = pathSet.has(key)

      // Base ceramic grid tile sitting cleanly ON TOP of plinth (y in [-0.14, -0.06])
      const tileMat = isPath ? pal.sandyOrange : (gx + gz) % 2 === 0 ? pal.whiteShell : pal.cream
      const tile = new THREE.Mesh(new THREE.BoxGeometry(cellSize - 0.04, 0.08, cellSize - 0.04), tileMat)
      tile.position.set(wx, -0.10, wz)
      attachInkOutline(tile, 20)
      root.add(tile)
      tagPart(parts, "terrain-grid", tile)

      if (isWall) {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(cellSize - 0.06, 0.44, cellSize - 0.06), pal.slate)
        wall.position.set(wx, 0.16, wz)
        attachInkOutline(wall, 18)
        root.add(wall)
        tagPart(parts, "obstacle-walls", wall)
        if (gx === 4 && gz === 4) {
          parts.brokenTiltParts.push({
            obj: wall,
            baseRot: wall.rotation.clone(),
            brokenRot: new THREE.Euler(0.32, 0.15, -0.38),
          })
        }
      } else if (isStart || isGoal) {
        const beacon = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.14, 0.56, 8),
          isStart ? pal.teal : pal.sandyOrange
        )
        beacon.position.set(wx, 0.22, wz)
        attachInkOutline(beacon, 18)
        root.add(beacon)
        const crown = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 8, 16), pal.amber)
        crown.rotation.x = Math.PI / 2
        crown.position.set(wx, 0.48, wz)
        attachInkOutline(crown, 16)
        root.add(crown)
        tagPart(parts, "start-goal-beacons", beacon)
        tagPart(parts, "start-goal-beacons", crown)
      } else if (!isPath && (gx + gz) % 3 === 0) {
        // Animated Open-Set Frontier Priority Column
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.16), pal.skyBlue)
        col.position.set(wx, 0.05, wz)
        attachInkOutline(col, 18)
        root.add(col)
        parts.algoNodes.push({ mesh: col, idx: nodeIdx++ })
        tagPart(parts, "open-frontier", col)
      }
    }
  }

  // Elevated Illuminated Optimal Solution Path Ribbon strictly above tiles (y = +0.06)
  const ribbonPoints = OPTIMAL_PATH.map(
    ([gx, gz]) => new THREE.Vector3(gx * cellSize - half, 0.06, gz * cellSize - half)
  )
  const pathRibbon = buildCurvedConduit({
    points: ribbonPoints,
    radius: 0.042,
    material: pal.sandyOrange,
    tubularSegments: 64,
  })
  root.add(pathRibbon)
  tagPart(parts, "optimal-ribbon", pathRibbon)

  parts.explodables.push({
    mesh: pathRibbon,
    basePos: pathRibbon.position.clone(),
    explodeDir: new THREE.Vector3(0, 0.72, 0),
  })

  attachFailureVfx(scene, parts, new THREE.Vector3(0.2, 0.35, 0.2))
}
