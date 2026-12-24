import type { InternetLesson } from "./types"

export const WIKI_INTERNET_PROTOCOLS: InternetLesson = {
  id: "internet-protocols",
  name: "Internet Protocols: ARP, DHCP, REST, gRPC, WebSockets, WebRTC & SSH",
  shortName: "Core & App Protocols",
  family: "Link, API & Real-Time Protocols",
  tagline:
    "How every layer of the Internet speaks a specialized contract—from discovering local LAN MAC addresses and leasing IPs to streaming video calls and binary RPCs.",
  summary:
    "HTTP web pages are only one dialect on the Internet. Follow a fresh laptop opening at a coworking space: its first `400 ms` run **DHCP**, **ARP**, and **ICMP** just to get online; backend apps choose **REST**, **GraphQL**, or **gRPC**; video calls punch through NAT via **WebRTC**; and engineers deploy via **SSH** and receive signed **SMTP/IMAP** email receipts.",
  attackLabel: "Rogue DHCP & NAT Block",
  attackDescription:
    "A rogue LAN server races a fake DHCP gateway lease while a symmetric corporate firewall blocks direct WebRTC P2P packets—forcing **DHCP Snooping** and **TURN relay** fallback.",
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
      lead: "Open a laptop on unfamiliar coworking Wi-Fi and you have *zero* identity—no IP address, no DNS server, no router MAC. Within roughly **`400 ms`**, three quiet helper protocols bootstrap everything automatically.",
      paragraphs: [
        "Starting from `0.0.0.0`, the laptop shouts a broadcast **DHCP (Dynamic Host Configuration Protocol)** message following the four-step **DORA** dance: *Discover* (*\"Any DHCP server here?\"*), *Offer* (*\"Use `192.168.1.42`\"*), *Request* (*\"Yes please, reserving it!\"*), and *Acknowledge*—complete with the subnet mask, default router (`192.168.1.1`), and DNS resolver.",
        "Next comes **ARP (Address Resolution Protocol)**. Ethernet frames on local Wi-Fi or copper cables require a **48-bit hardware MAC address**—not an IP. Your laptop asks the room, *\"Who has `192.168.1.1`? Tell `192.168.1.42`!\"* The router replies with its MAC, your OS caches it, and *now* the very first web packet can leave the building.",
        "When things break, **ICMP** acts like the network's mechanic kit. `ping` sends Echo packets to verify reachability and measure RTT. `traceroute` pulls off a brilliant trick: it fires packets with IP **TTL (Time-to-Live)** starting at `1, 2, 3…`, forcing every router along the global path to drop the expired packet and announce its address with *TTL Exceeded*—drawing a hop-by-hop map straight across continents.",
      ],
      visualSlot: "protocols-bootstrap-3d",
      visualCaption: "FIG 5.1 — 3D LAN bootstrap diorama showing DHCP DORA lease exchange, ARP MAC resolution, and ICMP TTL probe bounces. Fault mode injects a rogue DHCP offer.",
      callout: {
        kind: "origin",
        title: "Why Traceroute Works",
        body: "Every router decrements the IP TTL (or IPv6 Hop Limit) by 1 so misrouted packets never loop forever. Sending probes with TTL = `1, 2, 3…` turns that safety valve into a live route mapper.",
      },
    },
    {
      id: "api-protocols",
      number: "2",
      title: "Application API Protocols: REST vs. GraphQL vs. gRPC",
      lead: "Once online, software services need a clean contract for exchanging structured data. Imagine an app screen displaying a customer's recent order, shipping address, and item names—three API styles solve it very differently.",
      paragraphs: [
        "**REST (Representational State Transfer)** treats data like labeled web resources accessed with HTTP verbs (`GET /orders/42`, `GET /users/7`, `GET /items/99`). Three separate calls sound chatty, yet every `GET` URL caches effortlessly on Edge CDNs—making REST the unbeatable default for public web APIs and browser-facing apps.",
        "**GraphQL** eliminates both over-fetching (receiving 80 unused fields on a tiny phone screen) and under-fetching (3 round-trips). The frontend posts *one* query listing the exact fields it wants and gets back matching JSON. Watch out for the classic backend trap called **`N+1` queries**—fetching 50 orders and accidentally running 50 separate database queries unless batched with a **DataLoader**.",
        "Behind the scenes, where microservices call each other `50,000` times per second, verbose text JSON wastes CPU and bandwidth. **gRPC** runs binary **Protocol Buffers (Protobuf)** over HTTP/2 with strict auto-generated schemas—shrinking a typical **`280 B` JSON** order payload down to **`~42 B`**, **3–8× smaller** and dramatically faster to parse.",
      ],
      visualSlot: "protocols-api-3d",
      visualCaption: "FIG 5.2 — 3D comparison of REST resource JSON calls, GraphQL single-endpoint field queries, and compact binary gRPC streams over HTTP/2.",
      table: {
        caption: "REST vs. GraphQL vs. gRPC Comparison",
        headers: ["Protocol", "Payload Format", "CDN Caching", "Best Use Case"],
        rows: [
          ["REST", "JSON / Text", "Excellent (`GET` URLs)", "Public web APIs, Edge-cached reads"],
          ["GraphQL", "JSON (`POST` query)", "Harder (persisted Qs)", "Complex UIs aggregating many entities"],
          ["gRPC", "Binary Protobuf", "Internal / bypassed", "Low-latency microservice RPCs"],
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
      lead: "Now it's time for a live video standup with a teammate across town. Human conversation feels natural only under **`~150 ms` one-way latency**—so bouncing video through a distant cloud server wastes precious time.",
      paragraphs: [
        "Text dashboards use **SSE** (one-way server pushes over HTTP) or **WebSockets** (two-way TCP chat). Video and voice choose **WebRTC** over UDP (`SRTP` encrypted media) to talk **peer-to-peer (P2P)** directly between laptops—even tolerating an occasional lost frame rather than freezing the call waiting for a retry.",
        "One big hurdle stands in the way: both laptops hide behind home **NAT routers** that have no idea what their public IP is. First, each laptop pings a tiny **STUN server**, which acts like a mirror replying *\"Hey, from the outside internet, you look like `203.0.113.9:51822`.\"*",
        "Next, the **ICE** framework trades those candidate addresses and tries punching temporary UDP pinholes straight across both home routers. When a strict symmetric corporate firewall blocks direct UDP completely, WebRTC falls back gracefully to a **TURN relay server**—keeping the call alive at the cost of relaying encrypted media through a cloud bridge.",
      ],
      visualSlot: "protocols-realtime-3d",
      visualCaption: "FIG 5.3 — 3D real-time diorama contrasting direct WebRTC P2P assisted by **STUN** against **TURN** relay fallback under a strict NAT firewall.",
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
      lead: "After the call, our developer deploys a bug fix to a remote server and receives a signed deployment email. Both rely on resilient veteran protocols born decades before modern JavaScript apps.",
      paragraphs: [
        "In **1995**, after a password-sniffing breach hit his university in Finland, researcher **Tatu Ylönen** wrote **SSH (Secure Shell, port `22`)** to replace insecure cleartext Telnet and `rlogin`. Today, SSH encrypts remote terminals with `Ed25519` keys and `ChaCha20`/`AES`, and secretly carries `git push` and secure file transfers (**SFTP**) worldwide.",
        "Federated **Email** works just like physical post offices so messages arrive even if your friend's phone is switched off. Your mail app hands the message to **SMTP (port `587`)**; the server looks up the recipient's DNS **`MX`** record and relays the mail onward; and **IMAP (port `993`)** syncs your inbox, folders, and read/unread flags neatly across phone, tablet, and laptop.",
        "Because anyone could originally forge a `From:` header on a postcard, modern email enforces three DNS-backed anti-spoofing locks: **SPF** (authorized sender IPs), **DKIM** (cryptographic signature on headers + body), and **DMARC** (policy telling Gmail/Outlook to quarantine or reject fakes). Meanwhile, **NTP (port `123`)** quietly keeps server clocks synchronized within milliseconds—without it, TLS certificates and signed tokens fail simultaneously!",
      ],
      visualSlot: "protocols-mail-ssh-2d",
      visualCaption: "FIG 5.4 — Step-by-step 2D email journey: how **SMTP**, DNS `MX` lookups, **SPF/DKIM/DMARC** verification, and **IMAP** work together like postal relays.",
      table: {
        caption: "Classic Infrastructure & Messaging Protocols",
        headers: ["Protocol", "Port / Transport", "Purpose", "Security Layer"],
        rows: [
          ["SSH / SFTP", "22 / TCP", "Remote shell, `git push`, file copy", "Built-in Ed25519 + ChaCha20/AES"],
          ["SMTP", "587 / TCP", "Mail submission & `MX` relay", "`STARTTLS` + SPF / DKIM / DMARC"],
          ["IMAP", "993 / TCP", "Synced multi-device mailbox read", "Implicit TLS 1.3"],
          ["NTP", "123 / UDP", "Millisecond clock synchronization", "NTS (Network Time Security)"],
        ],
      },
    },
    {
      id: "nat-firewall-security",
      number: "5",
      title: "NAT Traversal, Firewall Fallback & Protocol Attacks",
      lead: "Open coworking Wi-Fi and locked-down corporate networks turn local LAN and application protocols into favorite targets for spoofing and eavesdropping.",
      paragraphs: [
        "On an unguarded LAN, an attacker laptop running an *\"Evil Twin\"* **rogue DHCP server** can answer your *Discover* broadcast faster than the real router—handing out its own IP as your default gateway so every unencrypted packet flows straight through it! Managed enterprise switches defeat both rogue DHCP and **ARP spoofing** using **DHCP Snooping** (allowing leases only on trusted uplink ports) and **Dynamic ARP Inspection (DAI)**.",
        "Restrictive corporate firewalls pose the opposite challenge: they block unfamiliar UDP and TCP ports unpredictably to reduce attack surface. That single operational reality explains why modern protocols quietly gravitated toward **port `443`**—blending cleanly alongside ordinary HTTPS web traffic.",
      ],
      callout: {
        kind: "warning",
        title: "Why Port 443 Won Everything",
        body: "Middleboxes drop custom ports unpredictably. Tunneling `gRPC`, WebSockets, SSE, DoH, MCP Streamable HTTP, and `HTTP/3 QUIC` over port `443` lets new protocols cross restrictive corporate Wi-Fi without firewall tickets.",
      },
    },
    {
      id: "convergence-http3",
      number: "6",
      title: "Convergence on HTTP/3, QUIC & WebTransport",
      lead: "In the 1990s, every new app invented its own custom port (`FTP 21`, `Telnet 23`, `RTSP 554`, `XMPP 5222`). Three decades later, almost the entire modern web is converging onto a single encrypted highway: **QUIC over UDP/443**.",
      paragraphs: [
        "Maintaining dozens of separate socket formats meant re-solving encryption, congestion control, NAT traversal, and firewall rules over and over again. **WebTransport** unifies reliable bidirectional streams (like WebSockets) with unreliable low-latency datagrams (like WebRTC) inside one multiplexed `HTTP/3` connection—shrinking complexity dramatically.",
        "That brings our 5-part Internet tour full circle: from blinking glass fiber and `DHCP`/`ARP` bootstrapping, through `DNS` and `BGP`, across `TCP`/`QUIC` and `TLS 1.3`, all the way up to rich modern apps and protocols riding cleanly together over port `443`.",
      ],
      table: {
        caption: "Legacy Port Sprawl vs. Modern Port-443 Convergence",
        headers: ["Era", "Typical Transports", "Firewall Experience"],
        rows: [
          ["1990s Port Sprawl", "`FTP 21`, `Telnet 23`, `RTSP 554`, `XMPP 5222`", "Constant NAT breakage & IT tickets"],
          ["2010s HTTPS Tunnel", "REST, GraphQL, gRPC, WS, SSE over `TCP/443`", "Works everywhere; shares TCP HoL"],
          ["2020s QUIC Era", "`HTTP/3` & WebTransport over `UDP/443`", "Encrypted, HoL-free, seamless mobility"],
        ],
      },
      links: [
        { targetId: "internet-connections", label: "TCP, QUIC & Connections", reason: "Inspect QUIC 1-RTT setup and HoL-free streams beneath WebTransport." },
      ],
    },
  ],
  entities: [
    { id: "dhcp", name: "DHCP / ARP", role: "LAN Bootstrap", detail: "Leases IP configuration and maps IP addresses to Ethernet MACs.", badge: "UDP/67", tone: "neutral" },
    { id: "icmp", name: "ICMP Diagnostics", role: "Control Plane", detail: "Powers `ping` RTT checks, `traceroute` TTL hops, and MTU errors.", badge: "L3", tone: "accent" },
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
    { attack: "Email Phishing / Spoof", mechanism: "Forged `From:` headers impersonate legitimate domains.", defense: "Enforce strict SPF + DKIM + DMARC `p=reject` DNS policies." },
  ],
  seeAlso: [
    { targetId: "internet-overview", label: "Internet Overview", reason: "Big-picture packet switching and optical fiber physics." },
    { targetId: "internet-http-edge", label: "HTTP, TLS & Edge CDN", reason: "HTTP status codes, caching headers, and Edge PoPs." },
    { targetId: "agent-mcp-tools", label: "MCP & Tool Use", reason: "JSON-RPC 2.0 protocol powering modern AI agent tools." },
  ],
  realWorldUses: ["Microservices (gRPC)", "Video Conferencing", "CI/CD & SSH Ops", "Federated Email"],
}
