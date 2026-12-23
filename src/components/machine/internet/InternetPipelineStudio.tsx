import * as React from "react"
import { Globe, ArrowLeftRight, Layers, Activity, Server } from "lucide-react"
import { playMechanicalClick } from "@/lib/audio"
import {
  INTERNET_WORKLOAD_PRESETS,
  solveInternetNetwork,
} from "@/data/internet-solver"
import { InternetDnsBgpLab } from "./InternetDnsBgpLab"
import { InternetHandshakeLadder } from "./InternetHandshakeLadder"
import { InternetPacketInspector } from "./InternetPacketInspector"
import { InternetCongestionLab } from "./InternetCongestionLab"
import { InternetEdgeOriginLab } from "./InternetEdgeOriginLab"

type StudioTab = "dns-bgp" | "handshake" | "packet" | "congestion" | "edge"

interface InternetPipelineStudioProps {
  inputs: Record<string, number>
  isBroken: boolean
  activeFailureId: string | null
  onInputChange: (id: string, val: number) => void
}

const TABS: { id: StudioTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "dns-bgp", label: "DNS & BGP", icon: Globe },
  { id: "handshake", label: "Handshake Ladder", icon: ArrowLeftRight },
  { id: "packet", label: "Packet & HTTP", icon: Layers },
  { id: "congestion", label: "TCP Congestion", icon: Activity },
  { id: "edge", label: "Edge vs Origin", icon: Server },
]

