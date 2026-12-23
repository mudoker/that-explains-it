export interface InternetSolveResult {
  distanceKm: number
  bandwidthMbps: number
  packetLossPct: number
  edgeCacheHitPct: number
  propagationMs: number
  routerQueueMs: number
  rttMs: number
  bdpKb: number
  bdpPackets: number
  mathisMbps: number
  goodputMbps: number
  cwndMss: number
  edgeTtfbMs: number
  originTtfbMs: number
  avgTtfbMs: number
  dnsMs: number
  tls13Ms: number
  http11SetupMs: number
  http2SetupMs: number
  http3SetupMs: number
  quic0RttMs: number
  isDegraded: boolean
  statusLabel: string
}

export const INTERNET_DEFAULT_INPUTS: Record<string, number> = {
  distanceKm: 3500,
  bandwidthMbps: 250,
  packetLossPct: 0.4,
  edgeCacheHitPct: 75,
}

/**
 * Pure Internet physics & protocol solver:
 *   - Silica fiber propagation: c / n ≈ 200 km/ms (round-trip = 2 * d / 200)
 *   - Bandwidth-Delay Product: BDP = BW * RTT
 *   - Mathis TCP congestion ceiling: T <= (1.22 * MSS) / (RTT * sqrt(p))
 *   - Weighted Edge CDN vs Origin TTFB
 */
export function solveInternetNetwork(
  inputs: Record<string, number>,
  isBroken = false
): InternetSolveResult {
  const distanceKm = Math.max(10, inputs["distanceKm"] ?? 3500)
  const bandwidthMbps = Math.max(10, inputs["bandwidthMbps"] ?? 250)
  const packetLossPct = Math.max(0, inputs["packetLossPct"] ?? 0.4)
  const edgeCacheHitPct = Math.max(0, Math.min(99, inputs["edgeCacheHitPct"] ?? 75))

  const propagationMs = (2 * distanceKm) / 200
  const routerQueueMs = 4.5 + packetLossPct * 6.5 + (1000 / Math.max(20, bandwidthMbps)) * 0.4
  const rttMs = propagationMs + routerQueueMs

  const bdpBytes = ((bandwidthMbps * 1e6) / 8) * (rttMs / 1000)
  const bdpKb = bdpBytes / 1024
  const bdpPackets = Math.max(1, Math.round(bdpBytes / 1460))

  const p = Math.max(0.0001, packetLossPct / 100)
  const mathisMbps = ((1.22 * 1460 * 8) / ((rttMs / 1000) * Math.sqrt(p))) / 1e6
  const goodputMbps = isBroken ? 0 : Math.min(bandwidthMbps * 0.94, mathisMbps)
  const cwndMss = isBroken
    ? 1
    : Math.max(2, Math.min(256, Math.round((((goodputMbps * 1e6) / 8) * (rttMs / 1000)) / 1460)))

  const h = edgeCacheHitPct / 100
  const edgeTtfbMs = Math.round(12 + Math.min(22, rttMs * 0.22))
  const originTtfbMs = Math.round(rttMs * 1.5 + 38)
  const avgTtfbMs = isBroken ? 999 : Math.round(h * edgeTtfbMs + (1 - h) * originTtfbMs)

  const dnsMs = Math.round(8 + Math.min(28, rttMs * 0.35))
  const tls13Ms = Math.round(rttMs)
  const http11SetupMs = Math.round(dnsMs + 3.0 * rttMs)
  const http2SetupMs = Math.round(dnsMs + 2.0 * rttMs)
  const http3SetupMs = Math.round(dnsMs + 1.0 * rttMs)
  const quic0RttMs = Math.round(dnsMs + 0.5 * rttMs)

  const isDegraded = isBroken || packetLossPct >= 2.0 || avgTtfbMs > 160
  const statusLabel = isBroken
    ? "Link Fault / Outage"
    : packetLossPct >= 2.0
      ? "Loss-Limited (AIMD)"
      : edgeCacheHitPct >= 75
        ? "Edge CDN Optimal"
        : "Origin Backhaul Heavy"

  return {
    distanceKm,
    bandwidthMbps,
    packetLossPct,
    edgeCacheHitPct,
    propagationMs,
    routerQueueMs,
    rttMs,
    bdpKb,
    bdpPackets,
    mathisMbps,
    goodputMbps,
    cwndMss,
    edgeTtfbMs,
    originTtfbMs,
    avgTtfbMs,
    dnsMs,
    tls13Ms,
    http11SetupMs,
    http2SetupMs,
    http3SetupMs,
    quic0RttMs,
    isDegraded,
    statusLabel,
  }
}

