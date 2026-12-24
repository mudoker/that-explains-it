export type InternetTopicId =
  | "internet-overview"
  | "internet-dns-bgp"
  | "internet-connections"
  | "internet-http-edge"
  | "internet-protocols"

export type InternetVisualSlot =
  | "overview-packet-switching-3d"
  | "overview-macro-3d"
  | "overview-pdu-layers"
  | "overview-fiber-rtt-3d"
  | "dns-hierarchy-3d"
  | "bgp-anycast-3d"
  | "dns-rpki-shield-3d"
  | "conn-handshake-3d"
  | "conn-ladder-2d"
  | "conn-congestion-3d"
  | "conn-migration-3d"
  | "http-tls-3d"
  | "http-inspector-2d"
  | "http-edge-origin-3d"
  | "http-lb-3d"
  | "protocols-bootstrap-3d"
  | "protocols-api-3d"
  | "protocols-realtime-3d"
  | "overview-postcards-2d"
  | "dns-nat-table-2d"
  | "conn-hol-bbr-2d"
  | "http-cors-stream-2d"
  | "protocols-mail-ssh-2d"

export interface InternetEntity {
  id: string
  name: string
  role: string
  detail: string
  badge: string
  tone: "primary" | "accent" | "safe" | "warn" | "neutral"
}

export interface InternetInteractionStep {
  phase: string
  actor: string
  target: string
  artifact: string
  detail: string
}

export interface InternetEquation {
  name: string
  latex: string
  meaning: string
}

export interface InternetThreatCard {
  attack: string
  mechanism: string
  defense: string
}

export interface InternetCrossLink {
  targetId: InternetTopicId | "crypto-asymmetric" | "agent-mcp-tools"
  label: string
  reason: string
}

export interface InternetCallout {
  kind: "origin" | "why" | "detail" | "warning"
  title: string
  body: string
}

export interface InternetComparisonTable {
  caption: string
  headers: string[]
  rows: string[][]
}

export interface InternetWikiSection {
  id: string
  number: string
  title: string
  lead: string
  paragraphs: string[]
  visualSlot?: InternetVisualSlot
  visualCaption?: string
  equation?: InternetEquation
  callout?: InternetCallout
  table?: InternetComparisonTable
  links?: InternetCrossLink[]
}

export interface InternetInfoboxRow {
  label: string
  value: string
}

export interface InternetLesson {
  id: InternetTopicId
  name: string
  shortName: string
  family: string
  tagline: string
  summary: string
  attackLabel: string
  attackDescription: string
  infobox: InternetInfoboxRow[]
  keyMetrics: { label: string; value: string; note: string }[]
  sections: InternetWikiSection[]
  entities: InternetEntity[]
  interactions: InternetInteractionStep[]
  equations: InternetEquation[]
  threats: InternetThreatCard[]
  seeAlso: InternetCrossLink[]
  realWorldUses: string[]
}
