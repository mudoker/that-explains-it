import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { buildTurbofanModel } from "./turbofan/index.ts"
import { buildRadialEngineModel } from "./radial-engine/index.ts"
import { buildSplitAcModel } from "./split-air-conditioner/index.ts"
import { buildAStarModel } from "./a-star-pathfinding"
import { buildQuickSortModel } from "./quicksort-partition"
import { buildDijkstraModel } from "./dijkstra-graph"

export interface ModelConfig {
  builder: (scene: THREE.Scene, parts: MovingPartsState) => void
  camera: { az: number; el: number; dist: number }
  sceneSpanUnits: number
}

export const MODEL_REGISTRY: Record<string, ModelConfig> = {
  turbofan: {
    builder: buildTurbofanModel,
    camera: { az: 46, el: 20, dist: 5.2 },
    sceneSpanUnits: 4.1,
  },
  "radial-engine": {
    builder: buildRadialEngineModel,
    camera: { az: 34, el: 18, dist: 5.2 },
    sceneSpanUnits: 4.2,
  },
  "split-air-conditioner": {
    builder: buildSplitAcModel,
    camera: { az: 24, el: 18, dist: 5.4 },
    sceneSpanUnits: 4.4,
  },
  "a-star-pathfinding": {
    builder: buildAStarModel,
    camera: { az: 42, el: 38, dist: 5.6 },
    sceneSpanUnits: 3.7,
  },
  "quicksort-partition": {
    builder: buildQuickSortModel,
    camera: { az: 22, el: 22, dist: 5.6 },
    sceneSpanUnits: 4.4,
  },
  "dijkstra-graph": {
    builder: buildDijkstraModel,
    camera: { az: 36, el: 36, dist: 5.4 },
    sceneSpanUnits: 4.4,
  },
}
