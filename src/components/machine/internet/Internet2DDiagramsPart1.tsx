import { safeFract } from "@/components/machine/crypto/svg-primitives"

interface DiagramProps {
  time: number
  attackMode: boolean
}

/** 2D Diagram 1: Postcard Analogy — Slicing, Out-of-Order Routing & Reassembly */
export function OverviewPostcards2D({ time, attackMode }: DiagramProps) {
  const phase = safeFract(time * 0.22)
  const packets = [
    { id: "#1", y: 38, delay: 0.0, col: "#4A8FE7", route: "Top Fiber" },
    { id: "#2", y: 98, delay: 0.16, col: "#EC8B53", route: "Detour Hop" },
    { id: "#3", y: 68, delay: 0.06, col: "#66C282", route: "Fast Core" },
    { id: "#4", y: 128, delay: 0.22, col: "#F4B852", route: "South Link" },
  ]

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
        <span className="font-bold text-[var(--ink-primary)]">
          Like Mailing a Book as Numbered Postcards
        </span>
        <span className="text-[var(--ink-secondary)]">
          {attackMode ? "Packet #2 delayed/lost → receiver asks for resend" : "Arrives #1, #3, #2, #4 → sorted back to #1, #2, #3, #4"}
        </span>
      </div>
      <svg viewBox="0 0 560 162" className="h-[178px] w-full rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)]" role="img" aria-label="Packet splitting and reassembly 2D diagram">
        <rect x="14" y="28" width="90" height="106" rx="5" fill="#FDF0E6" stroke="#1A202C" strokeWidth="1.5" />
        <text x="59" y="50" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="bold" fill="#1A202C">YOUR PHOTO</text>
        {["#1", "#2", "#3", "#4"].map((id, i) => (
          <rect key={id} x="26" y={60 + i * 16} width="66" height="12" rx="2" fill={packets[i].col} stroke="#1A202C" strokeWidth="0.9" />
        ))}
        {/* Paths */}
        {packets.map((p) => (
          <path key={p.id} d={`M 104 ${p.y + 4} Q 280 ${p.y + (p.id === "#2" ? 28 : -10)} 452 ${p.y + 4}`} fill="none" stroke="#8C887F" strokeWidth="1.3" strokeDasharray="4 3" />
        ))}
        {/* Moving Postcards */}
        {packets.map((p) => {
          const u = Math.max(0, Math.min(1, (phase - p.delay * 0.65) / 0.78))
          const stuck = attackMode && p.id === "#2" && u > 0.42
          const x = stuck ? 248 : 112 + u * 332
          const y = p.y - 7 + Math.sin(u * Math.PI) * (p.id === "#2" ? 14 : -6)
          return (
            <g key={`pkt-${p.id}`}>
              <rect x={x} y={y} width="32" height="18" rx="3" fill={stuck ? "#DF6347" : p.col} stroke="#1A202C" strokeWidth="1.2" />
              <text x={x + 16} y={y + 12} textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="bold" fill="#1A202C">
                {stuck ? "DROP" : p.id}
              </text>
            </g>
          )
        })}
        {/* Reassembly Box */}
        <rect x="454" y="28" width="92" height="106" rx="5" fill="#EBF7E8" stroke="#1A202C" strokeWidth="1.5" />
        <text x="500" y="50" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="bold" fill="#1A202C">REASSEMBLE</text>
        {["#1", "#2", "#3", "#4"].map((id, i) => (
          <g key={`out-${id}`}>
            <rect x="467" y={60 + i * 16} width="66" height="12" rx="2" fill={attackMode && id === "#2" ? "#FDECEB" : packets[i].col} stroke={attackMode && id === "#2" ? "#C43B2E" : "#1A202C"} strokeDasharray={attackMode && id === "#2" ? "3 2" : undefined} strokeWidth="0.9" />
            <text x="500" y={69 + i * 16} textAnchor="middle" fontSize="7.5" fontFamily="monospace" fontWeight="bold" fill="#1A202C">
              {attackMode && id === "#2" ? "WAIT #2..." : `PART ${id}`}
            </text>
          </g>
        ))}
        <text x="280" y="152" textAnchor="middle" fontSize="8.5" fontFamily="monospace" fill="#64748B">
          Every packet carries its sequence number so the destination rebuilds the exact original order.
        </text>
      </svg>
    </div>
  )
}