export function InternetPipelineStudio({
  inputs,
  isBroken,
  activeFailureId,
  onInputChange,
}: InternetPipelineStudioProps) {
  const [tab, setTab] = React.useState<StudioTab>("dns-bgp")
  const [activeStageIdx, setActiveStageIdx] = React.useState(0)
  const solved = solveInternetNetwork(inputs, isBroken)

  const stages = [
    { key: "URL", label: "URL Parse", ms: "0ms", tab: "packet" as StudioTab, note: "Browser parses scheme https://, hostname, port 443, and path." },
    { key: "DNS", label: "DNS Lookup", ms: `${solved.dnsMs}ms`, tab: "dns-bgp" as StudioTab, note: "Recursive resolver queries Root → TLD → Auth NS to map domain to IP." },
    { key: "BGP", label: "Anycast BGP", ms: `${Math.round(solved.propagationMs / 2)}ms`, tab: "dns-bgp" as StudioTab, note: "Autonomous systems forward packets toward the nearest AS13335 PoP." },
    { key: "TCP/Q", label: "TCP / QUIC", ms: `${Math.round(solved.rttMs)}ms`, tab: "handshake" as StudioTab, note: "Transport layer establishes sequence numbers, flow control & cwnd." },
    { key: "TLS", label: "TLS 1.3", ms: `${solved.tls13Ms}ms`, tab: "handshake" as StudioTab, note: "ECDHE key exchange & certificate verify derive AEAD session keys." },
    { key: "REQ", label: "HTTP Req", ms: "1ms", tab: "packet" as StudioTab, note: "Compressed HTTP headers & method framed in L2→L7 PDU envelope." },
    { key: "EDGE", label: "Edge / DB", ms: `${solved.edgeCacheHitPct >= 60 ? solved.edgeTtfbMs : solved.originTtfbMs}ms`, tab: "edge" as StudioTab, note: "Edge V8 isolate serves cache HITs immediately; MISSes hit Origin VPC." },
    { key: "RESP", label: "Response", ms: `${solved.avgTtfbMs}ms`, tab: "congestion" as StudioTab, note: "Response streams back constrained by Mathis goodput & cwnd aperture." },
  ]

  const activeStage = stages[activeStageIdx] ?? stages[0]

  return (
    <section
      id="sec-interactive-lab"
      className="flex flex-col gap-3 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-3.5 shadow-[3px_3px_0_var(--ink-primary)]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-sm border border-[var(--ink-primary)] bg-[var(--iso-claude-orange)] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1A202C]">
            § 1.3
          </span>
          <h2 className="font-display text-base font-bold text-[var(--ink-primary)]">
            Interactive Internet Request–Response Studio
          </h2>
        </div>
        <span
          className={`rounded-xs border border-[var(--ink-primary)] px-2 py-0.5 font-mono text-[10px] font-bold ${
            isBroken || solved.isDegraded
              ? "bg-red-100 text-red-950 dark:bg-red-950/60 dark:text-red-100"
              : "bg-emerald-100 text-emerald-950 dark:bg-emerald-950/60 dark:text-emerald-100"
          }`}
        >
          {activeFailureId ? `FAULT: ${activeFailureId}` : solved.statusLabel}
        </span>
      </div>

      {/* 1-Click Real-World Network Presets */}
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {INTERNET_WORKLOAD_PRESETS.map((preset) => {
          const isMatch =
            inputs["distanceKm"] === preset.inputs.distanceKm &&
            inputs["packetLossPct"] === preset.inputs.packetLossPct &&
            inputs["edgeCacheHitPct"] === preset.inputs.edgeCacheHitPct
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                playMechanicalClick()
                Object.entries(preset.inputs).forEach(([k, v]) => onInputChange(k, v))
              }}
              className={`rounded-sm border px-2 py-1.5 text-left transition-colors cursor-pointer ${
                isMatch
                  ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C] shadow-[1.5px_1.5px_0_var(--ink-primary)]"
                  : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-primary)] hover:bg-[var(--tint-sand-orange)]"
              }`}
              title={preset.tagline}
            >
              <div className="truncate font-mono text-[10px] font-bold">{preset.label}</div>
              <div className={`truncate text-[9px] ${isMatch ? "text-[#1A202C]/80" : "text-[var(--ink-muted)]"}`}>
                {preset.inputs.bandwidthMbps}M · {preset.inputs.packetLossPct}% · {preset.inputs.edgeCacheHitPct}% hit
              </div>
            </button>
          )
        })}
      </div>

      {/* 8-Stage Live Request Lifecycle Strip */}
      <div className="flex flex-col gap-1.5">
        <div className="grid grid-cols-4 gap-1 sm:grid-cols-8">
          {stages.map((s, idx) => {
            const active = idx === activeStageIdx
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => {
                  playMechanicalClick()
                  setActiveStageIdx(idx)
                  setTab(s.tab)
                }}
                className={`rounded-xs border px-1 py-1 text-center font-mono transition-colors cursor-pointer ${
                  active
                    ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]"
                    : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-primary)] hover:bg-[var(--tint-sand-orange)]"
                }`}
              >
                <div className="truncate text-[9.5px] font-bold">{s.key}</div>
                <div className={`truncate text-[8.5px] ${active ? "text-[#1A202C]/85" : "text-[var(--ink-muted)]"}`}>
                  {s.ms}
                </div>
              </button>
            )
          })}
        </div>
        <div className="rounded-xs border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2.5 py-1.5 text-[11px] text-[var(--ink-secondary)]">
          <span className="font-mono font-bold text-[var(--ink-primary)]">{activeStage.label}:</span>{" "}
          {activeStage.note}
        </div>
      </div>

      {/* 5-Tab Navigation Bar */}
      <div className="flex flex-wrap gap-1 border-b border-[var(--border-medium)] pb-2">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                playMechanicalClick()
                setTab(id)
              }}
              className={`inline-flex items-center gap-1 rounded-sm border px-2.5 py-1 font-mono text-[10.5px] font-bold transition-colors cursor-pointer ${
                active
                  ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C] shadow-[1.5px_1.5px_0_var(--ink-primary)]"
                  : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <Icon className="size-3 shrink-0" />
              <span>{label}</span>
            </button>
          )
        })}
      </div>

      {/* Active Tab Panel */}
      <div className="min-h-[260px]">
        {tab === "dns-bgp" && <InternetDnsBgpLab solved={solved} isBroken={isBroken} />}
        {tab === "handshake" && <InternetHandshakeLadder solved={solved} isBroken={isBroken} />}
        {tab === "packet" && <InternetPacketInspector solved={solved} isBroken={isBroken} />}
        {tab === "congestion" && <InternetCongestionLab solved={solved} isBroken={isBroken} />}
        {tab === "edge" && <InternetEdgeOriginLab solved={solved} isBroken={isBroken} />}
      </div>
    </section>
  )
}
