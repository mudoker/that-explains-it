import * as React from "react"
import type { CryptoTopicId } from "@/data/crypto/types"

interface Pioneer {
  name: string
  years: string
  contribution: string
  initials: string
  imageUrl?: string
}

const PIONEERS_BY_TOPIC: Record<CryptoTopicId, Pioneer[]> = {
  "crypto-foundations": [
    {
      name: "Claude Shannon",
      years: "1916–2001",
      contribution: "Father of Information Theory; proved Perfect Secrecy & defined Confusion/Diffusion (1949).",
      initials: "CS",
      imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/ClaudeShannon_MFO3807.jpg?width=180",
    },
    {
      name: "Auguste Kerckhoffs",
      years: "1835–1903",
      contribution: "Formulated Kerckhoffs's Principle (1883): security must depend solely on key secrecy, never algorithm secrecy.",
      initials: "AK",
      imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Auguste_Kerckhoffs.jpg?width=180",
    },
    {
      name: "Ralph Merkle",
      years: "1952–",
      contribution: "Co-invented Merkle–Damgård hash constructions (basis of SHA-256) and cryptographic hash trees.",
      initials: "RM",
      imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Ralph_Merkle.png?width=180",
    },
  ],
  "crypto-symmetric": [
    {
      name: "Joan Daemen",
      years: "1965–",
      contribution: "Co-designer of Rijndael (AES, FIPS 197) and Keccak (SHA-3) sponge cryptography.",
      initials: "JD",
      imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Joan_Daemen.jpg?width=180",
    },
    {
      name: "Vincent Rijmen",
      years: "1970–",
      contribution: "Co-designer of Rijndael (AES); pioneered wide-trail GF(2⁸) diffusion analysis.",
      initials: "VR",
      imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Vincent_Rijmen.jpg?width=180",
    },
    {
      name: "Daniel J. Bernstein",
      years: "1971–",
      contribution: "Designed ChaCha20, Poly1305, and Curve25519—bringing constant-time ARX ciphers to mobile & TLS.",
      initials: "DJB",
      imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Daniel_J._Bernstein_2012.jpg?width=180",
    },
  ],
  "crypto-asymmetric": [
    {
      name: "Whitfield Diffie",
      years: "1944–",
      contribution: "Co-invented Public-Key Cryptography & Diffie-Hellman key exchange (1976); 2015 Turing Award.",
      initials: "WD",
      imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Whitfield_Diffie_Royal_Society_(cropped).jpg?width=180",
    },
    {
      name: "Martin Hellman",
      years: "1945–",
      contribution: "Co-invented Diffie-Hellman key exchange (1976), proving strangers can agree on secrets in public.",
      initials: "MH",
      imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Martin-Hellman.jpg?width=180",
    },
    {
      name: "Adi Shamir",
      years: "1952–",
      contribution: "Co-inventor of RSA (1977) and Shamir's Secret Sharing; 2002 Turing Award laureate.",
      initials: "AS",
      imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Adi_Shamir_at_TU_Darmstadt_(2013).jpg?width=180",
    },
  ],
  "crypto-blockchain": [
    {
      name: "Ralph Merkle",
      years: "1952–",
      contribution: "Invented binary Merkle Hash Trees (1979), enabling O(log₂ N) SPV light-client inclusion proofs.",
      initials: "RM",
      imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Ralph_Merkle.png?width=180",
    },
    {
      name: "Stuart Haber & W. Scott Stornetta",
      years: "1991",
      contribution: "Published the first cryptographically hash-chained block timestamping architecture (cited 3× in Bitcoin).",
      initials: "HS",
    },
    {
      name: "Satoshi Nakamoto",
      years: "2008",
      contribution: "Combined hash chains, Merkle trees, and Proof-of-Work consensus into permissionless Nakamoto consensus.",
      initials: "SN",
    },
  ],
  "crypto-cryptocurrency": [
    {
      name: "Satoshi Nakamoto",
      years: "2008–2010",
      contribution: "Authored the Bitcoin whitepaper (2008), mined the Genesis Block (Jan 3, 2009), and designed UTXO + PoW.",
      initials: "SN",
    },
    {
      name: "Vitalik Buterin",
      years: "1994–",
      contribution: "Co-founded Ethereum (2015), pioneering programmable smart-contract state machines & Proof-of-Stake.",
      initials: "VB",
      imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Vitalik_Buterin_TechCrunch_London_2015_(cropped).jpg?width=180",
    },
    {
      name: "David Chaum",
      years: "1955–",
      contribution: "Invented blind signatures and DigiCash (1989), laying the intellectual foundation for digital cash.",
      initials: "DC",
      imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/David_Chaum.jpg?width=180",
    },
  ],
  "crypto-post-quantum": [
    {
      name: "Peter Shor",
      years: "1959–",
      contribution: "Invented Shor's Quantum Factoring Algorithm (1994) and early Quantum Error Correction codes.",
      initials: "PS",
      imageUrl: "https://commons.wikimedia.org/wiki/Special:FilePath/Peter_Shor_2017_Dirac_Medal_Ceremony.png?width=180",
    },
    {
      name: "Oded Regev",
      years: "1978–",
      contribution: "Introduced the Learning With Errors (LWE) lattice problem (2005), foundation of NIST ML-KEM & ML-DSA.",
      initials: "OR",
    },
    {
      name: "Lov Grover",
      years: "1961–",
      contribution: "Invented Grover's Quantum Search Algorithm (1996), proving AES-256 retains 128-bit post-quantum security.",
      initials: "LG",
    },
  ],
}

function PioneerCard({ pioneer }: { pioneer: Pioneer }) {
  const [imgFailed, setImgFailed] = React.useState(false)
  const showImage = Boolean(pioneer.imageUrl) && !imgFailed

  return (
    <div className="flex items-start gap-3 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-3 shadow-[2px_2px_0_var(--ink-primary)]">
      <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--tint-sand-orange)] font-mono text-sm font-bold text-[var(--iso-claude-orange-hover)]">
        {showImage ? (
          <img
            src={pioneer.imageUrl}
            alt={pioneer.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="size-full object-cover grayscale contrast-110"
          />
        ) : (
          <span>{pioneer.initials}</span>
        )}
      </div>
      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-1.5">
          <span className="font-mono text-xs font-bold text-[var(--ink-primary)]">{pioneer.name}</span>
          <span className="font-mono text-[10px] text-[var(--ink-muted)]">({pioneer.years})</span>
        </div>
        <p className="mt-1 text-xs leading-snug text-[var(--ink-secondary)]">{pioneer.contribution}</p>
      </div>
    </div>
  )
}

export function PioneerGallery({ topicId }: { topicId: CryptoTopicId }) {
  const pioneers = PIONEERS_BY_TOPIC[topicId] ?? []
  if (pioneers.length === 0) return null

  return (
    <div className="my-4 space-y-2">
      <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
        Historical Pioneers &amp; Key Authors
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {pioneers.map((p) => (
          <PioneerCard key={p.name} pioneer={p} />
        ))}
      </div>
    </div>
  )
}