/** 2D Diagram 2: Home Router NAT Port Translation Table */
export function DnsNatTable2D({ time, attackMode }: DiagramProps) {
  const activeIdx = Math.floor(safeFract(time * 0.35) * 3)
  const devices = [
    { name: "Laptop", lan: "192.168.1.10:54218", wanPort: ":41002", y: 34, col: "#4A8FE7" },
    { name: "Phone", lan: "192.168.1.14:61004", wanPort: ":41003", y: 78, col: "#66C282" },
    { name: "Smart TV", lan: "192.168.1.22:50881", wanPort: ":41004", y: 122, col: "#F4B852" },
  ]

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
        <span className="font-bold text-[var(--ink-primary)]">
          One House Street Address, Three Apartments (NAT Table)
        </span>
        <span className="text-[var(--ink-secondary)]">Public WAN IP: <strong>203.0.113.7</strong></span>
      </div>
      <svg viewBox="0 0 560 166" className="h-[180px] w-full rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)]" role="img" aria-label="Home NAT port translation table diagram">
        {devices.map((d, i) => {
          const active = i === activeIdx
          return (
            <g key={d.name}>
              <rect x="14" y={d.y - 14} width="144" height="32" rx="4" fill={active ? "#EC8B53" : "#FFFDF9"} stroke="#1A202C" strokeWidth={active ? 1.7 : 1.1} />
              <text x="24" y={d.y + 1} fontSize="9.5" fontFamily="monospace" fontWeight="bold" fill="#1A202C">{d.name}</text>
              <text x="24" y={d.y + 12} fontSize="7.5" fontFamily="monospace" fill="#475569">{d.lan}</text>
              <line x1="158" y1={d.y + 2} x2="210" y2={78} stroke={active ? "#EC8B53" : "#94A3B8"} strokeWidth={active ? 2.4 : 1.2} />
            </g>
          )
        })}
        {/* NAT Router Table */}
        <rect x="210" y="22" width="184" height="118" rx="5" fill="#161B26" stroke="#1A202C" strokeWidth="1.5" />
        <text x="302" y="39" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="bold" fill="#EC8B53">HOME ROUTER NAT TABLE</text>
        {devices.map((d, i) => (
          <g key={`row-${d.name}`}>
            <rect x="220" y={49 + i * 26} width="164" height="20" rx="2" fill={i === activeIdx ? "#2E3A4F" : "#1F2633"} />
            <text x="226" y={62 + i * 26} fontSize="8" fontFamily="monospace" fill={i === activeIdx ? "#7DD3FC" : "#CBD5E1"}>
              {d.lan.slice(-5)}  ↔  203.0.113.7{d.wanPort}
            </text>
          </g>
        ))}
        {/* Internet Side */}
        <line x1="394" y1="80" x2="452" y2="80" stroke={attackMode ? "#DF6347" : "#66C282"} strokeWidth="2.5" />
        <rect x="452" y="48" width="94" height="64" rx="5" fill={attackMode ? "#FDECEB" : "#EBF7E8"} stroke="#1A202C" strokeWidth="1.5" />
        <text x="499" y="74" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="bold" fill="#1A202C">INTERNET</text>
        <text x="499" y="90" textAnchor="middle" fontSize="8" fontFamily="monospace" fill={attackMode ? "#C43B2E" : "#1E462A"}>
          {attackMode ? "IPv4 EXHAUSTED" : "SEES 203.0.113.7"}
        </text>
        <text x="280" y="156" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#64748B">
          The router remembers each unique port number so returning replies land on the exact device that asked.
        </text>
      </svg>
    </div>
  )
}

