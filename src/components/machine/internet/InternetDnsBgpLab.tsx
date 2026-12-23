import * as React from "react"
import { playMechanicalClick } from "@/lib/audio"
import type { InternetSolveResult } from "@/data/internet-solver"

const DOMAINS = [
  { host: "api.example.com", tld: ".com", ns: "ns1.example-dns.net", ip: "104.21.48.192", ipv6: "2606:4700:3031::ac43:c120", ttl: 300 },
  { host: "cdn.edge-app.dev", tld: ".dev", ns: "ns-cloud-a1.googledomains.com", ip: "172.67.188.44", ipv6: "2606:4700:3037::6815:2f91", ttl: 3600 },
  { host: "media.stream.io", tld: ".io", ns: "dns1.fastly.net", ip: "151.101.65.140", ipv6: "2a04:4e42:200::644", ttl: 60 },
]

export function InternetDnsBgpLab({
  solved,
  isBroken,
}: {
  solved: InternetSolveResult
  isBroken: boolean
}) {
  const [domainIdx, setDomainIdx] = React.useState(0)
  const [hopIdx, setHopIdx] = React.useState(3)
  const domain = DOMAINS[domainIdx] ?? DOMAINS[0]

  const dnsSteps = [
    { name: "Browser Cache", q: domain.host, ans: "MISS (not cached)", ms: "0.2 ms", ttl: "—" },
    { name: "OS / Stub DNS", q: domain.host, ans: "Forward to 1.1.1.1", ms: "0.8 ms", ttl: "—" },
    { name: "Recursive Resolver", q: domain.host, ans: "Starts iterative walk", ms: `${Math.round(solved.dnsMs * 0.2)} ms`, ttl: "—" },
    { name: "Root Server (.)", q: `Who owns ${domain.tld}?`, ans: "NS a.gtld-servers.net", ms: `${Math.round(solved.dnsMs * 0.45)} ms`, ttl: "172800s" },
    { name: `TLD (${domain.tld})`, q: `Who owns ${domain.host}?`, ans: `NS ${domain.ns}`, ms: `${Math.round(solved.dnsMs * 0.72)} ms`, ttl: "86400s" },
    { name: "Authoritative NS", q: `A/AAAA ${domain.host}`, ans: `${domain.ip} · ${domain.ipv6.slice(0, 14)}…`, ms: `${solved.dnsMs} ms`, ttl: `${domain.ttl}s` },
  ]

  const activeHop = dnsSteps[hopIdx] ?? dnsSteps[0]
  const bgpPath = [
    { asn: "AS7922", role: "Client ISP", ms: 2 },
    { asn: "IXP", role: "Peering Exchange", ms: Math.max(4, Math.round(solved.propagationMs * 0.16)) },
    { asn: "AS3356", role: "Tier-1 Transit", ms: Math.max(8, Math.round(solved.propagationMs * 0.34)) },
    { asn: "AS13335", role: "Anycast Edge PoP", ms: Math.max(10, Math.round(solved.propagationMs * 0.5)) },
  ]

  return (
    <div className="flex flex-col gap-3">
      {/* Domain Picker */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {DOMAINS.map((d, i) => (
            <button
              key={d.host}
              type="button"
              onClick={() => {
                playMechanicalClick()
                setDomainIdx(i)
              }}
              className={`rounded-sm border px-2 py-1 font-mono text-[10px] font-bold cursor-pointer ${
                i === domainIdx
                  ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]"
                  : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-primary)]"
              }`}
            >
              {d.host}
            </button>
          ))}
        </div>
        <span className="font-mono text-[10px] text-[var(--ink-muted)]">
          TTL {domain.ttl}s · Total {solved.dnsMs} ms
        </span>
      </div>

      {/* 6-Step Recursive DNS Chain */}
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        {dnsSteps.map((st, idx) => {
          const active = idx === hopIdx
          return (
            <button
              key={st.name}
              type="button"
              onClick={() => {
                playMechanicalClick()
                setHopIdx(idx)
              }}
              className={`rounded-sm border p-2 text-left transition-colors cursor-pointer ${
                active
                  ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]"
                  : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-primary)] hover:bg-[var(--tint-sand-orange)]"
              }`}
            >
              <div className="flex items-center justify-between gap-1 font-mono text-[9.5px] font-bold">
                <span className="truncate">{idx + 1}. {st.name}</span>
                <span className="shrink-0">{st.ms}</span>
              </div>
              <div className={`mt-0.5 truncate text-[9.5px] ${active ? "text-[#1A202C]/85" : "text-[var(--ink-secondary)]"}`}>
                {st.ans}
              </div>
            </button>
          )
        })}
      </div>

      <div className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2.5 py-2 font-mono text-[10.5px] text-[var(--ink-primary)]">
        <span className="font-bold text-[var(--iso-claude-orange-hover)]">Query:</span> {activeHop.q}{" "}
        <span className="mx-1.5 text-[var(--ink-muted)]">→</span>
        <span className="font-bold">Answer:</span> {activeHop.ans}{" "}
        <span className="ml-2 text-[var(--ink-muted)]">(TTL {activeHop.ttl})</span>
      </div>

      {/* Anycast BGP AS-Path Traceroute */}
      <div className="flex flex-col gap-1.5 rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] p-2.5">
        <div className="flex items-center justify-between font-mono text-[10px] font-bold text-[var(--ink-primary)]">
          <span>BGP Anycast AS-Path ({solved.distanceKm} km one-way → {Math.round(solved.propagationMs / 2)} ms)</span>
          <span className={isBroken ? "text-red-600 dark:text-red-400" : "text-emerald-700 dark:text-emerald-400"}>
            {isBroken ? "ROUTE FLAP" : "CONVERGED"}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {bgpPath.map((hop, i) => (
            <div
              key={hop.asn}
              className="rounded-xs border border-[var(--border-medium)] bg-[var(--bg-surface)] px-2 py-1.5 font-mono text-[9.5px]"
            >
              <div className="font-bold text-[var(--ink-primary)]">
                {i + 1}. {hop.asn}
              </div>
              <div className="truncate text-[var(--ink-secondary)]">{hop.role}</div>
              <div className="text-[var(--iso-claude-orange-hover)] font-bold">
                {isBroken && i >= 2 ? "TIMEOUT" : `${hop.ms} ms`}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
