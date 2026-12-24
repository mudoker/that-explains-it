import type { InternetLesson } from "./types"

export const WIKI_INTERNET_HTTP_EDGE: InternetLesson = {
  id: "internet-http-edge",
  name: "HTTP, TLS 1.3 & Edge CDN Architecture",
  shortName: "HTTP, TLS & Edge CDN",
  family: "Application & Edge Delivery",
  tagline:
    "How encrypted HTTP requests carry semantics, headers, and caching directives to nearby Edge PoPs—short-circuiting long trips to origin databases.",
  summary:
    "Once packets reach an IP and a secure stream opens, HTTP turns bytes into meaningful application operations: GET HTML, POST JSON, verify CORS, revalidate ETags, and stream responses. Global Edge CDNs and reverse proxies sit inches from users to absorb static and cacheable traffic while protecting origin VPC databases from sudden spikes and outages.",
  attackLabel: "Origin DB Outage",
  attackDescription:
    "The distant Origin VPC database crashes under peak load. Without caching resilience, users get HTTP 503. Watch Edge CDN's `stale-if-error` keep serving valid cached pages instantly.",
  infobox: [
    { label: "HTTP Versions", value: "0.9 (1991) → 1.1 → HTTP/2 (2015) → HTTP/3 (2022)" },
    { label: "Encryption", value: "TLS 1.3 (RFC 8446) — X25519 + AES-GCM / ChaCha20" },
    { label: "Cache Semantics", value: "Cache-Control, ETag, s-maxage, SWR, stale-if-error" },
    { label: "Edge Compute", value: "V8 Isolates (0–5 ms cold start) in 300+ PoPs" },
    { label: "Real-Time Options", value: "HTTP Streaming, SSE, WebSockets, WebTransport" },
  ],
  keyMetrics: [
    { label: "Edge HIT TTFB", value: "15–30 ms", note: "Served straight from regional PoP RAM" },
    { label: "Brotli Savings", value: "−72–82%", note: "Text/JS/JSON payload compression" },
    { label: "TLS 1.3 Setup", value: "1 RTT", note: "PFS via ephemeral ECDHE keys" },
  ],
  sections: [
    {
      id: "http-tls-evolution",
      number: "1",
      title: "From Cleartext HTTP/0.9 to Encrypted TLS 1.3",
      lead: "Tim Berners-Lee's 1991 HTTP/0.9 consisted of a single line: `GET /page.html`. Today, every production request is wrapped inside TLS 1.3 authenticated encryption by default.",
      paragraphs: [
        "TLS 1.3 stripped legacy weak ciphers and completed key negotiation (X25519 ECDHE) plus X.509 certificate verification in a single round-trip. Every connection derives fresh ephemeral keys (Perfect Forward Secrecy), ensuring leaked server keys cannot decrypt historical recordings.",
      ],
      visualSlot: "http-tls-3d",
      visualCaption: "FIG 4.1 — 3D HTTPS/TLS 1.3 tunnel connecting Client and Server while eavesdropper Eve observes only opaque ciphertext blocks. Attack mode demonstrates tamper rejection.",
      links: [
        { targetId: "crypto-asymmetric", label: "Asymmetric Cryptography (TLS & PKI)", reason: "Inspect certificate chains and ECDHE key exchange math." },
      ],
    },
    {
      id: "methods-headers-status",
      number: "2",
      title: "HTTP Methods, Status Codes & Raw Wire Inspector",
      lead: "HTTP is a clean request–response contract: a verb + path + headers + optional body goes out; a numeric status code + response headers + compressed body comes back.",
      paragraphs: [
        "Safe idempotent verbs (`GET`, `HEAD`) allow aggressive caching everywhere along the path. State-changing verbs (`POST`, `PUT`, `DELETE`) bypass caches and carry auth tokens, `Idempotency-Key` headers, and CORS preflight checks so browsers enforce cross-origin security boundaries.",
      ],
      visualSlot: "http-inspector-2d",
      visualCaption: "FIG 4.2 — Interactive raw HTTP transaction inspector comparing 200 OK (Edge HIT), 201 Created (Origin POST), 304 Not Modified (ETag), and 503 Origin Failover.",
      table: {
        caption: "Essential HTTP Status Code Families",
        headers: ["Range", "Meaning", "Common Examples", "Cache Behavior"],
        rows: [
          ["2xx", "Success", "200 OK, 201 Created, 204 No Content", "200 cacheable if headers permit"],
          ["3xx", "Redirect / Fresh", "301 Permanent, 304 Not Modified", "304 reuses 0-byte browser cache"],
          ["4xx", "Client Error", "400 Bad Req, 401 Unauth, 404, 429 Limit", "404 briefly cacheable"],
          ["5xx", "Server Error", "500 Crash, 502 Bad GW, 503 Outage", "Triggers stale-if-error fallback"],
        ],
      },
    },
    {
      id: "edge-cdn-swr",
      number: "3",
      title: "Edge CDN PoPs, Cache Hits & Stale-While-Revalidate",
      lead: "The fastest network request is the one that never crosses an ocean. Edge CDN PoPs terminate TLS nearby and serve cached responses straight from regional memory.",
      paragraphs: [
        "When 80% of traffic hits Edge cache at 20 ms while 20% falls back to Origin at 220 ms, weighted average TTFB plunges to just 60 ms. With `stale-while-revalidate` (SWR), expired items still return instantaneously while a background async fetch refreshes the cache invisibly.",
      ],
      visualSlot: "http-edge-origin-3d",
      visualCaption: "FIG 4.3 — 3D Edge CDN vs. Origin VPC diorama: cache HITs bounce directly back from the nearby PoP while MISSes traverse backhaul fiber to Origin SQL.",
      equation: {
        name: "Weighted Global Average TTFB",
        latex: "\\text{TTFB}_{\\text{avg}} = H \\cdot \\text{TTFB}_{\\text{edge}} + (1 - H) \\cdot \\text{TTFB}_{\\text{origin}}",
        meaning: "Increasing Edge hit ratio H from 40% to 90% cuts both user latency and origin database load by over 4×.",
      },
    },
    {
      id: "lb-origin-vpc",
      number: "4",
      title: "Reverse Proxies, Load Balancers & Origin VPCs",
      lead: "Behind the cache, an L7 reverse proxy distributes uncached requests across pools of stateless application servers backed by replicated databases.",
      paragraphs: [
        "Load balancers terminate persistent backhaul trunks, enforce rate limits, run active health checks, and drain failing instances automatically so a single crashed VM never takes down the service.",
      ],
      visualSlot: "http-lb-3d",
      visualCaption: "FIG 4.4 — 3D L7 Load Balancer fanning HTTPS requests evenly across three stateless app servers and isolating an unhealthy node during failure mode.",
    },
    {
      id: "security-boundaries",
      number: "5",
      title: "Web Security Boundaries: CORS, Cookies & CSP",
      lead: "Browsers execute untrusted JavaScript from millions of sites simultaneously, relying on strict HTTP response headers to isolate origins and prevent hijacking.",
      paragraphs: [
        "`SameSite` + `HttpOnly` + `Secure` cookies block session theft and CSRF. Content Security Policy (CSP) whitelists allowed script sources to mitigate XSS, while CORS explicitly opts APIs into cross-origin browser reads.",
      ],
      callout: {
        kind: "warning",
        title: "CORS Is Enforced by the Browser, Not the Server",
        body: "CORS never replaces backend authentication. Direct `curl` or server-to-server scripts ignore CORS headers completely—always verify authorization tokens server-side.",
      },
    },
    {
      id: "realtime-transports",
      number: "6",
      title: "Beyond Request–Response: Streaming, SSE & WebSockets",
      lead: "Live dashboards, chat apps, and AI token streams need servers to push incremental updates the instant they are generated.",
      paragraphs: [
        "Modern apps pick the lightest persistent primitive matching their directionality: Server-Sent Events (SSE) for one-way streams like LLM tokens, WebSockets for full-duplex chat, and WebTransport for low-latency multiplexed UDP/QUIC streams.",
      ],
      table: {
        caption: "Real-Time Web Transport Options",
        headers: ["Protocol", "Direction", "Underlying Layer", "Best Use Case"],
        rows: [
          ["HTTP Streaming / SSE", "Server → Client", "HTTP/1.1–3", "AI token streaming, live feeds"],
          ["WebSockets (wss://)", "Full-Duplex", "Upgraded TCP", "Chat, collaborative editors"],
          ["WebTransport", "Full-Duplex + Dgram", "HTTP/3 QUIC", "Browser gaming, ultra-low latency"],
        ],
      },
    },
  ],
  entities: [
    { id: "browser", name: "Browser Engine", role: "HTTP Client", detail: "Enforces CORS/CSP, decompresses Brotli, renders streamed DOM.", badge: "DOM", tone: "primary" },
    { id: "tls", name: "TLS 1.3 Terminator", role: "Crypto Edge", detail: "Completes 1-RTT X25519 handshake and AEAD record decryption.", badge: "443", tone: "safe" },
    { id: "cdn", name: "Edge CDN / V8 Isolate", role: "Cache Layer", detail: "Serves cache HITs & SWR stale copies within 15–30 ms.", badge: "PoP", tone: "accent" },
    { id: "lb", name: "L7 Load Balancer", role: "Traffic Router", detail: "Health-checks and balances dynamic calls across app pools.", badge: "L7", tone: "neutral" },
    { id: "origin", name: "Origin App & SQL", role: "Source of Truth", detail: "Processes mutations, auth checks, and durable transactions.", badge: "DB", tone: "warn" },
  ],
  interactions: [
    { phase: "1. Encrypt", actor: "Browser", target: "Edge TLS", artifact: "ClientHello", detail: "Derives ephemeral AEAD keys in 1 RTT via TLS 1.3." },
    { phase: "2. Lookup", actor: "Edge PoP", target: "PoP RAM Cache", artifact: "Cache Key", detail: "Checks freshness via Cache-Control and ETag." },
    { phase: "3. Fallback", actor: "Edge PoP", target: "L7 LB → Origin", artifact: "MISS Request", detail: "Reuses pooled backhaul trunk to fetch uncached JSON." },
    { phase: "4. Stream", actor: "Edge / Origin", target: "Browser", artifact: "HTTP 200 (br)", detail: "Streams Brotli-compressed chunks back to the DOM parser." },
  ],
  equations: [
    { name: "Weighted Average TTFB", latex: "\\text{TTFB}_{\\text{avg}} = H\\cdot\\text{TTFB}_{\\text{edge}} + (1-H)\\cdot\\text{TTFB}_{\\text{origin}}", meaning: "Latency impact of Edge CDN cache hit ratio H." },
    { name: "Brotli Compression Ratio", latex: "R = 1 - \\frac{B_{\\text{compressed}}}{B_{\\text{raw}}}", meaning: "Typical 72–82% wire savings on HTML, CSS, JS, and JSON." },
  ],
  threats: [
    { attack: "Origin Outage (5xx)", mechanism: "Primary database crash drops dynamic requests.", defense: "Enable `stale-if-error`, read replicas, and circuit breakers." },
    { attack: "Thundering Herd", mechanism: "Popular cache key expires causing 10k simultaneous misses.", defense: "Use request coalescing and `stale-while-revalidate`." },
  ],
  seeAlso: [
    { targetId: "internet-overview", label: "Internet Overview", reason: "Big-picture journey from URL to optical fiber." },
    { targetId: "internet-connections", label: "TCP, QUIC & Connections", reason: "Transport sockets and congestion control beneath HTTP." },
    { targetId: "crypto-asymmetric", label: "Asymmetric PKI & TLS", reason: "Deep dive into X.509 certificates and ECDHE." },
  ],
  realWorldUses: ["Vercel / Cloudflare Edge", "REST & GraphQL APIs", "LLM Token Streaming", "Global SaaS Apps"],
}
