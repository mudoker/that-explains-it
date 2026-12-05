---
name: data-structures-algorithms
description: Build interactive 3D physical simulations and 2D visual explainers for complex data structures and algorithms — B-Trees, LSM-Trees (Log-Structured Merge-Trees), Consistent Hashing Rings, Skip Lists, Tries, Heaps, Raft replicated logs, and graph traversals. Single self-contained HTML output with real algorithmic complexity solvers, tree cutaways, compaction dynamics, live hero metrics, and worst-case stress chaos modes.
---

# Data Structures & Algorithms Explainer Skill

You explain data structures and algorithms not as abstract white-board sketches, but as **physical mechanical sorting, compaction, and routing engines**. B-Tree nodes are precision machined indexing blocks with mechanical key slots; LSM-Trees are multi-tiered stone compaction tablets; consistent hashing rings are turned brass circular rails with laser-etched hash slots. One line in, one interactive HTML file out.

---

## The Bar

Before writing code, visualize the scene after three seconds:
- **Physical Solid Structures**:
  - *LSM-Tree*: An active memory slab (Memtable in frosted glass) above tiered solid metal tablets (SSTables: Level 0 small blocks, Level 1 medium slabs, Level 2 heavy foundational plates).
  - *Consistent Hashing Ring*: A turned precision lathe torus (`GEO.ringBuffer`) with 360° degree markings, physical server node pegs, and virtual node pins distributed across the perimeter.
  - *B-Tree*: Machined multi-key blocks (`GEO.treeNode`) with gold separator fins, connected by curved brass branching conduits.
- **True Algorithmic Solvers**: Search depth $O(\log N)$, compaction write amplification factor ($W_A = 1 + \frac{T}{2} \cdot L$), hash distribution variance ($\sigma$), and cache miss probability are computed dynamically from user inputs.
- **Compaction & Rebalancing Dynamics**: In an LSM-Tree, when the memtable fills, it freezes, flushes to Level 0, and triggering compaction fuses smaller slabs into a consolidated Level 1 plate with spark particle effects.
- **Explode (`E`) & Cutaway (`C`)**: Exploding a B-tree lifts root and internal nodes upward to expose the underlying leaf blocks and disk block offsets.
- **2D Companion Visual**: Pressing `D` reveals a live 2D tree diagram, hash circle projection, or binary search interval timeline.

## DSA Catalog Architecture

- Keep Data Structures & Algorithms as one catalog destination labeled **DSA**. Put each lesson (Binary Search, Quick Sort, Merge Sort, BFS, Dijkstra, A*, and others) in its own data file and its own selectable tab within the DSA lesson page. The catalog and page tabs must derive from the same shared lesson list.
- Every algorithm tab needs a recognizable visualization of its own data and state transitions. Sorting tabs show array changes; graph tabs show visited/frontier/cost state; search tabs show the active interval or path. Never route unrelated algorithms through one generic spinning assembly.
- Every lesson needs a complete explanation: origin/history, preconditions, invariant, time and space complexity, practical uses, readable sample code, and step-by-step trace details.
- A lesson's step controls change the displayed state and explanation together. Show its preconditions, invariant, time complexity, and space complexity beside the trace.
- Reset the trace when switching tabs. Previous/next controls stop at the trace boundaries, and the active tab is exposed as a button with its selected state.

---

## Workflow

### 1. Structure Specification & Complexity Math (5 minutes)

1. **Physical Anatomy**:
   - Keys, pointers, and memory blocks modeled with exact spatial coordinates.
   - Ground baseline at $y = 0$, hierarchical layers elevated along $+Y$.
2. **The Numerical Solver**:
   - Input: Number of keys ($N = 10^3 \dots 10^7$) or Write Rate (MB/s).
   - Compute: Tree Height $H = \lceil \log_B \frac{N+1}{2} \rceil$, Memory Footprint (MB), Compaction IOPS, or Hash Key Skew.
