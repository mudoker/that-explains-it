# Numerical Solvers, Live Metrics & Chaos Modes

A model is not an animation; it is a **computed simulation**. Every number on screen is evaluated from rigorous algorithmic models, queuing theory, or physical hardware constraints.

---

## 1. The Core Solver Rule

**Never show static or arbitrary numbers.** If the screen displays latency, cache hit ratio, token throughput, or queue depth, that value must be calculated on every animation frame (`dt`) by a mathematical solver function from the current inputs and state.

---

## 2. Common Domain Solvers

### A. Queuing Theory & Latency (M/M/1 & M/M/c)
For servers, load balancers, and network routers:
- **Arrival Rate ($\lambda$)**: Driven by user traffic slider (e.g. $0 \dots 50,000 \text{ req/s}$).
- **Service Capacity ($\mu$)**: Max processing capacity per node.
- **Utilization ($\rho$)**: $\rho = \frac{\lambda}{c \cdot \mu}$.
- **Average Queue Length ($L_q$)**: $L_q = \frac{\rho^2}{1 - \rho}$.
- **P99 Latency**: Models the tail degradation when utilization exceeds $85\%$:
  $$\text{Latency}_{p99} = W_s \cdot \left(1 + \frac{\rho}{1 - \rho} \cdot \ln(100)\right)$$

### B. Cache Hit Ratio (Zipfian Distribution)
For distributed caches, CDN edges, and database buffer pools:
- Objects follow a power-law access distribution $P(k) \propto \frac{1}{k^\alpha}$.
- Given cache capacity $C$ and active working set $N$:
  $$\text{HitRatio}(C) = \left(\frac{C}{N}\right)^{1 - \alpha}$$
- Real-time eviction cost: updates per second trigger LRU/LFU cache evictions.

### C. Transformer Attention & KV Cache Memory
For LLMs and deep learning models:
- **KV Cache Memory Footprint**:
  $$\text{Mem}_{\text{KV}} = 2 \times 2 \times n_{\text{layers}} \times n_{\text{heads}} \times d_{\text{head}} \times L_{\text{ctx}} \times \text{batch\_size} \times \text{bytes\_per\_param}$$
- **Self-Attention Computational FLOPs**:
  $$\text{FLOPs} = 4 \times n_{\text{layers}} \times L_{\text{ctx}}^2 \times d_{\text{model}} + 24 \times n_{\text{layers}} \times L_{\text{ctx}} \times d_{\text{model}}^2$$
- Memory Bandwidth Bound vs Compute Bound calculation determines tokens/sec output rate.

### D. TCP Congestion Dynamics (AIMD & BBR)
For network protocols:
- **Additive Increase**: When receiving successful ACKs:
  $$\text{cwnd} \leftarrow \text{cwnd} + \frac{1}{\text{cwnd}}$$
- **Multiplicative Decrease**: When packet loss occurs:
  $$\text{cwnd} \leftarrow \max(1, \text{cwnd} \times 0.5), \quad \text{ssthresh} \leftarrow \text{cwnd}$$

---

## 3. The Hero Metric & Status Subtitle

Every model designates **one primary hero metric**:
- Readout: Rendered in giant `Instrument Serif` figures (`142.5` with italic unit `kQPS`).
- Progress Bar: Normalizes the hero value against its operational limit.
- Status Subtitle: Two or three words summarizing current state (e.g., `healthy quorum`, `cache warming`, `compacting L1`, `kv cache saturated`).
- Redline (`bad: true`): When utilization or error thresholds breach, the bar and metric flip to `--accent` (`#e4572e`).

---

## 4. "Break It" (Chaos Monkey Mode)

Every system must have a catastrophic failure mode configured via `lab.breakIt({ label, run, reset })`:

| Category | Example Break Action | Solver Consequence | Visual Consequence |
|---|---|---|---|
| **System Design** | Kill Primary / Network Partition | Majority quorum lost; writes blocked; failover election begins | Leader node turns dark; amber election packets race; hero reads `503 Service Unavailable` |
| **DSA (LSM-Tree)** | Write Burst / Compaction Lag | Write-ahead log fills; memtable cannot flush to SSTables; write stall | Memory slab turns hot crimson; disk IO spikes to 100%; writes pause |
| **Protocols & Networks** | Simulate 20% Packet Drop | Congestion window collapses; TCP fast retransmit and backoff | Flying packet cubes shatter into sparks; throughput drops by 80% |
| **Cloud Infra (Vercel/GCP)**| Cold Start Spike / Regional Outage | Edge requests must fall back to distant origin datacenter | Cross-continental conduit glows orange; TTFB latency jumps from 15ms to 850ms |
| **AI / LLM** | Context Length Exceeds VRAM | KV Cache allocates beyond available GPU HBM | Tensor memory tray overflows with red warning blocks; out-of-memory crash |
