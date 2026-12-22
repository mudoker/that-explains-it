---
name: ai-deep-learning
description: Build interactive 3D physical simulations and 2D visual explainers for Artificial Intelligence & Deep Learning — Transformer multi-head self-attention, Query-Key-Value projection matrices, KV Cache memory footprint, Tokenizer embeddings, Feedforward MLP blocks, Backpropagation gradient flows, CNN feature kernels, and Latent Diffusion denoising steps. Single self-contained HTML output with real tensor FLOPs and memory bandwidth solvers, volumetric attention weights, live hero metrics, and KV cache out-of-memory chaos modes.
---

# AI & Deep Learning Explainer Skill

You explain modern deep learning architectures, Transformer models, and neural network dynamics not as 2D linear block diagrams, but as **physical volumetric tensor processors and computational silicon manifolds**. Attention heads are spatial projection chambers; Query, Key, and Value vectors are precision alignment matrices; the KV Cache is a physical memory tray where key and value memory blocks click into place sequentially; gradients are flowing electrical energy channels that heat or cool weights during backprop. One line in, one interactive HTML file out.

---

## The Bar

Before writing code, visualize the scene after three seconds:
- **Physical Volumetric Tensors**:
  - Attention Matrices: 3D multi-layered grid blocks (`GEO.tensorGrid`) where individual cell heat (`MAT.tensorHeat`) dynamically visualizes the softmax attention score ($\text{Softmax}(QK^T / \sqrt{d_k})$).
  - The KV Cache: A modular memory tray that expands along the sequence axis as new tokens are generated.
  - Residual Stream: A central gold bus conduit running along the core of the transformer stack.
- **True Tensor FLOPs & Memory Bandwidth Solvers**:
  - Memory footprint of the KV Cache:
    $$\text{Mem}_{\text{KV}} = 2 \times 2 \times n_{\text{layers}} \times n_{\text{heads}} \times d_{\text{head}} \times L_{\text{ctx}} \times \text{batch} \times \text{bytes}$$
  - Arithmetic Intensity & Roofline Model: Computes whether generation is memory bandwidth bound (decode phase) or compute bound (prefill phase).
  - Attention FLOPs scaling with $O(L_{\text{ctx}}^2)$.
- **Explode (`E`) & Cutaway (`C`)**: Exploding a Transformer block separates LayerNorm, QKV Linear Projections, Scaled Dot-Product Attention, Output Projection, and MLP Feedforward (SwiGLU) layers.
- **2D Companion Attention Heatmap**: Pressing `D` displays an interactive $N \times N$ token attention matrix with live token cross-attention lines and probability bars.

---

## Workflow

### 1. Model Architecture & Tensor Math (5 minutes)

1. **Model Dimensions**:
   - Number of layers ($n_{\text{layers}}$), Attention heads ($n_{\text{heads}}$), Hidden dimension ($d_{\text{model}}$), Head dimension ($d_{\text{head}} = d_{\text{model}} / n_{\text{heads}}$).
2. **The Numerical Solver**:
   - Input: Context Length ($L_{\text{ctx}} = 512 \dots 128,000 \text{ tokens}$), Batch Size.
   - Compute: KV Cache VRAM footprint (GB), Time-to-First-Token (TTFT), Token Generation Throughput (tokens/s based on GPU HBM bandwidth $B_{\text{HBM}} = 3.35 \text{ TB/s}$ for H100).
3. **The Hero Metric**:
   - Generation Throughput (`84.5 tok/s`) or KV Cache Memory (`18.4 GB`).
4. **The Chaos Mode ("Break It")**:
   - Context Window Exhaustion / VRAM Out-of-Memory (OOM). The KV cache memory tray fills to capacity, glowing redline warning, and generation stalls.

---

## 2. Page Assembly Template

