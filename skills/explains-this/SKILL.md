---
name: explains-this
description: Master technical explainer and multi-skill orchestrator. Deconstructs complex questions ("How does Vercel work?", "How does Postgres work?", "How does Kafka work?", "How does ChatGPT generate tokens?") across relevant domains (System Design, DSA, Protocols/Networks, Cloud Infra, AI/DL, 2D Diagrams), routes to destination skills, and synthesizes a living 3D physical interactive simulation with synchronized 2D architectural topology, discrete numerical solvers, chaos modes, and GPU throttle protection.
---

# Explains This — Master Multi-Skill Orchestrator

When the user invokes `/explains-this <topic>` or asks *"How does X work?"*, you do not provide a superficial summary. You act as the **master architect and director**, decomposing the topic across multiple specialized engineering disciplines and synthesizing a single, cohesive, living interactive explainer.

---

## 0. Mandatory Architecture Gate: Physical Machinery vs. Abstract/Protocol Encyclopedia Wiki

**STOP and classify the topic BEFORE designing a single 3D mesh or layout!** Forcing an abstract global protocol into a literal tabletop 3-box CAD machine produces confusing, toy-like visuals.

| Archetype | Topics | Required Page & Visual Architecture | Explicitly Forbidden |
|---|---|---|---|
| **A. Physical Machinery & Hardware Devices** | Engines, HVAC, fans, speakers, EVs, lighters, monitors, chargers, physical Wi-Fi router boxes, acoustic/DSP hardware | **`MechanismStage`**: Single 3D CAD solid assembly (`Solid / Section / Exploded / X-Ray`), realistic 60-30-10 industrial materials (`createHardwarePalette`), exploded sub-assemblies, failure VFX, right Textbook Manual (`§1.1–§1.7`). | Do NOT replace a real physical machine with a flat wiki article. |
| **B. Abstract Concepts, Protocols, Networks & Distributed Systems** | **The Internet**, DNS, BGP, TCP/QUIC, TLS 1.3, HTTP, Cryptography, Blockchain, Cryptocurrencies, Post-Quantum, Cloud/CDN/VPC topologies, Consensus (Raft/Paxos), Microservices | **Interactive Encyclopedia / Wiki (`*WikiPage`)** matching `CryptoPage.tsx`: multi-page sibling switcher, sticky top playback/attack bar, sequential `§1–§6` textbook prose, sticky right-hand **Wiki Infobox + Anchor TOC**, top interactive `Input → Pipeline → Output` sandbox, historical pioneer portraits, comparison tables, cross-links, and **multiple embedded `Iso3DStage` 3D isometric conceptual dioramas** (people, towers, shields, padlocks, servers, animated packets, narrative captions, floating pills). | **NEVER** cram global protocols/abstract systems into one static 3-box tabletop CAD model with `Solid / Section / Exploded` tabs! |

> **Rule of Thumb**: *"Can you physically pick it up, bolt it down, or cut it open with a saw?"* → Archetype A (`MechanismStage`). *"Is it a global protocol, mathematical idea, network architecture, or multi-actor flow?"* → Archetype B (Interactive Wiki + embedded `Iso3DStage` 3D isometric dioramas).

---

## 1. Multi-Skill Routing & Composition Matrix

Most real-world technical systems span multiple engineering layers. Use this matrix to route and compose skills:

