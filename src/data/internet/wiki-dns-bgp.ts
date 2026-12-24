import type { InternetLesson } from "./types"

export const WIKI_INTERNET_DNS_BGP: InternetLesson = {
  id: "internet-dns-bgp",
  name: "DNS, IP Addressing & BGP Routing",
  shortName: "DNS & BGP Routing",
  family: "Naming & Global Reachability",
  tagline:
    "How human-readable domain names map to IPv4/IPv6 addresses and how 75,000 autonomous systems discover paths to every destination on Earth.",
  summary:
    "Before a TCP or QUIC socket can open, two global control planes work silently in the background: **DNS** translates names like `shop.example.com` into IP addresses across a cached hierarchy (`Root → TLD → Authoritative`), while **BGP** announces IP prefixes between independent ISPs and cloud providers so packets reach the nearest healthy Anycast datacenter.",
  attackLabel: "BGP Route Hijack",
  attackDescription:
    "A rogue Autonomous System announces a more specific `/24` prefix claiming to own the destination IP. Watch **RPKI Route Origin Validation (ROV)** reject the forged announcement.",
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
      lead: "Until the early 1980s, every computer on the Internet downloaded a single master text file (`HOSTS.TXT`) maintained manually by Elizabeth Feinler's team at Stanford Research Institute. Once thousands of hosts joined, that central list collapsed—so in 1983, Paul Mockapetris invented DNS.",
      paragraphs: [
        "When Maya types `shop.example.com` in Lisbon, her browser first checks its own cache, then her OS cache, then her café router. If nobody has seen that name recently, the query goes to a **recursive resolver** (her ISP or a public resolver like `1.1.1.1` / `8.8.8.8`). Picture a helpful librarian who chases referrals across four shelves so Maya never has to make separate calls herself.",
        "First, the resolver asks one of **13 logical Root servers** (`.`)—actually over 1,500 physical Anycast clones worldwide—who handles `.com`. Next, it asks the `.com` **Top-Level Domain (TLD)** server which nameserver owns `example.com`. Finally, it asks that domain's **authoritative nameserver** for the exact IPv4 (`A`) or IPv6 (`AAAA`) record, returning `104.18.26.120` back to Maya's laptop.",
        "Every record carries a **Time-to-Live (TTL)** countdown in seconds—like an expiration stamp on a milk carton. A long TTL (say `3,600 s`) keeps lookups super fast because resolvers cache the answer for an hour; a short TTL (`60 s`) lets engineers reroute customers to a backup datacenter within one minute during an outage. In everyday browsing, Root and TLD answers stay warm in cache almost permanently, so most clicks resolve in **`< 1 ms`**.",
      ],
      visualSlot: "dns-hierarchy-3d",
      visualCaption: "FIG 2.1 — Animated 3D recursive DNS lookup bouncing from Browser → Recursive Resolver → Root (`.`) → TLD (`.com`) → Authoritative NS. Attack mode simulates cache poisoning.",
      table: {
        caption: "Common DNS Record Types You Meet Every Day",
        headers: ["Record", "Maps To", "Real Example / Purpose"],
        rows: [
          ["A", "32-bit IPv4", "`shop.example.com → 104.18.26.120`"],
          ["AAAA", "128-bit IPv6", "`shop.example.com → 2606:4700::6812:1a78`"],
          ["CNAME", "Another hostname", "`www.example.com → example.com` (alias)"],
          ["MX", "Mail server + priority", "Tells SMTP servers where email for `@example.com` goes"],
          ["TXT", "Arbitrary signed text", "Domain ownership proof, SPF/DKIM/DMARC email policy"],
          ["NS", "Authoritative nameserver", "Delegates a zone (e.g., `.com → example.com`)"],
        ],
      },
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
      lead: "Knowing the IP `104.18.26.120` still leaves a daunting question: Maya's Lisbon ISP has never heard of every server on Earth. How does her packet cross four competing companies to reach the exact right rack?",
      paragraphs: [
        "Every ISP, university, and cloud provider operates as an **Autonomous System (AS)** with a registered number (**ASN**—for instance, `AS7922` Comcast, `AS3356` Lumen, `AS13335` Cloudflare). Think of each AS like an independent shipping airline: it connects directly to partners at huge highway interchanges called **Internet Exchange Points (IXPs)**—such as **DE-CIX** in Frankfurt, which regularly peaks above **`15 Tbps`**—and announces which IP address blocks (*prefixes*, like `104.18.26.0/24`) it can deliver to.",
        "The protocol they speak is **Border Gateway Protocol (`BGP-4`)** over TCP port `179`. Each advertisement carries an `AS_PATH` list of every network it passed through so routers detect and block loops instantly. When choosing among multiple routes, BGP balances business policy (preferring free **settlement-free peering** over paid **transit** uplinks) and shortest `AS_PATH` hop count.",
        "**Anycast** turns BGP into a global speed superpower. Instead of giving Lisbon, São Paulo, and Tokyo different IPs, a CDN announces the *exact same IP prefix* simultaneously from **300+ cities**. Without touching DNS at all, BGP naturally guides Maya straight into the Lisbon or Madrid PoP while guiding a Tokyo shopper into Tokyo.",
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
      lead: "IPv4 only provides `4.3 billion` unique addresses—a number exhausted when IANA handed out its final regional blocks in **February 2011**. **Network Address Translation (NAT)** bought humanity decades of breathing room.",
      paragraphs: [
        "Picture an apartment building with 50 residents sharing just **one** street mailbox. When Maya sends a request from her laptop's private address (`192.168.1.10:54218`), the building doorman—your home router—swaps the return address to the building's shared public IP plus a unique temporary tag called a **source port** (`203.0.113.7:41002`), and jots the mapping into a small notebook.",
        "When the reply arrives from the Internet addressed to `203.0.113.7:41002`, the router checks its **NAT translation table**, sees port `41002` belongs to Maya's laptop, and delivers the coffee-order page to her screen instead of the smart TV. Mobile carriers even stack a second layer called **Carrier-Grade NAT (CGNAT)**, sharing one public IPv4 address across thousands of phones simultaneously.",
        "While NAT works surprisingly well for browsing, it breaks direct peer-to-peer connections (like gaming and video calls—covered in *Core & App Protocols*). **IPv6** solves scarcity permanently with 128-bit addresses (`3.4 × 10³⁸`—roughly enough for every grain of sand on Earth to own trillions of public IPs), restoring clean end-to-end addressing with fixed 40-byte headers routers process faster in silicon.",
      ],
      visualSlot: "dns-nat-table-2d",
      visualCaption: "FIG 2.4 — Beginner-friendly 2D NAT translation table: three home devices share one public IPv4 address using unique temporary port numbers.",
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
      lead: "Both DNS and BGP were born in the trusting 1980s when every network operator practically knew every other operator by first name. Retrofitting cryptographic verification onto live global infrastructure took decades.",
      paragraphs: [
        "In **2008**, security researcher **Dan Kaminsky** exposed a chilling flaw in classic DNS: because queries traveled over unencrypted UDP with only a 16-bit transaction ID (`65,536` guesses), an attacker could race thousands of forged replies and **poison** an ISP's cache—quietly redirecting every customer of a bank to a phishing clone. Modern resolvers immediately added **source-port randomization** (raising guesses by `16×–65k×`) and **DNSSEC**, which signs records with a cryptographic chain anchored at the Root zone.",
        "DNSSEC proves *authenticity*, not *privacy*: anyone eavesdropping on café Wi-Fi can still watch plaintext domain names fly past. **DNS-over-HTTPS (DoH)** and **DNS-over-TLS (DoT)** wrap lookups inside encrypted TLS tunnels so coffee-shop snoops and ISP trackers see only opaque traffic.",
        "BGP received a parallel shield called **RPKI (Resource Public Key Infrastructure)**. Think of an **ROA (Route Origin Authorization)** as a notarized property deed stating *\"Only `AS13335` is legally allowed to announce `104.18.26.0/24`.\"* Transit routers checking RPKI automatically discard forged hijack announcements before they enter their forwarding tables.",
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
      lead: "When the naming or routing control plane fails, perfectly healthy servers stocked with idle CPUs vanish off the map—like a thriving shop whose street address and highway exits were erased overnight.",
      paragraphs: [
        "In **February 2008**, **Pakistan Telecom** tried to block YouTube domestically by announcing a more specific `/24` prefix for YouTube's IP range—and accidentally leaked that route upstream to PCCW, a global Tier-1 carrier. Because BGP always obeys **longest-prefix match** (a `/24` covering 256 IPs beats a `/16` covering 65,536), the entire planet routed YouTube straight into a black hole for roughly **two hours** until YouTube announced even narrower paths and PCCW dropped the leak.",
        "In **October 2021**, a routine backbone maintenance command at a major global social platform accidentally triggered a safeguard that **withdrew all of its BGP prefixes** worldwide. Within seconds, both its user-facing apps and its *authoritative DNS servers* disappeared from the Internet—forcing engineers to drive physically to the datacenter, only to discover the smart badge doors depended on the very internal network that was offline!",
        "These famous postmortems explain why modern SRE teams treat BGP and DNS changes like rocket launches: staged rollouts, automated RPKI filtering, strict prefix-limit caps, and **out-of-band management links** that never depend on the primary network.",
      ],
      callout: {
        kind: "warning",
        title: "Longest-Prefix Match Vulnerability",
        body: "BGP always prefers a more specific prefix (`/24` beats `/16`). Without RPKI filtering and upstream prefix caps, even a single typo announcing a customer's `/24` pulls real global traffic into the wrong autonomous system.",
      },
    },
    {
      id: "geo-steering",
      number: "6",
      title: "Anycast vs. GeoDNS Load Steering",
      lead: "Imagine your Frankfurt datacenter suddenly runs hot during a European soccer final. Do you yank the BGP plug immediately, or gently turn a dial using DNS? Production platforms use *both* tools together.",
      paragraphs: [
        "**BGP Anycast** excels at instant, automatic failover: if a router or fiber link dies, BGP notices within seconds and shifts *new* traffic to the next-closest healthy PoP. Its drawback is bluntness—rerouting mid-conversation can abruptly break long-lived stateful TCP connections.",
        "**GeoDNS** works higher up as a programmable dimmer switch. By returning region-specific IP addresses with short TTLs (`30–60 s`), operators gradually drain 10% → 50% → 100% of *new* shoppers toward Paris or Amsterdam while existing checkouts finish cleanly in Frankfurt without dropping a single cart.",
        "Together, BGP Anycast gets Maya into the front door fast while GeoDNS balances heat and capacity safely behind the scenes.",
      ],
      callout: {
        kind: "detail",
        title: "Anycast + GeoDNS in Practice",
        body: "Use **Anycast** for resilient edge entry, DDoS absorption, and DNS root servers. Layer **GeoDNS** (or health-checked load balancing) when you need weighted percentage drains or strict data-residency control.",
      },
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
    { phase: "1. Query", actor: "Client", target: "Recursive Resolver", artifact: "UDP/DoH Query", detail: "Asks for IPv4/IPv6 record of `shop.example.com`." },
    { phase: "2. Walk", actor: "Resolver", target: "Root → TLD → Auth", artifact: "NS Referral", detail: "Follows delegation referrals down to the authoritative zone." },
    { phase: "3. Announce", actor: "Edge PoP", target: "Neighbor ASNs", artifact: "BGP UPDATE", detail: "Advertises Anycast IP prefix along with `AS_PATH`." },
    { phase: "4. Validate", actor: "Transit Router", target: "RPKI Cache", artifact: "ROA Check", detail: "Drops invalid prefix announcements before updating FIB." },
  ],
  equations: [
    { name: "Anycast Path Selection", latex: "\\text{PoP}^* = \\arg\\min_{k \\in \\mathcal{P}} \\; \\text{AS\\_PathLen}(k)", meaning: "Routers prefer topologically closest healthy Anycast announcement." },
    { name: "Expected DNS Time", latex: "t_{\\text{DNS}} = H t_{\\text{hit}} + (1 - H) t_{\\text{cold}}", meaning: "Long TTL caching reduces average lookup delay below a millisecond." },
  ],
  threats: [
    { attack: "BGP Hijack / Leak", mechanism: "Unauthorized AS announces a more specific `/24` prefix.", defense: "Deploy RPKI Route Origin Validation (ROV) and strict prefix limits." },
    { attack: "DNS Cache Poisoning", mechanism: "Attacker races forged UDP responses into a resolver cache.", defense: "Enable DNSSEC signatures, random source ports, and DoH." },
  ],
  seeAlso: [
    { targetId: "internet-overview", label: "Internet Overview", reason: "Big-picture journey and packet-switching physics." },
    { targetId: "internet-connections", label: "TCP, QUIC & Connections", reason: "How endpoints talk reliably after finding the IP." },
    { targetId: "crypto-asymmetric", label: "Asymmetric PKI", reason: "Public-key trust chains underlying DNSSEC and RPKI." },
  ],
  realWorldUses: ["Anycast CDNs", "Global Failover", "Cloud VPC Peering", "Corporate Split DNS"],
}
