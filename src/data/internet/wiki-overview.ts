import type { InternetLesson } from "./types"

export const WIKI_INTERNET_OVERVIEW: InternetLesson = {
  id: "internet-overview",
  name: "How the Internet Works",
  shortName: "Internet Overview",
  family: "Global Packet-Switched Network",
  tagline:
    "A decentralized network of networks that slices messages into independent packets, routes them over optical fiber, and reassembles them reliably at the edge.",
  summary:
    "No single company or switchboard owns the Internet. Instead, ~75,000 autonomous systems agree on open standards (IP, BGP, DNS, TCP/QUIC, TLS, HTTP) so a browser request can locate an IP address, cross undersea glass fiber, negotiate encryption, and render a response in tens of milliseconds.",
  attackLabel: "Subsea Fiber Cut",
  attackDescription:
    "A primary backbone cable snaps mid-ocean. Watch packet switching and dynamic routing steer traffic around the severed link automatically instead of dropping the whole network.",
  infobox: [
    { label: "Core Principle", value: "Stateless Packet Switching & End-to-End Design" },
    { label: "Foundational Docs", value: "RFC 791 (IPv4), RFC 793 (TCP), RFC 9000 (QUIC)" },
    { label: "Autonomous Systems", value: "~75,000+ interconnected ISP & cloud ASNs" },
    { label: "Fiber Speed", value: "~200,000 km/s in silica glass (n ≈ 1.47)" },
    { label: "Typical Page TTFB", value: "15–35 ms (Edge HIT) · 120–260 ms (Origin)" },
  ],
  keyMetrics: [
    { label: "Glass Speed", value: "200 km/ms", note: "Hard physical RTT floor" },
    { label: "Standard MSS", value: "1,460 B", note: "1,500 B Ethernet MTU minus headers" },
    { label: "Wire Efficiency", value: "~93%", note: "Headers occupy ~100 B per segment" },
  ],
  sections: [
    {
      id: "packet-switching",
      number: "1",
      title: "Origin: Packet Switching vs. Circuit Switching",
      lead: "Before the 1960s, global telephone networks relied on circuit switching: calling Tokyo reserved a continuous dedicated copper wire from start to finish, wasting capacity whenever nobody spoke and collapsing completely if one relay blew up.",
      paragraphs: [
        "Independently pioneered by Paul Baran, Donald Davies, and Leonard Kleinrock, packet switching broke communication into small self-addressed envelopes (~1,500 bytes). Every router reads only the destination address and forwards each packet independently along the best healthy link.",
        "This statistical multiplexing keeps optical cables heavily utilized across millions of concurrent users and gives the Internet remarkable survivability: if a subsea fiber snaps, neighboring routers recompute paths in seconds and packets flow around the damage without rebuilding a dedicated physical circuit.",
      ],
      visualSlot: "overview-packet-switching-3d",
      visualCaption: "FIG 1.1 — 3D isometric mesh comparing primary backbone transit and automatic detour routing when a subsea fiber link is severed (toggle 'Simulate: Subsea Fiber Cut').",
      callout: {
        kind: "origin",
        title: "The End-to-End Principle (1984)",
        body: "Keep the core network fast, dumb, and stateless (just move IP packets). Push complexity—retransmissions, encryption, compression, and application state—to the smart endpoints at the edges.",
      },
      equation: {
        name: "Packet Switching Efficiency vs. Circuit Reservation",
        latex: "U_{\\text{link}} = \\frac{\\sum_{i=1}^{N} r_i(t)}{C_{\\text{link}}} \\le 1, \\qquad \\text{Queueing spikes as } U \\to 1",
        meaning: "Burst traffic from many users smooths out statistically on a shared fiber trunk, dramatically raising utilization compared to idle reserved circuits.",
      },
    },
    {
      id: "macro-journey",
      number: "2",
      title: "End-to-End Request–Response Journey",
      lead: "Typing https://api.example.com and hitting Enter triggers a tightly choreographed relay across seven distinct logical actors before a single pixel paints on screen.",
      paragraphs: [
        "First, the client parses the URL and consults DNS to translate the human hostname into a routable IP address. Next, home NAT maps your private laptop socket onto a public WAN address and forwards frames through your ISP and peering exchanges toward the closest Anycast Edge PoP.",
        "Before exchanging application bytes, client and server establish a reliable transport connection (TCP or QUIC) and run TLS 1.3 to encrypt the channel and authenticate the server certificate. Only then does the HTTP request depart—returning instantly from Edge cache on a HIT, or traversing backhaul fiber to an Origin VPC database on a MISS.",
      ],
      visualSlot: "overview-macro-3d",
      visualCaption: "FIG 1.2 — Full 3D isometric journey from Alice's browser through Home Wi-Fi/NAT, DNS/BGP Hub, TLS Shield, and Edge CDN PoP to the Origin database.",
      links: [
        { targetId: "internet-dns-bgp", label: "DNS & BGP Routing", reason: "Explore how hostnames become IPs and how Anycast steers traffic." },
        { targetId: "internet-connections", label: "TCP, QUIC & Connections", reason: "See handshakes, cwnd congestion control, and HoL blocking." },
      ],
    },
    {
      id: "hourglass-pdu",
      number: "3",
      title: "The Layered Hourglass & PDU Encapsulation",
      lead: "Every layer of the Internet solves one narrow job and wraps the layer above it like nested shipping boxes—so Wi-Fi, fiber, 5G, HTTP, and video calls all converge on a single waist: IP.",
      paragraphs: [
        "On transmit, your HTTP request gets wrapped in a TLS 1.3 AEAD encrypted record, a TCP or QUIC transport segment (ports + sequence numbers), an IPv4/IPv6 packet (global source/destination addresses), and an Ethernet/Wi-Fi frame (next-hop MAC + CRC-32).",
        "At every router hop along the path, only the outer L2 Ethernet frame is stripped and rewritten for the next physical wire. Intermediate routers never decrypt TLS or parse HTTP—preserving both privacy and multi-terabit forwarding speed.",
      ],
      visualSlot: "overview-pdu-layers",
      visualCaption: "FIG 1.3 — Interactive L2→L7 PDU encapsulation bar and raw HTTP request/response inspector. Click any layer or sample transaction to inspect wire headers.",
      table: {
        caption: "OSI 7-Layer Model vs. Practical TCP/IP Stack",
        headers: ["TCP/IP Layer", "OSI Equiv.", "Core Protocols", "Addressing / Unit"],
        rows: [
          ["Application", "L5–L7", "HTTP/3, DNS, TLS 1.3, gRPC", "URLs, headers, messages"],
          ["Transport", "L4", "TCP, UDP, QUIC", "Ports (80, 443), segments"],
          ["Internet", "L3", "IPv4, IPv6, ICMP, BGP", "IP prefixes, packets"],
          ["Link / Physical", "L1–L2", "Ethernet, Wi-Fi 7, SMF-28", "MAC addresses, frames / light"],
        ],
      },
    },
    {
      id: "fiber-and-bdp",
      number: "4",
      title: "Optical Fiber Physics & Bandwidth-Delay Product",
      lead: "Bandwidth is how wide the pipe is; latency is how long the pipe is. Light traveling through glass fiber sets a hard physical floor that no CPU upgrade can erase.",
      paragraphs: [
        "Inside single-mode silica fiber (n ≈ 1.47), infrared laser pulses propagate at roughly 200 km/ms. A 6,000 km trans-Atlantic trip therefore costs at least 60 ms round-trip purely from physics before accounting for switching or software execution.",
        "Multiplying bandwidth by RTT gives the Bandwidth-Delay Product (BDP)—the exact volume of unacknowledged bytes that must be in flight simultaneously to keep a long fat optical pipe completely full.",
      ],
      visualSlot: "overview-fiber-rtt-3d",
      visualCaption: "FIG 1.4 — Undersea optical fiber trunk with laser repeaters and in-flight packet cubes illustrating Bandwidth-Delay Product (BDP = Bandwidth × RTT).",
      equation: {
        name: "Fiber Propagation RTT & Bandwidth-Delay Product",
        latex: "\\text{RTT}_{\\min} = \\frac{2\\,d}{200\\text{ km/ms}}, \\qquad \\text{BDP} = \\text{Bandwidth} \\times \\text{RTT}",
        meaning: "A 250 Mbps link over 40 ms RTT holds 1.25 MB (~890 MSS packets) continuously in transit between endpoints.",
      },
    },
    {
      id: "failures-governance",
      number: "5",
      title: "Failure Modes & Open Governance",
      lead: "No central CEO runs the Internet; resilience comes from redundant peering, open RFC consensus (IETF), and clear operational boundaries.",
      paragraphs: [
        "Major outages stem from physical cuts (ship anchors dragging subsea cables), misconfigured BGP announcements, expired TLS certificates, or DNS resolver overload. Redundant undersea routes, automated cert renewal (ACME), and Anycast failover prevent localized faults from halting global traffic.",
      ],
      callout: {
        kind: "why",
        title: "Who Runs the Internet?",
        body: "ICANN/IANA coordinate unique names and IP blocks, the IETF publishes open technical standards (RFCs), and thousands of competing ISPs, IXPs, and cloud providers interconnect voluntarily via peering agreements.",
      },
    },
    {
      id: "modern-evolution",
      number: "6",
      title: "Modern Evolution: Closer Edges & Encrypted Defaults",
      lead: "Because the speed of light cannot accelerate, modern Internet architecture brings compute and caches physically closer to users while encrypting transport headers by default.",
      paragraphs: [
        "Over the past decade, the web shifted from cleartext HTTP/1.1 hitting single regional origins toward encrypted HTTP/3 over QUIC backed by hundreds of global Anycast Edge PoPs—shrinking cold page loads from seconds to tens of milliseconds.",
      ],
      links: [
        { targetId: "internet-http-edge", label: "HTTP, TLS & Edge CDN", reason: "See how Edge V8 isolates and SWR keep TTFB under 30 ms." },
      ],
    },
  ],
  entities: [
    { id: "client", name: "Client Browser", role: "Endpoint", detail: "Parses URLs, manages caches, TLS sessions, and DOM rendering.", badge: "L7", tone: "primary" },
    { id: "nat", name: "Home Router & NAT", role: "Gateway", detail: "Translates private LAN sockets onto a single public WAN IP.", badge: "L3/4", tone: "neutral" },
    { id: "dns", name: "DNS Resolver", role: "Directory", detail: "Resolves domain names to Anycast IP addresses via Root→TLD→Auth.", badge: "UDP/53", tone: "accent" },
    { id: "bgp", name: "BGP Core Router", role: "Routing", detail: "Forwards packets across autonomous systems using prefix tables.", badge: "AS", tone: "neutral" },
    { id: "tls", name: "TLS 1.3 Tunnel", role: "Security", detail: "Encrypts headers and payloads with X25519 + AES-GCM.", badge: "AEAD", tone: "safe" },
    { id: "edge", name: "Edge CDN PoP", role: "Cache/Compute", detail: "Answers nearby cache hits in 15–30 ms without hitting Origin.", badge: "PoP", tone: "primary" },
    { id: "origin", name: "Origin VPC & DB", role: "Backend", detail: "Executes dynamic API writes and persistent SQL transactions.", badge: "SQL", tone: "warn" },
  ],
  interactions: [
    { phase: "1. Resolve", actor: "Browser", target: "DNS Resolver", artifact: "A/AAAA Query", detail: "Maps hostname api.example.com to nearest Anycast IP." },
    { phase: "2. Route", actor: "ISP / IXP", target: "Anycast PoP", artifact: "IP Packets", detail: "BGP AS-path selection steers packets over shortest optical link." },
    { phase: "3. Connect", actor: "Client", target: "Edge PoP", artifact: "QUIC/TCP + TLS 1.3", detail: "Synchronizes sequence numbers and negotiates encrypted session keys." },
    { phase: "4. Serve", actor: "Edge PoP", target: "Origin / Browser", artifact: "HTTP 200 / 304", detail: "Returns cached bytes immediately or fetches fresh JSON from Origin." },
  ],
  equations: [
    { name: "Fiber Propagation RTT", latex: "\\text{RTT}_{\\min} = \\frac{2\\,d}{200\\text{ km/ms}}", meaning: "Two-way speed-of-light limit inside silica optical glass." },
    { name: "Bandwidth-Delay Product", latex: "\\text{BDP} = B \\times \\text{RTT}", meaning: "Bytes required in flight simultaneously to saturate the fiber pipe." },
    { name: "Framing Overhead", latex: "\\eta = \\frac{B_{\\text{payload}}}{B_{\\text{L2..L6}} + B_{\\text{payload}}}", meaning: "Ratio of useful application bytes to total bytes transmitted." },
  ],
  threats: [
    { attack: "Subsea Fiber Cut", mechanism: "Ship anchors or earthquakes sever primary trunk cables.", defense: "BGP reconverges traffic across alternate undersea paths automatically." },
    { attack: "Plaintext Eavesdropping", mechanism: "Passive tap captures unencrypted HTTP or DNS traffic.", defense: "TLS 1.3 HTTPS + DNS-over-HTTPS (DoH) encrypt payloads end-to-end." },
  ],
  seeAlso: [
    { targetId: "internet-dns-bgp", label: "DNS & BGP Routing", reason: "Deep dive into name resolution, AS peering, and Anycast." },
    { targetId: "internet-connections", label: "TCP, QUIC & Connections", reason: "Handshakes, AIMD sawtooths, Mathis loss ceiling, and 0-RTT." },
    { targetId: "internet-http-edge", label: "HTTP, TLS & Edge CDN", reason: "Status codes, caching headers, SWR, and Origin failover." },
  ],
  realWorldUses: ["Web Browsing", "Streaming Video", "Cloud APIs", "Multiplayer Gaming", "Global Payments"],
}