| System Question | Primary Skills | Secondary Skills | Archetype & Visual Architecture | 2D Companion Diagram |
|---|---|---|---|---|
| **"How the Internet / Protocols work (DNS, BGP, TCP/QUIC, HTTP, REST, gRPC, WebSockets, WebRTC, DHCP, SSH)"** | `protocols-networks`, `cloud-infrastructure` | `system-design`, `visual-explainer` | **Archetype B (Wiki + `Iso3DStage`)** — 5-page Internet & Protocols Encyclopedia with 15 embedded 3D isometric conceptual dioramas | Handshake Ladder, PDU L2→L7 Inspector, AIMD Sawtooth, Edge/Origin Waterfall, Protocol Selector |
| **"How AI Agents work (ReAct Loop, Context Management, Memory, MCP, Orchestrators & Swarms — High-Level)"** | `explains-this`, `system-design` | `protocols-networks`, `visual-explainer` | **Archetype B (Wiki + `Iso3DStage`)** — 4-page AI Agents Encyclopedia (zero LLM tensor internals!) with 10 embedded 3D isometric conceptual dioramas | `pᵏ` Reliability Simulator, Context Budget & Compaction Lab, MCP `M×N → M+N` RPC Inspector, Amdahl Speedup Lab |
| **"How Vercel / Cloudflare works"** | `cloud-infrastructure`, `protocols-networks` | `system-design`, `visual-explainer` | **Archetype B (Wiki + `Iso3DStage`)** — Edge PoP Blades + V8 Isolates + Backhaul Fiber dioramas | Global Anycast Routing & Stale-While-Revalidate Flow |
| **"How PostgreSQL / MySQL works"** | `data-structures-algorithms`, `system-design` | `visual-explainer` | **Archetype B (Wiki + `Iso3DStage`)** — B-Tree / Buffer Pool / WAL conceptual dioramas | ACID Transaction Lifecycle & Query Planner Flow |
| **"How Apache Kafka works"** | `system-design`, `data-structures-algorithms` | `protocols-networks`, `visual-explainer` | **Archetype B (Wiki + `Iso3DStage`)** — Segmented Partition Logs & Consumer Groups | Consumer Group Partition Assignment & Offset Flow |
| **"How ChatGPT / LLMs work"** | `ai-deep-learning` | `cloud-infrastructure`, `data-structures-algorithms` | Hybrid (`MechanismStage` GPU hardware bench OR Wiki + `§1.3` 5-tab Studio) | Token Attention Matrix Heatmap + Causal Mask |
| **"How Kubernetes works"** | `cloud-infrastructure`, `system-design` | `protocols-networks`, `visual-explainer` | **Archetype B (Wiki + `Iso3DStage`)** — Control Plane, Scheduler, Nodes & Pod dioramas | Control Plane (etcd, scheduler, kube-proxy) Loop |
| **"How TLS 1.3 / HTTPS / Cryptography works"** | `protocols-networks` | `data-structures-algorithms`, `visual-explainer` | **Archetype B (Wiki + `Iso3DStage`)** — Alice, Bob, Eve, Padlock/Shield & Certificate dioramas | 1-RTT Diffie-Hellman Key Exchange Ladder Sequence |
| **"How Redis / Memcached works"** | `system-design`, `data-structures-algorithms` | `protocols-networks` | **Archetype B (Wiki + `Iso3DStage`)** — Consistent Hash Ring & Cache Node dioramas | Consistent Hash Key Ring Lookup & LRU Eviction |
| **"How an Air Conditioner / Heat Pump works"** | `machine` | `visual-explainer` | **Archetype A (`MechanismStage` CAD)** — Split System (Outdoor Condenser ↔ Copper Lines ↔ Indoor Evaporator) | Refrigeration P-h Mollier Loop + Psychrometric Dehumidification |
| **"How Shazam works"** | `system-design`, `data-structures-algorithms` | `visual-explainer` | Hybrid (`MechanismStage` Speaker/Phone/DSP/Cluster hardware bench + `§1.3` Studio) | Interactive Spectrogram + Click-to-Anchor Hash Packer + Histogram |

---

## 2. Multi-Dimensional Decomposition Workflow

When a query arrives:

### Step 1: Dissect Architectural Layers (No Code, 2 Minutes)
Break the system into its physical hardware and algorithmic reality:
1. **Compute / Host Fabric & Multi-Unit Physical Decomposition**: Where does the machine or code run? If the system has distinct physical stations (e.g. Split AC with Outdoor Condenser $\leftrightarrow$ Lines $\leftrightarrow$ Indoor Evaporator; or EV Motor $\leftrightarrow$ Battery $\leftrightarrow$ Inverter), establish the **Macro Multi-Unit Layout** with interconnect conduits, plus independent **Outer Shell vs. Inner Machinery Cutaways** for each station.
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

## 4. CAD-Grade Craftsmanship, Direct 3D Interaction & Micro-Animations

