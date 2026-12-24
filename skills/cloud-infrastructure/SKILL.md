---
name: cloud-infrastructure
description: Build interactive 3D physical simulations and 2D topology explainers for cloud infrastructure and platforms — Vercel edge network & serverless V8 isolates, GCP / AWS multi-region VPC topologies, Kubernetes orchestration (control plane, kube-scheduler, pods, nodes), CDN edge caching (stale-while-revalidate), and distributed object storage erasure coding. Single self-contained HTML output with real cold start and egress latency math, physical server blade clusters, live hero metrics, and regional failure chaos modes.
---

# Cloud Infrastructure Explainer Skill

> [!IMPORTANT]
> **Mandatory Multi-Page Wiki Architecture (Archetype B — Abstract / Distributed Cloud Systems):**
> Inside multi-topic workbench apps (like `that-explains-it`), global cloud architectures (CDNs, Anycast Edge PoPs, V8 isolates, VPCs, Kubernetes control planes, serverless platforms) are **distributed conceptual topologies**, NOT physical tabletop machines.
> - **DO** structure them as an **Interactive Encyclopedia / Wiki** (matching `CryptoPage.tsx`) with sequential `§1–§6` chapters, sticky right-hand Wiki Infobox + Anchor TOC, top interactive sandbox, comparison tables, cross-links, and **multiple embedded `Iso3DStage` 3D isometric conceptual dioramas** showing clients, edge PoPs, shields, backhaul links, origin databases, and animated request/response or failover flows.
> - **DO NOT** compress global cloud/CDN architectures into a single `MechanismStage` tabletop 3-box CAD assembly.

You explain modern cloud infrastructure, serverless execution fabrics, and container orchestration not as abstract cloud icons or literal tabletop boxes, but as **interactive encyclopedia chapters anchored by animated 3D isometric conceptual dioramas**.

---

## The Bar

Before writing code, visualize the scene after three seconds:
- **Physical Datacenter Topography**:
  - Global edge PoPs (Points of Presence) positioned around a terrestrial arc or clean physical plane.
  - Origin Datacenter: A heavy multi-rack cluster (`GEO.serverRack`) in the background.
  - Edge Nodes: Thin high-density 1U blades (`GEO.serverBlade`) in the foreground.
- **Physical V8 Isolates & Containers**: Translucent execution chambers (`GEO.rbox`) that ignite instantly with glowing core threads (`MAT.glow`). Cold starts show the initial memory allocation warmup.
- **True Cloud Latency & Cost Solvers**: Edge TTFB ($15 \dots 35 \text{ ms}$) vs Origin round-trip ($150 \dots 400 \text{ ms}$), CDN cache hit probability (Zipfian), Serverless Cold Start penalty ($\tau_{\text{cold}} \approx 250 \text{ ms}$ for containers vs $5 \text{ ms}$ for isolates), and compute concurrency limits.
- **Disassembly & Cutaway (`E` and `C`)**: Exploding a Kubernetes node lifts the chassis lid to reveal CPU cores, memory channels, and the Linux cgroups/namespace partitions running individual pod containers.
- **2D Companion Architecture**: Pressing `D` reveals the global VPC routing topology or Kubernetes pod scheduling matrix.

---

## Workflow

### 1. Cloud Architecture & Routing Math (5 minutes)

1. **Topology Spec**:
   - Ingress Route: Client $\rightarrow$ Anycast BGP $\rightarrow$ Edge PoP (Vercel/Cloudflare) $\rightarrow$ Origin VPC (GCP/AWS) $\rightarrow$ Cloud SQL / Distributed Storage.
2. **The Numerical Solver**:
   - Input: Global Traffic (req/s), Edge Cache Hit Ratio ($0 \dots 99\%$).
   - Compute: Average Time-to-First-Byte (TTFB):
     $$\text{TTFB}_{\text{avg}} = H \cdot \text{TTFB}_{\text{edge}} + (1 - H) \cdot (\text{TTFB}_{\text{origin}} + \text{Compute})$$
   - Concurrency scaling: Isolate memory footprint and auto-scaling pool saturation.
