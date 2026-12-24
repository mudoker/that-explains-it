import * as React from "react"
import { INTERNET_DEFAULT_INPUTS, INTERNET_WORKLOAD_PRESETS, solveInternetNetwork } from "@/data/internet-solver"
import type { InternetTopicId } from "@/data/internet/types"
import { playMechanicalClick } from "@/lib/audio"
import { InternetDnsBgpLab } from "./InternetDnsBgpLab"
import { InternetCongestionLab } from "./InternetCongestionLab"
import { InternetEdgeOriginLab } from "./InternetEdgeOriginLab"
import { InternetProtocolSelectorLab } from "./InternetProtocolSelectorLab"

function SandboxSlider({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step: number
  unit: string
  onChange: (v: number) => void
}) {
  return (
    <label className="flex flex-col gap-1 rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2.5 py-2">
      <div className="flex items-center justify-between font-mono text-[10px]">
        <span className="font-bold text-[var(--ink-primary)]">{label}</span>
        <span className="font-bold text-[var(--iso-claude-orange-hover)]">{value} {unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="accent-[#EC8B53] cursor-pointer"
      />
    </label>
  )
}

function OverviewSandbox() {
  const [inputs, setInputs] = React.useState(INTERNET_DEFAULT_INPUTS)
  const solved = solveInternetNetwork(inputs, false)
  const setVal = (k: string, v: number) => setInputs((prev) => ({ ...prev, [k]: v }))

  return (
    <div className="space-y-3 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 shadow-[3px_3px_0_var(--ink-primary)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold uppercase text-[var(--iso-claude-orange-hover)]">
          ⚡ Interactive Lab · URL → Packets → Response Simulator
        </span>
        <span className="rounded-xs border border-[var(--ink-primary)] bg-[#EC8B53] px-2 py-0.5 font-mono text-[10px] font-bold text-[#1A202C]">
          TTFB {solved.avgTtfbMs} ms · RTT {solved.rttMs.toFixed(1)} ms
        </span>
      </div>

      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {INTERNET_WORKLOAD_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              playMechanicalClick()
              setInputs({ ...p.inputs })
            }}
            className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2 py-1.5 text-left font-mono text-[10px] font-bold text-[var(--ink-primary)] hover:bg-[var(--tint-sand-orange)] cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <SandboxSlider label="Fiber Distance" value={inputs["distanceKm"]} min={50} max={18000} step={50} unit="km" onChange={(v) => setVal("distanceKm", v)} />
        <SandboxSlider label="Link Bandwidth" value={inputs["bandwidthMbps"]} min={20} max={1000} step={10} unit="Mbps" onChange={(v) => setVal("bandwidthMbps", v)} />
        <SandboxSlider label="Packet Loss" value={inputs["packetLossPct"]} min={0} max={6} step={0.1} unit="%" onChange={(v) => setVal("packetLossPct", v)} />
        <SandboxSlider label="Edge Hit Ratio" value={inputs["edgeCacheHitPct"]} min={0} max={99} step={1} unit="%" onChange={(v) => setVal("edgeCacheHitPct", v)} />
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { k: "Propagation RTT", v: `${solved.rttMs.toFixed(1)} ms` },
          { k: "BDP In-Flight", v: `${Math.round(solved.bdpKb)} KB (${solved.bdpPackets} pkts)` },
          { k: "TCP Goodput", v: `${solved.goodputMbps.toFixed(1)} Mbps` },
          { k: "HTTP/3 Setup", v: `${solved.http3SetupMs} ms (1-RTT)` },
        ].map((m) => (
          <div key={m.k} className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2.5 py-1.5">
            <div className="font-mono text-[9.5px] uppercase text-[var(--ink-muted)]">{m.k}</div>
            <div className="font-mono text-xs font-bold text-[var(--ink-primary)]">{m.v}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function DnsBgpSandbox() {
  const [distanceKm, setDistanceKm] = React.useState(3500)
  const solved = solveInternetNetwork({ ...INTERNET_DEFAULT_INPUTS, distanceKm }, false)
  return (
    <div className="space-y-3 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 shadow-[3px_3px_0_var(--ink-primary)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold uppercase text-[var(--iso-claude-orange-hover)]">
          ⚡ Interactive Lab · Recursive DNS &amp; Anycast BGP Tracer
        </span>
        <SandboxSlider label="Path Distance" value={distanceKm} min={50} max={18000} step={50} unit="km" onChange={setDistanceKm} />
      </div>
      <InternetDnsBgpLab solved={solved} isBroken={false} />
    </div>
  )
}

function ConnectionsSandbox() {
  const [bw, setBw] = React.useState(250)
  const [loss, setLoss] = React.useState(0.4)
  const [dist, setDist] = React.useState(3500)
  const solved = solveInternetNetwork({ distanceKm: dist, bandwidthMbps: bw, packetLossPct: loss, edgeCacheHitPct: 75 }, false)
  return (
    <div className="space-y-3 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 shadow-[3px_3px_0_var(--ink-primary)]">
      <span className="block font-mono text-xs font-bold uppercase text-[var(--iso-claude-orange-hover)]">
        ⚡ Interactive Lab · TCP AIMD Congestion &amp; BDP Pipe
      </span>
      <div className="grid gap-2 sm:grid-cols-3">
        <SandboxSlider label="Distance" value={dist} min={50} max={18000} step={50} unit="km" onChange={setDist} />
        <SandboxSlider label="Bandwidth" value={bw} min={20} max={1000} step={10} unit="Mbps" onChange={setBw} />
        <SandboxSlider label="Packet Loss" value={loss} min={0} max={6} step={0.1} unit="%" onChange={setLoss} />
      </div>
      <InternetCongestionLab solved={solved} isBroken={false} />
    </div>
  )
}

function HttpEdgeSandbox({ attackMode }: { attackMode: boolean }) {
  const [hitPct, setHitPct] = React.useState(75)
  const solved = solveInternetNetwork({ ...INTERNET_DEFAULT_INPUTS, edgeCacheHitPct: hitPct }, attackMode)
  return (
    <div className="space-y-3 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 shadow-[3px_3px_0_var(--ink-primary)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold uppercase text-[var(--iso-claude-orange-hover)]">
          ⚡ Interactive Lab · Edge CDN Cache Hit Ratio &amp; SWR
        </span>
        <SandboxSlider label="Edge Hit Ratio" value={hitPct} min={0} max={99} step={1} unit="%" onChange={setHitPct} />
      </div>
      <InternetEdgeOriginLab solved={solved} isBroken={attackMode} />
    </div>
  )
}

export function renderInternetSandbox(topicId: InternetTopicId, attackMode: boolean) {
  switch (topicId) {
    case "internet-overview":
      return <OverviewSandbox />
    case "internet-dns-bgp":
      return <DnsBgpSandbox />
    case "internet-connections":
      return <ConnectionsSandbox />
    case "internet-http-edge":
      return <HttpEdgeSandbox attackMode={attackMode} />
    case "internet-protocols":
      return <InternetProtocolSelectorLab />
  }
}