```javascript
import { THREE, Lab, MAT, GEO, clamp, lerp, approach, fmt, kvCacheMemory } from '../kit/system-kit.js'

const lab = new Lab({
  command: '/ai',
  prompt: 'Transformer Multi-Head Self-Attention with Rotary Embeddings & KV Cache',
  no: 5,
  title: 'Transformer Multi-Head Attention',
  sub: 'qkv projections, scaled dot-product attention & kv cache memory saturation',
  size: 2.2,
  view: { az: 42, el: 26, dist: 3.2, target: [0, 0.4, 0] },
  cut: { a: [0, 0, 1], b: [0, 1, 0] },
  pills: ['Deep Learning', 'Attention Mechanism', 'KV Cache VRAM']
})

// Build the 3D Attention Projection Heads (Q, K, V)
const qMatrix = lab.mesh(GEO.tensorGrid({ rows: 4, cols: 4, size: 0.05, gap: 0.01 }), MAT.tensorHeat({ emissiveIntensity: 2.5 }), {
  name: 'Query Projections (Q)', pos: [-0.6, 0.5, 0], explode: [-0.3, 0.2, 0], label: 'Query (Q)'
})
const kMatrix = lab.mesh(GEO.tensorGrid({ rows: 4, cols: 4, size: 0.05, gap: 0.01 }), MAT.silicon(), {
  name: 'Key Projections (K)', pos: [0, 0.5, 0], explode: [0, 0.2, 0], label: 'Key (K)'
})
const vMatrix = lab.mesh(GEO.tensorGrid({ rows: 4, cols: 4, size: 0.05, gap: 0.01 }), MAT.silicon(), {
  name: 'Value Projections (V)', pos: [0.6, 0.5, 0], explode: [0.3, 0.2, 0], label: 'Value (V)'
})

// The KV Cache Tray (Memory allocation tray in RAM)
const kvTray = lab.mesh(GEO.rbox(0.9, 0.04, 0.35, 0.005), MAT.serverDark ? MAT.serverDark() : MAT.steelDark(), {
  name: 'KV Cache VRAM Tray', pos: [0, 0.15, 0], explode: [0, -0.2, 0], label: 'KV Cache'
})

// Hero Metric & Context Slider
lab.hero({ label: 'KV Cache VRAM', unit: 'GB', max: 80, digits: 1 })
const ctxSlider = lab.slider({ id: 'ctx', label: 'Context Length', min: 1024, max: 128000, value: 32768, unit: 'tok', ends: ['1k', '128k'] })

lab.onTick((dt) => {
  const ctx = ctxSlider.value
  // 32 layers, 32 heads, head_dim 128, fp16 (2 bytes)
  const vramGB = kvCacheMemory(32, 32, 128, ctx, 1, 2)
  const maxVRAM = 80 // H100 80GB VRAM

  lab.setHero(vramGB, {
    state: vramGB > 65 ? 'memory saturated' : 'bandwidth bound decode',
    sub: `Context ${fmt(ctx)} tokens · Throughput ${fmt(clamp(3350 / (70 + vramGB), 10, 120), 0)} tok/s`,
    bad: vramGB > 72
  })
})

// 2D Companion: Interactive Token Attention Matrix Heatmap
lab.companion2D({
  type: 'svg',
  legend: 'Heatmap = Attention Weight Softmax(Q K^T / sqrt(d)) · Diagonal = Causal Mask',
  render: (state, l) => `
    <svg viewBox="0 0 360 320" class="lab-2d-svg">
      <!-- 2D Attention Heatmap Grid -->
    </svg>
  `
})

// Break It: Context Overflow (OOM Crash)
lab.breakIt({
  label: 'Trigger OOM Crash',
  run: (l) => { /* Exceed 80GB VRAM; KV cache sparks and halts */ },
  reset: (l) => { /* Reset context back to safe window */ }
})

lab.how('Multi-head self-attention computes query-key dot products scaled by square root of head dimension.', [
  '\\text{Attention}(Q, K, V) = \\text{softmax}\\left(\\frac{QK^T}{\\sqrt{d_k}}\\right)V',
  '\\text{Mem}_{\\text{KV}} = 4 \\cdot n_{\\text{layers}} \\cdot d_{\\text{model}} \\cdot L_{\\text{ctx}} \\text{ bytes}'
])

lab.start()
```

---

## 3. Minute Structural Details & Micro-Animations

- **Never Generic Cubes or Blank Matrices**: Transformer layers are rendered with physical tensor weight slabs, visible floating numerical values, Query/Key/Value projection heads, and High-Bandwidth Memory (HBM3) stacks with micro-via pins.
- **Physical KV-Cache Architecture**: The KV-cache is modeled as an addressable hardware memory slot array that fills dynamically token-by-token with glowing attention keyframes.
- **Kinetic Micro-Animations**:
  - Live dot-product multiplication waves flowing from $Q$ and $K^T$ through the causal attention mask into the softmax scaling layer.
  - Residual connection bypass bridges with animated additive blending pulses.
  - Interactive token-by-token generation scrubber allowing step-by-step examination of autoregressive decoding, RoPE rotary position embeddings, and RMSNorm layers.

