import type { MachineDefinition } from "@/types/machine"
import { solveLlmInference } from "./llm-solver"

export const LLM_MACHINES: MachineDefinition[] = [
  {
    id: "llm-transformer-engine",
    name: "Frontier LLM Transformer Engine (ChatGPT / Claude)",
    shortName: "LLM Transformer",
    category: "Deep Learning",
    tagline:
      "BPE tokens → Embedding + RoPE → Multi-Head Causal Attention → SwiGLU MLP/MoE → KV Cache HBM3e → Softmax autoregressive loop.",
    description:
      "A decoder-only Transformer inference engine running on an 80 GB H100 SXM GPU. Every prompt is sliced into subword token IDs, mapped into high-dimensional residual-stream vectors rotated by RoPE, mixed through masked self-attention and SwiGLU/MoE feed-forward layers, cached as Key/Value matrices in HBM3e, and sampled token-by-token through temperature-scaled softmax.",
    dimensions: {
      length: "4.1 m",
      diameter: "1.2 m",
      weight: "80 GB HBM3e / 3.35 TB/s",
      scale: "Logical 3-Station Silicon Bench",
    },
    operatingPoint: "70B GQA Transformer, 16k ctx, 32 Heads, FP8/INT4 Weights + FP16 KV Cache (~72 tok/s)",
    breakScenario: {
      title: "KV Cache VRAM Out-of-Memory (OOM)",
      consequence:
        "Context length expansion floods HBM3e past 80 GB while memory bandwidth saturates, stalling token decode completely.",
      solverImpact:
        "Decode throughput plunges to 0 tok/s, TTFT spikes past 2,400 ms, and attention blocks enter fault shutdown.",
    },
    failureModes: [
      {
        id: "kv-cache-oom",
        title: "KV Cache OOM",
        shortName: "KV OOM",
        cause: "Long context length pushes active FP16 Key/Value tensors past the 80 GB HBM3e ceiling.",
        consequence: "Memory allocator halts generation and thermal hotspots flare across the KV tray.",
        solverImpact: "Throughput drops to 0 tok/s; CUDA out-of-memory fault triggered.",
        affectedPartId: "kv-cache-tray",
        effect: "fire",
        origin: [1.84, -0.05, 0],
      },
      {
        id: "attention-collapse",
        title: "Attention Loop",
        shortName: "Attn Loop",
        cause: "Repetitive logits and degraded temperature scaling trap attention heads in self-reinforcing cycles.",
        consequence: "Matrix weights fracture onto a single token column, repeating boilerplate endlessly.",
        solverImpact: "Effective entropy collapses and output quality fails.",
        affectedPartId: "attention-matrix",
        effect: "mechanical",
        origin: [0.0, 0.24, 0],
      },
      {
        id: "hbm-bandwidth-wall",
        title: "HBM Memory Wall",
        shortName: "HBM Wall",
        cause: "Every generated token streams all model weights plus the full KV cache over the interconnect.",
        consequence: "Compute cores sit idle waiting for memory transfers across NVLink/HBM channels.",
        solverImpact: "Decode latency rises sharply; smoke marks the saturated memory fabric.",
        affectedPartId: "nvlink-fabric",
        effect: "smoke",
        origin: [0.95, -0.35, 0],
      },
    ],
    heroMetric: {
      label: "Decode Speed",
      unit: "tok/s",
      max: 200,
      initial: 72,
      compute: (inputs, isBroken) => {
        const res = solveLlmInference(inputs, isBroken)
        return {
          value: res.tokPerSec,
          formatted: res.isOom ? "0.0" : res.tokPerSec.toFixed(1),
          state: res.isOom
            ? `OOM (${res.totalVramGb}/${res.vramLimitGb} GB)`
            : res.totalVramGb > 68
              ? `VRAM Near Limit · ${res.totalVramGb} GB`
              : `HBM Bound · ${res.totalVramGb}/${res.vramLimitGb} GB`,
          subText: `Weights ${res.weightsGb} GB + KV ${res.kvCacheGb} GB • TTFT ${res.ttftMs} ms • ${res.nLayers} Layers • H≈${res.entropyBits} b`,
          isWarning: res.isOom || res.totalVramGb > 68,
        }
      },
    },
    equations: [
      {
        name: "Scaled Dot-Product Causal Attention",
        formula: "\\text{Attention}(Q,K,V) = \\text{softmax}\\!\\left(\\frac{QK^T}{\\sqrt{d_k}} + M\\right)V",
        description:
          "Computes pairwise similarity between Queries and Keys, scales by 1/√d_k, applies the -∞ future causal mask M, and aggregates Values.",
        evaluateLatex: (inputs, isBroken) => {
          const res = solveLlmInference(inputs, isBroken)
          const tone = isBroken ? "#DF6347" : "#D96D36"
          return `d_k = 128,\\; H = {\\color{#D96D36}${res.activeHeads}},\\; L = {\\color{#D96D36}${res.contextLen}\\text{k}} \\implies \\text{Prefill Attn} = {\\color{${tone}}\\mathbf{${res.attnPflops}\\text{ PFLOPs}}}`
        },
      },
      {
        name: "KV Cache HBM3e Memory Footprint",
        formula: "\\text{Mem}_{\\text{KV}} = 2 \\cdot n_L \\cdot n_{\\text{kv}} \\cdot d_h \\cdot L_{\\text{ctx}} \\cdot b_{\\text{fp16}}",
        description:
          "Stores Key & Value vectors across every layer and token so decode skips recomputing historical attention projections.",
        evaluateLatex: (inputs, isBroken) => {
          const res = solveLlmInference(inputs, isBroken)
          const tone = res.isOom ? "#DF6347" : "#0F827D"
          return `= 2 \\cdot {\\color{#D96D36}${res.nLayers}} \\cdot {\\color{#D96D36}${Math.max(2, res.activeHeads / 4)}} \\cdot 128 \\cdot ${res.contextLen}k \\cdot 2\\text{B} = {\\color{${tone}}\\mathbf{${res.kvCacheGb}\\text{ GB}}} \\;\\; (\\text{Tot } ${res.totalVramGb}/80\\text{ GB})`
        },
      },
      {
        name: "Memory-Bandwidth Decode Roofline",
        formula: "\\text{TPS}_{\\text{decode}} \\approx \\frac{\\eta \\cdot B_{\\text{HBM}}}{\\text{Mem}_{\\text{weights}} + \\text{Mem}_{\\text{KV}}}",
        description:
          "Autoregressive generation reads the full model weights and KV cache per single output token, making it HBM bandwidth-bound.",
        evaluateLatex: (inputs, isBroken) => {
          const res = solveLlmInference(inputs, isBroken)
          if (res.isOom) {
            return `= \\frac{0.82 \\cdot 3350\\text{ GB/s}}{{\\color{#DF6347}${res.totalVramGb}\\text{ GB} > 80\\text{ GB}}} = {\\color{#DF6347}\\mathbf{0.0\\text{ tok/s}\\;(\\text{OOM})}}`
          }
          return `= \\frac{0.82 \\cdot 3350\\text{ GB/s}}{{\\color{#D96D36}${res.weightsGb}} + {\\color{#D96D36}${res.kvCacheGb}}} = \\mathbf{${res.tokPerSec.toFixed(1)}\\text{ tok/s}}`
        },
      },
      {
        name: "Temperature-Scaled Next-Token Softmax",
        formula: "P(x_i) = \\frac{\\exp(z_i / T)}{\\sum_j \\exp(z_j / T)}",
        description:
          "Dividing raw vocabulary logits z_i by temperature T sharpens top choices (T→0) or flattens diversity (T>1) before top-p sampling.",
        evaluateLatex: (inputs, isBroken) => {
          const res = solveLlmInference(inputs, isBroken)
          const regime = res.temperature < 0.4 ? "Greedy / Focused" : res.temperature > 1.1 ? "Creative / Flat" : "Balanced Nucleus"
          return `T = {\\color{#D96D36}${res.temperature.toFixed(1)}} \\implies H(P) \\approx \\mathbf{${res.entropyBits}\\text{ bits}} \\;\\; (\\text{${regime}})`
        },
      },
    ],
    parts: [
      { id: "bpe-tokenizer", name: "BPE Subword Tokenizer Unit", material: "LUT Firmware / OLED Screen", count: 1, role: "Text → Integer Token IDs", massKg: 0 },
      { id: "embedding-rope", name: "Embedding Matrix & RoPE Rings", material: "Rotary Phase Silicon / W_E", count: 3, role: "Vectors + Positional Rotation", massKg: 0 },
      { id: "sxm-carrier", name: "SXM GPU Carrier & Vapor Shroud", material: "Anodized Al / Copper Plate", count: 1, role: "Thermal & Power Substrate", massKg: 4.5 },
      { id: "residual-stream", name: "Central Gold Residual Stream Bus", material: "RMSNorm / Skip Conduit", count: 1, role: "Cross-Layer Information Highway", massKg: 0 },
      { id: "qkv-projections", name: "Volumetric Q, K, V Projections", material: "3× Tensor Core Matrix Slabs", count: 3, role: "Linear Query/Key/Value Split", massKg: 0 },
      { id: "attention-matrix", name: "6×6 Causal Attention Heatmap", material: "Masked Softmax Energy Grid", count: 36, role: "Token-to-Token Context Mixing", massKg: 0 },
      { id: "mlp-swiglu", name: "SwiGLU MLP & MoE Expert Tier", material: "Gate/Up/Down Tensor Slabs", count: 4, role: "Factual Knowledge Recall", massKg: 0 },
      { id: "nvlink-fabric", name: "NVLink / HBM3e Interconnect", material: "High-Speed Optical/Cu Bus", count: 2, role: "KV & Weight Tensor Streaming", massKg: 0.4 },
      { id: "hbm-controller", name: "HBM3e Memory Controller Bay", material: "6-Layer PCB / Copper Pipes", count: 1, role: "3.35 TB/s Memory Arbitration", massKg: 1.8 },
      { id: "gpu-cooling", name: "Twin Rear Axial Cooling Fans", material: "7-Blade Polycarbonate / Grille", count: 2, role: "Thermal Dissipation", massKg: 0.6 },
      { id: "kv-cache-tray", name: "16-Slot Expanding KV Cache Tray", material: "HBM3e Key/Value Block Array", count: 16, role: "Past Context State Storage", massKg: 0 },
      { id: "lm-head-sampler", name: "LM Head Softmax & Sampler Tower", material: "8-Bar Logit + Live Telemetry", count: 8, role: "Next-Token Probability Output", massKg: 0 },
    ],
    inputs: [
      { id: "contextLen", label: "Context Length", min: 2, max: 128, defaultVal: 16, unit: "k tok", step: 2 },
      { id: "modelParams", label: "Model Size (Active)", min: 7, max: 120, defaultVal: 70, unit: "B", step: 1 },
      { id: "temperature", label: "Sampling Temperature", min: 0.1, max: 1.8, defaultVal: 0.7, unit: "T", step: 0.1 },
      { id: "activeHeads", label: "Attention Heads", min: 8, max: 64, defaultVal: 32, unit: "heads", step: 8 },
    ],
    colorAccent: "text-violet-500",
  },
]
