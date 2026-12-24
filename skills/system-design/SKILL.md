---
name: system-design
description: Build interactive 3D physical simulations and 2D architectural topology explainers for distributed system design — load balancers, distributed caches, sharded databases, microservices, consensus clusters (Raft/Paxos), event streaming (Kafka), and message queues. Single self-contained HTML output with real queuing math, cutaway disassembly, live hero metrics, and chaos monkey failure modes.
---

# System Design Explainer Skill

> [!IMPORTANT]
> **Mandatory Multi-Page Wiki Architecture (Archetype B — Abstract / Distributed Systems):**
> Inside multi-topic workbench apps (like `that-explains-it`), distributed system designs (load balancers, distributed caches, sharded databases, Raft/Paxos consensus, Kafka, message queues) are **abstract multi-node architectures**, NOT tangible tabletop machinery.
> - **DO** structure them as an **Interactive Encyclopedia / Wiki** (matching `CryptoPage.tsx`) with sequential `§1–§6` chapters, sticky right-hand Wiki Infobox + Anchor TOC, top interactive sandbox, comparison tables, cross-links, and **multiple embedded `Iso3DStage` 3D isometric conceptual dioramas** (actors, load balancers, caches, server clusters, animated traffic, and synchronized narrative strips).
> - **DO NOT** force abstract distributed systems into a single `MechanismStage` tabletop CAD assembly with `Solid / Section / Exploded / X-Ray` tabs.

You build distributed systems the way a principal architect explains an outage inside a living encyclopedia: spatial 3D isometric conceptual dioramas, animated traffic flows, and real queuing equations.

---

## The Bar

Before writing code, visualize the frame the viewer sees after three seconds:
- **Spatial Architectural Topology**: Not a flat, disembodied card grid, but physical 1U/2U server blades arranged in clean tiers (Edge Ingress, API Gateway Mesh, Stateless Service Cluster, Sharded Cache, Distributed Storage, Replication Bus).
- **Physical Materials**: Brushed aluminum chassis, anodized faceplates, illuminated LED status arrays (`MAT.ledGreen`, `MAT.ledAmber`, `MAT.ledRed`), polished copper bus bars, and glass optical fiber conduits with real Fresnel transmission.
- **The Grounded Studio**: The entire cluster sits on an archival paper set (`--paper: #f3f2ee`) or night obsidian set (`--paper: #0d0e10`), with realistic directional fill light and contact shadows.
- **Computed Real-Time Numbers**: Throughput (QPS), P99 latency (ms), cache hit ratios (Zipf distribution), replication lag (ms), and quorum sizes are computed on every animation tick using queuing theory formulas—never hardcoded.
- **Disassembly & Cutaway**: Pressing `E` (Explode) separates the cluster tiers along the spatial axis; pressing `C` (Cutaway) slices open a server node with solid brick-red section caps to reveal its internal DRAM buffer pool and NVMe storage controller.
- **2D Companion Topology**: Pressing `D` (2D View) slides open a synchronized architectural topology panel (SVG/Excalidraw-compatible) showing active network traffic, data payloads, and failed node highlights.

---

## Workflow

### 1. Architectural Architecture & Math Spec (5 minutes, no code)

Write down in the top comment block:
1. **The System Topology**:
   - The tiers: Client ingress, API gateways, service nodes, distributed cache, primary/replica storage.
   - Physical dimensions: Server rack cabinet (0.6 m × 1.8 m × 0.8 m) or modular cluster layout.
2. **The Discrete Solver Model**:
   - $\lambda$ (arrival rate in req/s) driven by the traffic slider.
   - $\mu$ (service capacity per node in req/s).
   - $M/M/c$ queuing equation for P99 tail latency: $W_{p99} = \frac{1}{\mu - \lambda/c} \cdot \left(1 + \frac{\rho}{1 - \rho} \ln(100)\right)$.
   - Cache hit ratio using Zipfian power law: $\text{HitRatio} = (C/N)^{1 - \alpha}$.
3. **The Hero Metric**:
   - The one vital number: Cluster Throughput (`142 kQPS`), P99 Latency (`4.2 ms`), or Availability (`99.999%`).
4. **The Input Slider**:
   - Traffic Load (`1,000` to `100,000` RPS), Write/Read Ratio, or Cluster Node Count.
5. **The Chaos Mode ("Break It")**:
   - Primary Node Crash / Network Partition / Cache Eviction Storm. The solver computes the cascading failover consequence: queuing delay spikes, election packets race, hero metric turns red (`bad: true`).

---

## 2. Page Assembly from Kit

