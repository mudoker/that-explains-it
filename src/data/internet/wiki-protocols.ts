import type { InternetLesson } from "./types"

export const WIKI_INTERNET_PROTOCOLS: InternetLesson = {
  id: "internet-protocols",
  name: "Internet Protocols: ARP, DHCP, REST, gRPC, WebSockets, WebRTC & SSH",
  shortName: "Core & App Protocols",
  family: "Link, API & Real-Time Protocols",
  tagline:
    "How every layer of the Internet speaks a specialized contract—from discovering local LAN MAC addresses and leasing IPs to streaming video calls and binary RPCs.",
  summary:
    "HTTP web pages are only one dialect on the Internet. Bootstrapping a laptop requires ARP, DHCP, and ICMP; modern backends choose between REST, GraphQL, and gRPC; real-time apps rely on SSE, WebSockets, and WebRTC (STUN/TURN); and operators depend on SSH, SFTP, SMTP, and IMAP.",
  attackLabel: "Rogue DHCP & NAT Block",
  attackDescription:
    "A rogue LAN server races a fake DHCP gateway lease while a symmetric corporate firewall blocks direct WebRTC P2P packets—forcing DHCP Snooping and TURN relay fallback.",
  infobox: [
    { label: "LAN Bootstrapping", value: "ARP, DHCP (UDP 67/68), ICMP Echo/TTL" },
    { label: "API Styles", value: "REST/JSON, GraphQL, gRPC (HTTP/2 + Protobuf)" },
    { label: "Real-Time Media", value: "SSE, WebSockets (wss://), WebRTC (SRTP/ICE)" },
    { label: "Admin & Mail", value: "SSH (TCP/22), SFTP, SMTP (587), IMAP (993)" },
    { label: "Convergence", value: "HTTP/3 QUIC & WebTransport over UDP/443" },
  ],
  keyMetrics: [
    { label: "gRPC Payload", value: "3–8× smaller", note: "Binary Protobuf vs verbose JSON" },
    { label: "DHCP Lease", value: "4 packets", note: "Discover → Offer → Request → Ack" },
    { label: "WebRTC Latency", value: "< 150 ms", note: "Interactive P2P via ICE/STUN/TURN" },
  ],
  sections: [
    {
      id: "link-bootstrapping",
      number: "1",
      title: "LAN Bootstrapping: ARP, DHCP DORA & ICMP",
      lead: "Before a brand-new laptop can send a single HTTP request, it must ask the local network three survival questions: what is my IP, who is my gateway, and what is that gateway's hardware MAC address?",
      paragraphs: [
        "DHCP automates IP setup with the four-step DORA broadcast (Discover → Offer → Request → Acknowledge), returning an IPv4 lease, subnet mask, default router, and DNS resolver. Next, ARP broadcasts 'Who has 192.168.1.1?' so Ethernet frames can address the router's 48-bit MAC.",
        "ICMP handles diagnostics and control rather than user payloads: `ping` measures echo RTT, `traceroute` increments IP TTL from 1 upward to collect 'TTL Exceeded' replies from every router hop, and Path MTU Discovery prevents oversized packets from fragmenting silently.",
      ],
      visualSlot: "protocols-bootstrap-3d",
      visualCaption: "FIG 5.1 — 3D LAN bootstrap diorama showing DHCP DORA lease exchange, ARP MAC resolution, and ICMP TTL probe bounces. Fault mode injects a rogue DHCP offer.",
      callout: {
        kind: "origin",
        title: "Why Traceroute Works",
        body: "Every router decrements the IP TTL (or IPv6 Hop Limit) by 1. Sending probes with TTL = 1, 2, 3… forces each router along the global path to reveal its address with an ICMP Time Exceeded message.",
      },
    },
    {
      id: "api-protocols",
      number: "2",
      title: "Application API Protocols: REST vs. GraphQL vs. gRPC",
      lead: "Services talking over HTTPS pick their wire contract based on caching, flexibility, and raw serialization speed.",
      paragraphs: [
        "REST models resources as URLs manipulated via HTTP verbs (`GET`, `POST`, `PUT`, `DELETE`) with JSON payloads—excelling at public APIs and CDN caching. GraphQL exposes a single typed schema endpoint so mobile clients request exactly the nested fields they need without over-fetching.",
        "For high-throughput microservice meshes, gRPC layers compact binary Protocol Buffers over HTTP/2 streaming, cutting payload size 3–8× and enabling bidirectional streams with strict compile-time contracts.",
      ],
      visualSlot: "protocols-api-3d",
      visualCaption: "FIG 5.2 — 3D comparison of REST resource JSON calls, GraphQL single-endpoint field queries, and compact binary gRPC streams over HTTP/2.",
      table: {
        caption: "REST vs. GraphQL vs. gRPC Comparison",
        headers: ["Protocol", "Payload Format", "CDN Caching", "Best Use Case"],
        rows: [
          ["REST", "JSON / Text", "Excellent (GET URLs)", "Public web APIs, Edge-cached reads"],
          ["GraphQL", "JSON (POST query)", "Harder (persisted Qs)", "Complex UIs aggregating many entities"],
          ["gRPC", "Binary Protobuf", "Internal / bypassed", "Low-latency microservice RPCs, AI/MCP"],
        ],
      },
      links: [
        { targetId: "agent-mcp-tools", label: "MCP & JSON-RPC Tool Use", reason: "See how AI agents invoke tools over JSON-RPC 2.0 via stdio and HTTP." },
      ],
    },
    {
      id: "realtime-protocols",
      number: "3",
      title: "Real-Time Protocols: SSE, WebSockets & WebRTC",
      lead: "Interactive video calls, collaborative cursors, and AI token streams outgrow classic request–response polling.",
      paragraphs: [
        "Server-Sent Events (SSE) keep a single HTTP response open for one-way server→browser pushes (ideal for LLM token streaming). WebSockets upgrade HTTP/1.1 into a persistent full-duplex TCP pipe for chat and live state sync.",
        "WebRTC pushes latency below 150 ms for audio/video by sending SRTP packets peer-to-peer over UDP. Because home routers hide devices behind NAT, ICE gathers candidates using a STUN server to learn public IP:port mappings—falling back to a TURN relay server when strict corporate firewalls block direct UDP.",
      ],
      visualSlot: "protocols-realtime-3d",
      visualCaption: "FIG 5.3 — 3D real-time diorama contrasting direct WebRTC P2P assisted by STUN against TURN relay fallback under a strict NAT firewall.",
      equation: {
        name: "Payload Serialization Efficiency",
        latex: "S_{\\text{gRPC}} = \\frac{B_{\\text{JSON}}}{B_{\\text{Protobuf}}} \\approx 3\\times\\text{ to }8\\times",
        meaning: "Binary field tags eliminate repeated JSON key strings and whitespace across high-frequency microservice RPCs.",
      },
    },
    {
      id: "infra-mail-protocols",
      number: "4",
      title: "Remote Shells, Transfers & Email: SSH, SFTP, SMTP & IMAP",
      lead: "Long before browser apps dominated, core Internet protocols powered remote administration and asynchronous global messaging.",
      paragraphs: [
        "SSH (port 22) replaced cleartext Telnet with mutually authenticated, encrypted remote shells, port forwarding, and SFTP file transfers using Ed25519 host/user keys. Email splits sending from reading: SMTP relays mail between domain servers (using DNS MX, SPF, DKIM, and DMARC anti-spoofing records), while IMAP syncs mailboxes across phones and laptops.",
      ],
      table: {
        caption: "Classic Infrastructure & Messaging Protocols",
        headers: ["Protocol", "Port / Transport", "Purpose", "Security Layer"],
        rows: [
          ["SSH / SFTP", "22 / TCP", "Remote shell, git push, file copy", "Built-in Ed25519 + ChaCha20/AES"],
          ["SMTP", "587 / TCP", "Mail submission & MX relay", "STARTTLS + SPF / DKIM / DMARC"],
          ["IMAP", "993 / TCP", "Synced multi-device mailbox read", "Implicit TLS 1.3"],
          ["NTP", "123 / UDP", "Millisecond clock synchronization", "NTS (Network Time Security)"],
        ],
      },
    },
    {
      id: "nat-firewall-security",
      number: "5",
      title: "NAT Traversal, Firewall Fallback & Protocol Attacks",
      lead: "Enterprise firewalls frequently block unfamiliar UDP ports—explaining why modern protocols disguise themselves over port 443.",
      paragraphs: [
        "Strict LAN environments defend against rogue DHCP servers with switch-level DHCP Snooping and Dynamic ARP Inspection (DAI). For external email, DMARC instructs receiving mail servers to quarantine messages failing SPF sender IP checks or DKIM cryptographic signatures.",
      ],
      callout: {
        kind: "warning",
        title: "Why Port 443 Won Everything",
        body: "Middleboxes drop custom ports unpredictably. Tunneling gRPC, WebSockets, SSE, DoH, MCP Streamable HTTP, and HTTP/3 QUIC over port 443 lets new protocols cross restrictive corporate Wi-Fi without firewall exceptions.",
      },
    },
    {
      id: "convergence-http3",
      number: "6",
      title: "Convergence on HTTP/3, QUIC & WebTransport",
      lead: "Instead of inventing separate incompatible sockets for every app, modern protocols increasingly ride as multiplexed streams inside QUIC.",
      paragraphs: [
        "WebTransport unifies reliable bidirectional streams (like WebSockets) with unreliable low-latency datagrams (like WebRTC) over a single encrypted HTTP/3 connection—simplifying multiplayer games, live telemetry, and interactive agent sessions.",
      ],
      links: [
        { targetId: "internet-connections", label: "TCP, QUIC & Connections", reason: "Inspect QUIC 1-RTT setup and HoL-free streams beneath WebTransport." },
      ],
    },
  ],
  entities: [
    { id: "dhcp", name: "DHCP / ARP", role: "LAN Bootstrap", detail: "Leases IP configuration and maps IP addresses to Ethernet MACs.", badge: "UDP/67", tone: "neutral" },
    { id: "icmp", name: "ICMP Diagnostics", role: "Control Plane", detail: "Powers ping RTT checks, traceroute TTL hops, and MTU errors.", badge: "L3", tone: "accent" },
    { id: "api", name: "REST / GraphQL / gRPC", role: "API Layer", detail: "Structured request contracts over HTTP/1.1–3 and Protobuf.", badge: "RPC", tone: "primary" },
    { id: "realtime", name: "WS / SSE / WebRTC", role: "Streaming", detail: "Persistent push streams and low-latency P2P audio/video.", badge: "P2P", tone: "safe" },
    { id: "ssh", name: "SSH / SMTP / IMAP", role: "Core Apps", detail: "Encrypted server administration and federated global email.", badge: "TCP", tone: "warn" },
  ],
  interactions: [
    { phase: "1. Bootstrap", actor: "Client", target: "DHCP / ARP", artifact: "DORA + ARP", detail: "Acquires IP lease, DNS server, and default gateway MAC." },
    { phase: "2. Call API", actor: "Browser / App", target: "API Gateway", artifact: "REST / gRPC", detail: "Serializes typed requests via JSON or binary Protobuf." },
    { phase: "3. Stream", actor: "Peer A", target: "STUN/TURN / Peer B", artifact: "ICE / SRTP", detail: "Punches NAT pinhole for direct P2P or relays through TURN." },
    { phase: "4. Operate", actor: "Engineer", target: "Host / Mail", artifact: "SSH / SMTP", detail: "Administers servers securely and relays signed email." },
  ],
  equations: [
    { name: "gRPC Binary Gain", latex: "S_{\\text{gRPC}} = \\frac{B_{\\text{JSON}}}{B_{\\text{Protobuf}}} \\approx 3\\text{–}8\\times", meaning: "Compact binary encoding shrinks microservice wire traffic." },
    { name: "WebRTC RTT Budget", latex: "T_{\\text{call}} = t_{\\text{encode}} + t_{\\text{net}} + t_{\\text{jitter}} < 150\\text{ ms}", meaning: "Real-time voice feels natural only below ~150 ms one-way." },
  ],
  threats: [
    { attack: "Rogue DHCP / ARP Spoof", mechanism: "LAN attacker hijacks default gateway traffic.", defense: "Enable DHCP Snooping and Dynamic ARP Inspection on switches." },
    { attack: "Email Phishing / Spoof", mechanism: "Forged From: headers impersonate legitimate domains.", defense: "Enforce strict SPF + DKIM + DMARC p=reject DNS policies." },
  ],
  seeAlso: [
    { targetId: "internet-overview", label: "Internet Overview", reason: "Big-picture packet switching and optical fiber physics." },
    { targetId: "internet-http-edge", label: "HTTP, TLS & Edge CDN", reason: "HTTP status codes, caching headers, and Edge PoPs." },
    { targetId: "agent-mcp-tools", label: "MCP & Tool Use", reason: "JSON-RPC 2.0 protocol powering modern AI agent tools." },
  ],
  realWorldUses: ["Microservices (gRPC)", "Video Conferencing", "CI/CD & SSH Ops", "Federated Email"],
}
