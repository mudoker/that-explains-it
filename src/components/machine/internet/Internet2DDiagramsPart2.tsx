import { safeFract } from "@/components/machine/crypto/svg-primitives"

interface DiagramProps {
  time: number
  attackMode: boolean
}

/** 2D Diagram 4: REST Request–Response vs SSE Push vs WebSockets Full-Duplex */
export function HttpCorsStream2D({ time, attackMode }: DiagramProps) {
  const u = safeFract(time * 0.32)
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
        <span className="font-bold text-[var(--ink-primary)]">
          Three Ways a Browser Talks to a Server
        </span>
        <span className="text-[var(--ink-secondary)]">Pick the simplest directionality your app needs</span>
      </div>
      <svg viewBox="0 0 560 164" className="h-[178px] w-full rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)]" role="img" aria-label="REST vs SSE vs WebSockets 2D diagram">
        {[
          { label: "REST (HTTP)", sub: "Ask once → Answer once", y: 34, note: "Best for web pages & APIs", col: "#4A8FE7" },
          { label: "SSE (Push)", sub: "Ask once → Server streams", y: 84, note: "Best for AI tokens & feeds", col: "#EC8B53" },
          { label: "WebSockets", sub: "Open pipe ↔ Both talk freely", y: 134, note: "Best for chat & live docs", col: "#66C282" },
        ].map((row, idx) => (
          <g key={row.label}>
            <rect x="14" y={row.y - 18} width="128" height="36" rx="4" fill="#FFFDF9" stroke="#1A202C" strokeWidth="1.2" />
            <text x="24" y={row.y - 3} fontSize="9.5" fontFamily="monospace" fontWeight="bold" fill="#1A202C">{row.label}</text>
            <text x="24" y={row.y + 10} fontSize="7" fontFamily="monospace" fill="#475569">{row.sub}</text>
            <line x1="150" y1={row.y} x2="416" y2={row.y} stroke={row.col} strokeWidth="2.5" strokeDasharray={idx === 1 ? "6 4" : undefined} />
            <text x="426" y={row.y + 3} fontSize="8" fontFamily="monospace" fill="#475569">{row.note}</text>
            {idx === 0 && (
              <rect x={u < 0.5 ? 156 + (u / 0.5) * 230 : 386 - ((u - 0.5) / 0.5) * 230} y={row.y - 8} width="32" height="16" rx="2" fill={row.col} stroke="#1A202C" />
            )}
            {idx === 1 && [0, 0.33, 0.66].map((o) => {
              const p = safeFract(u + o)
              return <rect key={o} x={392 - p * 238} y={row.y - 7} width="22" height="14" rx="2" fill={attackMode ? "#DF6347" : row.col} stroke="#1A202C" />
            })}
            {idx === 2 && (
              <>
                <rect x={156 + u * 232} y={row.y - 11} width="22" height="10" rx="2" fill="#66C282" stroke="#1A202C" />
                <rect x={392 - u * 232} y={row.y + 1} width="22" height="10" rx="2" fill="#7DD3FC" stroke="#1A202C" />
              </>
            )}
          </g>
        ))}
      </svg>
    </div>
  )
}

/** 2D Diagram 5: How Email Actually Travels (SMTP, DNS MX, Anti-Spoof, IMAP) */
export function ProtocolsMailSsh2D({ time, attackMode }: DiagramProps) {
  const step = Math.floor(safeFract(time * 0.24) * 5)
  const nodes = [
    { x: 14, label: "Sender App", sub: "Write email" },
    { x: 122, label: "SMTP (587)", sub: "Send relay" },
    { x: 230, label: "DNS MX", sub: "Find server" },
    { x: 338, label: "SPF / DKIM", sub: attackMode ? "FORGED!" : "Verify real" },
    { x: 446, label: "IMAP (993)", sub: "Sync inbox" },
  ]

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
        <span className="font-bold text-[var(--ink-primary)]">
          How One Email Travels Safely (Post-Office Relay Model)
        </span>
        <span className={attackMode ? "font-bold text-red-600 dark:text-red-400" : "text-[var(--ink-secondary)]"}>
          {attackMode ? "DMARC rejects spoofed From: header!" : "SMTP sends · DNS MX routes · IMAP reads"}
        </span>
      </div>
      <svg viewBox="0 0 560 124" className="h-[138px] w-full rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)]" role="img" aria-label="Email SMTP MX DKIM IMAP flow diagram">
        {nodes.map((n, i) => {
          const active = i === step
          const blocked = attackMode && i === 3
          return (
            <g key={n.label}>
              <rect
                x={n.x}
                y={28}
                width="98"
                height="58"
                rx="5"
                fill={blocked ? "#FDECEB" : active ? "#EC8B53" : "#FFFDF9"}
                stroke={blocked ? "#C43B2E" : "#1A202C"}
                strokeWidth={active || blocked ? 2 : 1.2}
              />
              <text x={n.x + 49} y={51} textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="bold" fill={blocked ? "#9E2A22" : "#1A202C"}>
                {n.label}
              </text>
              <text x={n.x + 49} y={67} textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill={blocked ? "#C43B2E" : "#475569"}>
                {n.sub}
              </text>
              {i < nodes.length - 1 && (
                <path d={`M ${n.x + 98} 57 H ${n.x + 108}`} stroke={blocked ? "#C43B2E" : "#1A202C"} strokeWidth="2" />
              )}
            </g>
          )
        })}
        <text x="280" y="109" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="#64748B">
          Unlike live chat, email is store-and-forward: servers hold mail safely even when the recipient phone is offline.
        </text>
      </svg>
    </div>
  )
}
