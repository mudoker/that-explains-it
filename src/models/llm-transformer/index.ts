import * as THREE from "three"
import type { MovingPartsState } from "@/lib/three/types"
import { createLigneClairePalette } from "@/lib/three/materials"
import { attachFailureVfx } from "@/lib/three/components/failure-vfx"
import { buildTokenizerAndEmbedding } from "./tokenizer-embedding"
import { buildAttentionCore } from "./attention-core"
import { buildKvAndSampler } from "./kv-sampler"

/**
 * Frontier LLM Transformer Engine — 3-Station Volumetric Silicon Assembly:
 *   - Left   (x = -1.86): BPE Tokenizer + Embedding Slabs + Rotating RoPE Rings
 *   - Center (x =  0.00): Residual Stream + Q/K/V Grids + 6×6 Causal Attention + SwiGLU MLP/MoE
 *   - Right  (x = +1.84): NVLink Bus + HBM3e Controller + 16-Slot KV Cache + Softmax Tower
 */
export function buildLlmTransformerModel(scene: THREE.Scene, parts: MovingPartsState) {
  const pal = createLigneClairePalette(parts)
  const root = new THREE.Group()
  scene.add(root)

  buildTokenizerAndEmbedding(root, parts, pal)
  buildAttentionCore(root, parts, pal)
  buildKvAndSampler(root, parts, pal)

  attachFailureVfx(scene, parts, new THREE.Vector3(0.0, 0.1, 0))
}