export interface InternetWorkloadPreset {
  id: string
  label: string
  tagline: string
  inputs: {
    distanceKm: number
    bandwidthMbps: number
    packetLossPct: number
    edgeCacheHitPct: number
  }
}

export const INTERNET_WORKLOAD_PRESETS: InternetWorkloadPreset[] = [
  {
    id: "local-fiber",
    label: "Local Fiber (50 km)",
    tagline: "Metro ISP to nearby Edge PoP · ultra-low RTT",
    inputs: { distanceKm: 50, bandwidthMbps: 500, packetLossPct: 0.1, edgeCacheHitPct: 90 },
  },
  {
    id: "trans-atlantic",
    label: "Trans-Atlantic (6,000 km)",
    tagline: "Subsea fiber NYC ↔ London · high BDP pipe",
    inputs: { distanceKm: 6000, bandwidthMbps: 300, packetLossPct: 0.3, edgeCacheHitPct: 78 },
  },
  {
    id: "lossy-4g",
    label: "Lossy 4G Mobile (2.8%)",
    tagline: "Radio packet drops crush TCP Mathis throughput",
    inputs: { distanceKm: 1800, bandwidthMbps: 120, packetLossPct: 2.8, edgeCacheHitPct: 65 },
  },
  {
    id: "origin-miss",
    label: "Cold Origin Miss (10% Hit)",
    tagline: "Dynamic API misses bypass Edge CDN straight to DB",
    inputs: { distanceKm: 8500, bandwidthMbps: 220, packetLossPct: 0.6, edgeCacheHitPct: 10 },
  },
]

export interface HttpRequestSample {
  id: string
  label: string
  method: string
  path: string
  statusCode: number
  statusText: string
  cacheHeader: string
  rawRequest: string
  rawResponse: string
  rawBytes: number
  brotliBytes: number
  layerBytes: { l2: number; l3: number; l4: number; l6: number; l7: number }
}

