---
name: protocols-networks
description: Build interactive 3D physical simulations and 2D sequence diagram explainers for network protocols — TCP (3-way handshake & AIMD congestion), TLS 1.3 (Diffie-Hellman 1-RTT handshake), HTTP/2 multiplexing, HTTP/3 QUIC (UDP packet frames & 0-RTT connection migration), DNS recursive resolution, and BGP routing. Single self-contained HTML output with real network latency math, packet disassembly, live hero metrics, and packet-loss chaos modes.
---

# Protocols & Networks Explainer Skill

> [!IMPORTANT]
> **Mandatory Multi-Page Wiki Architecture (Archetype B — Abstract / Protocol Systems):**
> Inside multi-topic workbench apps (like `that-explains-it`), network protocols and global Internet systems (**The Internet**, DNS, BGP, TCP/QUIC, TLS 1.3, HTTP/2–3, WebSockets) are **abstract multi-actor systems**, NOT physical tabletop machinery.
> - **DO** build them using the **Interactive Encyclopedia / Wiki pattern** (`CryptoPage.tsx` style): sibling page switcher, sticky top playback & attack/fault bar, sequential `§1–§6` prose, sticky right-hand **Wiki Infobox + Anchor TOC**, top interactive `Input → Pipeline → Output` sandbox, historical pioneer gallery, comparison tables, inline cross-links, and **multiple embedded `Iso3DStage` 3D isometric conceptual dioramas** (people, cell towers, shields, padlocks, server clusters, animated packets, floating label pills, synchronized narrative bar).
> - **DO NOT** cram global network protocols into a single `MechanismStage` tabletop 3-box CAD model with `Solid / Section / Exploded / X-Ray` tabs. Reserve `MechanismStage` strictly for tangible physical hardware (e.g., an actual Wi-Fi router enclosure or an engine).

You explain network protocols and telecommunications not as static flowchart diagrams or literal hardware boxes, but as **interactive encyclopedia chapters packed with animated 3D isometric conceptual dioramas and synchronized 2D sequence/packet labs**. Packets are dual-tone solid capsules with distinct header and payload zones; connections are illuminated optical paths; congestion windows dynamically throttle flow on packet loss.

---

## The Bar

Before writing code, visualize the scene after three seconds:
- **Physical Wire / Conduit**: A clean, curved optical fiber conduit (`GEO.pipe`) connecting Client and Server endpoints across a measured spatial gap.
- **Physical Packets (PDUs)**: Beveled solid packet blocks (`GEO.packetBlock`) flying along the conduit. Header bits are dark anodized titanium; payloads are frosted glowing glass.
- **Congestion Window Aperture (`cwnd`)**: A mechanical iris or sliding rail that visibly restricts the volume of in-flight unacknowledged packets.
- **True Network Dynamics**: Round-Trip Time ($RTT = 2 \times \text{distance}/c + \text{serialization} + \text{queuing}$), Bandwidth-Delay Product ($BDP = \text{Bandwidth} \times RTT$), TCP AIMD window dynamics ($W \leftarrow W + 1/\text{cwnd}$ on ACK, $W \leftarrow W / 2$ on loss), or QUIC packet frame multiplexing.
- **Explode (`E`) & Disassembly**: Dissecting a packet expands its layers outwards: Ethernet Frame (outer shell) $\rightarrow$ IPv6 Header $\rightarrow$ UDP/TCP Header $\rightarrow$ TLS 1.3 Record $\rightarrow$ HTTP/3 QPACK Frame $\rightarrow$ JSON payload.
- **2D Companion Sequence Diagram**: Pressing `D` brings up an interactive ladder sequence diagram (SYN $\rightarrow$ SYN-ACK $\rightarrow$ ACK) with live timestamped millisecond ticks.

---

## Workflow

### 1. Protocol Anatomy & Network Math (5 minutes)

