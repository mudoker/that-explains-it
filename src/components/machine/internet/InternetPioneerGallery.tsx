import * as React from "react"
import type { InternetTopicId } from "@/data/internet/types"

interface Pioneer {
  name: string
  years: string
  contribution: string
  initials: string
  imageUrl?: string
}

const INTERNET_PIONEERS: Record<InternetTopicId, Pioneer[]> = {
  "internet-overview": [
    {
      name: "Vint Cerf",
      years: "1943–",
      contribution: "Co-designer of TCP/IP; foundational architect of the interconnected Internet.",
      initials: "VC",
      imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Vint_Cerf_2010.jpg?width=180",
    },
    {
      name: "Bob Kahn",
      years: "1938–",
      contribution: "Co-invented TCP/IP and pioneered open-architecture packet-switched networking.",
      initials: "BK",
      imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Bob_Kahn.jpg?width=180",
    },
    {
      name: "Paul Baran",
      years: "1926–2011",
      contribution: "Invented distributed packet switching for resilient communication networks (1964).",
      initials: "PB",
    },
  ],
  "internet-dns-bgp": [
    {
      name: "Paul Mockapetris",
      years: "1948–",
      contribution: "Invented the Domain Name System (DNS) replacing flat HOSTS.TXT tables (1983).",
      initials: "PM",
    },
    {
      name: "Jon Postel",
      years: "1943–1998",
      contribution: "Longtime RFC Editor and architect of IANA, DNS root hierarchy, and IP registries.",
      initials: "JP",
      imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Jon_Postel.jpg?width=180",
    },
    {
      name: "Yakov Rekhter",
      years: "1957–",
      contribution: "Co-author of BGP-4, the routing protocol binding all global autonomous systems.",
      initials: "YR",
    },
  ],
  "internet-connections": [
    {
      name: "Van Jacobson",
      years: "1950–",
      contribution: "Invented TCP congestion avoidance & AIMD control, rescuing the Internet from collapse (1988).",
      initials: "VJ",
    },
    {
      name: "Radia Perlman",
      years: "1951–",
      contribution: "Invented Spanning Tree Protocol (STP) and pioneered resilient link-state routing.",
      initials: "RP",
      imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Radia_Perlman_2009.jpg?width=180",
    },
    {
      name: "Jana Iyengar",
      years: "1977–",
      contribution: "Co-editor of RFC 9000 (QUIC), eliminating Head-of-Line blocking for HTTP/3.",
      initials: "JI",
    },
  ],
  "internet-http-edge": [
    {
      name: "Tim Berners-Lee",
      years: "1955–",
      contribution: "Invented the World Wide Web, HTTP, HTML, and URLs at CERN (1989–1991).",
      initials: "TBL",
      imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Sir_Tim_Berners-Lee_(cropped).jpg?width=180",
    },
    {
      name: "Roy Fielding",
      years: "1965–",
      contribution: "Co-authored HTTP/1.1 and defined the REST architectural style for web APIs.",
      initials: "RF",
    },
    {
      name: "Eric Rescorla",
      years: "1970–",
      contribution: "Principal author of TLS 1.3 (RFC 8446), bringing 1-RTT encryption to HTTPS.",
      initials: "ER",
    },
  ],
  "internet-protocols": [
    {
      name: "Ralph Droms",
      years: "1957–",
      contribution: "Primary author of DHCP (RFC 2131), automating IPv4/IPv6 network configuration.",
      initials: "RD",
    },
    {
      name: "Tatu Ylönen",
      years: "1968–",
      contribution: "Created SSH (1995) after a password-sniffing incident, replacing cleartext Telnet.",
      initials: "TY",
    },
    {
      name: "Ian Hickson",
      years: "1978–",
      contribution: "Principal editor of WebSockets, Server-Sent Events, and core HTML5 APIs.",
      initials: "IH",
    },
  ],
}

export function InternetPioneerGallery({ topicId }: { topicId: InternetTopicId }) {
  const [failed, setFailed] = React.useState<Record<string, boolean>>({})
  const list = INTERNET_PIONEERS[topicId]

  return (
    <div className="my-4 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)] p-3.5">
      <div className="mb-2.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
        Historical Pioneers &amp; Protocol Architects
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {list.map((p) => (
          <div key={p.name} className="flex items-start gap-2.5 rounded-sm border border-[var(--border-medium)] bg-[var(--bg-surface)] p-2.5">
            {p.imageUrl && !failed[p.name] ? (
              <img
                src={p.imageUrl}
                alt={p.name}
                loading="lazy"
                onError={() => setFailed((prev) => ({ ...prev, [p.name]: true }))}
                className="size-11 shrink-0 rounded-sm border border-[var(--ink-primary)] object-cover"
              />
            ) : (
              <div className="flex size-11 shrink-0 items-center justify-center rounded-sm border border-[var(--ink-primary)] bg-[#EC8B53] font-mono text-xs font-bold text-[#1A202C]">
                {p.initials}
              </div>
            )}
            <div className="min-w-0">
              <div className="truncate font-display text-xs font-bold text-[var(--ink-primary)]">{p.name}</div>
              <div className="font-mono text-[9.5px] text-[var(--iso-claude-orange-hover)]">{p.years}</div>
              <p className="mt-0.5 text-[10.5px] leading-snug text-[var(--ink-secondary)]">{p.contribution}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
