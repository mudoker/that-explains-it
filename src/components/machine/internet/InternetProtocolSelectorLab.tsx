import * as React from "react"
import { playMechanicalClick } from "@/lib/audio"

interface ScenarioSpec {
  id: string
  label: string
  app: string
  port: string
  transport: string
  direction: string
  encryption: string
  why: string
  stack: string[]
}

const SCENARIOS: ScenarioSpec[] = [
  { id: "web", label: "Web Page", app: "HTTP/3", port: "443 / UDP", transport: "QUIC (1-RTT)", direction: "Request → Stream", encryption: "TLS 1.3 AEAD", why: "Zero HoL blocking and 1-RTT cold setup with Edge CDN caching.", stack: ["HTML / Brotli", "HTTP/3 QPACK", "QUIC / UDP", "IPv6 / Anycast", "Ethernet / Wi-Fi"] },
  { id: "api", label: "Microservice RPC", app: "gRPC", port: "443 / TCP", transport: "HTTP/2 Streams", direction: "Full-Duplex RPC", encryption: "mTLS 1.3", why: "Binary Protobuf shrinks payloads 3–8× with strict schema generation.", stack: ["Protobuf Schema", "gRPC Framing", "HTTP/2 + TCP", "IPv4 / IPv6 VPC", "Data Center Fiber"] },
  { id: "ai", label: "AI Token Stream", app: "SSE", port: "443 / TCP+UDP", transport: "HTTP/2 or HTTP/3", direction: "Server → Client", encryption: "TLS 1.3", why: "Ultra-simple one-way text/event-stream with auto browser reconnect.", stack: ["JSON Token Chunks", "SSE Event Stream", "HTTP/2–3", "Anycast IP", "SMF-28 Fiber"] },
  { id: "chat", label: "Live Chat", app: "WebSockets", port: "443 / TCP", transport: "Upgraded TCP", direction: "Full-Duplex", encryption: "TLS 1.3 (wss://)", why: "Low per-frame overhead lets clients and servers push messages instantly.", stack: ["Chat Frames", "WebSocket RFC6455", "TCP Keep-Alive", "NAT / IP", "Wi-Fi / 5G"] },
  { id: "video", label: "Video Call", app: "WebRTC", port: "UDP Dynamic", transport: "SRTP / ICE / STUN", direction: "P2P Full-Duplex", encryption: "DTLS-SRTP", why: "Drops late frames instead of stalling to keep live calls under 150 ms.", stack: ["Opus / AV1 Media", "SRTP / SCTP", "ICE (STUN/TURN)", "UDP P2P", "Home NAT / 5G"] },
  { id: "shell", label: "Remote Shell", app: "SSH / SFTP", port: "22 / TCP", transport: "TCP Stream", direction: "Interactive Duplex", encryption: "Ed25519 + AEAD", why: "Public-key host pinning + encrypted terminal channels and file transfers.", stack: ["PTY / SFTP", "SSHv2 Channels", "TCP", "IP Routing", "LAN / WAN"] },
  { id: "mail", label: "Email Delivery", app: "SMTP / IMAP", port: "587 / 993", transport: "TCP", direction: "Store & Forward", encryption: "TLS + DKIM/SPF", why: "MX records queue mail across servers reliably even if recipient is offline.", stack: ["MIME Body", "SMTP / IMAP", "TLS 1.3", "DNS MX Lookup", "Global Backbone"] },
]

export function InternetProtocolSelectorLab() {
  const [selectedId, setSelectedId] = React.useState("web")
  const spec = SCENARIOS.find((s) => s.id === selectedId) ?? SCENARIOS[0]

  return (
    <div className="space-y-3 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 shadow-[3px_3px_0_var(--ink-primary)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold uppercase text-[var(--iso-claude-orange-hover)]">
          ⚡ Interactive Lab · Pick a Use Case → Inspect Its Protocol Stack
        </span>
        <span className="rounded-xs border border-[var(--ink-primary)] bg-[#EC8B53] px-2 py-0.5 font-mono text-[10px] font-bold text-[#1A202C]">
          {spec.app} · {spec.port}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              playMechanicalClick()
              setSelectedId(s.id)
            }}
            className={`rounded-sm border px-2.5 py-1 font-mono text-[10px] font-bold cursor-pointer ${
              s.id === selectedId
                ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C] shadow-[1.5px_1.5px_0_var(--ink-primary)]"
                : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-primary)] hover:bg-[var(--tint-sand-orange)]"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-[1.2fr_1fr]">
        <div className="grid grid-cols-2 gap-2">
          {[
            { k: "Transport", v: spec.transport },
            { k: "Direction", v: spec.direction },
            { k: "Encryption", v: spec.encryption },
            { k: "Port", v: spec.port },
          ].map((m) => (
            <div key={m.k} className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2.5 py-1.5">
              <div className="font-mono text-[9.5px] uppercase text-[var(--ink-muted)]">{m.k}</div>
              <div className="font-mono text-xs font-bold text-[var(--ink-primary)]">{m.v}</div>
            </div>
          ))}
          <div className="col-span-2 rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2.5 py-2 text-xs text-[var(--ink-secondary)]">
            <strong className="text-[var(--ink-primary)]">Why it wins:</strong> {spec.why}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          {spec.stack.map((layer, i) => (
            <div
              key={layer}
              className={`rounded-xs border border-[var(--ink-primary)]/40 px-2.5 py-1 text-center font-mono text-[10.5px] font-bold ${
                i === 1 ? "bg-[#EC8B53] text-[#1A202C]" : "bg-[var(--bg-stage)] text-[var(--ink-primary)]"
              }`}
            >
              {layer}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