3. **The Hero Metric**:
   - Global P95 TTFB (`24.8 ms`) or Active Compute Instances (`1,420 Isolates`).
4. **The Chaos Mode ("Break It")**:
   - Regional Cloud Outage (e.g. `us-east-1` down) / Cold Start Wave. Traffic reroutes along cross-region fiber while origin latency spikes to red.

---

## 2. Page Assembly Template

```javascript
import { THREE, Lab, MAT, GEO, clamp, lerp, approach, fmt, cacheZipf } from '../kit/system-kit.js'

const lab = new Lab({
  command: '/cloud',
  prompt: 'Vercel Edge Network: V8 Isolate Serverless Execution vs Regional Origin Fallback',
  no: 4,
  title: 'Vercel Edge & Serverless',
  sub: 'global anycast routing, sub-millisecond v8 isolates & origin cache revalidation',
  size: 2.5,
  view: { az: 48, el: 22, dist: 3.8, target: [0, 0.4, 0] },
  cut: { a: [0, 0, 1], b: [0, 1, 0] },
  pills: ['Cloud Platforms', 'V8 Isolates', 'Global Edge']
})

// Build Global Edge PoPs and Central Cloud Region
const edgeNodeA = lab.mesh(GEO.serverBlade({ w: 0.35, h: 0.05, d: 0.3 }), MAT.steel(), {
  name: 'Edge PoP (Frankfurt)', pos: [-0.9, 0.1, 0.4], explode: [-0.3, 0, 0], label: 'Edge: FRA'
})
const edgeNodeB = lab.mesh(GEO.serverBlade({ w: 0.35, h: 0.05, d: 0.3 }), MAT.steel(), {
  name: 'Edge PoP (Tokyo)', pos: [-0.9, 0.1, -0.4], explode: [-0.3, 0, 0], label: 'Edge: HND'
})
const originCluster = lab.mesh(GEO.serverRack({ w: 0.6, h: 1.4, d: 0.7, blades: 8 }), MAT.serverDark ? MAT.serverDark() : MAT.steelDark(), {
  name: 'Origin Region (GCP us-central1)', pos: [0.9, 0.7, 0], explode: [0.4, 0, 0], label: 'Origin VPC'
})

// Fiber Conduits connecting Edge to Origin
const backhaul = lab.mesh(
  GEO.pipe([[-0.9, 0.1, 0], [0, 0.3, 0], [0.9, 0.4, 0]], 0.012),
  MAT.fiber({ color: [0.2, 0.6, 1.0] }),
  { name: 'Backhaul Fiber Backbone' }
)

// Hero Metric & Cache Hit Slider
lab.hero({ label: 'Average TTFB', unit: 'ms', max: 350, digits: 0 })
const cacheSlider = lab.slider({ id: 'cache', label: 'Edge Cache Hit Ratio', min: 10, max: 99, value: 85, unit: '%', ends: ['Cold / Dynamic', 'Warm / Static'] })

lab.onTick((dt) => {
  const hitRatio = cacheSlider.value / 100
  const edgeLatency = 18 // ms
  const originLatency = 240 // ms
  const avgTTFB = hitRatio * edgeLatency + (1 - hitRatio) * originLatency

  lab.setHero(avgTTFB, {
    state: hitRatio > 0.8 ? 'edge served (instant)' : 'origin roundtrip',
    sub: `Edge ${fmt(edgeLatency)} ms · Origin fallback ${fmt(100 - cacheSlider.value)}%`,
    bad: avgTTFB > 150
  })
})

// 2D Companion: Global Anycast Architecture Diagram
lab.companion2D({
  type: 'svg',
  legend: 'Blue = Edge Isolate Execution (18ms) · Orange = SWR Origin Revalidation (240ms) · Red = Regional Outage',
  render: (state, l) => `
    <svg viewBox="0 0 400 300" class="lab-2d-svg">
      <!-- 2D Edge vs Origin Architecture -->
    </svg>
  `
})

// Break It: Origin Outage / Cross-region Failover
lab.breakIt({
  label: 'Trigger Origin Outage',
  run: (l) => { /* Origin fails; edge serves stale cache (stale-while-revalidate) */ },
  reset: (l) => { /* Origin recovered */ }
})

lab.how('Vercel executes V8 isolates in 300+ edge locations with 0ms cold starts, falling back to central regions for dynamic queries.', [
  '\\text{TTFB} = H \\cdot \\text{TTFB}_{\\text{edge}} + (1 - H) \\cdot \\text{TTFB}_{\\text{origin}}',
  '\\text{Cost} = \\text{Invocations} \\times \\text{Duration} \\times \\text{Memory}'
])

lab.start()
```

