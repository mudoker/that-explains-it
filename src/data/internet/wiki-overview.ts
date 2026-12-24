import type { InternetLesson } from "./types"

export const WIKI_INTERNET_OVERVIEW: InternetLesson = {
  id: "internet-overview",
  name: "How the Internet Works",
  shortName: "Internet Overview",
  family: "Global Packet-Switched Network",
  tagline:
    "A decentralized network of networks that slices messages into independent packets, routes them over optical fiber, and reassembles them reliably at the edge.",
  summary:
    "No single company or switchboard owns the Internet. Instead, ~75,000 autonomous systems agree on open standards (`IP`, `BGP`, `DNS`, `TCP`/`QUIC`, `TLS`, `HTTP`) so a single click in a café can locate an IP address, cross undersea glass fiber, negotiate encryption, and render a response in tens of milliseconds.",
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
    { label: "Wire Efficiency", value: "~94%", note: "Headers occupy ~76–100 B per segment" },
  ],
  sections: [
    {
      id: "packet-switching",
      number: "1",
      title: "Origin: Packet Switching vs. Circuit Switching",
      lead: "Before the 1960s, global telephone networks relied on circuit switching: calling Tokyo reserved a continuous dedicated copper wire from start to finish, wasting capacity whenever nobody spoke and collapsing completely if one relay blew up.",
      paragraphs: [
        "On **October 29, 1969**, at 10:30 PM, UCLA student Charley Kline sat at a teletype terminal attempting the very first message across **ARPANET** to a computer at Stanford Research Institute. He meant to type `LOGIN`. He typed `L`, heard over the phone that Stanford saw `L`. He typed `O`—and Stanford's machine crashed. The Internet's historic debut was literally the word **`LO`**, sent over a tiny experimental packet-switched link.",
        "That humble link embodied a radical break from the past, independently invented by Paul Baran (designing survivable military networks), Donald Davies (who coined the word *packet*), and Leonard Kleinrock (who proved the queueing math). Instead of locking down an entire phone wire for one conversation, **packet switching** chops every message into small, self-addressed envelopes (~1,500 bytes each). Imagine mailing a 200-page photo book by splitting it into numbered postcards: each card takes whichever highway is least crowded, can arrive out of order, and gets re-sorted neatly at the destination by reading its sequence number.",
        "This shared-road approach—called **statistical multiplexing**—is why the Internet can serve billions of people affordably. Because people click, read, and pause in bursts rather than transmitting flat-out nonstop, a single undersea fiber trunk interleaves thousands of emails, video calls, and downloads simultaneously. When a ship's anchor severs one cable, neighboring routers simply steer the next postcard along a detour with no human switchboard operator needed.",
        "Beginners often wonder: *doesn't splitting everything up slow things down?* Actually, the reverse is true. A single giant 2 GB movie traveling unsplit would clog a shared wire behind one user for minutes; slicing it into 1,500-byte packets lets urgent chat messages and web clicks slip straight between movie frames with millisecond responsiveness.",
      ],
      visualSlot: "overview-packet-switching-3d",
      visualCaption: "FIG 1.1 — 3D isometric mesh comparing primary backbone transit and automatic detour routing when a subsea fiber link is severed (toggle **Simulate: Subsea Fiber Cut**).",
      callout: {
        kind: "origin",
        title: "The End-to-End Principle (1984)",
        body: "Keep the core network fast, dumb, and stateless—routers simply inspect destination addresses and forward IP packets. Push cleverness (retransmissions, encryption, compression, and application state) to the smart laptops, phones, and servers at the edges.",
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
      lead: "Picture Maya sitting in a sunny Lisbon café, clicking **Order Espresso Beans** at `https://shop.example.com`. Before a confirmation badge appears ~140 ms later, her single click runs a tightly choreographed relay across seven distinct actors.",
      paragraphs: [
        "At **`0 ms`**, Maya's browser parses the URL and checks its own memory cache. Missing a fresh entry, by **`12 ms`** it queries the **Domain Name System (DNS)**—the Internet's hierarchical phonebook—to translate the readable name `shop.example.com` into a numeric **Internet Protocol (IP)** address such as `104.18.26.120`. Her click leaves over café Wi-Fi, where the router's **Network Address Translation (NAT)** stamps the packet with a temporary return port so the reply lands back on Maya's laptop instead of the table next to her.",
        "Between **`12 ms` and `38 ms`**, Maya's laptop and the remote server open a reliable **transport connection** (`TCP` or `QUIC`) and complete **Transport Layer Security (TLS 1.3)** encryption—think of locking the postcard inside a tamper-proof safe before dropping it into a public mailbox. Along the way, **Border Gateway Protocol (BGP)** routing tables guide her packets across competing Internet Service Providers (ISPs) to the closest healthy datacenter.",
        "Only after that encrypted pipe opens does the **Hypertext Transfer Protocol (HTTP)** request fly out. If Maya only asked for the product page HTML or bean photo, a nearby **Edge Content Delivery Network (CDN)** Point of Presence (PoP) answers straight from memory by **`52 ms`**. Because she submitted a real credit-card checkout (`POST /checkout`), the request rides onward across a 6,000 km trans-Atlantic fiber trunk to the **Origin VPC** database in Virginia—charging her order safely and returning the receipt by **`~185 ms`**.",
        "Keep this one-line cheat sheet in mind throughout the rest of this wiki: **DNS finds the street address, BGP picks the highway, TCP/QUIC ensures every box arrives intact, TLS locks the box, and HTTP writes the message inside.**",
      ],
      visualSlot: "overview-macro-3d",
      visualCaption: "FIG 1.2 — Full 3D isometric journey from the client browser through Home Wi-Fi/NAT, DNS/BGP Hub, TLS Shield, and Edge CDN PoP to the Origin database.",
      links: [
        { targetId: "internet-dns-bgp", label: "DNS & BGP Routing", reason: "Explore how hostnames become IPs and how Anycast steers traffic." },
        { targetId: "internet-connections", label: "TCP, QUIC & Connections", reason: "See handshakes, cwnd congestion control, and HoL blocking." },
      ],
    },
    {
      id: "hourglass-pdu",
      number: "3",
      title: "The Layered Hourglass & PDU Encapsulation",
      lead: "Every layer of the Internet solves one narrow job and wraps the layer above it like nested shipping boxes—so Wi-Fi, optical fiber, 5G, Starlink, HTTP, and video calls all converge on one slim waist: IP.",
      paragraphs: [
        "When Maya's browser sends a `1,418`-byte HTTP chunk, the operating system wraps it step by step in standardized headers called **Protocol Data Units (PDUs)**. First **TLS 1.3** encrypts and adds **`22 B`** of framing and authentication tag; **TCP** adds **`20 B`** (ports + sequence numbers); **IPv4** adds **`20 B`** (global source/destination IP); and **Ethernet** wraps the outside with **`14 B`** of local MAC addresses (plus a 4-byte trailer checksum). Out of `1,494 B` hitting the wire, roughly **94.9%** carries real application payload.",
        "Why does this strict layering matter so much? Because the hourglass waist (`IP`) decouples hardware evolution from software innovation. Engineers invented Wi-Fi 7, 5G cellular, and satellite links *below* IP without rewriting a single web browser, and invented HTTP/3, WebRTC, and cloud APIs *above* IP without replacing a single undersea router.",
        "At every router hop between Lisbon and Virginia, only the outermost Link-Layer (`L2`) Ethernet frame is stripped off and rewritten for the next physical cable. Intermediate routers glance solely at the `L3` destination IP header and forward the packet in nanoseconds—never decrypting TLS or reading Maya's shopping cart.",
      ],
      visualSlot: "overview-pdu-layers",
      visualCaption: "FIG 1.3 — Interactive L2→L7 PDU encapsulation bar and raw HTTP request/response inspector. Click any layer or sample transaction to inspect wire headers.",
      callout: {
        kind: "why",
        title: "Why Core Routers Never Decrypt TLS",
        body: "Backbone routers forward hundreds of gigabits per second per port. Skipping encryption keys and HTTP parsing keeps forwarding in ultra-fast silicon (ASICs) while preserving end-to-end privacy from café Wi-Fi eavesdroppers.",
      },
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
      lead: "Bandwidth is how wide the pipe is; latency is how long the pipe is. Contrary to popular belief, over 98% of intercontinental Internet traffic travels not by satellite, but as pulses of infrared light through garden-hose-thin undersea glass cables.",
      paragraphs: [
        "More than 450 submarine fiber cables crisscross the ocean floor—armored near shallow coasts against fishing trawlers and barely thicker than a soda can in the abyssal deep. Inside each cable sits a hair-thin **`9 µm` core of ultra-pure silica glass** (roughly one-tenth the width of a human hair). Lasers blink billions of times per second down the core, bouncing cleanly off the outer cladding through **total internal reflection** without leaking out.",
        "Because glass slows light by its refractive index (`n ≈ 1.47`), infrared pulses travel at roughly **`200,000 km/s` (`200 km/ms`)**—about two-thirds the speed of light in a vacuum. Over long ocean crossings, optical amplifiers (erbium-doped fiber repeaters) sit every **60–80 km** on the seabed to boost faint light straight back to full brightness without converting it into slow electricity. For Maya's `6,000 km` trip from Lisbon to Virginia, pure physics imposes an unbeatable **`60 ms` minimum round-trip time (RTT)**.",
        "That physical delay creates a surprising metric called the **Bandwidth-Delay Product (BDP)**—literally how many bytes fit inside the pipe while traveling from end to end. Take a **`250 Mbps`** fiber link (`31.25 MB/s`) with a **`40 ms`** RTT (`0.04 s`): multiplying them gives **`1.25 MB`**—about **`890` full `1,460`-byte packets** that must all be airborne *simultaneously* just to keep the fiber pipe busy.",
      ],
      visualSlot: "overview-fiber-rtt-3d",
      visualCaption: "FIG 1.4 — Undersea optical fiber trunk with laser repeaters and in-flight packet cubes illustrating Bandwidth-Delay Product (`BDP = Bandwidth × RTT`).",
      equation: {
        name: "Fiber Propagation RTT & Bandwidth-Delay Product",
        latex: "\\text{RTT}_{\\min} = \\frac{2\\,d}{200\\text{ km/ms}}, \\qquad \\text{BDP} = \\text{Bandwidth} \\times \\text{RTT}",
        meaning: "A 250 Mbps link over 40 ms RTT holds 1.25 MB (~890 MSS packets) continuously in transit between endpoints.",
      },
    },
    {
      id: "failures-governance",
      number: "5",
      title: "Failure Modes, Real Outages & Open Governance",
      lead: "No CEO, president, or master power switch runs the Internet. Resilience comes from redundant ocean routes, voluntary interconnection, and open technical consensus built over half a century.",
      paragraphs: [
        "Real-world physics still bites. In **January 2008**, ship anchors dragging across the Mediterranean seabed severed multiple cables near Alexandria, knocking out roughly 70% of Egypt's international capacity and forcing traffic onto longer routes around Africa. In **January 2022**, the catastrophic **Hunga Tonga–Hunga Haʻapai** underwater volcanic eruption snapped Tonga's sole submarine cable, cutting an entire nation down to emergency satellite links for five weeks until a repair ship spliced the glass core at sea.",
        "Yet for connected regions, the Internet heals remarkably well. Think of a city street grid: closing one bridge creates traffic jams, not total paralysis, because detour signs guide cars down side streets. The 2D postcard diagram below captures this core superpower—when Packet #2 gets lost on a broken bridge, Packets #1, #3, and #4 still arrive intact, and the receiver politely asks only for the missing #2.",
        "Who decides how all these independent companies play nicely? **ICANN / IANA** coordinate unique domain names and IP address blocks so no two websites share an address. The **Internet Engineering Task Force (IETF)** publishes open standards called **RFCs** (Request for Comments) guided by the famous motto *\"rough consensus and running code.\"* Finally, competing ISPs and cloud giants plug cables into shared **Internet Exchange Points (IXPs)** to swap traffic directly instead of paying middlemen.",
      ],
      visualSlot: "overview-postcards-2d",
      visualCaption: "FIG 1.5 — Plain-English 2D postcard analogy: splitting one photo into numbered packets, routing independently, and reassembling in exact order even after packet loss.",
      callout: {
        kind: "why",
        title: "Who Runs the Internet?",
        body: "No single government or corporation owns the backbone. ICANN/IANA keep names and numbers unique, the IETF writes open RFC standards, and ~75,000 autonomous systems interconnect voluntarily through peering agreements.",
      },
    },
    {
      id: "modern-evolution",
      number: "6",
      title: "Modern Evolution: Closer Edges & Encrypted Defaults",
      lead: "Because Einstein's speed of light refuses to cooperate with software upgrades, modern web engineering beats latency by moving data and compute physically closer to users—while encrypting every byte by default.",
      paragraphs: [
        "Compare Maya's Lisbon café click with logging onto the web in **1995**. Back then, a squealing `56 kbps` dial-up modem carried unencrypted cleartext HTTP across phone lines to a single beige tower PC sitting in a California closet—taking 10–30 seconds to paint one JPEG image while anyone on the same wire could read passwords in plain English.",
        "Over three decades, three breakthroughs transformed the experience: **HTTPS / TLS 1.3** became the default lock on over 95% of web traffic, **HTTP/3 over QUIC** eliminated wasted handshake round-trips, and **global Anycast Edge CDNs** placed lightweight caches and compute servers inside **300+ cities** worldwide—bringing the server from another continent right down the street.",
        "Next, dive into how Maya's browser turned the human name `shop.example.com` into a numeric address and steered across competing networks to reach that nearby Edge server.",
      ],
      table: {
        caption: "Thirty Years of the Web: 1995 Dial-Up vs. Modern Edge Web",
        headers: ["Dimension", "1995 Dial-Up Era", "Modern Edge Era"],
        rows: [
          ["Access Speed", "56 kbps modem (shared phone)", "100 Mbps–10 Gbps fiber / 5G"],
          ["Default Security", "Cleartext HTTP (no padlock)", "Encrypted TLS 1.3 (>95% of traffic)"],
          ["Transport", "HTTP/1.0 (1 file per socket)", "HTTP/3 over QUIC (multiplexed UDP)"],
          ["Server Location", "1 regional origin server", "300+ global Anycast Edge PoPs"],
        ],
      },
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
    { phase: "1. Resolve", actor: "Browser", target: "DNS Resolver", artifact: "A/AAAA Query", detail: "Maps hostname `shop.example.com` to nearest Anycast IP." },
    { phase: "2. Route", actor: "ISP / IXP", target: "Anycast PoP", artifact: "IP Packets", detail: "BGP `AS_PATH` selection steers packets over shortest optical link." },
    { phase: "3. Connect", actor: "Client", target: "Edge PoP", artifact: "QUIC/TCP + TLS 1.3", detail: "Synchronizes sequence numbers and negotiates encrypted session keys." },
    { phase: "4. Serve", actor: "Edge PoP", target: "Origin / Browser", artifact: "HTTP 200 / 304", detail: "Returns cached bytes immediately or fetches fresh JSON from Origin." },
  ],
  equations: [
    { name: "Fiber Propagation RTT", latex: "\\text{RTT}_{\\min} = \\frac{2\\,d}{200\\text{ km/ms}}", meaning: "Two-way speed-of-light limit inside silica optical glass." },
    { name: "Bandwidth-Delay Product", latex: "\\text{BDP} = B \\times \\text{RTT}", meaning: "Bytes required in flight simultaneously to saturate the fiber pipe." },
    { name: "Framing Overhead", latex: "\\eta = \\frac{B_{\\text{payload}}}{B_{\\text{L2..L6}} + B_{\\text{payload}}}", meaning: "Ratio of useful application bytes to total bytes transmitted." },
  ],
  threats: [
    { attack: "Subsea Fiber Cut", mechanism: "Ship anchors or volcanic eruptions sever primary trunk cables.", defense: "BGP reconverges traffic across alternate undersea paths automatically." },
    { attack: "Plaintext Eavesdropping", mechanism: "Passive tap captures unencrypted HTTP or DNS traffic on shared Wi-Fi.", defense: "TLS 1.3 HTTPS + DNS-over-HTTPS (DoH) encrypt payloads end-to-end." },
  ],
  seeAlso: [
    { targetId: "internet-dns-bgp", label: "DNS & BGP Routing", reason: "Deep dive into name resolution, AS peering, and Anycast." },
    { targetId: "internet-connections", label: "TCP, QUIC & Connections", reason: "Handshakes, AIMD sawtooths, Mathis loss ceiling, and 0-RTT." },
    { targetId: "internet-http-edge", label: "HTTP, TLS & Edge CDN", reason: "Status codes, caching headers, SWR, and Origin failover." },
  ],
  realWorldUses: ["Web Browsing", "Streaming Video", "Cloud APIs", "Multiplayer Gaming", "Global Payments"],
}
