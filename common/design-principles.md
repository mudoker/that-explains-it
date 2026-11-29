# Editorial & Visual Design Principles

Every explanation produced by this suite adheres to the visual rigor of high-end industrial design and technical publishing. We treat abstract software systems, data structures, network protocols, cloud fabrics, and neural networks not as cartoon icons, but as **physical, tactile, engineered machines**.

---

## 1. The 3-Second Aesthetic Bar

Before motion begins, the first frame must look like an editorial photograph of a physical technical instrument:
- **Paper or Studio Void Set**: Warm archival paper (`#f3f2ee`) as default daylight set, or matte obsidian graphite (`#0d0e10`) for deep night mode.
- **Physical Solid Proportions**: Servers have standard 19-inch rack dimensions (0.4826 m wide, 44.45 mm 1U height). Chips have real die packaging (silicon die, copper heatspreader, BGA gold ball grid array). Tensors have volumetric depth.
- **True Physical Materials**: Real metallic reflectance, anisotropic brushed aluminum, turned steel, matte solder mask PCB green, gold edge connectors, and optical fiber conduits with real Fresnel transmission.
- **Soft Contact Shadows & Directional Fill**: No objects floating disconnected in air; every component sits on a grounding plane, chassis plate, or structural bus.
- **Zero Placeholder Aesthetics**: No wireframe defaults, no flat plastic unshaded cubes, no unreadable neon clutter.

---

## 2. Typography & Editorial Hierarchy

We reject dashboard clutter in favor of technical editorial clarity:

| Role | Font Family | Example Usage |
|---|---|---|
| **Hero Title** | `Instrument Serif`, `EB Garamond`, serif | "Distributed Raft Consensus", "Transformer Self-Attention", "HTTP/3 QUIC" |
| **Subtitle / Beat** | `Instrument Serif` (Italic) | *Multi-head projections & KV cache under 32k context load* |
| **Hero Metric Readout** | `Instrument Serif` (Tabular) | `99.98`, `124.5`, `3.42` |
| **Technical Labels & UI** | `Inter`, system-ui, sans-serif | "Memory Buffer Pool", "Congestion Window", "Leader Node" |
| **Equations & Data Values** | `JetBrains Mono`, monospace | `RTT = 28.4 ms`, `W = min(cwnd, rwnd)`, `QPS = 142,000` |

---

## 3. Color Tokens

```css
:root {
  /* Editorial Paper Theme */
  --paper: #f3f2ee;       /* Archival paper background */
  --ink: #141414;         /* High-contrast typography */
  --mute: #8c8b87;        /* Secondary captions, subtitles */
  --faint: #c9c7c1;       /* Border lines, scale ticks, disabled states */
  --line: #e4e2dc;        /* Partition separators, subtle frames */
  --accent: #e4572e;      /* Critical states, packet drops, redline alerts */

  /* Technical Accents */
  --status-ok: #10b981;   /* Healthy node / cache hit / ACK */
  --status-warn: #f59e0b; /* Throttled / compacting / retry */
  --status-fail: #ef4444; /* Split brain / cache miss / SYN flood */
  --signal-blue: #3b82f6; /* Data flow / active query / token emission */
}

.lab-night {
  --paper: #0d0e10;       /* Obsidian black laboratory */
  --ink: #f1efe9;         /* Warm white */
  --mute: #8e8c86;
  --faint: #4a4945;
  --line: #2a2a2a;
}
```

---

## 4. UI Layout & Composition

Every interactive artifact uses a unified, consistent viewport composition:

1. **Top Left — Prompt Pill**:
   Shows the prompt command invocation (e.g. `<b>/system-design</b> Consistent Hashing Ring with 10k vnodes`).
2. **Top Right — Capability Badges**:
   Pill badges indicating capabilities: `3D Simulation`, `Discrete Solver`, `2D Topology`, `GPU Safe [M]`.
3. **Right Middle — The Editorial Sidebar**:
   - Numbered index: `No. 01`
   - Hero serif title and italic description
   - **Hero Metric**: The single most vital metric of the system (e.g., `Throughput: 142 kQPS`, `P99 Latency: 4.2 ms`, `Attention FLOPs: 312 TFLOPS`) with a slim progress bar and status subtitle.
   - **Primary Control Slider**: The single slider that drives the system (e.g. `Traffic Load`, `Context Window`, `Network Jitter`).
4. **Bottom Left — Mode Buttons**:
   - `[Space] Pause / Run`
   - `[E] Explode / Disassemble`
   - `[C] Cutaway Section`
   - `[X] X-Ray Glass`
   - `[S] Slow Motion`
   - `[L] Labels`
   - `[D] 2D View / Split View`
   - `[M] Motion Off / On (GPU Throttle Protection & On-Demand Render)`
   - `[B] Break It (Chaos Monkey)`
5. **Bottom Expandable Drawer — "How it is computed"**:
   Exact mathematical equations, queuing formulas, and architectural trade-offs powering the simulation.

---

## 5. Living Motion vs. GPU Throttle Protection

Every explanation must be an **active, running physical machine**, not a static museum diorama:
- **Packet & Stream Conduits**: Fiber lines carry visible animated packet pulses whose speed and density reflect real throughput numbers.
- **Physical Dynamics**: Consistent hash rings rotate gently, queue buffers oscillate with load, and memtables pulse with write frequency.
- **Dynamic Thermal Glow**: Tensor cells and CPU dies pulse with heat glow (`MAT.tensorHeat`) proportional to compute FLOPs and context size.

### GPU Throttle Protection & On-Demand Mode
To guarantee zero GPU lag, thermal throttling, or battery drain on laptops:
- **Motion Toggle (`[M]` hotkey)**: Allows the viewer to freeze all continuous animation loops at any time.
- **On-Demand Rendering**: When motion is disabled, Three.js drops continuous frame loops and switches to on-demand rendering (rendering only when the viewer orbits, zooms, or adjusts a slider).
- **Reduced Motion Support**: Automatically honors `prefers-reduced-motion: reduce` on system boot.

---

## 6. Dual 3D Physical + 2D Architectural Parity

Every complex system explanation offers both:
- **3D Spatial Physical Model**: For spatial depth, internal structure, pipeline stage inspection, physical disassembly, and data packet transit.
- **2D Diagram / Architectural Topology**: For clean conceptual wiring, protocol sequence timing, node clustering, and Excalidraw-compatible hand-drawn diagrams.
- Both views stay 100% synchronized: when a node crashes or packet drops in 3D, the corresponding 2D node or edge flashes red.