3. **The Hero Metric**:
   - LSM-Tree: *Write Amplification* ($W_A$) or *Search Latency* ($O(\log N)$).
   - Consistent Hash Ring: *Key Redistribution %* on Node Failure ($1/N$).
4. **The Chaos Mode ("Break It")**:
   - Write Burst / Hash Node Death / Tree Degeneration (skewed insertion order).

---

## 2. Page Assembly Template

```javascript
import { THREE, Lab, MAT, GEO, clamp, lerp, approach, fmt, cacheZipf } from '../kit/system-kit.js'

const lab = new Lab({
  command: '/dsa',
  prompt: 'Log-Structured Merge-Tree (LSM-Tree) with Tiered Compaction & Bloom Filters',
  no: 2,
  title: 'LSM-Tree & Compaction',
  sub: 'memtable flushes, bloom filter checks & multi-tier SSTables',
  size: 1.8,
  view: { az: 38, el: 24, dist: 2.8, target: [0, 0.35, 0] },
  cut: { a: [0, 0, 1], b: [0, 1, 0] },
  pills: ['Storage Engines', 'LSM-Tree', 'Amortized I/O']
})

// Build Memtable & Multi-level SSTables
const memtable = lab.mesh(
  GEO.lsmSSTable({ w: 0.3, h: 0.05, d: 0.2 }),
  MAT.glass({ color: [0.8, 0.95, 1.0] }),
  { name: 'Memtable (RAM)', pos: [0, 0.7, 0], explode: [0, 0.3, 0], label: 'Memtable' }
)

const level0 = lab.mesh(
  GEO.lsmSSTable({ w: 0.45, h: 0.06, d: 0.25 }),
  MAT.steel({ color: [0.6, 0.65, 0.7] }),
  { name: 'Level 0 SSTables', pos: [0, 0.45, 0], explode: [0, 0.1, 0], label: 'Level 0 (Unsorted)' }
)

const level1 = lab.mesh(
  GEO.lsmSSTable({ w: 0.7, h: 0.08, d: 0.35 }),
  MAT.steelDark(),
  { name: 'Level 1 SSTables', pos: [0, 0.2, 0], explode: [0, -0.15, 0], label: 'Level 1 (Compacted)' }
)

// Hero Metric: Write Amplification
lab.hero({ label: 'Write Amplification', unit: 'x', max: 30, digits: 1 })
const writeRate = lab.slider({ id: 'writes', label: 'Write Throughput', min: 10, max: 500, value: 85, unit: 'MB/s', ends: ['Light', 'Saturating'] })

lab.onTick((dt) => {
  const mb = writeRate.value
  const wa = 1.0 + (mb / 500) * 18.5
  lab.setHero(wa, {
    state: wa > 12 ? 'compaction backlog' : 'steady write throughput',
    sub: `Memtable flush every ${fmt(500 / mb, 1)}s · L1 IOPS ${fmt(mb * wa * 12)}`,
    bad: wa > 15
  })
})

// 2D Companion: Compaction Pipeline Visual
lab.companion2D({
  type: 'svg',
  legend: 'Blue = Writes entering RAM · Gray = Flushed SSTable · Orange = Background Compaction Merge',
  render: (state, l) => `
    <svg viewBox="0 0 400 300" class="lab-2d-svg">
      <!-- 2D LSM compaction pipeline diagram -->
    </svg>
  `
})

// Break It: Write Spike Causing Compaction Stall
lab.breakIt({
  label: 'Trigger Write Stall',
  run: (l) => { /* Memtable fills before L0 flushes; writes blocked */ },
  reset: (l) => { /* Compaction catches up */ }
})

lab.how('LSM-Trees convert random writes to sequential append-only logs, paying an amortized compaction cost.', [
  'W_A = 1 + \\sum_{i=1}^{L} T_i',
  'R_A = \\text{BloomFilterFailures} + \\log_T(N)'
])

lab.start()
```