- **Anti-"Random Blender Model" Standard**: Never generate crude primitive cubes, stacked raw cylinders, or flat boxes. Every model must exhibit industrial-design craftsmanship: contoured `LatheGeometry` profiles, beveled `ExtrudeGeometry` frames/flanges, smooth `CatmullRomCurve3` conduits/hoses, true twisted airfoils, helical coil springs, hex bolt circles, chamfered edges, grounded plinths/brackets, and a curated **60-30-10 editorial color hierarchy** (`#EAE3D4`/`#CAC4B8` base, functional pastels, `#EC8B53` bright sandy Claude orange active focal accents).
- **Direct 3D Raycast Manipulation (Not Just Buttons!)**: Users must interact directly with the 3D scene:
  - **Hover-to-Inspect** any sub-part for a sandy-orange highlight + live telemetry tooltip.
  - **Click-to-Focus & Textbook Sync** to smoothly zoom onto the clicked part and auto-open its exact chapter/figure plate on the right.
  - **Click-to-Peel Outer Casings** to unbolt/slide covers open and inspect internal machinery.
  - **Direct 3D Drag Handles** (draggable levers, flywheels, louvers, or cutaway slice planes) and **Localized Click-to-Fault** directly on any clicked node/cylinder/component.
- **Strict Collision Handling & Clearance Mathematics**: Before creating geometry, map disjoint Z/Y axial layer bands ($\delta \ge 0.02$), always parent radial linkages to unrotated `THREE.Group` pivots (never rotated `CylinderGeometry` meshes that swap Y/Z axes), and verify 360° swept-volume clearance above base plinths ($y_{\text{center}} - R_{\text{swept\_max}} \ge y_{\text{plinth\_top}} + 0.08$) and concentric housings so zero parts clip or interpenetrate.
- **Fluid Aerodynamics, Wind & Atmosphere**: Never use stiff spheres or clunky capsules for wind/air! Build silky, continuous curved **streamline ribbons** (`CatmullRomCurve3` tubes/ribbons with UV-scrolled alpha-tapered wind-tunnel streaks), helical fan swirl vorticity, buoyant rising thermal convection plumes with smooth temperature gradients (`#7BB8F0` $\to$ `#F5C378` $\to$ `#EC8B53` $\to$ `#DF6347`), and delicate atmospheric mist/dew-point micro-droplets coupled live to solver telemetry.
- **Live Calibrated Dynamic Scale Bar**: Every 3D stage MUST display a real mathematically calibrated alternating CAD scale bar (`0` $\to$ midpoint $\to$ metric length + zoom `1.0×`) dynamically computed from camera FOV, distance, and real physical dimensions as the user zooms.
- **Kinetic Micro-Animations & Scrubber**: Continuous physical motion reflecting live solver rates plus a dedicated degree ($0^\circ \to 720^\circ$) or timestamp scrubber.

---

## 5. Textbook Pedagogical Layout (Collapsible Left Nav + 3D Stage + Right Manual)

- **Three-Zone Workbench Architecture (Zero Blank Voids)**:
  - **Collapsible Left Navigation Rail (`w-60` expanded / `w-13` compact icon rail)**: Replaces standalone `← Index` header buttons with an integrated collapsible warm-paper navigation bar (`#FAF7F0`, `border-r-[1.5px] border-[#1A202C]`) linking to Home/Catalog and all explainers/mechanisms with bright sandy Claude orange (`#EC8B53`) active highlights.
  - **Center-Left 3D Stage (Flex-1)**: Full-frame 3D Isometric Workbench on warm drafting paper (`#FAF7F0`) with 1.5px dark ink outlines (`#1A202C`), flat 3-tone cel shading, zero-blur offset shadows, and direct 3D raycast interaction.
  - **Right Manual Folio (40–44%)**: Streamlined `Manual` and `Quiz` header tabs only (NO redundant `Sandbox`, `Fig. Plates`, `BOM` tabs, NO duplicate `§1.5 Interactive Parameter Lab` section, and NO separate `Interactive System Schematic` section!). Render a continuous scrollable textbook chapter with quick-jump section rail (`§1.1 Principle`, collapsible `§1.2 How It Works`, enriched interactive `§1.4 Governing Equations & Live Substitution` with inline Min/Nominal/Peak presets + **4+ interactive physical parameter sliders** + % delta vs. nominal + Copy LaTeX, `§1.6 Fault Modes`, and a **standalone `§1.7 Comprehension Quiz` section** below and outside the `§1.6` card backed by **6+ bespoke tiered questions (`Core` / `Applied` / `Mastery`)** with KaTeX formula derivations, progress bar, mastery tier grading, and `Inspect in 3D` part sync). **All mathematical formulas MUST be rendered via KaTeX LaTeX typesetting** (stacked fractions, Greek symbols, dot notation—NEVER raw ASCII code strings!).