---

## 3. Minute Structural Details & Micro-Animations

- **Never Generic Cloud Clouds**: Infrastructure components are represented as physical modular edge micro-servers, blade compute racks, and undersea optical fiber backbone trunks with landing stations.
- **Physical Isolation & V8 Sandboxes**: V8 isolates rendered as discrete crystalline memory prisms with allocated heap boundaries, stack pointers, and cold-start warmup heat signatures.
- **Kinetic Micro-Animations**:
  - Edge routing laser pulses navigating across regional nodes.
  - SWR (Stale-While-Revalidate) cache update sweeps: background asynchronous revalidation requests traveling to the central origin while serving immediate cached edge responses.
  - Step-by-step millisecond scrubber for tracing DNS Anycast routing $\to$ TLS 1.3 0-RTT resumption $\to$ Edge Isolate execution $\to$ Response stream.

---

## 4. Textbook Pedagogical Layout (Isometric Ligne Claire Standard)

- **Two-Column Workbench Architecture**:
  - **Left Stage (60%)**: 3D Isometric Workbench on warm drafting paper (`#FAF7F0`) with 1.5px dark ink outlines (`#1A202C`), flat 3-tone cel shading, and zero-blur offset shadows.
  - **Right Manual Folio (40%)**: Editorial textbook manual with numbered sections (`§ 4.1 Serverless V8 Isolate Isolation`), derivation code wells (TTFB latency formulas, memory-bandwidth cost calculus), interactive 2D topology diagrams, and 4-question comprehension quizzes.
- **Interactive Component Highlight**: Clicking compute nodes, cache layers, or storage buckets highlights their geometry in 3D and displays regional SLAs and cold start profiles.
- **"Make Something Go Wrong" Chaos Sandbox**: Origin Regional Outage, Edge Cache Purge Storm, and Fiber Cut scenarios with live failover metrics.

---

## 5. Standalone Inlining

Bundle the final page into a zero-dependency HTML file:
```bash
node kit/inline.mjs <name>.html
```

---

## 6. Workbench UX, Formula & Modularity Standards

- **1-Click Normal / Fault Segmented Bar**: Replace any dropdown + trigger button with a single `[● Normal] [⚠ Fault 1] [⚠ Fault 2]` control. `Normal` explicitly clears all part highlights (`highlightedPartId = null`); clicking a fault highlights the failed region/node and moves multi-effect VFX to that fault's 3D `origin`.
- **Active Accent & Live KaTeX**: Use bright warm sandy Claude orange (`#EC8B53` / `#E27A3F`) for all active UI states, and render all latency/egress equations with KaTeX plus live parameter-substituted numeric evaluation (`= <values> = <output>`).
- **Sub-Assembly Folder Decomposition (`<300 Lines/File`)**: Never simplify 3D rack/edge details to stay under 300 lines/file—decompose complex topologies into `models/<id>/{index,part-a,part-b}.ts` with direct raycast click-to-highlight and zero-collision layouts.