1. **The Flow State Machine**:
   - Connection phase: Handshake (0-RTT / 1-RTT / 3-way) $\rightarrow$ Established streaming $\rightarrow$ Congestion avoidance $\rightarrow$ Teardown.
2. **The Numerical Solver**:
   - Input: Network RTT ($5 \dots 200 \text{ ms}$) or Packet Loss Rate ($0 \dots 10\%$).
   - Compute: In-flight packets ($cwnd$), Throughput ($T \le \frac{1.22 \times \text{MSS}}{RTT \sqrt{p}}$ - Mathis formula), and Retransmission Timeout ($RTO$).
3. **The Hero Metric**:
   - Effective Goodput (`48.2 MB/s`), Handshake Latency (`18.4 ms`), or Congestion Window (`128 pkts`).
4. **The Chaos Mode ("Break It")**:
   - Random Packet Drop / Connection Route Flap / Head-of-Line Blocking. The packet cube shatters into sparks (`lab.sparks.emit()`), the congestion window cuts in half, and retransmissions glow amber.

---

## 2. Page Assembly Template

```javascript
import { THREE, Lab, MAT, GEO, clamp, lerp, approach, fmt, tcpAIMD } from '../kit/system-kit.js'

const lab = new Lab({
  command: '/protocols',
  prompt: 'HTTP/3 over QUIC: UDP Multiplexing, 0-RTT Handshake & Loss Recovery',
  no: 3,
  title: 'HTTP/3 & QUIC Transport',
  sub: 'independent stream multiplexing over udp without head-of-line blocking',
  size: 2.2,
  view: { az: 45, el: 20, dist: 3.5, target: [0, 0.3, 0] },
  cut: { a: [0, 0, 1], b: [0, 1, 0] },
  pills: ['Transport Layer', 'QUIC / UDP', 'TLS 1.3']
})

// Build Client & Server Pods
const clientPod = lab.mesh(GEO.chip({ w: 0.15, d: 0.15, h: 0.03 }), MAT.silicon(), {
  name: 'Client Terminal', pos: [-1.0, 0.1, 0], explode: [-0.4, 0, 0], label: 'Client'
})
const serverPod = lab.mesh(GEO.serverBlade({ w: 0.35, h: 0.08, d: 0.25 }), MAT.serverDark ? MAT.serverDark() : MAT.steelDark(), {
  name: 'Edge Server', pos: [1.0, 0.1, 0], explode: [0.4, 0, 0], label: 'Edge Server'
})

// The Optical Fiber Conduit
const fiber = lab.mesh(
  GEO.pipe([[-1.0, 0.1, 0], [-0.5, 0.35, 0.2], [0.5, 0.35, -0.2], [1.0, 0.1, 0]], 0.012),
  MAT.fiber({ color: [0.2, 0.8, 1.0] }),
  { name: 'Optical Network Path', pos: [0, 0, 0] }
)

// Hero Metric & Sliders
lab.hero({ label: 'Effective Goodput', unit: 'MB/s', max: 120, digits: 1 })
const lossSlider = lab.slider({ id: 'loss', label: 'Packet Loss Rate', min: 0, max: 10, value: 1.2, unit: '%', ends: ['Clean Fiber', 'Hostile 4G'] })

let cwnd = 32, ssthresh = 64
lab.onTick((dt) => {
  const p = lossSlider.value / 100
  const isLoss = Math.random() < p * dt * 8
  const res = tcpAIMD(cwnd, ssthresh, isLoss)
  cwnd = res.cwnd; ssthresh = res.ssthresh

  const goodput = (cwnd * 1460) / (0.04 * 1024 * 1024) * 8
  lab.setHero(goodput, {
    state: isLoss ? 'fast retransmit' : 'congestion avoidance',
    sub: `cwnd ${fmt(cwnd)} pkts · ssthresh ${fmt(ssthresh)} · 0-RTT Active`,
    bad: isLoss || p > 0.05
  })
})

// 2D Companion: Ladder Sequence Diagram
lab.companion2D({
  type: 'svg',
  legend: 'Green = Stream 1 · Blue = Stream 2 (Independent) · Red = Dropped UDP Frame (No HoL blocking)',
  render: (state, l) => `
    <svg viewBox="0 0 400 320" class="lab-2d-svg">
      <!-- 2D Packet Ladder Sequence Diagram -->
    </svg>
  `
})

// Break It: Sever Connection (Connection Migration Demo)
lab.breakIt({
  label: 'Trigger IP Migration',
  run: (l) => { /* Client changes IP; QUIC Connection ID migrates with 0 downtime */ },
  reset: (l) => { /* Back to primary link */ }
})

lab.how('QUIC replaces TCP stream-level ordering with independent stream frames over UDP, eliminating head-of-line blocking.', [
  'T \\le \\frac{\\text{MSS}}{\\text{RTT} \\sqrt{p}}',
  '\\text{BDP} = \\text{Bandwidth} \\times \\text{RTT}'
])

lab.start()
```

