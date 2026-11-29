# Physical 3D Metaphors for Abstract Systems

Abstract software systems fail to connect when drawn as flat 2D boxes with vague arrows. In our system, every digital concept maps to a **physical, tangible engineered solid**.

---

## 1. Physical Solid Mappings

| Domain Concept | 3D Physical Geometry | Material & Visual Language |
|---|---|---|
| **Server Node / Microservice** | 1U/2U Rackmount blade chassis (`GEO.serverBlade`) | Brushed aluminum, dark anodized faceplate, status LEDs, hot-swap drive bays |
| **Cluster / Datacenter** | 42U rack cabinet (`GEO.serverRack`) | Cold-rolled steel frame, smoked glass or perforated mesh door, fiber routing trays |
| **CPU / GPU / ASIC Die** | BGA substrate + silicon die + heat spreader (`GEO.chip`) | Polished iridescent silicon die, gold ball grid array, laser-etched markings |
| **Memory Buffer / DRAM Slab** | Machined translucent memory slab | Frosted optical acrylic with illuminated row/column read/write address lines |
| **Write-Ahead Log (WAL)** | Segmented linear tape or columnar spool | Continuous dark steel spool with sequential magnetic blocks appended to the head |
| **LSM Tree / SSTables** | Tiered stone / aluminum tablet blocks (`GEO.lsmSSTable`) | Level 0 small active tablets at top; Level 1..N larger compacted slabs beneath |
| **Consistent Hash Ring** | Precision lathe torus ring (`GEO.ringBuffer`) | Turned brass or titanium ring with etched 360° hash slots and physical virtual node pins |
| **B-Tree / Search Index** | Balanced geometric tree node blocks with conduit links | Machined cubes with key slot compartments and branching conduit rods |
| **Network Packet (PDU)** | Beveled solid capsule / block (`GEO.packetBlock`) | Dual-tone body: anodized header cap + translucent payload block with data pulses |
| **Fiber / Wire Pipeline** | Extruded closed pipe conduit (`GEO.conduit`) | High-index optical glass tube with internal photon pulse streams |
| **Tensor Matrix / Weights** | Volumetric dimensional block grid (`GEO.tensorGrid`) | 3D array of micro-cubes whose emissive heat reflects weight magnitude or attention scores |
| **KV Cache** | Expanding dual-stack modular tray | Segmented memory tray where key and value memory blocks click into place sequentially |

---

## 2. Spatial Assembly & Exploded Views (`Explode [E]`)

Every multi-tier architecture is arranged with logical spatial progression:
- **Client Tier**: Positioned in foreground or low Z.
- **Edge / Ingress Gateway**: Middle tier, front layer.
- **Service / Compute Mesh**: Central operational plane.
- **Storage / Database / Cache**: Grounded baseline or deep rear tier.

When the user triggers **Explode (`E`)**:
- Each layer steps backward along the primary axis (`+Z` or `+Y`).
- Enclosures slide open to reveal internal memory caches, PCIe buses, CPU dies, and storage disks.
- Conduit pipes extend into clear dashed projection traces.
- No components intersect or collide during disassembly.

---

## 3. Cutaways (`Cutaway [C]`) and X-Ray (`[X]`)

- **Cutaways (`C`)**: Use section planes with solid material section caps (brick red or precision hatched edge). Cutting into a server reveals its memory slots, PCIe bus, and CPU heat pipes as solid engineered bodies, never hollow paper shells.
- **X-Ray (`X`)**: Outer chassis and metal shells become semi-transparent glass with edge highlights, keeping the operational data flow visible while retaining the spatial silhouette.

---

## 4. Flow Particles & Dynamics

- **Data Flow**: `lab.flow({ paths, count, speed, color })`. Data streams ride along physical conduits.
- **Color by State**:
  - Green / Cyan: Successful read/write, ACK packet, 200 OK.
  - Amber: Cache miss, retransmission, queue backlog, rate limit 429.
  - Red / Orange: Node dropped, packet collision, split brain, 503 error.
- **Speed Driven by Real Equations**: Conduit flow speed is proportional to calculated throughput ($\text{MB/s}$ or $\text{req/s}$), not arbitrary animation timing.