---

## 3. Minute Structural Details & Micro-Animations

- **Never Generic Disjointed Blocks**: Nodes, tree pointers, and hash rings must feature physical address slots, pointer links with arrowheads, and hash boundary segment arcs.
- **Physical Memory & Disk Representation**: Memtables rendered as ordered skip-list towers in DRAM; SSTables modeled as sequential immutable disk blocks with block index footers and Bloom filter bit arrays.
- **Kinetic Micro-Animations**:
  - Live tree rotations (AVL/Red-Black), B-Tree node splitting, and LSM-Tree background tiered compaction merging.
  - Interactive operation scrubber allowing step-by-step tracing of key lookup ($O(\log N)$ tree traversal), hash collision resolution, or Bloom filter bit checking.

---

## 4. Textbook Pedagogical Layout (Isometric Ligne Claire Standard)

- **Two-Column Workbench Architecture**:
  - **Left Stage (60%)**: 3D Isometric Workbench on warm drafting paper (`#FAF7F0`) with 1.5px dark ink outlines (`#1A202C`), flat 3-tone cel shading, and zero-blur offset shadows.
  - **Right Manual Folio (40%)**: Editorial textbook manual with numbered sections (`§ 1.2 B-Tree Branching Factor & Fanout`), mathematical derivation wells (Write Amplification $W_A$, space bounds), interactive 2D diagrams, and 4-question comprehension quizzes.
- **Interactive Component Highlight**: Clicking tree keys, SSTable levels, or hash buckets highlights their geometry in 3D and displays access complexity.
- **"Make Something Go Wrong" Algorithmic Stress**: Compaction stalls, hash ring hot spots, and unbalanced tree skew chaos modes with live solver recalculation.

---

## 5. Standalone Inlining

Bundle the final page into a zero-dependency HTML file:
```bash
node kit/inline.mjs <name>.html
```

---

## 6. Workbench UX, Formula & Modularity Standards

- **1-Click Normal / Fault Segmented Bar**: Replace any dropdown + trigger button with a single `[● Normal] [⚠ Fault 1] [⚠ Fault 2]` control. `Normal` explicitly clears all part highlights (`highlightedPartId = null`); clicking a fault highlights its affected structure and moves multi-effect VFX to that fault's 3D `origin`.
- **Active Accent & Live KaTeX**: Use bright warm sandy Claude orange (`#EC8B53` / `#E27A3F`) for all active UI states, and render all complexity/invariant equations with KaTeX plus live parameter-substituted numeric evaluation (`= <values> = <output>`).
- **Sub-Assembly Folder Decomposition (`<300 Lines/File`)**: Never simplify 3D workbench details (corner bolts, rails, pointer carriages, index collars) to stay under 300 lines/file—split complex models into `models/<id>/{index,part-a,part-b}.ts` with direct raycast click-to-highlight and zero collisions.
- **Zero-Void Algorithm Page Density (Never Hide Content in Collapsed `<details>`!)**:
  - Never collapse Preconditions, Loop Invariants, Caveats, or Historical Origin/Uses into closed `<details>` accordions that leave 60–75% of the sidebar or page bottom blank. Render all 4 pedagogical cards open by default.
  - Never apply oversized fixed `min-h` (e.g. `min-h-[680px]`) on short code blocks that create vertical voids beside the visualization. Stack the **Trace Visual + Step Dots + Full Explanation + Live Data Structure Board** in the left column flush alongside the **Synchronized Multi-Language Code** on the right.
  - Always include **Auto-Play (`Play/Pause`) + Speed (`0.5× / 1× / 2×`)** step controls AND a full-width **Interactive KaTeX Complexity Scaling Lab** (with an `N` input-size slider, live parameter-substituted operation count, and 1-click `[● Normal] [⚠ Break Precondition]` stress toggle).