- **Active State Color Rule**: Use **bright warm sandy Claude orange (`#EC8B53`, hover `#E27A3F`, tint `#FDF0E6`)** for ALL active tabs, view modes, speed toggles, selected plates, and sliders—never green for active controls!
- **Zero-Overlap Unified HUD**: All KPI chips, view switchers, and active inspection pills live in a single parent-owned Flexbox HUD stack (`flex-col gap-2`); child canvases must NEVER render independent corner badges that collide with parent KPI bars.
- **Strict Front-to-Back Raycast Occlusion & Complete Outer-Shell Tagging**: 3D hover-to-highlight MUST strictly honor front-to-back depth order (ignoring `LineSegments`, VFX sprites, hidden parts, and points clipped by Section planes) so opaque outer cases are NEVER bypassed to highlight hidden interior components; every visible outer housing/shell mesh MUST be tagged with `tagPart(...)` and highlightable.
- **Catastrophic Multi-Effect Failure VFX (Never Shake-Only!)**: Failure modes must emit rising billowing smoke clouds, flickering fire flames, ballistic electrical sparks, physically fractured/detached parts, or frost crystal accretion—never mere camera shaking.
- **Live Parameter-Substituted KaTeX Formulas**: Every governing equation renders both its symbolic KaTeX form AND a live `= <substituted slider values> = <bold solved output>` KaTeX line underneath.
- **Strict Modularity (<300 Lines Per File)**: Separate every 3D model, dedicated engine page, reusable mechanical/VFX component (`fan`, `wire-pipe`, `wind-waves`, `failure-vfx`), schematic SVG (zero arrow/label overlap), and utility into focused files under 300 lines.

---

## 6. Standalone Inlining

Always ensure the final explainer is portable and zero-dependency:
```bash
node kit/inline.mjs <name>.html
```
This inlines `system-kit.js` into the HTML file so it runs in any browser, offline, or embedded inside an iframe.

## UX & Modularity Standards for Multi-Machine Workbenches

- **1-Click Operating Mode Bar (`[● Normal] [⚠ Fault 1] [⚠ Fault 2]`)**: Never clutter the HUD with a dropdown + trigger button. Normal mode explicitly clears all part highlights (`highlightedPartId = null`), while clicking any fault pill activates its specific multi-effect VFX (`fire`, `smoke`, `sparks`, `frost/mist`, fractured part tilt) at that fault's 3D origin and highlights its affected assembly.
- **Turbofan-Grade Sub-Assembly Granularity (`<300 Lines/File`, Zero Hollow Shells, 9–14 Annotated Parts)**: Never ship a hollow outer casing with 3–4 sparse primitive shapes inside! Every machine MUST be engineered from the inside out across all internal bays (power supply / VRM / driver PCBs with discrete ICs, toroidal inductors, electrolytic caps, MOSFET heatsinks, copper heatpipes, wiring harnesses, standoffs, EPDM/silicone gaskets, structural bulkheads/baffles, optical/thermal/reed/hall sensors, and fasteners) split across 2–3 dedicated sub-assembly files (`models/<id>/{index,part-a,part-b,part-c}.ts`). Outer shells MUST split cleanly open in Exploded & Section views, expose **9–14 individually tagged (`tagPart`) and annotated components** in `machine.parts`, and use collision-free `explodeDir` offsets verified against radial/axial bounds.
- **Every Interactive Input MUST Visibly Transform the 3D Scene (Zero Formula-Only Sliders!)**: Every slider in `§1.4 Live Equation Workbench` MUST drive an immediate, unmistakable 3D visual response via `parts.inputUpdaters` / `input-visuals.ts` (physical geometry movement such as partition walls, client distance, folding antennas, air-gap/offset, liquid fill level, oscillating sweep, or suspension ride height; plus wave reach/speed/scale, flame height/tilt, droplet size, or thermal/optical emissive glow).
- **3D Rendering & Exploded-View Guardrails**: Use `side: THREE.DoubleSide` on all materials (zero disappearing faces on spin/orbit), complete closed `Solid` casings with `cutawayShells` for `Section`, generous per-sub-assembly explode vectors (`0.5–1.6+` units, zero collisions), **domain-appropriate physics VFX only** (tapered `alphaMap` wind wisps ONLY for airflow, expanding concentric `sound-waves.ts` rings for speakers/acoustics/RF, glowing `THREE.Sprite` fire/smoke/sparks), hover highlight + SVG leader callouts, and bite-sized paginated Step-by-Step "How It Works" cards paired with unique inline `FIG 01..N` Ligne Claire technical mini-diagrams.
- **Internal Wiring, Harnesses, Mounts & Zero-Hollow-Interior Mandate**: NEVER leave PCBs, batteries, transducers, buttons, or motors floating disconnected inside an empty shell — `X-Ray` and `Section` views must look densely engineered, never hollow:
  - **Physical Wiring & Ribbon Harnesses**: Route curved `CatmullRomCurve3` `TubeGeometry` wire pairs (red `+` / dark-ink `−` power harnesses, twisted speaker/transducer leads, sensor leads, coaxial/HV busbars) and flat FFC flex ribbons directly from every power jack, battery BMS, control button daughterboard, fan, and transducer into white JST/ZIF headers on the main PCB.
  - **Mechanical Standoffs, Cradles & Structural Baffles**: Anchor every PCB on brass/steel standoffs, seat every battery in a strapped cradle, brace housings with internal structural ribs/sub-baffles, and populate PCBs with real components (finned heatsinks, toroidal inductors, electrolytic capacitors, MOSFETs, MCUs, SMD LEDs, gaskets, and air-duct snorkels/condensation vanes).
  - **Flush Joint Verification**: Springs, windguards, fork brackets, gaskets, and ducts must terminate flush on their mating collar/cup with zero air gaps.