export const HTTP_REQUEST_SAMPLES: HttpRequestSample[] = [
  {
    id: "get-html",
    label: "GET /index.html · 200",
    method: "GET",
    path: "/index.html",
    statusCode: 200,
    statusText: "OK",
    cacheHeader: "HIT (Edge PoP)",
    rawRequest: `GET /index.html HTTP/3\nHost: api.example.com\nAccept: text/html,application/xhtml+xml\nAccept-Encoding: br, gzip\nUser-Agent: Mozilla/5.0`,
    rawResponse: `HTTP/3 200 OK\nContent-Type: text/html; charset=utf-8\nContent-Encoding: br\nCache-Control: public, max-age=60, s-maxage=3600\nX-Cache: HIT from fra01\n\n<!doctype html><html lang="en">...</html>`,
    rawBytes: 18420,
    brotliBytes: 4210,
    layerBytes: { l2: 18, l3: 40, l4: 20, l6: 22, l7: 1180 },
  },
  {
    id: "post-checkout",
    label: "POST /checkout · 201",
    method: "POST",
    path: "/api/v2/checkout",
    statusCode: 201,
    statusText: "Created",
    cacheHeader: "BYPASS (Dynamic)",
    rawRequest: `POST /api/v2/checkout HTTP/2\nHost: api.example.com\nContent-Type: application/json\nAuthorization: Bearer eyJhbGci...\nIdempotency-Key: 9f4c-2a11\n\n{"cartId":"c_881","currency":"USD"}`,
    rawResponse: `HTTP/2 201 Created\nContent-Type: application/json\nCache-Control: no-store\nX-Cache: MISS (Origin us-east-1)\nServer-Timing: db;dur=28.4\n\n{"orderId":"ord_4410","status":"paid"}`,
    rawBytes: 940,
    brotliBytes: 512,
    layerBytes: { l2: 18, l3: 40, l4: 20, l6: 22, l7: 512 },
  },
  {
    id: "get-asset",
    label: "GET /app.js · 304",
    method: "GET",
    path: "/assets/app.8f2c.js",
    statusCode: 304,
    statusText: "Not Modified",
    cacheHeader: "REVALIDATED (ETag)",
    rawRequest: `GET /assets/app.8f2c.js HTTP/3\nHost: cdn.edge-app.dev\nIf-None-Match: W/"8f2c91a"\nAccept-Encoding: br`,
    rawResponse: `HTTP/3 304 Not Modified\nETag: W/"8f2c91a"\nCache-Control: public, max-age=31536000, immutable\nX-Cache: HIT (SWR valid)\nAge: 42910\n\n(0-byte body — browser reuses disk cache)`,
    rawBytes: 142,
    brotliBytes: 98,
    layerBytes: { l2: 18, l3: 40, l4: 20, l6: 22, l7: 98 },
  },
  {
    id: "get-503",
    label: "GET /api/live · 503",
    method: "GET",
    path: "/api/live",
    statusCode: 503,
    statusText: "Service Unavailable",
    cacheHeader: "STALE-ERROR",
    rawRequest: `GET /api/live HTTP/2\nHost: api.example.com\nAccept: application/json\nX-Request-Id: req_91fa2c`,
    rawResponse: `HTTP/2 503 Service Unavailable\nRetry-After: 12\nContent-Type: application/json\nX-Origin-Health: DEGRADED (timeout 3000ms)\n\n{"error":"upstream_db_unreachable"}`,
    rawBytes: 310,
    brotliBytes: 194,
    layerBytes: { l2: 18, l3: 40, l4: 20, l6: 22, l7: 194 },
  },
]

export interface AimdPoint {
  rtt: number
  cwnd: number
  ssthresh: number
  dropped: boolean
}

/**
 * Generates a 36-RTT TCP AIMD congestion window sawtooth trace:
 *   - Slow Start: cwnd doubles each RTT until ssthresh
 *   - Congestion Avoidance: cwnd += 1 MSS per RTT
 *   - Packet Loss (Fast Recovery): ssthresh = max(4, cwnd / 2), cwnd = ssthresh
 */
export function generateAimdTrace(
  lossPct: number,
  rttMs: number,
  bwMbps: number,
  injectedDropRtt: number | null
): AimdPoint[] {
  const bdpCap = Math.max(
    18,
    Math.min(120, Math.round((((bwMbps * 1e6) / 8) * (Math.max(10, rttMs) / 1000)) / 1460))
  )
  const autoInterval =
    lossPct >= 3.5 ? 6 : lossPct >= 2.0 ? 8 : lossPct >= 1.0 ? 11 : lossPct >= 0.4 ? 15 : 22

  let cwnd = 2
  let ssthresh = Math.max(16, Math.round(bdpCap * 0.65))
  const points: AimdPoint[] = []

  for (let rtt = 1; rtt <= 36; rtt++) {
    const manualDrop = injectedDropRtt !== null && rtt === injectedDropRtt
    const autoDrop = rtt > 5 && rtt % autoInterval === 0
    const dropped = manualDrop || autoDrop

    if (dropped) {
      ssthresh = Math.max(4, Math.floor(cwnd / 2))
      cwnd = ssthresh
    } else if (cwnd < ssthresh) {
      cwnd = Math.min(ssthresh, cwnd * 2)
    } else {
      cwnd = Math.min(bdpCap + 10, cwnd + 2)
    }

    points.push({ rtt, cwnd, ssthresh, dropped })
  }
  return points
}
