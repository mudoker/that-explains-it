import type { InternetLesson } from "./types"

export const WIKI_INTERNET_DNS_BGP: InternetLesson = {
  id: "internet-dns-bgp",
  name: "DNS, IP Addressing & BGP Routing",
  shortName: "DNS & BGP Routing",
  family: "Naming & Global Reachability",
  tagline:
    "How human-readable domain names map to IPv4/IPv6 addresses and how 75,000 autonomous systems discover paths to every destination on Earth.",
  summary:
    "Before a TCP or QUIC socket can open, two global control planes work silently in the background: DNS translates names into IP addresses across a cached hierarchy (Root → TLD → Authoritative), while BGP announces IP prefixes between independent ISPs and cloud providers so packets reach the nearest healthy Anycast datacenter.",
  attackLabel: "BGP Route Hijack",
  attackDescription:
    "A rogue Autonomous System announces a more specific /24 prefix claiming to own Alice's bank IP. Watch RPKI Route Origin Validation (ROV) reject the forged announcement.",
  infobox: [
    { label: "DNS Hierarchy", value: "Stub → Recursive → Root (.) → TLD → Authoritative" },
    { label: "Root Server Count", value: "13 logical IPs · 1,500+ Anycast instances" },
    { label: "Routing Protocol", value: "BGP-4 (RFC 4271) over TCP port 179" },
    { label: "Address Space", value: "IPv4 (32-bit, 4.3B) · IPv6 (128-bit, 3.4×10³⁸)" },
    { label: "Auth Defenses", value: "DNSSEC, DoH/DoT, RPKI (ROA validation)" },
  ],
  keyMetrics: [
    { label: "Cached DNS", value: "< 1 ms", note: "Browser/OS hit skips network entirely" },
    { label: "Anycast PoPs", value: "300+ cities", note: "Same IP announced everywhere" },
    { label: "IPv6 Space", value: "2¹²⁸ addrs", note: "Eliminates NAT address exhaustion" },
  ],
  sections: [
    {
      id: "dns-hierarchy",
      number: "1",
      title: "Recursive DNS Resolution Hierarchy",
      lead: "A single global text file (HOSTS.TXT) collapsed once the Internet passed a few thousand machines. In 1983, Paul Mockapetris replaced it with DNS: a delegated, aggressively cached distributed database.",
      paragraphs: [
        "When you miss your local browser and OS caches, a recursive resolver (your ISP or 1.1.1.1 / 8.8.8.8) walks the tree top-down: asking a Root server (.) who manages .com, asking the .com TLD server who owns example.com, and finally querying the domain's authoritative nameserver for A (IPv4) or AAAA (IPv6) records.",
        "Every record carries a Time-to-Live (TTL) in seconds. High TTLs cut lookup latency and load, while low TTLs (30–60 s) let operators shift traffic rapidly during failovers.",
      ],
      visualSlot: "dns-hierarchy-3d",
      visualCaption: "FIG 2.1 — Animated 3D recursive DNS lookup bouncing from Browser → Recursive Resolver → Root (.) → TLD (.com) → Authoritative NS. Attack mode simulates cache poisoning.",
      equation: {
        name: "Expected DNS Resolution Latency",
        latex: "t_{\\text{DNS}} = H\\cdot t_{\\text{cache}} + (1 - H)\\cdot(\\text{RTT}_{\\text{root}} + \\text{RTT}_{\\text{TLD}} + \\text{RTT}_{\\text{auth}})",
        meaning: "Because Root and TLD records stay cached with long TTLs, most real-world misses only pay the final authoritative lookup.",
      },
    },
    {
      id: "bgp-anycast",
      number: "2",
      title: "Autonomous Systems & Anycast BGP Peering",
      lead: "No single router holds a street map of every server on Earth. Instead, networks advertise the IP blocks they own to neighbors using Border Gateway Protocol (BGP).",
      paragraphs: [
        "Each ISP, university, or cloud provider operates as an Autonomous System (AS) with a unique ASN (e.g., AS7922 Comcast, AS3356 Lumen, AS13335 Cloudflare). Routers exchange reachability advertisements and pick the path with the fewest AS hops (subject to peering business policy).",
        "Anycast turns this into a global superpower: hundreds of edge datacenters advertise the exact same IP prefix simultaneously. Without touching DNS, BGP naturally steers a user in Singapore to the Singapore PoP and a user in Frankfurt to the Frankfurt PoP.",
      ],
      visualSlot: "bgp-anycast-3d",
      visualCaption: "FIG 2.2 — 3D Autonomous System peering path from Client ISP through IXP and Tier-1 Transit to the nearest Anycast PoP. Toggle attack mode to watch a forged BGP hijack.",
      links: [
        { targetId: "internet-http-edge", label: "HTTP, TLS & Edge CDN", reason: "See what happens right after Anycast delivers packets to the nearest PoP." },
      ],
    },
    {
      id: "nat-ipv6",
      number: "3",
      title: "NAT Port Translation & IPv4 vs. IPv6",
      lead: "IPv4 only provides 4.3 billion addresses—far fewer than today's phones, laptops, and IoT sensors. Network Address Translation (NAT) bought decades of breathing room.",
      paragraphs: [
        "Your home router assigns private LAN addresses (192.168.1.x) and rewrites outgoing packets to share one public WAN IP using distinct source ports. When replies arrive, the router consults its 5-tuple state table to forward them back to the right laptop.",
      ],
      table: {
        caption: "IPv4 vs. IPv6 Technical Comparison",
        headers: ["Property", "IPv4 (1981)", "IPv6 (1998+)"],
        rows: [
          ["Address Size", "32 bits (4.3 billion)", "128 bits (3.4 × 10³⁸)"],
          ["Header Length", "20–60 bytes (variable)", "40 bytes (fixed, faster HW)"],
          ["NAT Required", "Almost everywhere", "Optional (native end-to-end)"],
          ["Checksum in L3", "Yes (recomputed every hop)", "Removed (handled by L4/L2)"],
        ],
      },
    },
    {
      id: "dnssec-rpki",
      number: "4",
      title: "Hardening Control Planes: DNSSEC, DoH & RPKI",
      lead: "Both DNS and BGP were designed in the 1980s assuming friendly cooperating networks—making them classic targets for spoofing and hijacks until cryptographic overlays arrived.",
      paragraphs: [
        "DNSSEC signs DNS records using a chain of public keys rooted at the DNS root zone so resolvers detect forged answers. DoH/DoT encrypt DNS queries against local eavesdroppers, while RPKI cryptographically binds IP prefixes to their rightful owner ASN via Route Origin Authorizations (ROAs).",
      ],
      visualSlot: "dns-rpki-shield-3d",
      visualCaption: "FIG 2.3 — RPKI and DNSSEC cryptographic verification shield rejecting forged prefix announcements and spoofed DNS answers.",
      links: [
        { targetId: "crypto-asymmetric", label: "Asymmetric Cryptography (PKI)", reason: "Understand the digital signature chains behind DNSSEC and RPKI." },
      ],
    },
    {
      id: "real-outages",
      number: "5",
      title: "When DNS or BGP Breaks at Global Scale",
      lead: "When the routing or naming control plane fails, even perfectly healthy servers become completely invisible—the server is 'up', yet nobody can find a path to it.",
      paragraphs: [
        "Historical multi-hour global outages happened when automated maintenance accidentally withdrew an entire company's BGP prefixes from the global routing table, erasing both web traffic and the internal DNS servers needed to fix it.",
      ],
      callout: {
        kind: "warning",
        title: "Longest-Prefix Match Vulnerability",
        body: "BGP always prefers a more specific prefix (/24 beats /16). Without RPKI filtering, even a typo announcing a customer's /24 pulls real global traffic into the wrong autonomous system.",
      },
    },
    {
      id: "geo-steering",
      number: "6",
      title: "Anycast vs. GeoDNS Load Steering",
      lead: "Modern platforms combine BGP Anycast for instant edge entry with GeoDNS when they need fine-grained capacity shifting across specific regions.",
      paragraphs: [
        "BGP reacts automatically within seconds to link failures, whereas GeoDNS returns tailored IP addresses per city or ISP so operators can drain an overloaded datacenter smoothly without breaking active long-lived TCP flows.",
      ],
    },
  ],
  entities: [
    { id: "stub", name: "Stub / OS Resolver", role: "Local Cache", detail: "Checks browser & OS DNS cache before querying external servers.", badge: "OS", tone: "neutral" },
    { id: "recursive", name: "Recursive Resolver", role: "Walker", detail: "Performs iterative Root→TLD→Auth lookups on behalf of clients.", badge: "1.1.1.1", tone: "primary" },
    { id: "root", name: "Root & TLD Servers", role: "Delegation", detail: "Point resolvers to the authoritative nameserver for each domain.", badge: ".", tone: "accent" },
    { id: "ixp", name: "IXP & Transit ISP", role: "Peering", detail: "Physical switches where hundreds of autonomous systems exchange routes.", badge: "BGP", tone: "neutral" },
    { id: "rpki", name: "RPKI / DNSSEC", role: "Validator", detail: "Cryptographically verifies prefix ownership and DNS authenticity.", badge: "ROA", tone: "safe" },
  ],
  interactions: [
    { phase: "1. Query", actor: "Client", target: "Recursive Resolver", artifact: "UDP/DoH Query", detail: "Asks for IPv4/IPv6 record of api.example.com." },
    { phase: "2. Walk", actor: "Resolver", target: "Root → TLD → Auth", artifact: "NS Referral", detail: "Follows delegation referrals down to the authoritative zone." },
    { phase: "3. Announce", actor: "Edge PoP", target: "Neighbor ASNs", artifact: "BGP UPDATE", detail: "Advertises Anycast IP prefix along with AS_PATH." },
    { phase: "4. Validate", actor: "Transit Router", target: "RPKI Cache", artifact: "ROA Check", detail: "Drops invalid prefix announcements before updating FIB." },
  ],
  equations: [
    { name: "Anycast Path Selection", latex: "\\text{PoP}^* = \\arg\\min_{k \\in \\mathcal{P}} \\; \\text{AS\\_PathLen}(k)", meaning: "Routers prefer topologically closest healthy Anycast announcement." },
    { name: "Expected DNS Time", latex: "t_{\\text{DNS}} = H t_{\\text{hit}} + (1 - H) t_{\\text{cold}}", meaning: "Long TTL caching reduces average lookup delay below a millisecond." },
  ],
  threats: [
    { attack: "BGP Hijack / Leak", mechanism: "Unauthorized AS announces a more specific /24 prefix.", defense: "Deploy RPKI Route Origin Validation (ROV) and strict prefix limits." },
    { attack: "DNS Cache Poisoning", mechanism: "Attacker races forged UDP responses into a resolver cache.", defense: "Enable DNSSEC signatures, random source ports, and DoH." },
  ],
  seeAlso: [
    { targetId: "internet-overview", label: "Internet Overview", reason: "Big-picture journey and packet-switching physics." },
    { targetId: "internet-connections", label: "TCP, QUIC & Connections", reason: "How endpoints talk reliably after finding the IP." },
    { targetId: "crypto-asymmetric", label: "Asymmetric PKI", reason: "Public-key trust chains underlying DNSSEC and RPKI." },
  ],
  realWorldUses: ["Anycast CDNs", "Global Failover", "Cloud VPC Peering", "Corporate Split DNS"],
}
