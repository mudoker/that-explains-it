---
name: explains-this
description: Master technical explainer and multi-skill orchestrator. Deconstructs complex questions ("How does Vercel work?", "How does Postgres work?", "How does Kafka work?", "How does ChatGPT generate tokens?") across relevant domains (System Design, DSA, Protocols/Networks, Cloud Infra, AI/DL, 2D Diagrams), routes to destination skills, and synthesizes a living 3D physical interactive simulation with synchronized 2D architectural topology, discrete numerical solvers, chaos modes, and GPU throttle protection.
---

# Explains This — Master Multi-Skill Orchestrator

When the user invokes `/explains-this <topic>` or asks *"How does X work?"*, you do not provide a superficial summary. You act as the **master architect and director**, decomposing the topic across multiple specialized engineering disciplines and synthesizing a single, cohesive, living interactive explainer.

---

## 1. Multi-Skill Routing & Composition Matrix

Most real-world technical systems span multiple engineering layers. Use this matrix to route and compose skills:

| System Question | Primary Skills | Secondary Skills | Physical 3D Model | 2D Companion Diagram |
|---|---|---|---|---|
| **"How Vercel / Cloudflare works"** | `cloud-infrastructure`, `protocols-networks` | `system-design`, `visual-explainer` | Edge PoP Blades + V8 Isolates + Backhaul Fiber to Origin | Global Anycast Routing & Stale-While-Revalidate Flow |
| **"How PostgreSQL / MySQL works"** | `data-structures-algorithms`, `system-design` | `visual-explainer` | B-Tree index block + Memory Buffer Pool + WAL Spool | ACID Transaction Lifecycle & Query Planner Flow |
| **"How Apache Kafka works"** | `system-design`, `data-structures-algorithms` | `protocols-networks`, `visual-explainer` | Segmented Partition Disk Spools + Zero-Copy Bus | Consumer Group Partition Assignment & Offset Flow |
| **"How ChatGPT / LLMs work"** | `ai-deep-learning` | `cloud-infrastructure`, `data-structures-algorithms` | Volumetric QKV Tensor Grids + Expanding KV Cache Memory Tray | Token Attention Matrix Heatmap + Causal Mask |
| **"How Kubernetes works"** | `cloud-infrastructure`, `system-design` | `protocols-networks`, `visual-explainer` | 42U Server Rack + Worker Node Chassis + Pod Containers | Control Plane (etcd, scheduler, kube-proxy) Loop |
| **"How TLS 1.3 / HTTPS works"** | `protocols-networks` | `data-structures-algorithms`, `visual-explainer` | Client Chip + Server Blade + Flying Cryptographic Packets | 1-RTT Diffie-Hellman Key Exchange Ladder Sequence |
| **"How Redis / Memcached works"** | `system-design`, `data-structures-algorithms` | `protocols-networks` | Consistent Hashing Lathe Ring + RAM Memory Hash Slab | Consistent Hash Key Ring Lookup & LRU Eviction |

---

## 2. Multi-Dimensional Decomposition Workflow

When a query arrives:

### Step 1: Dissect Architectural Layers (No Code, 2 Minutes)
Break the system into its physical hardware and algorithmic reality:
1. **Compute / Host Fabric**: Where does the code run? (CPU, V8 Isolate, GPU HBM, microVM) $\rightarrow$ select physical chassis, chip, or tensor grid from `GEO.*`.
2. **Data Structure & Storage**: How is data ordered on disk or memory? (LSM-Tree, B-Tree, Append-only WAL, Hash Ring) $\rightarrow$ select memory slab, spool, or torus.
3. **Transport & Network**: How do bytes travel between clients and nodes? (Anycast BGP, QUIC UDP, TCP AIMD, TLS) $\rightarrow$ route optical conduits and packet streams.
4. **Algorithmic Solver**: What is the mathematical law? ($M/M/c$ queuing delay, Zipfian cache hits, KV Cache VRAM calculation, Roofline model).
5. **Chaos Consequence ("Break It")**: What fails in production? (Split-brain partition, cache miss storm, VRAM OOM, route flap).

### Step 2: Assemble the Composite Page
Generate a single self-contained HTML page using `kit/system-kit.js`:
- Set `command: '/explains-this'` and pills reflecting the combined domains (e.g. `['Edge Compute', 'QUIC Transport', 'LSM Storage', 'GPU Safe [M]']`).
- Combine 3D physical solids representing each tier.
- Add continuous living motion (see Section 3).
- Wire the synchronized 2D companion topology panel (`lab.companion2D`).
- Implement the chaos mode (`lab.breakIt`).

---

## 3. Mandatory Living Animations vs. GPU Throttle Protection

### Living Motion (Never Static)
Every system must be an active, breathing mechanical engine:
- **Packet Streams**: Use `lab.flow` or moving packet meshes along conduits; speed must vary dynamically with the solver throughput.
- **Buffer & Queue Dynamics**: Queues oscillate, hash rings rotate, memtables pulse with writes.
- **Thermal Heat Pulsing**: High compute load (e.g. high context length or saturated QPS) causes tensor blocks or CPU packages to emit glowing heat (`MAT.tensorHeat`).

### GPU Throttle Protection (`[M]` Key)
To prevent battery drain, high fan speeds, and GPU throttling on user machines:
- The UI includes the **`[M] Motion`** toggle in the bottom mode bar.
- When toggled to **`Static`** (or if the user's OS has `prefers-reduced-motion: reduce`):
  - All continuous animation loops pause immediately.
  - Three.js switches to **on-demand rendering** (only rendering a frame when the user interacts, orbits, or moves a slider).
  - GPU load instantly drops to **0%**.

---

## 4. Minute Structural Details & Micro-Animations

- **Never Generic Shapes**: Explanations must feature concrete physical components: fasteners, hardware latches, transceiver cages, fiber jackets, rocker arms, valve springs, spark arcs, memory channels, and bus conduits.
- **Kinetic Micro-Animations**: Continuous physical motion reflecting underlying rates (packet streams, rotating reduction gears, oscillating linkages, expanding combustion kernels).
- **Interactive Scrubber**: Dedicated degree ($0^\circ \to 720^\circ$) or timestamp scrubber enabling slow-motion micro-frame inspection.

---

## 5. Textbook Pedagogical Layout (Isometric Ligne Claire Standard)

- **Two-Column Workbench Architecture**:
  - **Left Stage (60%)**: 3D Isometric Workbench on warm drafting paper (`#FAF7F0`) with 1.5px dark ink outlines (`#1A202C`), flat 3-tone cel shading, and zero-blur offset shadows.
  - **Right Manual Folio (40%)**: Editorial textbook manual with numbered sections (`§`), mathematical derivation wells with live parametric calculators, interactive 2D diagrams, and 4-question comprehension quizzes.
- **Interactive Figure Plates**: Clickable callout badges linking directly to 3D meshes.
- **"Make Something Go Wrong" Chaos Sandbox**: Authentic failure modes with dynamic solver degradation.

---

## 6. Standalone Inlining

Always ensure the final explainer is portable and zero-dependency:
```bash
node kit/inline.mjs <name>.html
```
This inlines `system-kit.js` into the HTML file so it runs in any browser, offline, or embedded inside an iframe.
