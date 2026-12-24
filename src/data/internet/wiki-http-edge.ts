import type { InternetLesson } from "./types"

export const WIKI_INTERNET_HTTP_EDGE: InternetLesson = {
  id: "internet-http-edge",
  name: "HTTP, TLS 1.3 & Edge CDN Architecture",
  shortName: "HTTP, TLS & Edge CDN",
  family: "Application & Edge Delivery",
  tagline:
    "How encrypted HTTP requests carry semantics, headers, and caching directives to nearby Edge PoPs—short-circuiting long trips to origin databases.",
  summary:
    "Once packets reach an IP and a secure stream opens, **HTTP** turns raw bytes into meaningful application actions: fetch HTML, submit JSON, check permissions, revalidate `ETag`s, and stream live responses. Global **Edge CDNs** and reverse proxies sit near users to absorb traffic spikes—like a flash sale hitting Tokyo, São Paulo, and New York at the exact same second.",
  attackLabel: "Origin DB Outage",
  attackDescription:
    "The distant Origin VPC database crashes under peak flash-sale load. Without caching resilience, shoppers see HTTP `503`. Watch Edge CDN's `stale-if-error` keep serving valid cached pages instantly.",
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
      lead: "When **Tim Berners-Lee** wrote the very first web protocol at **CERN** in **1991**, `HTTP/0.9` had just *one* line of grammar: `GET /page.html`. Zero headers, zero status codes, zero images—and zero encryption.",
      paragraphs: [
        "Through the 1990s, `HTTP/1.1` added persistent sockets, headers, caching rules, and status codes, powering the early web—yet it still ran mostly in cleartext unless a site paid hundreds of dollars a year for a manual SSL certificate. That changed dramatically in **2016**, when **Let's Encrypt** automated free certificates, pushing HTTPS adoption past **95% of all web page loads**.",
        "Standardized in **2018** (`RFC 8446`), **TLS 1.3** swept away decades of brittle legacy ciphers and trimmed key negotiation (`X25519` ECDHE) plus `X.509` server certificate verification down to a **single round-trip**. Every single connection mints fresh temporary session keys—a property called **Perfect Forward Secrecy (PFS)**—so even if a hacker steals a server's long-term private key next year, they *still* cannot decrypt traffic recorded today.",
        "Paired with `HTTP/2` (binary header compression + multiplexing) and `HTTP/3` (over QUIC), today's padlock icon is both faster and vastly stronger than 1990s plaintext HTTP.",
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
      lead: "Think of HTTP like ordering at a busy espresso counter: your **method** says what you want, your **headers** carry metadata (language, login cookie, cache rules), and the barista's **3-digit status code** gives an instant verdict.",
      paragraphs: [
        "`GET /menu` reads data without changing anything, so browsers and Edge CDNs cache it freely. `POST /checkout` creates a brand-new order, while `PUT` replaces a record and `DELETE` removes it. What if café Wi-Fi drops right as Maya clicks **Pay $24**? Her app retries automatically—and attaches an **`Idempotency-Key`** header (a unique receipt ID) so the server recognizes the duplicate and never charges her card twice!",
        "Bandwidth tricks trim transfer times further. A modern storefront's `400 KB` JavaScript bundle shrinks to **`~82 KB`** over the wire using **Brotli (`br`)** compression (`−79%`!). On Maya's second visit, her browser sends `If-None-Match` with the file's **`ETag`** fingerprint; if nothing changed, the server replies **`304 Not Modified`** with a **0-byte body**, reusing her local disk copy instantly.",
        "Click through the four sample transactions below to see exact raw wire headers for a `200 OK` Edge hit, a `201 Created` origin checkout, a `304` ETag validation, and a `503` origin failover.",
      ],
      visualSlot: "http-inspector-2d",
      visualCaption: "FIG 4.2 — Interactive raw HTTP transaction inspector comparing `200 OK` (Edge HIT), `201 Created` (Origin POST), `304 Not Modified` (ETag), and `503` Origin Failover.",
      table: {
        caption: "Essential HTTP Status Code Families",
        headers: ["Range", "Meaning", "Common Examples", "Cache Behavior"],
        rows: [
          ["2xx", "Success", "`200 OK`, `201 Created`, `204 No Content`", "`200` cacheable if headers permit"],
          ["3xx", "Redirect / Fresh", "`301 Permanent`, `304 Not Modified`", "`304` reuses 0-byte browser cache"],
          ["4xx", "Client Error", "`400 Bad Req`, `401 Unauth`, `404`, `429 Limit`", "`404` briefly cacheable"],
          ["5xx", "Server Error", "`500 Crash`, `502 Bad GW`, `503 Outage`", "Triggers `stale-if-error` fallback"],
        ],
      },
    },
    {
      id: "edge-cdn-swr",
      number: "3",
      title: "Edge CDN PoPs, Cache Hits & Stale-While-Revalidate",
      lead: "At **12:00:00 sharp**, a limited-edition sneaker drop sends **50,000 shoppers** from Tokyo, São Paulo, and New York to one storefront simultaneously. Sending all 50,000 straight to a single Virginia database melts it in seconds.",
      paragraphs: [
        "The fastest network request is the one that never crosses an ocean. **Edge CDN PoPs** sit in **300+ cities** worldwide, terminate TLS right next door, and answer static files and cacheable API responses straight from RAM in **`15–30 ms`**. With an `80%` cache hit ratio (`20 ms` Edge vs. `220 ms` Origin), global average TTFB plunges from `220 ms` to **`60 ms`**—while cutting Origin load **5×**.",
        "Smart caching headers keep freshness and resilience effortless: `Cache-Control: s-maxage=60, stale-while-revalidate=300, stale-if-error=86400`. When a cached page expires at second 61, the Edge *still* returns the slightly stale copy instantaneously while refreshing once invisibly in the background (**SWR**). If **10,000 users** hit an empty key at once, **request coalescing** collapses them into **1** origin fetch—stopping a *Thundering Herd* outage dead in its tracks.",
        "Even dynamic logic (A/B tests, auth token checks, geo-redirects) now runs right inside the PoP using lightweight **V8 Edge Isolates**—starting up in **`< 5 ms`** instead of waiting seconds for a heavy container VM.",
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
      lead: "A cache cannot answer Maya's live credit-card checkout or show her real-time stock count. Dynamic writes (`POST /checkout`) cross backhaul fiber into the protected **Origin VPC**.",
      paragraphs: [
        "Right at the VPC front door stands a **Layer-7 Load Balancer / Reverse Proxy** (such as NGINX, Envoy, or a cloud ALB). It terminates pooled internal TLS connections, inspects URL paths (routing `/api/` to app servers and `/img/` to object storage), applies per-IP rate limits against bots, and spreads traffic evenly across stateless worker nodes.",
        "Every few seconds the load balancer pings each server's `/healthz` endpoint. If Server #2 stalls or runs out of memory, active health checks pull it smoothly out of rotation—while **circuit breakers** prevent a slow database from freezing every upstream thread—enabling **zero-downtime rolling deploys** while thousands of shoppers check out oblivious.",
        "Behind those stateless workers sit primary-replica SQL databases, Redis caches, and message queues locked safely inside private subnets unreachable directly from the public Internet.",
      ],
      visualSlot: "http-lb-3d",
      visualCaption: "FIG 4.4 — 3D L7 Load Balancer fanning HTTPS requests evenly across three stateless app servers and isolating an unhealthy node during failure mode.",
    },
    {
      id: "security-boundaries",
      number: "5",
      title: "Web Security Boundaries: CORS, Cookies & CSP",
      lead: "Suppose Maya stays logged into `bank.example.com` in one browser tab while opening a tempting quiz site `evil-quiz.com` in another. Browsers execute untrusted JavaScript from millions of sites simultaneously—so strict HTTP headers keep tabs quarantined.",
      paragraphs: [
        "The browser's core firewall is the **Same-Origin Policy (SOP)**: JavaScript loaded from `evil-quiz.com` cannot freely read responses from `bank.example.com`. Cookies marked **`HttpOnly`** block malicious scripts from stealing session tokens; **`Secure`** ensures they never cross unencrypted HTTP; and **`SameSite=Lax/Strict`** stops cross-site forms from silently firing bank transfers (**CSRF**).",
        "To let trusted frontends talk legitimately to a separate API domain (like `api.example.com`), the API sends **CORS (Cross-Origin Resource Sharing)** headers opting in explicitly—for risky writes, browsers even send a polite **`OPTIONS` preflight** check first. Meanwhile, **Content Security Policy (CSP)** acts like a nightclub bouncer listing exactly which script domains may execute, blocking injected **XSS** scripts.",
        "One crucial rookie trap: CORS protects *humans in browsers*, never your backend server! Any attacker running `curl` ignores CORS completely—so always authenticate and authorize every request server-side.",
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
      lead: "Classic HTTP works like sending a text message and waiting for one complete reply. Watching an AI assistant type word-by-word or seeing three teammates edit a shared canvas calls for an open pipe.",
      paragraphs: [
        "Early websites faked live updates by hammering servers every second (*\"any news yet?\"*—polling), wasting battery and bandwidth. Modern apps keep one intentional stream open instead. **Server-Sent Events (SSE)** behave like a **one-way radio broadcast** (`text/event-stream`): your browser tunes in once and the server pushes live chunks as they happen—the gold standard for AI token streaming, CI build logs, and stock tickers.",
        "**WebSockets (`wss://`)** behave like a **two-way phone call**: an HTTP upgrade hands both sides a persistent full-duplex TCP socket for instant chat (Slack), live game state, and collaborative cursors (Figma). Watch out for one classic production pitfall: forget to turn off buffering on a reverse proxy in front of SSE, and your \"live\" stream sits frozen until the whole response finishes!",
        "**WebTransport** merges the best of both worlds atop HTTP/3 QUIC—pairing reliable chat streams with drop-tolerant datagrams so browser games never stall waiting for stale position frames.",
      ],
      visualSlot: "http-cors-stream-2d",
      visualCaption: "FIG 4.5 — Beginner-friendly 2D timeline comparing one-shot REST Request–Response, one-way SSE push streams, and two-way full-duplex WebSockets.",
      table: {
        caption: "Real-Time Web Transport Options",
        headers: ["Protocol", "Direction", "Underlying Layer", "Best Use Case"],
        rows: [
          ["HTTP Streaming / SSE", "Server → Client", "HTTP/1.1–3", "AI token streaming, live feeds"],
          ["WebSockets (`wss://`)", "Full-Duplex", "Upgraded TCP", "Chat, collaborative editors"],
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
    { phase: "2. Lookup", actor: "Edge PoP", target: "PoP RAM Cache", artifact: "Cache Key", detail: "Checks freshness via `Cache-Control` and `ETag`." },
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
