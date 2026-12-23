import * as React from "react"
import { playMechanicalClick } from "@/lib/audio"
import type { InternetSolveResult } from "@/data/internet-solver"

export function InternetEdgeOriginLab({
  solved,
  isBroken,
}: {
  solved: InternetSolveResult
  isBroken: boolean
}) {
  const [swrEnabled, setSwrEnabled] = React.useState(true)
  const hitPct = solved.edgeCacheHitPct
  const missPct = 100 - hitPct
  const effectiveMs = isBroken && swrEnabled ? solved.edgeTtfbMs : solved.avgTtfbMs

  const rows = [
    {
      label: "Edge CDN Cache HIT",
      share: `${hitPct}% traffic`,
      ms: solved.edgeTtfbMs,
      maxMs: Math.max(250, solved.originTtfbMs + 40),
      color: "#38BDF8",
      detail: "Served from nearby V8 Isolate PoP memory (~15–30 ms). Origin DB untouched.",
    },
    {
      label: "Origin VPC Cache MISS",
      share: `${missPct}% traffic`,
      ms: isBroken ? 999 : solved.originTtfbMs,
      maxMs: Math.max(250, solved.originTtfbMs + 40),
      color: isBroken ? "#DF6347" : "#EC8B53",
      detail: isBroken
        ? "Origin DB unreachable! Without SWR, clients see HTTP 503."
        : "Crosses subsea fiber backhaul → Load Balancer → App Server → NVMe SQL.",
    },
    {
      label: "Weighted Average TTFB",
      share: swrEnabled ? "SWR ON" : "Blocking",
      ms: effectiveMs,
      maxMs: Math.max(250, solved.originTtfbMs + 40),
      color: isBroken && !swrEnabled ? "#DF6347" : "#10B981",
      detail: isBroken && swrEnabled
        ? "Stale-While-Revalidate serves last good cached copy while retrying origin asynchronously!"
        : "H × TTFB_edge + (1 − H) × TTFB_origin.",
    },
  ]

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-mono text-[10px] font-bold text-[var(--ink-primary)]">
          Edge CDN PoP vs. Origin Backhaul Waterfall
        </div>
        <button
          type="button"
          onClick={() => {
            playMechanicalClick()
            setSwrEnabled((v) => !v)
          }}
          className={`rounded-sm border px-2 py-1 font-mono text-[9.5px] font-bold cursor-pointer ${
            swrEnabled
              ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]"
              : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-primary)]"
          }`}
        >
          Stale-While-Revalidate: {swrEnabled ? "ON" : "OFF"}
        </button>
      </div>

      {/* Waterfall Rows */}
      <div className="flex flex-col gap-2">
        {rows.map((r) => {
          const pct = Math.max(6, Math.min(100, (r.ms / r.maxMs) * 100))
          return (
            <div key={r.label} className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] p-2.5">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="font-bold text-[var(--ink-primary)]">{r.label}</span>
                <span className="text-[var(--ink-secondary)]">
                  {r.share} · <strong className="text-[var(--ink-primary)]">{r.ms} ms</strong>
                </span>
              </div>
              <div className="mt-1.5 h-3 w-full overflow-hidden rounded-xs border border-[var(--ink-primary)]/40 bg-[var(--bg-surface)]">
                <div className="h-full transition-all duration-300" style={{ width: `${pct}%`, backgroundColor: r.color }} />
              </div>
              <p className="mt-1 text-[10px] text-[var(--ink-secondary)]">{r.detail}</p>
            </div>
          )
        })}
      </div>

      {/* Header Policy Card */}
      <div className="rounded-sm border border-[var(--border-medium)] bg-[#161B26] px-3 py-2 font-mono text-[10px] text-[#E2E8F0]">
        <span className="text-[#EC8B53] font-bold">Cache-Control:</span>{" "}
        {swrEnabled
          ? "public, s-maxage=60, stale-while-revalidate=300, stale-if-error=86400"
          : "public, max-age=60, must-revalidate"}
      </div>
    </div>
  )
}
