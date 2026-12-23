import * as React from "react"
import { playMechanicalClick } from "@/lib/audio"
import type { InternetSolveResult } from "@/data/internet-solver"

type ProtoId = "h1" | "h2" | "h3"

export function InternetHandshakeLadder({
  solved,
  isBroken,
}: {
  solved: InternetSolveResult
  isBroken: boolean
}) {
  const [proto, setProto] = React.useState<ProtoId>("h3")
  const [holDrop, setHolDrop] = React.useState(false)

  const configs: Record<
    ProtoId,
    { label: string; rtts: number; setupMs: number; flights: { dir: "c2s" | "s2c"; text: string; y: number; tick: string; col: string }[] }
  > = {
    h1: {
      label: "HTTP/1.1 (TCP + TLS 1.2)",
      rtts: 3,
      setupMs: solved.http11SetupMs,
      flights: [
        { dir: "c2s", text: "TCP SYN", y: 50, tick: "0 ms", col: "#EC8B53" },
        { dir: "s2c", text: "TCP SYN-ACK", y: 80, tick: `${Math.round(solved.rttMs * 0.5)} ms`, col: "#38BDF8" },
        { dir: "c2s", text: "ACK + ClientHello", y: 110, tick: `${Math.round(solved.rttMs)} ms`, col: "#EC8B53" },
        { dir: "s2c", text: "ServerHello + Cert", y: 140, tick: `${Math.round(solved.rttMs * 1.5)} ms`, col: "#38BDF8" },
        { dir: "c2s", text: "TLS Finish + Key", y: 170, tick: `${Math.round(solved.rttMs * 2.0)} ms`, col: "#EC8B53" },
        { dir: "c2s", text: "GET /index.html", y: 200, tick: `${Math.round(solved.rttMs * 3.0)} ms`, col: "#10B981" },
      ],
    },
    h2: {
      label: "HTTP/2 (TCP + TLS 1.3)",
      rtts: 2,
      setupMs: solved.http2SetupMs,
      flights: [
        { dir: "c2s", text: "TCP SYN", y: 54, tick: "0 ms", col: "#EC8B53" },
        { dir: "s2c", text: "TCP SYN-ACK", y: 92, tick: `${Math.round(solved.rttMs * 0.5)} ms`, col: "#38BDF8" },
        { dir: "c2s", text: "ACK + TLS 1.3 Hello", y: 130, tick: `${Math.round(solved.rttMs)} ms`, col: "#EC8B53" },
        { dir: "s2c", text: "ServerHello + {Cert,Fin}", y: 168, tick: `${Math.round(solved.rttMs * 1.5)} ms`, col: "#38BDF8" },
        { dir: "c2s", text: "Multiplexed GET #1,#2", y: 202, tick: `${Math.round(solved.rttMs * 2.0)} ms`, col: "#10B981" },
      ],
    },
    h3: {
      label: "HTTP/3 (QUIC 1-RTT)",
      rtts: 1,
      setupMs: solved.http3SetupMs,
      flights: [
        { dir: "c2s", text: "QUIC Initial + TLS 1.3", y: 66, tick: "0 ms", col: "#EC8B53" },
        { dir: "s2c", text: "Handshake + {Cert,Fin}", y: 118, tick: `${Math.round(solved.rttMs * 0.5)} ms`, col: "#38BDF8" },
        { dir: "c2s", text: "1-RTT Streams #1, #2, #3", y: 168, tick: `${Math.round(solved.rttMs)} ms`, col: "#10B981" },
        { dir: "s2c", text: "Independent HTTP/3 Data", y: 202, tick: `${solved.http3SetupMs} ms`, col: "#38BDF8" },
      ],
    },
  }

  const cfg = configs[proto]

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1">
          {(["h1", "h2", "h3"] as ProtoId[]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                playMechanicalClick()
                setProto(id)
              }}
              className={`rounded-sm border px-2 py-1 font-mono text-[10px] font-bold cursor-pointer ${
                proto === id
                  ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]"
                  : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-primary)]"
              }`}
            >
              {id === "h1" ? "HTTP/1.1" : id === "h2" ? "HTTP/2" : "HTTP/3 QUIC"}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            playMechanicalClick()
            setHolDrop((v) => !v)
          }}
          className={`rounded-sm border px-2 py-1 font-mono text-[10px] font-bold cursor-pointer ${
            holDrop
              ? "border-red-700 bg-red-100 text-red-950 dark:bg-red-950/60 dark:text-red-100"
              : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-primary)]"
          }`}
        >
          {holDrop ? "HoL Drop: ON" : "Simulate Drop #2"}
        </button>
      </div>

      {/* Sequence Ladder SVG */}
      <svg
        viewBox="0 0 440 226"
        className="h-[210px] w-full rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)]"
        role="img"
        aria-label={`${cfg.label} handshake ladder`}
      >
        <rect x="34" y="10" width="96" height="22" rx="3" fill="#2C3340" />
        <text x="82" y="25" textAnchor="middle" fill="#FAF7F0" fontSize="10" fontFamily="monospace" fontWeight="bold">CLIENT</text>
        <rect x="310" y="10" width="96" height="22" rx="3" fill="#2C3340" />
        <text x="358" y="25" textAnchor="middle" fill="#FAF7F0" fontSize="10" fontFamily="monospace" fontWeight="bold">EDGE / SERVER</text>
        <line x1="82" y1="32" x2="82" y2="216" stroke="#8C887F" strokeWidth="1.5" strokeDasharray="4 3" />
        <line x1="358" y1="32" x2="358" y2="216" stroke="#8C8B53" strokeWidth="1.5" strokeDasharray="4 3" />

        {cfg.flights.map((f, i) => {
          const x1 = f.dir === "c2s" ? 86 : 354
          const x2 = f.dir === "c2s" ? 350 : 90
          const midX = (x1 + x2) / 2
          const stalled = (holDrop && i === 1 && proto !== "h3") || (isBroken && i >= 2)
          return (
            <g key={f.text}>
              <line x1={x1} y1={f.y - 6} x2={x2} y2={f.y + 8} stroke={stalled ? "#DF6347" : f.col} strokeWidth="2.4" strokeDasharray={stalled ? "5 4" : undefined} />
              <polygon
                points={f.dir === "c2s" ? `${x2},${f.y + 8} ${x2 - 8},${f.y + 3} ${x2 - 8},${f.y + 12}` : `${x2},${f.y + 8} ${x2 + 8},${f.y + 3} ${x2 + 8},${f.y + 12}`}
                fill={stalled ? "#DF6347" : f.col}
              />
              <text x={midX} y={f.y - 4} textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="bold" fill="var(--ink-primary)">
                {f.text}
              </text>
              <text x={f.dir === "c2s" ? 12 : 368} y={f.y + 2} fontSize="8.5" fontFamily="monospace" fill="#8C887F">
                {f.tick}
              </text>
            </g>
          )
        })}
      </svg>

      {/* Setup Summary & HoL Comparison */}
      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        <div className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2.5 py-1.5 font-mono text-[10px] text-[var(--ink-primary)]">
          <strong>Setup ({cfg.rtts}-RTT + DNS):</strong>{" "}
          <span className="text-[var(--iso-claude-orange-hover)] font-bold">{cfg.setupMs} ms</span>
          {" · "}0-RTT resume: <strong>{solved.quic0RttMs} ms</strong>
        </div>
        <div
          className={`rounded-sm border px-2.5 py-1.5 font-mono text-[10px] ${
            holDrop && proto !== "h3"
              ? "border-red-600 bg-red-50 text-red-950 dark:bg-red-950/50 dark:text-red-100"
              : "border-emerald-600/50 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100"
          }`}
        >
          {holDrop
            ? proto === "h3"
              ? "QUIC isolates drop to Stream #2 — #1 & #3 proceed with 0 stall!"
              : "TCP HoL BLOCK: all multiplexed streams freeze waiting for retransmit."
            : "Toggle 'Simulate Drop #2' to compare TCP vs QUIC recovery."}
        </div>
      </div>
    </div>
  )
}
