import type { InternetLesson } from "./types"

export const WIKI_INTERNET_CONNECTIONS: InternetLesson = {
  id: "internet-connections",
  name: "Connections: TCP, QUIC & Congestion Control",
  shortName: "TCP, QUIC & Connections",
  family: "Reliable Transport Layer",
  tagline:
    "How endpoints turn unreliable, best-effort IP packets into ordered, loss-recovered, congestion-fair, multiplexed byte streams.",
  summary:
    "IP makes zero promises: packets may arrive out of order, duplicated, or vanish inside a full router buffer. Transport protocols—classic TCP and modern QUIC over UDP—solve reliability, handshakes, flow control, congestion window sizing (AIMD/BBR), and seamless connection migration across Wi-Fi and 5G.",
  attackLabel: "Packet Loss & HoL Stall",
  attackDescription:
    "A noisy link drops packets mid-stream. Watch TCP halve its congestion window (cwnd) and freeze multiplexed streams via Head-of-Line blocking, whereas QUIC isolates the loss to a single stream.",
  infobox: [
    { label: "Core Protocols", value: "TCP (RFC 9293), UDP (RFC 768), QUIC (RFC 9000)" },
    { label: "Setup RTTs", value: "HTTP/1.1: 3 RTT · HTTP/2: 2 RTT · QUIC: 1 RTT (0-RTT resume)" },
    { label: "Congestion Laws", value: "AIMD (Reno/CUBIC) & Model-Based (BBR)" },
    { label: "QUIC Transport", value: "Encrypted multiplexed streams over UDP/443" },
    { label: "Key Advantage", value: "Zero cross-stream HoL blocking + Connection ID migration" },
  ],
  keyMetrics: [
    { label: "QUIC Setup", value: "1 RTT", note: "Merges transport + TLS 1.3 handshake" },
    { label: "Loss Law", value: "∝ 1 / √p", note: "Mathis TCP throughput ceiling" },
    { label: "Migration", value: "0 ms drop", note: "Connection ID survives IP change" },
  ],
  sections: [
    {
      id: "reliable-over-unreliable",
      number: "1",
      title: "Why Reliable Transport Exists Above IP",
      lead: "Routers drop packets intentionally whenever buffers fill. Without a feedback loop at the endpoints, every download would corrupt silently and saturate every backbone link.",
      paragraphs: [
        "TCP attaches a 32-bit byte sequence number and acknowledgment number to every segment. Missing sequence gaps trigger fast retransmission (after 3 duplicate ACKs) or a retransmission timeout (RTO), while receive windows prevent fast servers from drowning slow phones.",
        "UDP skips ordering and retransmission entirely—which made it ideal for voice, gaming, and later as the clean substrate on which QUIC builds modern encrypted multiplexing without waiting decades for middlebox upgrades.",
      ],
      visualSlot: "conn-handshake-3d",
      visualCaption: "FIG 3.1 — 3D handshake diorama comparing classic TCP 3-way setup (SYN → SYN-ACK → ACK + TLS) against QUIC's unified 1-RTT Initial flight.",
      equation: {
        name: "Round-Trip Handshake Cost Comparison",
        latex: "T_{\\text{H1}} = 3\\,\\text{RTT}, \\quad T_{\\text{H2}} = 2\\,\\text{RTT}, \\quad T_{\\text{H3}} = 1\\,\\text{RTT}\\;(0\\text{-RTT resume})",
        meaning: "Saving even 1 RTT on a 6,000 km subsea link eliminates ~65 ms from every cold connection.",
      },
    },
    {
      id: "handshake-ladders",
      number: "2",
      title: "Interactive Handshake Sequence Ladders",
      lead: "Each diagonal flight across the sequence ladder costs half an RTT—so combining transport setup with TLS 1.3 cuts cold connection latency in half.",
      paragraphs: [
        "Compare HTTP/1.1 (TCP + TLS 1.2), HTTP/2 (TCP + TLS 1.3), and HTTP/3 (QUIC 1-RTT) below. Toggle 'Simulate Drop #2' to observe how a single missing packet freezes every HTTP/2 stream waiting in TCP's strict ordered queue, while HTTP/3 delivers unaffected streams immediately.",
      ],
      visualSlot: "conn-ladder-2d",
      visualCaption: "FIG 3.2 — Interactive millisecond sequence ladder comparing HTTP/1.1, HTTP/2, and HTTP/3 QUIC with Head-of-Line blocking simulation.",
    },
    {
      id: "aimd-mathis",
      number: "3",
      title: "Congestion Control: AIMD Sawtooth & Mathis Law",
      lead: "Endpoints cannot see router queue depths directly, so TCP continuously probes for spare bandwidth—growing smoothly until a packet drops, then slamming the brakes.",
      paragraphs: [
        "Slow Start doubles the congestion window (cwnd) every RTT until hitting ssthresh. Congestion Avoidance then adds +1 MSS per RTT (Additive Increase). The moment a drop signals overflow, TCP halves cwnd (Multiplicative Decrease)—creating the classic sawtooth curve that converges fairly across competing users.",
        "Because every drop halves capacity, the Mathis equation shows even small random loss rates p dramatically cap long-distance TCP goodput.",
      ],
      visualSlot: "conn-congestion-3d",
      visualCaption: "FIG 3.3 — 3D bottleneck queue showing packet buildup, tail-drop overflow, and immediate AIMD window throttling on the sender side.",
      equation: {
        name: "Mathis Steady-State TCP Throughput Ceiling",
        latex: "T_{\\text{TCP}} \\le \\frac{1.22 \\cdot \\text{MSS}}{\\text{RTT}\\,\\sqrt{p}}",
        meaning: "Quadrupling packet loss rate p cuts maximum TCP throughput cleanly in half.",
      },
      table: {
        caption: "Transport Protocol Comparison",
        headers: ["Feature", "HTTP/1.1 + TCP", "HTTP/2 + TCP", "HTTP/3 + QUIC"],
        rows: [
          ["Transport", "TCP (6 sockets)", "TCP (1 socket)", "UDP (1 socket)"],
          ["Cold Setup", "3 RTT (TLS 1.2)", "2 RTT (TLS 1.3)", "1 RTT (0-RTT resume)"],
          ["HoL Blocking", "Per-connection", "TCP-level stall", "Eliminated (per-stream)"],
          ["IP Migration", "Connection resets", "Connection resets", "Seamless (Conn ID)"],
        ],
      },
    },
    {
      id: "hol-quic",
      number: "4",
      title: "Eliminating Head-of-Line Blocking with QUIC",
      lead: "HTTP/2 solved browser socket sprawl by multiplexing dozens of CSS, JS, and API requests over one TCP connection—but introduced a subtle trap on lossy mobile links.",
      paragraphs: [
        "Because TCP treats the entire connection as one single ordered byte stream, if packet #42 (carrying a tiny icon) gets lost, packets #43–#60 (carrying critical HTML and JSON) sit trapped in the kernel buffer until #42 is retransmitted. QUIC moves framing and loss recovery into user-space independent streams so only the lost stream pauses.",
      ],
      callout: {
        kind: "detail",
        title: "Why QUIC Encrypts Transport Headers Too",
        body: "Decades of rigid firewalls and NAT middleboxes broke attempts to evolve TCP options. By encrypting packet numbers and flags inside UDP, QUIC prevents middlebox ossification so the protocol can keep evolving safely.",
      },
    },
    {
      id: "connection-migration",
      number: "5",
      title: "Connection Migration & Persistent Keep-Alive Pools",
      lead: "When you walk out of your house and your phone switches from Wi-Fi to 5G, your IP address changes completely—killing every active TCP socket instantly.",
      paragraphs: [
        "QUIC identifies every connection with a cryptographic Connection ID instead of the 4-tuple (src IP, src port, dst IP, dst port). As your phone hops cell towers, the server validates the new return path seamlessly with zero dropped video calls or stalled downloads.",
      ],
      visualSlot: "conn-migration-3d",
      visualCaption: "FIG 3.4 — 3D mobility diorama: Alice walks from Wi-Fi to 5G while QUIC Connection ID preserves her live encrypted stream without tearing down the session.",
    },
    {
      id: "cubic-bbr",
      number: "6",
      title: "Beyond Loss-Based TCP: CUBIC & BBR",
      lead: "Modern hyperscale servers no longer treat every packet drop as proof of congestion; instead, algorithms like BBR directly measure bottleneck bandwidth and minimum RTT.",
      paragraphs: [
        "CUBIC uses a cubic growth curve to fill high-BDP subsea fibers faster than classic Reno. BBR (Bottleneck Bandwidth and Round-trip propagation time) paces packets right at the optimal operating point—maximizing throughput while keeping router queues near empty (slashing bufferbloat).",
      ],
    },
  ],
  entities: [
    { id: "sender", name: "Sender Stack", role: "Congestion Ctrl", detail: "Tracks sequence numbers, cwnd, ssthresh, and retransmit timers.", badge: "cwnd", tone: "primary" },
    { id: "queue", name: "Bottleneck Router", role: "FIFO Buffer", detail: "Buffers bursts up to BDP and tail-drops excess packets on overflow.", badge: "AQM", tone: "warn" },
    { id: "receiver", name: "Receiver Stack", role: "ACK / Flow Ctrl", detail: "Reorders segments, sends cumulative/SACK ACKs, advertises rwnd.", badge: "ACK", tone: "safe" },
    { id: "quic", name: "QUIC Stream Mux", role: "Independent Streams", detail: "Prevents a single lost UDP frame from stalling sibling streams.", badge: "UDP", tone: "accent" },
  ],
  interactions: [
    { phase: "1. Handshake", actor: "Client", target: "Server", artifact: "SYN / QUIC Init", detail: "Negotiates initial sequence number, keys, and ALPN (h2/h3)." },
    { phase: "2. Probe", actor: "Sender", target: "Path", artifact: "Data Burst", detail: "Expands cwnd via Slow Start (×2) then linear Avoidance (+1)." },
    { phase: "3. React", actor: "Router", target: "Sender", artifact: "Drop / Dup ACK", detail: "Halves cwnd on loss and triggers fast retransmission." },
    { phase: "4. Migrate", actor: "Mobile Client", target: "Server", artifact: "Conn ID Frame", detail: "Continues live session transparently across Wi-Fi ↔ 5G switch." },
  ],
  equations: [
    { name: "Mathis TCP Limit", latex: "T \\le \\frac{1.22\\cdot\\text{MSS}}{\\text{RTT}\\sqrt{p}}", meaning: "Upper bound on loss-based AIMD throughput." },
    { name: "AIMD Update Rule", latex: "W \\leftarrow \\begin{cases} W + 1/W & \\text{ACK} \\\\ W / 2 & \\text{loss} \\end{cases}", meaning: "Additive Increase / Multiplicative Decrease fairness law." },
    { name: "QUIC Setup Gain", latex: "\\Delta T = (3 - 1)\\,\\text{RTT} = 2\\,\\text{RTT}", meaning: "Cold-load RTT reduction from HTTP/1.1+TLS1.2 to HTTP/3." },
  ],
  threats: [
    { attack: "SYN Flood DoS", mechanism: "Exhausts server half-open TCP connection tables.", defense: "Deploy stateless SYN cookies and QUIC Retry tokens." },
    { attack: "Bufferbloat", mechanism: "Oversized router queues add 200+ ms latency without dropping.", defense: "Enable FQ-CoDel/CAKE AQM and BBR pacing." },
  ],
  seeAlso: [
    { targetId: "internet-overview", label: "Internet Overview", reason: "Optical fiber physics and end-to-end journey." },
    { targetId: "internet-dns-bgp", label: "DNS & BGP Routing", reason: "How packets reach the endpoint before TCP starts." },
    { targetId: "internet-http-edge", label: "HTTP, TLS & Edge CDN", reason: "Application semantics riding inside these streams." },
  ],
  realWorldUses: ["HTTP/3 Browsing", "4K Adaptive Streaming", "Cloud RPC (gRPC)", "Mobile Connectivity"],
}
