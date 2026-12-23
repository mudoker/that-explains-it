import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { buildTurbofanModel } from "./turbofan/index.ts"
import { buildRadialEngineModel } from "./radial-engine/index.ts"
import { buildSplitAcModel } from "./split-air-conditioner/index.ts"
import { buildBladelessFanModel } from "./bladeless-fan/index.ts"
import { buildBluetoothSpeakerModel } from "./bluetooth-speaker/index.ts"
import { buildAirPurifierModel } from "./air-purifier/index.ts"
import { buildUltrasonicDiffuserModel } from "./ultrasonic-diffuser/index.ts"
import { buildMagSafeChargerModel } from "./magsafe-charger/index.ts"
import { buildWifiRouterModel } from "./wifi-router/index.ts"
import { buildPocketLighterModel } from "./pocket-lighter/index.ts"
import { buildDesktopMonitorModel } from "./desktop-monitor/index.ts"
import { buildTeslaEvModel } from "./tesla-ev/index.ts"
import { buildShazamEngineModel } from "./shazam-engine/index.ts"
import { buildLlmTransformerModel } from "./llm-transformer/index.ts"
import { buildInternetEngineModel } from "./internet-engine/index.ts"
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
  "bladeless-fan": {
    builder: buildBladelessFanModel,
    camera: { az: 34, el: 16, dist: 5.6 },
    sceneSpanUnits: 3.9,
  },
  "bluetooth-speaker": {
    builder: buildBluetoothSpeakerModel,
    camera: { az: 28, el: 18, dist: 4.6 },
    sceneSpanUnits: 3.1,
  },
  "air-purifier": {
    builder: buildAirPurifierModel,
    camera: { az: 32, el: 18, dist: 5.4 },
    sceneSpanUnits: 3.6,
  },
  "ultrasonic-diffuser": {
    builder: buildUltrasonicDiffuserModel,
    camera: { az: 30, el: 20, dist: 4.8 },
    sceneSpanUnits: 2.9,
  },
  "magsafe-charger": {
    builder: buildMagSafeChargerModel,
    camera: { az: 36, el: 18, dist: 5.2 },
    sceneSpanUnits: 3.6,
  },
  "wifi-router": {
    builder: buildWifiRouterModel,
    camera: { az: 16, el: 24, dist: 5.8 },
    sceneSpanUnits: 4.6,
  },
  "pocket-lighter": {
    builder: buildPocketLighterModel,
    camera: { az: 28, el: 16, dist: 4.6 },
    sceneSpanUnits: 3.1,
  },
  "desktop-monitor": {
    builder: buildDesktopMonitorModel,
    camera: { az: 34, el: 16, dist: 5.8 },
    sceneSpanUnits: 4.2,
  },
  "tesla-ev": {
    builder: buildTeslaEvModel,
    camera: { az: 40, el: 20, dist: 6.2 },
    sceneSpanUnits: 4.9,
  },
  "shazam-audio-fingerprinting": {
    builder: buildShazamEngineModel,
    camera: { az: 16, el: 22, dist: 6.0 },
    sceneSpanUnits: 4.8,
  },
  "llm-transformer-engine": {
    builder: buildLlmTransformerModel,
    camera: { az: 18, el: 22, dist: 6.1 },
    sceneSpanUnits: 4.9,
  },
  "internet-request-response": {
    builder: buildInternetEngineModel,
    camera: { az: 18, el: 22, dist: 6.1 },
    sceneSpanUnits: 4.9,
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
