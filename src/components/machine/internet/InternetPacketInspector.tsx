import * as React from "react"
import { playMechanicalClick } from "@/lib/audio"
import { HTTP_REQUEST_SAMPLES, type InternetSolveResult } from "@/data/internet-solver"

type LayerKey = "l2" | "l3" | "l4" | "l6" | "l7"

const LAYER_META: Record<
  LayerKey,
  { name: string; proto: string; color: string; fields: string[]; note: string }
> = {
  l2: {
    name: "L2 Ethernet",
    proto: "IEEE 802.3",
    color: "#2C3340",
    fields: ["Dst MAC: 00:1b:63:84:45:e6", "Src MAC: a4:83:e7:2c:90:11", "EtherType: 0x86DD (IPv6)", "FCS CRC-32: 0x9F2A11C4"],
    note: "Link-layer hop header rewritten at every router along the fiber path.",
  },
  l3: {
    name: "L3 IPv6",
    proto: "IP / Anycast",
    color: "#475569",
    fields: ["Src IP: 2001:db8:4::2a", "Dst IP: 2606:4700:3031::ac43", "Hop Limit (TTL): 58", "Next Header: UDP/17 or TCP/6"],
    note: "End-to-end global addressing read by BGP routers to choose the next AS hop.",
  },
  l4: {
    name: "L4 TCP/QUIC",
    proto: "Transport",
    color: "#64748B",
    fields: ["Src Port: 54218 → Dst Port: 443", "Seq / Pkt#: 0x0041C920", "ACK / Stream ID: 4", "Window (cwnd) / Checksum"],
    note: "Provides reliable delivery, port multiplexing, ordering & congestion control.",
  },
  l6: {
    name: "L6 TLS 1.3",
    proto: "AEAD Crypto",
    color: "#1B7470",
    fields: ["Record Type: 0x17 (App Data)", "Cipher: TLS_AES_128_GCM_SHA256", "Key Share: X25519 ECDHE", "Auth Tag: 16 B GCM MAC"],
    note: "Encrypts headers + body on the wire so middleboxes cannot read or tamper bytes.",
  },
  l7: {
    name: "L7 HTTP",
    proto: "App Request",
    color: "#EC8B53",
    fields: ["Method / Path / Status", "Host, Accept-Encoding: br", "Cache-Control / ETag", "Compressed JSON / HTML Body"],
    note: "Human-readable semantics (REST, caching, CORS, cookies) carried inside TLS.",
  },
}

export function InternetPacketInspector({
  solved,
  isBroken,
}: {
  solved: InternetSolveResult
  isBroken: boolean
}) {
  const [sampleIdx, setSampleIdx] = React.useState(isBroken ? 3 : 0)
  const [layer, setLayer] = React.useState<LayerKey>("l7")
  const sample = HTTP_REQUEST_SAMPLES[sampleIdx] ?? HTTP_REQUEST_SAMPLES[0]
  const activeLayer = LAYER_META[layer]
  const totalWire =
    sample.layerBytes.l2 +
    sample.layerBytes.l3 +
    sample.layerBytes.l4 +
    sample.layerBytes.l6 +
    sample.layerBytes.l7
  const compressionPct = Math.round((1 - sample.brotliBytes / Math.max(1, sample.rawBytes)) * 100)

  return (
    <div className="flex flex-col gap-2.5">
      {/* Sample HTTP Transactions */}
      <div className="flex flex-wrap gap-1">
        {HTTP_REQUEST_SAMPLES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              playMechanicalClick()
              setSampleIdx(i)
            }}
            className={`rounded-sm border px-2 py-1 font-mono text-[9.5px] font-bold cursor-pointer ${
              i === sampleIdx
                ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]"
                : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-primary)]"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Interactive 5-Layer Encapsulation Strip */}
      <div className="grid grid-cols-5 gap-1">
        {(["l2", "l3", "l4", "l6", "l7"] as LayerKey[]).map((key) => {
          const meta = LAYER_META[key]
          const bytes = sample.layerBytes[key]
          const active = layer === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => {
                playMechanicalClick()
                setLayer(key)
              }}
              className={`rounded-xs border px-1.5 py-1.5 text-center font-mono transition-transform cursor-pointer ${
                active
                  ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C] -translate-y-0.5 shadow-[1.5px_1.5px_0_var(--ink-primary)]"
                  : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-primary)]"
              }`}
            >
              <div className="truncate text-[9px] font-bold">{meta.name}</div>
              <div className={`text-[8.5px] ${active ? "text-[#1A202C]/85" : "text-[var(--ink-muted)]"}`}>
                {bytes} B
              </div>
            </button>
          )
        })}
      </div>

      {/* Selected Layer Fields */}
      <div className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] p-2.5">
        <div className="flex items-center justify-between font-mono text-[10px] font-bold text-[var(--ink-primary)]">
          <span>{activeLayer.name} · {activeLayer.proto}</span>
          <span className="text-[var(--iso-claude-orange-hover)]">
            {totalWire} B wire · Brotli -{compressionPct}% · cwnd {solved.cwndMss} MSS
          </span>
        </div>
        <div className="mt-1.5 grid grid-cols-1 gap-1 sm:grid-cols-2">
          {activeLayer.fields.map((f) => (
            <div key={f} className="truncate rounded-xs bg-[var(--bg-surface)] px-2 py-1 font-mono text-[9.5px] text-[var(--ink-primary)] border border-[var(--border-medium)]/60">
              {f}
            </div>
          ))}
        </div>
        <p className="mt-1.5 text-[10.5px] text-[var(--ink-secondary)]">{activeLayer.note}</p>
      </div>

      {/* Raw HTTP Request / Response Side-by-Side */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <div className="rounded-sm border border-[var(--border-medium)] bg-[#161B26] p-2 text-[#FAF7F0]">
          <div className="mb-1 flex items-center justify-between font-mono text-[9px] font-bold text-[#EC8B53]">
            <span>CLIENT → SERVER REQUEST</span>
            <span>{sample.method}</span>
          </div>
          <pre className="h-[104px] overflow-auto whitespace-pre-wrap font-mono text-[9px] leading-relaxed text-[#E2E8F0]">
            {sample.rawRequest}
          </pre>
        </div>
        <div className="rounded-sm border border-[var(--border-medium)] bg-[#161B26] p-2 text-[#FAF7F0]">
          <div className="mb-1 flex items-center justify-between font-mono text-[9px] font-bold">
            <span className="text-[#7DD3FC]">SERVER → CLIENT RESPONSE</span>
            <span className={sample.statusCode >= 500 ? "text-[#DF6347]" : "text-[#66C282]"}>
              {sample.statusCode} · {sample.cacheHeader}
            </span>
          </div>
          <pre className="h-[104px] overflow-auto whitespace-pre-wrap font-mono text-[9px] leading-relaxed text-[#E2E8F0]">
            {sample.rawResponse}
          </pre>
        </div>
      </div>
    </div>
  )
}