- **Sealed Enclosures, Cable Exit Clearance, Exploded VFX Suppression & Clean Taxonomy**:
  - **100% Closed `Solid` Clamshells & Bezels**: Every top lid, puck cover, and curved hood MUST include full wrap-around perimeter skirts / bezel walls / closed arcs (`thetaStart`/`thetaLength` verified across all 4 quadrants) mating flush onto the base chassis — zero hovering lids or exposed coil/PCB gaps in `Solid` view. Put the complete removable cover + bezel in `cutawayShells` for `Section` view.
  - **Port-Normal Cable Routing (Zero Wall Clipping)**: External cables (Ethernet, fiber, USB-C, power) MUST exit straight along the port's outward normal past the housing boundary before curving behind units — never cut through a chassis side wall.
  - **Hide ALL Active VFX in `Exploded` View**: Always gate `flameRings`, `windWaves`, `soundWaves` (acoustic/EM/RF rings), and `droplets` on `!isBroken && !isExploded` so no waves, airflow, mist, or fire float in mid-air during disassembly.
  - **Accurate Engineering Taxonomy**: Classify every model under precise domains (`Aerospace`, `Automotive`, `Home & HVAC`, `Electronics & Audio`, `Everyday Mechanics`, `Networking & Systems`, `Biomedical`, `DSA`) — never dump unrelated mechanical tools or appliances into a catch-all `"Consumer Tech"` bucket.
  - **Real-World Orthographic Specs & Multi-Station Lofted Silhouettes**: For vehicles, aircraft, and complex industrial shells, pull official length/width/height/wheelbase proportions first and build smooth multi-station lofted `BufferGeometry` cross-sections with parabolic plan-view `xSweep` nose/tail curvature (`computeVertexNormals()` + `MeshPhysicalMaterial` clearcoat) instead of blocky extrusions or flat-capped noses. Open the lower-body top deck and greenhouse bottom floor across the cabin footprint so seats and cockpits assemble cleanly inside the glasshouse, align all underbody pans/subframes/sumps flush to a unified floor plane with zero dangling brackets, and explode internal assemblies with `≥0.45`-unit collision-free air gaps (never double-explode parent + child!).
  - **Deep Formula-Driven "How It Works" Walkthroughs (15–18 Steps, 5–6 Pages Minimum)**: Never ship brief 2–3 page stubs! Every machine/system walkthrough MUST span **15–18 thorough textbook engineering stages** (5–6 full pages at 3 steps/page with flush SVG connector arrows and unique `FIG 01..N` mini sketches) covering energy/fuel intake, core physical conversion, secondary cooling/sealing/shielding/structural subsystems, closed-loop sensors & safety interlocks, and output loss budgets & failure boundaries. Each step MUST incorporate: (1) a clear `plainSummary`, (2) a substantive 2–3 sentence `whatHappens` explanation with real physical numbers and units, (3) an inline **KaTeX LaTeX `formula` + `formulaLabel`** governing that specific stage, (4) a concise `physicsNote` engineering notion or physical trade-off callout, and (5) optional `keyMetrics` quantitative chips.