```javascript
import { THREE, Lab, MAT, GEO, clamp, lerp, approach, fmt, queuingM_M_1, cacheZipf } from '../kit/system-kit.js'

const lab = new Lab({
  command: '/system-design',
  prompt: 'Distributed Cache Cluster with Raft Consensus & Read-Through Replication',
  no: 1,
  title: 'Distributed Cache & Consensus',
  sub: 'raft log replication & read-through cache under load',
  size: 2.0,
  view: { az: 42, el: 22, dist: 3.2, target: [0, 0.4, 0] },
  cut: { a: [0, 0, 1], b: [0, 1, 0] },
  pills: ['Distributed Systems', 'Queuing Theory', 'Raft Consensus']
})

// Build the physical nodes
const rack = lab.mesh(GEO.serverRack({ w: 0.8, h: 1.6, d: 0.9, blades: 10 }), MAT.serverDark(), {
  name: 'Storage Cluster',
  pos: [0, 0.8, 0],
  explode: [0, 0, -0.6],
  label: 'Cluster Rack'
})

// Hero metric & traffic slider
lab.hero({ label: 'Throughput', unit: 'kQPS', max: 200 })
const traffic = lab.slider({ id: 'traffic', label: 'Traffic Load', min: 10, max: 200, value: 45, unit: 'kQPS', ends: ['Idle', 'Peak'] })

// Solver loop
lab.onTick((dt) => {
  const qps = traffic.value
  const { rho, p99WaitMs } = queuingM_M_1(qps * 1000, 180000)
  lab.setHero(qps, {
    state: rho > 0.85 ? 'tail degradation' : 'optimal quorum',
    sub: `P99 ${fmt(p99WaitMs, 1)} ms · Quorum 3/3 active`,
    bad: rho > 0.9
  })
})

// 2D Companion Architectural Topology
lab.companion2D({
  type: 'svg',
  legend: 'Green = Primary/Leader · Blue = Sync Read-Through · Red = Partitioned',
  render: (state, l) => `
    <svg viewBox="0 0 400 280" class="lab-2d-svg">
      <!-- 2D Architecture Nodes & Wires -->
    </svg>
  `
})

// Break It Chaos
lab.breakIt({
  label: 'Sever Leader Node',
  run: (l) => { /* Leader turns off, election begins */ },
  reset: (l) => { /* Quorum restored */ }
})

lab.how('M/M/c queuing network modeling queue depth across replicas with Raft heartbeat overhead.', [
  '\\rho = \\frac{\\lambda}{c \\cdot \\mu}',
  'W_{p99} = W_s \\cdot \\left(1 + \\frac{\\rho}{1-\\rho} \\ln(100)\\right)'
])

lab.start()
```

---

## 3. Physical Geometry & Minute Mechanical Details

- **Never Generic Cubes**: Server blades must feature detailed front-panel drive bay latches, hot-swap handles, RJ45 Gigabit Ethernet jack cavities, activity status LEDs, and brushed aluminum rack rails.
- **Internal Component Cutaways**: When cut open, nodes reveal DIMM memory sticks with gold contact pins, CPU sockets with copper heat sinks and radial cooling fins, and PCIe controller boards.
- **Optical Conduits & Fiber Cables**: Use `GEO.pipe(points, radius)` to route fiber connections between load balancers, gateway switches, and database storage tiers with realistic bend radiuses.
- **Kinetic Data Packet Flows**: Render high-frequency traveling packet bursts with velocity proportional to throughput; failed requests flare red and drop.

---

## 4. Textbook Pedagogical Layout (Isometric Ligne Claire Standard)

- **Two-Column Workbench Architecture**:
  - **Left Stage (60%)**: 3D Isometric Workbench on warm drafting paper (`#FAF7F0`) with 1.5px dark ink outlines (`#1A202C`), flat 3-tone cel shading, and zero-blur offset shadows.
  - **Right Manual Folio (40%)**: Editorial textbook manual with numbered article sections (`§ 1.1 Quorum Consensus`), mathematical derivation wells ($M/M/c$ queuing theory), interactive figure plates with numbered callout tags (① Ingress Proxy, ② Raft Leader, ③ WAL Disk), and interactive 4-question comprehension quizzes.
- **Interactive State & Timing Scrubber**: Step-by-step scrubber slider enabling slow-motion micro-frame inspection of leader elections, replication log append entries, and failover quorums.
- **"Make Something Go Wrong" Chaos Sandbox**: Dedicated chaos injection buttons (Network Partition, Split-Brain, Storage Drive IO Hang) with real-time solver recalculation.

---

## 5. Standalone Inlining

After authoring `<name>.html`, run:
```bash
node kit/inline.mjs <name>.html
```
This embeds `system-kit.js` directly, creating a 100% portable, offline, single-file explainer.

---

## 6. Workbench UX, Formula & Modularity Standards

- **1-Click Normal / Fault Segmented Bar**: Replace any dropdown + trigger button with a single `[● Normal] [⚠ Fault 1] [⚠ Fault 2]` control. `Normal` explicitly clears all part highlights (`highlightedPartId = null`); clicking a fault highlights its affected component and moves multi-effect VFX (fire, smoke, sparks, tilt) to that fault's 3D `origin`.
- **Active Accent & Live KaTeX**: Use bright warm sandy Claude orange (`#EC8B53` / `#E27A3F`) for all active UI states, and render all formulas with KaTeX plus a live parameter-substituted numeric line (`= <substituted values> = <output>`).
- **Sub-Assembly Folder Decomposition (`<300 Lines/File`)**: Never simplify 3D geometry to stay under 300 lines/file—split rich assemblies into `models/<id>/{index,part-a,part-b}.ts` with shared reusable components and zero-collision layouts.
