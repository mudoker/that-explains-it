import type { InternetLesson } from "./types"

export const WIKI_INTERNET_CONNECTIONS: InternetLesson = {
  id: "internet-connections",
  name: "Connections: TCP, QUIC & Congestion Control",
  shortName: "TCP, QUIC & Connections",
  family: "Reliable Transport Layer",
  tagline:
    "How endpoints turn unreliable, best-effort IP packets into ordered, loss-recovered, congestion-fair, multiplexed byte streams.",
  summary:
    "`IP` makes zero promises: packets may arrive out of order, duplicated, or vanish inside a full router buffer. Transport protocols—classic **TCP** and modern **QUIC** over UDP—solve reliability, handshakes, flow control, congestion window sizing (`AIMD`/`BBR`), and seamless connection migration across Wi-Fi and 5G.",
  attackLabel: "Packet Loss & HoL Stall",
  attackDescription:
    "A noisy link drops packets mid-stream. Watch **TCP** halve its congestion window (`cwnd`) and freeze multiplexed streams via Head-of-Line blocking, whereas **QUIC** isolates loss to a single stream.",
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
      lead: "Imagine downloading a `10 MB` photo while holding a live voice call on a bumpy commuter train. Routers drop packets deliberately whenever buffers overflow—so the layer above IP decides whether missing bytes should be retried or skipped.",
      paragraphs: [
        "In **1974**, **Vint Cerf** and **Bob Kahn** designed the Internet's key architectural split: keep `IP` simple and best-effort (just forward packets), and put reliability inside **Transmission Control Protocol (TCP)** at the endpoints. TCP numbers every byte it sends, waits for acknowledgments (**ACKs**), uses Selective ACK (**SACK**) to request only missing chunks—like spotting that page 42 fell out of a book—and obeys a receive window (`rwnd`) so a fast server never floods a small phone.",
        "**User Datagram Protocol (UDP)** takes the opposite trade-off: minimal 8-byte header, zero retries, zero ordering guarantees. That *\"fire and forget\"* simplicity makes UDP ideal for live phone calls and multiplayer games—nobody wants a dropped syllable resent three seconds late!",
        "By **2012**, rigid corporate firewalls and middleboxes had hardened around TCP options so badly that upgrading TCP took over a decade (*middlebox ossification*). Engineer **Jim Roskind** at Google built **QUIC** directly atop UDP, keeping UDP's wide compatibility while layering modern encryption, independent streams, and rapid evolution right in user space—becoming **RFC 9000** in 2021.",
      ],
      visualSlot: "conn-handshake-3d",
      visualCaption: "FIG 3.1 — 3D handshake diorama comparing classic TCP 3-way setup (`SYN → SYN-ACK → ACK` + TLS) against QUIC's unified **1-RTT** Initial flight.",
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
      lead: "Every diagonal arrow crossing a sequence ladder costs half a round-trip of light in glass fiber. On a `120 ms` trans-oceanic path, cutting two unnecessary round-trips saves a quarter of a second before a single pixel downloads.",
      paragraphs: [
        "Classic **HTTP/1.1 + TLS 1.2** opens with a TCP 3-way handshake (`SYN → SYN-ACK → ACK`, costing `1 RTT` before data flows) and then spends **two more RTTs** negotiating TLS 1.2 keys—`3 RTT` (`~360 ms`) total just to say *\"hello\"*. **HTTP/2 + TLS 1.3** trims TLS down to `1 RTT`, bringing cold setup to **`2 RTT` (`~240 ms`)**.",
        "**HTTP/3 + QUIC** folds the transport handshake and the TLS 1.3 key exchange into the *very first flight*, hitting **`1 RTT` (`~120 ms`)** cold—and **`0 RTT`** when revisiting a familiar server with a saved session ticket. Even better, compare what happens when Packet #2 vanishes in the ladder below.",
        "Toggle **Simulate Drop #2** to watch TCP's strict single-queue discipline stall every sibling stream waiting behind one missing packet, while QUIC delivers unaffected streams straight to the browser immediately.",
      ],
      visualSlot: "conn-ladder-2d",
      visualCaption: "FIG 3.2 — Interactive millisecond sequence ladder comparing HTTP/1.1, HTTP/2, and HTTP/3 QUIC with Head-of-Line blocking simulation.",
      callout: {
        kind: "detail",
        title: "0-RTT Early Data: Fast, Yet Only Safe for Idempotent Reads",
        body: "When resuming a QUIC session, clients can attach HTTP data to the very first packet (`0-RTT`). Because an eavesdropper could capture and *replay* that encrypted flight, browsers only permit safe read-only `GET` requests inside `0-RTT`—never `POST /pay`!",
      },
    },
    {
      id: "aimd-mathis",
      number: "3",
      title: "Congestion Control: AIMD Sawtooth & Mathis Law",
      lead: "Endpoints cannot peer inside backbone router queues directly. In **October 1986**, that blind spot triggered the first famous **Internet Congestion Collapse**.",
      paragraphs: [
        "As early networks grew busy, naive endpoints blasted full windows of data and frantically resent duplicates whenever packets timed out—making congestion even worse. Throughput between Lawrence Berkeley Lab and UC Berkeley (barely 400 meters apart!) plunged **1,000×**, from `32 kbps` down to an unusable **`40 bps`**. Computer scientist **Van Jacobson** saved the Internet by adding **Slow Start** and **Congestion Avoidance**.",
        "Today's loss-based TCP feels out spare bandwidth automatically using **AIMD (Additive Increase, Multiplicative Decrease)**. Slow Start doubles the congestion window (`cwnd`) every RTT until hitting `ssthresh`, then creeps up safely by `+1 MSS` per RTT. The instant a dropped packet signals a full router queue, TCP slams the brakes and halves `cwnd`—carving the iconic **sawtooth wave** that shares links fairly across competing users.",
        "The **Mathis equation** reveals how brutally random loss hurts long-distance downloads. Plug in standard Ethernet (`MSS = 1,460 B`) and a `50 ms` RTT: at a tiny **`0.01%` loss** (`p = 0.0001`), TCP tops out around **`~28 Mbps`**. Bump loss on a spotty train Wi-Fi link to **`1%`** (`p = 0.01`, 100× worse) and maximum throughput collapses 10× down to **`~2.8 Mbps`**—no matter how fast your fiber plan is!",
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
      lead: "HTTP/2 solved HTTP/1.1's messy 6-socket browser workaround by multiplexing dozens of CSS, JS, and API requests over a single TCP pipe—only to uncover a subtle mobile trap.",
      paragraphs: [
        "Picture a grocery store with **only one checkout lane** (`HTTP/2` over `TCP`). Even if Shopper #2 only holds a pack of gum (tiny JSON API reply) and Shopper #3 holds a carton of milk (CSS file), the moment Shopper #1's barcode won't scan (one dropped packet on bumpy train Wi-Fi), **the entire line freezes** until that single item clears. That traffic jam is called **Head-of-Line (HoL) blocking**.",
        "Because TCP guarantees a single flat ordered byte stream, the OS kernel cannot hand Stream #2's bytes to the browser until the missing packet from Stream #1 arrives—even though both files are completely unrelated!",
        "**HTTP/3 over QUIC** opens separate independent checkout lanes inside the *same* encrypted connection. If Stream #1 loses a packet, only Stream #1 pauses briefly to retransmit; Streams #2 and #3 sail straight through at full speed, keeping pages snappy on lossy cellular and Wi-Fi networks.",
      ],
      visualSlot: "conn-hol-bbr-2d",
      visualCaption: "FIG 3.5 — Everyday 2D checkout-lane comparison: TCP's single ordered queue freezes every stream on 1 dropped packet, while QUIC isolates loss to a single lane.",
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
      lead: "Step off your porch onto the sidewalk and watch your phone switch from home Wi-Fi to 5G. Your public IP address changes instantly—and every classic TCP socket dies on the spot.",
      paragraphs: [
        "TCP identifies every conversation by a rigid **4-tuple**: `(client IP, client port, server IP, server port)`. Change even one digit when leaving Wi-Fi, and the remote server rejects packets from your new 5G address—forcing video calls to stutter and large downloads to start a brand-new handshake.",
        "QUIC replaces that brittle 4-tuple with a cryptographic **64-bit Connection ID** tucked inside each packet header. When your phone switches towers mid-call, it simply keeps sending frames tagged with the same Connection ID. The server sends a quick `PATH_CHALLENGE` / `PATH_RESPONSE` check to confirm you genuinely own the new 5G path—completing the handoff with **zero dropped calls**.",
        "Even on stationary servers, establishing fresh TCP+TLS sockets wastes RTTs. **Persistent Keep-Alive connection pools** keep warm sockets idling between reverse proxies, CDNs, and databases so subsequent API requests jump straight onto the wire at `0 RTT` setup cost.",
      ],
      visualSlot: "conn-migration-3d",
      visualCaption: "FIG 3.4 — 3D mobility diorama: switching from Wi-Fi to 5G while QUIC's Connection ID preserves the live encrypted stream without tearing down the session.",
    },
    {
      id: "cubic-bbr",
      number: "6",
      title: "Beyond Loss-Based TCP: Bufferbloat, CUBIC & BBR",
      lead: "In **2011**, network engineer **Jim Gettys** sounded the alarm on **Bufferbloat**: giant cheap RAM buffers inside home routers hoarding packets instead of dropping them, quietly injecting `200–800 ms` of lag into video calls.",
      paragraphs: [
        "Picture a highway tunnel where cars pack bumper-to-bumper for two kilometers before the tollbooth. The exit rate doesn't speed up by a single car per minute—every driver just sits idling for ten extra minutes! Loss-based TCP (`Reno` and `CUBIC`) cannot spot congestion until a buffer finally overflows and drops a packet, meaning oversized buffers push TCP straight into bloat before it slows down.",
        "**CUBIC** replaced classic Reno as Linux's default by curving rapidly back up toward the last peak window—great for fast trans-oceanic pipes—yet it still relies on packet drops as its trigger.",
        "**BBR (Bottleneck Bandwidth and Round-trip propagation time)**, deployed across Google and YouTube backbones, flips the philosophy completely. Instead of waiting for drops, BBR continuously measures the pipe's actual delivery rate and minimum empty-queue RTT—pacing packets right at the sweet spot where bandwidth is maximized and queues stay nearly empty.",
      ],
      table: {
        caption: "Evolution of Congestion Control Algorithms",
        headers: ["Algorithm", "Primary Signal", "Queue Depth", "Best Environment"],
        rows: [
          ["TCP Reno (1990)", "Packet loss", "High (fills buffer)", "Low-speed legacy links"],
          ["CUBIC (2008)", "Packet loss (cubic)", "High (fills buffer)", "High-BDP fiber (Linux default)"],
          ["BBR (2016+)", "Delivery rate + min RTT", "Minimal (empty queue)", "Lossy mobile, video, CDNs"],
        ],
      },
    },
  ],
  entities: [
    { id: "sender", name: "Sender Stack", role: "Congestion Ctrl", detail: "Tracks sequence numbers, `cwnd`, `ssthresh`, and retransmit timers.", badge: "cwnd", tone: "primary" },
    { id: "queue", name: "Bottleneck Router", role: "FIFO Buffer", detail: "Buffers bursts up to BDP and tail-drops excess packets on overflow.", badge: "AQM", tone: "warn" },
    { id: "receiver", name: "Receiver Stack", role: "ACK / Flow Ctrl", detail: "Reorders segments, sends cumulative/SACK ACKs, advertises `rwnd`.", badge: "ACK", tone: "safe" },
    { id: "quic", name: "QUIC Stream Mux", role: "Independent Streams", detail: "Prevents a single lost UDP frame from stalling sibling streams.", badge: "UDP", tone: "accent" },
  ],
  interactions: [
    { phase: "1. Handshake", actor: "Client", target: "Server", artifact: "SYN / QUIC Init", detail: "Negotiates initial sequence number, keys, and ALPN (`h2`/`h3`)." },
    { phase: "2. Probe", actor: "Sender", target: "Path", artifact: "Data Burst", detail: "Expands `cwnd` via Slow Start (×2) then linear Avoidance (`+1`)." },
    { phase: "3. React", actor: "Router", target: "Sender", artifact: "Drop / Dup ACK", detail: "Halves `cwnd` on loss and triggers fast retransmission." },
    { phase: "4. Migrate", actor: "Mobile Client", target: "Server", artifact: "Conn ID Frame", detail: "Continues live session transparently across Wi-Fi ↔ 5G switch." },
  ],
  equations: [
    { name: "Mathis TCP Limit", latex: "T \\le \\frac{1.22\\cdot\\text{MSS}}{\\text{RTT}\\sqrt{p}}", meaning: "Upper bound on loss-based AIMD throughput." },
    { name: "AIMD Update Rule", latex: "W \\leftarrow \\begin{cases} W + 1/W & \\text{ACK} \\\\ W / 2 & \\text{loss} \\end{cases}", meaning: "Additive Increase / Multiplicative Decrease fairness law." },
    { name: "QUIC Setup Gain", latex: "\\Delta T = (3 - 1)\\,\\text{RTT} = 2\\,\\text{RTT}", meaning: "Cold-load RTT reduction from HTTP/1.1+TLS1.2 to HTTP/3." },
  ],
  threats: [
    { attack: "SYN Flood DoS", mechanism: "Exhausts server half-open TCP connection tables.", defense: "Deploy stateless `SYN` cookies and QUIC `Retry` tokens." },
    { attack: "Bufferbloat", mechanism: "Oversized router queues add 200+ ms latency without dropping.", defense: "Enable `FQ-CoDel`/`CAKE` AQM and BBR pacing." },
  ],
  seeAlso: [
    { targetId: "internet-overview", label: "Internet Overview", reason: "Optical fiber physics and end-to-end journey." },
    { targetId: "internet-dns-bgp", label: "DNS & BGP Routing", reason: "How packets reach the endpoint before TCP starts." },
    { targetId: "internet-http-edge", label: "HTTP, TLS & Edge CDN", reason: "Application semantics riding inside these streams." },
  ],
  realWorldUses: ["HTTP/3 Browsing", "4K Adaptive Streaming", "Cloud RPC (gRPC)", "Mobile Connectivity"],
}