- **Elevated Non-Overlapping 3D Telemetry Panels**: Always mount `createLiveInstrumentPanel` readouts on twin elevated monitor arms above max dynamic bar height (`y_oled > y_bar_max + 0.14`) so histogram or softmax spires NEVER obscure live telemetry text.
- **Zero-Floating-Stack & Populated-Socket CAD Standard**: Never ship flat boxes, hovering discs, 2-stick floating roofs, or empty memory shelves—anchor stacked slabs on machined central axles, frame multi-tier assemblies with 4 corner pillars + VRM aprons + inter-stage optical/coax bridges, and render physical empty memory sockets with logarithmic nominal fill curves.
- **Bidirectional `§1.3` Interactive Pipeline Studio Standard**: Expose `onInputChange` through `MechanismStage`'s `renderExtraManualSection` context so inline labs can fire 1-click real-world environment/workload presets that simultaneously transform the 3D scene and live KaTeX equations, alongside direct click-to-inspect micro-interactions.
- **Anti-Toy Realistic Hardware Palette & Silkscreen Nameplate Standard**: NEVER build abstract rainbow/pastel Lego-box stacks! Use `createHardwarePalette` (`src/lib/three/components/hardware-label.ts`) enforcing a strict **60-30-10 industrial material palette** (matte graphite, charcoal, brushed aluminum, dark-emerald PCB, obsidian silicon, copper/brass accents), reserving `#EC8B53` strictly for active focal signals, paired with unmistakable real-world silhouettes (unibody laptop, studio monitor, 19" datacenter rack, SXM5 carrier) and crisp silkscreened `CanvasTexture` nameplates (`createSilkscreenPlate`).
- **Kinetic Right-Hand Station Mandate**: Never leave Station 3 server/memory/output units visually static! Animate live data movement directly on them (e.g., shard distributor manifolds, sweeping blade probe cursors, blinking drive LEDs, rising vote beads + match-lock halo, KV cache write-head cursor, rising logit orbs, and sampled-token feedback arcs), keeping all VFX gated on `!isBroken && !isExploded` and clear of elevated OLED panels.
- **1:1 Aspect-Ratio Supersampled `CanvasTexture` & Anisotropy Rule**: Every 3D nameplate (`createSilkscreenPlate`) and live screen (`createLiveInstrumentPanel`) MUST match the exact 3D plane aspect ratio (zero stretching), auto-fit text with `ctx.measureText` (zero clipping), supersample the backing canvas (`pxH = 256` plaques, `3×` live panels, `2×` desktop monitor display) with `ctx.scale`, and enable `anisotropy = 16` (clamped to `renderer.capabilities.getMaxAnisotropy()`) + `LinearMipmapLinearFilter`.

## Interactive Encyclopedia / Wiki Standard (Cryptography, Protocols & Conceptual Domains)

When a topic requires sequential deep reading paired with multi-entity animated visuals (e.g. Cryptography, Encryption/Decryption, Blockchain, Cryptocurrencies, Post-Quantum & AI Security):
- **Sequential Wiki Architecture**: Structure each topic as its own dedicated page with a sticky right-hand **Wiki Infobox + Anchor Table of Contents**, numbered sequential sections (`§1 Origin & Why` → `§2 Multi-Entity System` → `§3 Minute-Level Mechanics` → `§4 Complementary Mechanism` → `§5 Field Impact & Threats` → `§6 Real-World Protocol / Scaling`), clickable inline cross-links between sibling pages, and historical pioneer portraits (with offline monogram fallbacks).
- **Balanced 2D + 3D Visual Ratio & Beginner-Friendly Prose Standard**: Do NOT overuse 3D dioramas on every section! Pair **1–3 signature 3D `Iso3DStage` dioramas** (for spatial multi-actor flows) with **clear, animated 2D SVG diagrams, curves, tables, and decision flowcharts** (for mechanics, comparisons, timelines, and mental models). Write for curious beginners first: define every acronym on first mention, open concepts with relatable everyday analogies (postcards, grocery lanes, apartment NAT tables, desk vs. library, USB-C chargers, restaurant kitchens), and include concrete worked numeric examples across **3–4 crisp paragraphs per section**.
- **Rich Narrative & Real-World Storytelling Standard**: Never ship terse 1-paragraph glossary stubs! Target **~220–285 lines per wiki data file** (strictly `< 300` lines/file): weave a recurring concrete scenario through every page (e.g., *a café checkout click crossing 6,000 km of ocean fiber* or *a 40-file migration*), cite **real historical milestones & production postmortems** (e.g., 1969 ARPANET `"LO"`, 1986 congestion collapse, 2008 YouTube BGP hijack, 2021 BGP prefix withdrawal, 2022 ReAct, 2024 MCP/LSP), show exact worked numbers (ms, bytes, tokens, dollars, `p^k`, Amdahl), and render inline **`**bold**`, `*italic*`, and `` `code` ``** cleanly via `<InlineRichText>` (pure React nodes, never raw Markdown tokens or `dangerouslySetInnerHTML`).
- **Rich Animated Visuals Across Every Section + Interactive `Input → Pipeline → Output` Sandbox**: Never ship walls of text or meaningless highlighted text cards. Every page opens with a hands-on interactive sandbox (`Input → Animated Visual Pipeline → Live Computed Output` + live substituted KaTeX formulas) and embeds purpose-built animated diagrams across every section (`§1..§6`) that genuinely show *how* the mechanism works (e.g. attack probes deflected by defense gates, before/after hex byte diffusion matrices, QFT interference spikes vs LWE noise floors, split-channel UTXO double-spend gates, sequential TLS 1.3 flights).
- **Animation Safety, Strict Sync & Zero Layout Shift**:
  - Always clamp `requestAnimationFrame` deltas (`dt >= 0`) and wrap array/phase indexing with `safeIndex`/`safeFract` so negative frame timestamps never cause `undefined` crashes.
  - Drive all traveling `PacketPill`s and entity `active` highlights from a **single synchronized master cycle** (or direct X-coordinate proximity) so packets only appear in their exact causal stage, never float out of sync, and never obscure box text or wire labels.
  - Lock **fixed heights** (`h-[...]`, single-line `h-7` headers with `truncate` + `shrink-0 whitespace-nowrap`) on all dynamic animated stacks, matrices, and caption boxes so animations NEVER cause vertical layout shift / page jumping.
  - Never use percentage bar heights inside unsized flex-column children (`0px` collapse bug) — use explicit pixel heights inside fixed-height containers.
- **Light + Dark Mode Contrast Mandate**: Never place theme-aware `--ink-primary` text (which flips white in Dark Mode) on hardcoded light pastel backgrounds (`#EBF7E8`, `#FEF5E6`, `#EAF3FC`, `bg-white`). Always use semantic Light/Dark pairs (`bg-emerald-50 text-emerald-950 dark:bg-emerald-950/55 dark:text-emerald-100`, `bg-[var(--bg-surface)]`) and explicit dark ink (`text-[#1A202C]`) on `#EC8B53` active pills/headers.
- **Reusable KPI Cards, Centralized Metric Helpers, SVG Overflow & Flat Navigation**:
  - Use the shared reusable `<KpiMetricCard>` component with compact title-to-number spacing and static right-aligned `<KpiSparkline>` across Dashboard and Development views; compute all KPI totals and chart series via centralized helpers (`computeDashboardMetrics`, `computeDevMetrics`) so charts and numbers are always 100% consistent.
  - Rotate dense bar/area chart X-axis labels diagonally (`angle={-35}` to `-38`, `textAnchor="end"`), switch git velocity charts automatically to chronological per-commit series when daily buckets `< 5`, truncate/clip long SVG `<text>` labels inside box bounds, and keep top-level pages (`Dashboard`, `Development`, `Settings`) as clean flat sidebar buttons without redundant intra-page subtabs.