/** 2D Diagram 3: Head-of-Line Blocking (HTTP/2 over TCP vs HTTP/3 over QUIC) */
export function ConnHolBbr2D({ time, attackMode }: DiagramProps) {
  const dropOn = attackMode || safeFract(time * 0.14) > 0.35
  const u = safeFract(time * 0.34)
  const lanes = [
    { name: "HTML", col: "#EC8B53", yTcp: 40, yQuic: 118 },
    { name: "CSS", col: "#4A8FE7", yTcp: 58, yQuic: 136 },
    { name: "JSON", col: "#66C282", yTcp: 76, yQuic: 154 },
  ]

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
        <span className="font-bold text-[var(--ink-primary)]">
          Grocery Checkout Lanes: 1 Shared TCP Queue vs. 3 Independent QUIC Lanes
        </span>
        <span className={dropOn ? "font-bold text-red-600 dark:text-red-400" : "text-[var(--ink-secondary)]"}>
          {dropOn ? "Packet #1 Lost — Compare Impact!" : "Clean Network (all lanes flowing)"}
        </span>
      </div>
      <svg viewBox="0 0 560 176" className="h-[192px] w-full rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)]" role="img" aria-label="HTTP/2 vs HTTP/3 Head-of-Line blocking diagram">
        <rect x="12" y="18" width="536" height="74" rx="4" fill="#FDECEB" fillOpacity="0.45" stroke="#C43B2E" strokeDasharray="3 2" />
        <text x="22" y="31" fontSize="8.5" fontFamily="monospace" fontWeight="bold" fill="#9E2A22">HTTP/2 over TCP (ONE ordered pipe — 1 missing item freezes ALL 3!)</text>
        {lanes.map((l, i) => {
          const stopped = dropOn && u > 0.44
          const x = stopped ? 255 : 70 + u * 410
          return (
            <g key={`tcp-${l.name}`}>
              <text x="22" y={l.yTcp + 8} fontSize="7.5" fontFamily="monospace" fontWeight="bold" fill="#1A202C">{l.name}</text>
              <line x1="62" y1={l.yTcp + 5} x2="520" y2={l.yTcp + 5} stroke="#CBD5E1" strokeWidth="1" />
              <rect x={x} y={l.yTcp - 2} width="38" height="13" rx="2" fill={dropOn && i === 0 ? "#DF6347" : l.col} stroke="#1A202C" strokeWidth="0.9" />
              <text x={x + 19} y={l.yTcp + 7} textAnchor="middle" fontSize="7" fontFamily="monospace" fontWeight="bold" fill="#1A202C">
                {dropOn && i === 0 ? "LOST" : stopped ? "WAIT" : l.name}
              </text>
            </g>
          )
        })}
        {dropOn && <line x1="298" y1="36" x2="298" y2="88" stroke="#C43B2E" strokeWidth="3" />}

        <rect x="12" y="98" width="536" height="70" rx="4" fill="#EBF7E8" fillOpacity="0.55" stroke="#2B7A46" />
        <text x="22" y="111" fontSize="8.5" fontFamily="monospace" fontWeight="bold" fill="#1E462A">HTTP/3 over QUIC (3 independent streams — CSS &amp; JSON keep moving!)</text>
        {lanes.map((l, i) => {
          const stalled = dropOn && i === 0 && u > 0.44
          const x = stalled ? 255 : 70 + u * 410
          return (
            <g key={`quic-${l.name}`}>
              <text x="22" y={l.yQuic + 8} fontSize="7.5" fontFamily="monospace" fontWeight="bold" fill="#1A202C">{l.name}</text>
              <line x1="62" y1={l.yQuic + 5} x2="520" y2={l.yQuic + 5} stroke="#CBD5E1" strokeWidth="1" />
              <rect x={x} y={l.yQuic - 2} width="38" height="13" rx="2" fill={stalled ? "#DF6347" : l.col} stroke="#1A202C" strokeWidth="0.9" />
              <text x={x + 19} y={l.yQuic + 7} textAnchor="middle" fontSize="7" fontFamily="monospace" fontWeight="bold" fill="#1A202C">
                {stalled ? "RETRY" : l.name}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
