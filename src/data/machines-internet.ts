import type { MachineDefinition } from "@/types/machine"
import { solveInternetNetwork } from "./internet-solver"

export const INTERNET_MACHINES: MachineDefinition[] = [
  {
    id: "internet-request-response",
    name: "The Internet: DNS, TCP/QUIC, TLS & HTTP Engine",
    shortName: "The Internet",
    category: "Networking",
    tagline:
      "URL → Recursive DNS → Anycast BGP → TCP/QUIC & TLS 1.3 → HTTP/2–3 multiplexing → Edge CDN PoP → Origin VPC & SQL.",
    description:
      "An end-to-end physical simulation of how a single browser request crosses the global Internet. Watch DNS resolve hostnames through Root/TLD/Auth tiers, BGP route packets across autonomous systems, mechanical cwnd aperture shutters throttle in-flight packets under Mathis loss dynamics, and Edge CDN V8 isolates short-circuit cache hits before falling back to an origin server and NVMe database.",
    dimensions: {
      length: "3,500 km",
      diameter: "9 µm SMF-28",
      weight: "1460 B MSS",
      scale: "Logical 3-Station Network Bench",
    },
    operatingPoint: "3,500 km fiber, 250 Mbps link, 0.4% loss, 75% Edge CDN hit ratio (~40 ms RTT)",
    breakScenario: {
      title: "Origin Outage & Congestion Collapse",
      consequence:
        "Backhaul failures and packet drops collapse TCP cwnd to 1 MSS while origin database calls time out with HTTP 503.",
      solverImpact:
        "Effective goodput plunges to 0 Mbps, average TTFB spikes to 999 ms, and mechanical aperture gates slam shut.",
    },
    failureModes: [
      {
        id: "packet-loss-storm",
        title: "Packet Loss Storm",
        shortName: "Packet Loss",
        cause: "Wireless interference or congested router queues drop packets past 2–3%, triggering constant AIMD halving.",
        consequence: "TCP congestion aperture slams shut to keep unacknowledged bytes tiny, starving the optical fiber pipe.",
        solverImpact: "Goodput collapses according to 1/√p Mathis ceiling; sparks mark the cwnd gate.",
        affectedPartId: "cwnd-aperture",
        effect: "mechanical",
        origin: [0.0, 0.20, 0.24],
      },
      {
        id: "bgp-route-flap",
        title: "BGP Route Flap",
        shortName: "BGP Flap",
        cause: "Upstream autonomous system withdraws and re-announces prefixes repeatedly, churning forwarding tables.",
        consequence: "Packets loop or stall between peering routers while Anycast paths reconverge.",
        solverImpact: "Jitter and queuing delay spike sharply; smoke rises from the BGP core chassis.",
        affectedPartId: "bgp-core-router",
        effect: "smoke",
        origin: [0.0, -0.18, 0.0],
      },
      {
        id: "origin-outage",
        title: "Origin Outage",
        shortName: "Origin Down",
        cause: "Origin VPC app server or NVMe database bay crashes during a cold cache-miss wave.",
        consequence: "Dynamic requests return HTTP 503 while Edge CDN falls back to stale-while-revalidate copies.",
        solverImpact: "Average TTFB jumps to 999 ms and thermal fire erupts on the origin DB bay.",
        affectedPartId: "origin-db-bay",
        effect: "fire",
        origin: [1.84, -0.20, 0.05],
      },
    ],
    heroMetric: {
      label: "Effective Goodput",
      unit: "Mbps",
      max: 500,
      initial: 235,
      compute: (inputs, isBroken) => {
        const res = solveInternetNetwork(inputs, isBroken)
        return {
          value: res.goodputMbps,
          formatted: isBroken ? "0.0" : res.goodputMbps.toFixed(1),
          state: isBroken
            ? "OUTAGE · TTFB 999 ms"
            : `TTFB ${res.avgTtfbMs} ms · RTT ${res.rttMs.toFixed(1)} ms`,
          subText: `BDP ${Math.round(res.bdpKb)} KB • cwnd ${res.cwndMss} MSS • Edge ${res.edgeCacheHitPct}% • H3 ${res.http3SetupMs} ms`,
          isWarning: res.isDegraded,
        }
      },
    },
    equations: [
      {
        name: "Optical Fiber Round-Trip Time (RTT)",
        formula: "\\text{RTT} = \\frac{2\\,d}{v_{\\text{fiber}}} + t_{\\text{queue}} \\quad \\left(v_{\\text{fiber}} \\approx 200\\text{ km/ms}\\right)",
        description:
          "Light travels ~1.5× slower inside silica glass fiber than vacuum, setting a hard physical latency floor plus router queuing.",
        evaluateLatex: (inputs, isBroken) => {
          const r = solveInternetNetwork(inputs, isBroken)
          const tone = isBroken ? "#DF6347" : "#D96D36"
          return `= \\frac{2 \\cdot {\\color{#D96D36}${r.distanceKm}}}{200} + ${r.routerQueueMs.toFixed(1)} = {\\color{${tone}}\\mathbf{${r.rttMs.toFixed(1)}\\text{ ms}}}`
        },
      },
      {
        name: "Bandwidth-Delay Product (BDP)",
        formula: "\\text{BDP} = \\text{Bandwidth} \\times \\text{RTT}",
        description:
          "Exact number of bytes that must be in flight simultaneously to saturate an optical link end-to-end.",
        evaluateLatex: (inputs, isBroken) => {
          const r = solveInternetNetwork(inputs, isBroken)
          return `= {\\color{#D96D36}${r.bandwidthMbps}\\text{ Mbps}} \\times {\\color{#D96D36}${r.rttMs.toFixed(1)}\\text{ ms}} = \\mathbf{${Math.round(r.bdpKb)}\\text{ KB}} \\;\\; (${r.bdpPackets}\\text{ MSS pkts})`
        },
      },
      {
        name: "Mathis TCP Congestion Goodput",
        formula: "T_{\\text{TCP}} \\le \\frac{1.22 \\cdot \\text{MSS}}{\\text{RTT}\\,\\sqrt{p}}",
        description:
          "Under AIMD congestion control, even tiny packet loss rates p sharply cap maximum TCP throughput across long RTT paths.",
        evaluateLatex: (inputs, isBroken) => {
          const r = solveInternetNetwork(inputs, isBroken)
          if (isBroken) {
            return `= {\\color{#DF6347}\\mathbf{0.0\\text{ Mbps}\\;(\\text{Link Down})}}`
          }
          const tone = r.packetLossPct >= 2.0 ? "#DF6347" : "#0F827D"
          return `= \\frac{1.22 \\cdot 1460\\text{ B}}{{\\color{#D96D36}${r.rttMs.toFixed(1)}\\text{ ms}} \\sqrt{{\\color{#D96D36}${(r.packetLossPct / 100).toFixed(4)}}}} \\implies {\\color{${tone}}\\mathbf{${r.goodputMbps.toFixed(1)}\\text{ Mbps}}}`
        },
      },
      {
        name: "Weighted Edge CDN vs. Origin TTFB",
        formula: "\\text{TTFB}_{\\text{avg}} = H \\cdot \\text{TTFB}_{\\text{edge}} + (1 - H) \\cdot \\text{TTFB}_{\\text{origin}}",
        description:
          "Every request served by a nearby Edge PoP cache avoids the full backhaul round-trip and origin database execution.",
        evaluateLatex: (inputs, isBroken) => {
          const r = solveInternetNetwork(inputs, isBroken)
          if (isBroken) {
            return `= {\\color{#DF6347}\\mathbf{999\\text{ ms}\\;(\\text{HTTP 503 Outage})}}`
          }
          const h = (r.edgeCacheHitPct / 100).toFixed(2)
          const miss = (1 - r.edgeCacheHitPct / 100).toFixed(2)
          return `= {\\color{#D96D36}${h}}(${r.edgeTtfbMs}) + {\\color{#D96D36}${miss}}(${r.originTtfbMs}) = \\mathbf{${r.avgTtfbMs}\\text{ ms}}`
        },
      },
    ],
    parts: [
      { id: "client-laptop", name: "Client Browser Workstation", material: "Unibody Al / Live Retina OLED", count: 1, role: "URL Entry, TLS Client & Renderer", massKg: 1.6 },
      { id: "local-nat-gateway", name: "Local NAT Router & Stub DNS", material: "Anodized Graphite / Dual Dipole", count: 1, role: "Port Translation & DNS Cache", massKg: 0.5 },
      { id: "ingress-fiber", name: "Last-Mile Ingress Optical Fiber", material: "SMF-28 Teal Jacket / Cu SFP+", count: 1, role: "Client ↔ ISP Optical Link", massKg: 0.2 },
      { id: "bgp-core-router", name: "19\" Anycast BGP Core Router", material: "Graphite Chassis / ASIC PCB", count: 1, role: "AS13335 Prefix Forwarding", massKg: 18.0 },
      { id: "dns-hierarchy-tower", name: "3-Tier DNS Resolver Tower", material: "Root . / TLD .com / Auth NS", count: 3, role: "Recursive Hostname Lookup", massKg: 1.2 },
      { id: "cwnd-aperture", name: "TCP/QUIC cwnd Aperture Gate", material: "Machined Steel Slide Shutters", count: 2, role: "AIMD In-Flight Window Limiter", massKg: 2.1 },
      { id: "pdu-encapsulation", name: "5-Layer PDU Encapsulation Stack", material: "L2 Eth → L3 IP → L4 → L6 → L7", count: 5, role: "Header Framing & Disassembly", massKg: 0.8 },
      { id: "backbone-fiber", name: "Subsea Dual Optical Trunk", material: "Armored Req/Resp Fiber Pair", count: 2, role: "Long-Haul Request/Response Bus", massKg: 4.5 },
      { id: "edge-cdn-blade", name: "Edge CDN PoP & V8 Cache Blade", material: "8× Crystalline Isolate Modules", count: 8, role: "Instant Edge Hit Execution", massKg: 3.2 },
      { id: "origin-db-bay", name: "Origin App Server & NVMe SQL", material: "4× Hot-Swap NVMe / Copper Heat", count: 4, role: "Dynamic Compute & Persistence", massKg: 14.5 },
      { id: "datacenter-cooling", name: "Twin Rear Axial Rack Fans", material: "7-Blade Polycarbonate / Grille", count: 2, role: "Rack Airflow Dissipation", massKg: 0.7 },
      { id: "telemetry-oled", name: "Latency Scope & Telemetry OLED", material: "6-Bar Meter + 3× High-DPI Screen", count: 1, role: "Live Goodput, RTT & TTFB Readout", massKg: 0.9 },
    ],
    inputs: [
      { id: "distanceKm", label: "Fiber Distance", min: 50, max: 18000, defaultVal: 3500, unit: "km", step: 50 },
      { id: "bandwidthMbps", label: "Link Bandwidth", min: 20, max: 1000, defaultVal: 250, unit: "Mbps", step: 10 },
      { id: "packetLossPct", label: "Packet Loss Rate", min: 0, max: 6.0, defaultVal: 0.4, unit: "%", step: 0.1 },
      { id: "edgeCacheHitPct", label: "Edge Cache Hit Ratio", min: 0, max: 99, defaultVal: 75, unit: "%", step: 1 },
    ],
    colorAccent: "text-sky-500",
  },
]
