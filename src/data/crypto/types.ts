export type CryptoTopicId =
  | "crypto-foundations"
  | "crypto-symmetric"
  | "crypto-asymmetric"
  | "crypto-blockchain"
  | "crypto-cryptocurrency"
  | "crypto-post-quantum"

export type CryptoVisualSlot =
  | "foundations-macro"
  | "foundations-sha256"
  | "foundations-signature"
  | "symmetric-macro"
  | "symmetric-matrix"
  | "symmetric-modes"
  | "asymmetric-macro"
  | "asymmetric-ecc"
  | "asymmetric-rsa"
  | "blockchain-macro"
  | "blockchain-merkle"
  | "blockchain-spv"
  | "currency-macro"
  | "currency-script"
  | "currency-economics"
  | "pqc-macro"
  | "pqc-shor"
  | "pqc-timeline"
  | "pqc-ai-vectors"
  | "pqc-field-impact"
  | "foundations-pillars"
  | "symmetric-diffusion"
  | "asymmetric-trapdoor"
  | "blockchain-consensus"
  | "currency-double-spend"
  | "foundations-kdf"
  | "symmetric-chacha"
  | "asymmetric-tls13"
  | "blockchain-l2"
  | "currency-lightning"
  | "currency-custody-51"
  | "currency-consensus-3d"
  | "currency-defi-amm"
  | "foundations-zkp"
  | "symmetric-envelope"
  | "asymmetric-pki"
  | "blockchain-mev"
  | "pqc-migration"

export interface CryptoEntity {
  id: string
  name: string
  role: string
  detail: string
  badge: string
  tone: "primary" | "accent" | "safe" | "warn" | "neutral"
}

export interface CryptoInteractionStep {
  phase: string
  actor: string
  target: string
  artifact: string
  detail: string
}

export interface CryptoEquation {
  name: string
  latex: string
  meaning: string
}

export interface CryptoThreatCard {
  attack: string
  mechanism: string
  defense: string
}

export interface WikiCrossLink {
  targetId: CryptoTopicId
  label: string
  reason: string
}

export interface WikiCallout {
  kind: "origin" | "why" | "detail" | "warning"
  title: string
  body: string
}

export interface WikiComparisonTable {
  caption: string
  headers: string[]
  rows: string[][]
}

export interface WikiSection {
  id: string
  number: string
  title: string
  lead: string
  paragraphs: string[]
  visualSlot?: CryptoVisualSlot
  visualCaption?: string
  equation?: CryptoEquation
  callout?: WikiCallout
  table?: WikiComparisonTable
  links?: WikiCrossLink[]
}

export interface WikiInfoboxRow {
  label: string
  value: string
}

export interface CryptoLesson {
  id: CryptoTopicId
  name: string
  shortName: string
  family: string
  tagline: string
  summary: string
  attackLabel: string
  attackDescription: string
  infobox: WikiInfoboxRow[]
  keyMetrics: { label: string; value: string; note: string }[]
  sections: WikiSection[]
  entities: CryptoEntity[]
  interactions: CryptoInteractionStep[]
  equations: CryptoEquation[]
  threats: CryptoThreatCard[]
  seeAlso: WikiCrossLink[]
  realWorldUses: string[]
}