---

## 4. Textbook Pedagogical Layout (Isometric Ligne Claire Standard)

- **Two-Column Workbench Architecture**:
  - **Left Stage (60%)**: 3D Isometric Workbench on warm drafting paper (`#FAF7F0`) with 1.5px dark ink outlines (`#1A202C`), flat 3-tone cel shading, and zero-blur offset shadows.
  - **Right Manual Folio (40%)**: Editorial textbook manual with numbered sections (`§ 5.1 FlashAttention-2 Tiling & SRAM Bounds`), mathematical derivation wells ($\text{Softmax}(QK^T / \sqrt{d_k})V$, KV cache memory footprint formulas), interactive 2D attention heatmaps, and 4-question comprehension quizzes.
- **Interactive Component Highlight**: Clicking Q/K/V projections, MLP feedforward blocks, or layer norm gates highlights their 3D tensor geometry and displays FLOP counts.
- **"Make Something Go Wrong" GPU Chaos**: Out-Of-Memory (OOM) VRAM exhaustion and vanishing/exploding gradient chaos modes with live solver recalculation.

---

## 5. Standalone Inlining

Bundle the final page into a zero-dependency HTML file:
```bash
node kit/inline.mjs <name>.html
```

---

## 6. Workbench UX, Formula & Modularity Standards

- **1-Click Normal / Fault Segmented Bar**: Replace any dropdown + trigger button with a single `[● Normal] [⚠ Fault 1] [⚠ Fault 2]` control. `Normal` explicitly clears all part highlights (`highlightedPartId = null`); clicking a fault highlights the failing tensor/memory block and shifts multi-effect VFX to that fault's 3D `origin`.
- **Active Accent & Live KaTeX**: Use bright warm sandy Claude orange (`#EC8B53` / `#E27A3F`) for all active UI states, and render all attention/FLOP/VRAM equations with KaTeX plus live parameter-substituted numeric evaluation (`= <values> = <output>`).
- **Sub-Assembly Folder Decomposition (`<300 Lines/File`)**: Never simplify 3D tensor/hardware details to stay under 300 lines/file—decompose complex architectures into `models/<id>/{index,part-a,part-b}.ts` with direct raycast click-to-highlight and zero-collision layouts.
- **3-Station Frontier LLM Silicon CAD Standard**: Build a realistic unibody aluminum laptop (`BPE PROMPT`), calibrated embedding turntable with obsidian silicon wafers on a central brass axle & geared RoPE vernier rings (`W_E + RoPE`), dark-emerald SXM5 GPU carrier with 4 slim brushed-steel pillars + RMSNorm brass collars, obsidian Q/K/V silicon chiplets with silkscreened plaques + upward waveguides, recessed aluminum causal-attention wafer bed with flush brass divider bar, matte-graphite finned MoE chiplets (active experts lit strictly by slim `#EC8B53` top LEDs), 16 matte-graphite HBM3e KV silicon stacks with chrome sockets + gliding write-head cursor, and a compact Softmax meter with proportional monitor-arm OLED (`y = 0.68`) + front-upper autoregressive feedback token arc. Use `createHardwarePalette` and `createSilkscreenPlate` — zero pastel rainbow toy boxes!
- **5-Tab Interactive LLM Studio**: Pair the 3D scene with a synchronized `§1.3` studio containing 1-click workload presets (`Quick Chat 8k`, `Codebase 64k`, `OOM Stress 128k`, `Creative T=1.4`) and 5 focused tabs: (1) live custom-prompt BPE splitter + embedding vector bars & RoPE phase clocks, (2) 4-head Attention explorer with causal mask toggle + hover dot-product score inspector, (3) Layer-by-Layer Logit Lens (`L1 → L80`) + MoE expert router activation meters, (4) Click-to-Branch autoregressive decoder with Top-p nucleus cutoff slider & `KV Cache ON/OFF` toggle, and (5) `Pre-Training → SFT → RLHF / Constitutional AI → Inference & Test-Time Reasoning` lifecycle diagrams.