---

## 3. Minute Structural Details & Micro-Animations

- **Never Generic Cylinders or Lines**: Conduits must feature fiber clad jackets, RJ45 / SFP+ optical transceiver cages with gold trace fingers, and laser status LEDs.
- **Physical Packet Deconstruction**: Packet capsules feature laser-engraved header fields (Source Port, Sequence Number, Checksum, TLS Cryptographic MAC) with chamfered borders.
- **Kinetic Micro-Animations**:
  - Traveling packet streams with velocity scaled by propagation latency ($c / 1.5$ in silica fiber).
  - TCP Congestion Window Aperture: sliding physical shutters that dilate during slow-start and snap shut to 1 MSS on packet loss.
  - Interactive millisecond step-scrubber allowing frame-by-frame inspection of SYN, SYN-ACK, TLS Key Exchange, and ACK handoffs.

---

## 4. Textbook Pedagogical Layout (Isometric Ligne Claire Standard)

- **Two-Column Workbench Architecture**:
  - **Left Stage (60%)**: 3D Isometric Workbench on warm drafting paper (`#FAF7F0`) with 1.5px dark ink outlines (`#1A202C`), flat 3-tone cel shading, and zero-blur offset shadows.
  - **Right Manual Folio (40%)**: Editorial textbook manual with numbered article sections (`§ 3.1 QUIC Stream Multiplexing`), mathematical derivation wells (Mathis equation for TCP throughput, BDP calculations), interactive ladder sequence diagrams, and 4-question comprehension quizzes.
- **Interactive Inspection**: Clickable packet headers that highlight bit-level protocol fields in 3D.
- **"Make Something Go Wrong" Network Chaos**: Packet Drop, High Jitter, and IP Interface Migration scenarios with live recalculated goodput and latency.

---

## 5. Standalone Inlining

Bundle the final page into a zero-dependency HTML file:
```bash
node kit/inline.mjs <name>.html
```

---

## 6. Workbench UX, Formula & Modularity Standards

- **1-Click Normal / Fault Segmented Bar**: Replace any dropdown + trigger button with a single `[● Normal] [⚠ Fault 1] [⚠ Fault 2]` control. `Normal` explicitly clears all part highlights (`highlightedPartId = null`); clicking a fault highlights the impacted node/link and shifts multi-effect VFX to that fault's 3D `origin`.
- **Active Accent & Live KaTeX**: Use bright warm sandy Claude orange (`#EC8B53` / `#E27A3F`) for all active UI states, and render all protocol formulas with KaTeX plus live parameter-substituted numeric evaluation (`= <values> = <output>`).
- **Sub-Assembly Folder Decomposition (`<300 Lines/File`)**: Never simplify 3D hardware details to stay under 300 lines/file—decompose complex assemblies into `models/<id>/{index,part-a,part-b}.ts` with direct raycast click-to-highlight and zero-collision layouts.
