import type { CryptoVisualProps } from "./useCryptoClock"
import { AnimatedConduit, PALETTE, PacketPill, cubicPoint, hexSlice, safeFract, safeIndex } from "./svg-primitives"

/** Page 1 §1: 4 Security Pillars — Capsule & Gates 100% Synchronized on Dedicated Non-Overlapping Rail */
export function FoundationsPillarsVisual({ time }: CryptoVisualProps) {
  const t = safeFract(time * 0.22)
  const msgX = 48 + t * (692 - 48)
  const gates = [
    { x: 148, name: "AES-GCM", pillar: "Confidentiality", attack: "Eve Sniffs", result: "Sees Noise", color: PALETTE.blue },
    { x: 300, name: "GHASH TAG", pillar: "Integrity", attack: "Mallory Flips Bit", result: "Tag Rejects", color: PALETTE.orange },
    { x: 452, name: "ECDSA SIG", pillar: "Authenticity", attack: "Spoofed Sender", result: "PubKey Fails", color: PALETTE.violet },
    { x: 604, name: "PRIV LOG", pillar: "Non-Repudiation", attack: "Alice Denies", result: "Math Proof", color: PALETTE.green },
  ]

  // Active gate is determined directly by capsule X position — 100% locked in sync!
  const activeGate = gates.findIndex((g) => Math.abs(msgX - g.x) < 62)

  // Capsule label evolves progressively as it passes each gate!
  const capsuleLabel =
    msgX < 148
      ? "Plaintext M"
      : msgX < 300
      ? "Ciphertext C"
      : msgX < 452
      ? "[C | Tag]"
      : msgX < 604
      ? "[C | Tag | Sig]"
      : "[C | Tag | Sig] ✓"

  return (
    <svg viewBox="0 0 740 218" className="h-auto w-full select-none" role="img" aria-label="Message capsule progressively sealed by four synchronized cryptographic defense gates">
      <rect width="740" height="218" fill={PALETTE.paper} rx={8} />
      <text x={18} y={20} fontSize={9.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>
        HOW FOUR PRIMITIVES SEAL A MESSAGE &amp; DEFLECT FOUR ATTACKS
      </text>

      {/* Main Bus between Gates */}
      <AnimatedConduit d="M 64 114 L 678 114" time={time} color={PALETTE.greenDeep} speed={24} />
      {/* Dedicated Lower Capsule Rail (zero overlap with gate boxes!) */}
      <line x1={48} y1={184} x2={692} y2={184} stroke={PALETTE.inkSoft} strokeWidth={1.2} strokeDasharray="4 4" opacity={0.5} />
      <line x1={msgX} y1={144} x2={msgX} y2={174} stroke={PALETTE.orangeDeep} strokeWidth={1.8} strokeDasharray="3 2" />

      <rect x={14} y={92} width={50} height={44} rx={5} fill={PALETTE.blue} stroke={PALETTE.ink} strokeWidth={1.4} />
      <text x={39} y={111} textAnchor="middle" fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>ALICE</text>
      <text x={39} y={125} textAnchor="middle" fontSize={7.5} fontFamily="monospace" fill={PALETTE.ink}>Msg M</text>

      <rect x={678} y={92} width={50} height={44} rx={5} fill={PALETTE.green} stroke={PALETTE.ink} strokeWidth={1.4} />
      <text x={703} y={111} textAnchor="middle" fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>BOB</text>
      <text x={703} y={125} textAnchor="middle" fontSize={7.5} fontFamily="monospace" fill={PALETTE.greenDeep}>Safe ✓</text>

      {/* 4 Defense Gates + Synchronized Deflected Attacks */}
      {gates.map((g, idx) => {
        const isHit = idx === activeGate
        const isPassed = msgX >= g.x
        return (
          <g key={g.name}>
            <line x1={g.x} y1={54} x2={g.x} y2={84} stroke={PALETTE.redDeep} strokeWidth={isHit ? 2.6 : 1.3} strokeDasharray="3 2" />
            <rect x={g.x - 56} y={30} width={112} height={24} rx={4} fill={isHit ? PALETTE.red : PALETTE.redTint} stroke={PALETTE.redDeep} strokeWidth={isHit ? 1.6 : 1} />
            <text x={g.x} y={45} textAnchor="middle" fontSize={8} fontWeight={700} fontFamily="monospace" fill={PALETTE.redDeep}>
              ⚡ {g.attack}
            </text>

            <rect
              x={g.x - 52}
              y={86}
              width={104}
              height={56}
              rx={6}
              fill={g.color}
              stroke={isHit ? PALETTE.orangeDeep : PALETTE.ink}
              strokeWidth={isHit ? 2.4 : 1.4}
            />
            <text x={g.x} y={104} textAnchor="middle" fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>
              {g.name}
            </text>
            <text x={g.x} y={118} textAnchor="middle" fontSize={7.8} fontFamily="monospace" fill={PALETTE.ink}>
              {g.pillar}
            </text>
            <text x={g.x} y={133} textAnchor="middle" fontSize={7.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.greenDeep}>
              ✓ {g.result}
            </text>

            <text x={g.x} y={158} textAnchor="middle" fontSize={8} fontWeight={isHit ? 700 : 400} fontFamily="monospace" fill={isHit ? PALETTE.orangeDeep : isPassed ? PALETTE.greenDeep : PALETTE.inkSoft}>
              {isHit ? "🛡 BLOCKING!" : isPassed ? "✓ Sealed" : "Ready"}
            </text>
          </g>
        )
      })}

      {/* Synchronized Capsule on Clean Dedicated Lower Rail */}
      <PacketPill x={msgX} y={188} label={capsuleLabel} fill={PALETTE.orange} />
    </svg>
  )
}

/** Page 2 §1: Real Before/After 4×4 Byte Diffusion Diff (1-Bit Flip -> 16/16 Bytes Scrambled) */
export function SymmetricDiffusionVisual({ time }: CryptoVisualProps) {
  const round = safeIndex(time * 0.5, 3) // 0, 1, 2
  const diffCounts = [1, 4, 16]
  const diffCount = diffCounts[round] ?? 1
  const roundLabels = [
    "Round 0 (Input): Only Byte 0 differs by 1 bit (0x41 vs 0x40)",
    "Round 1 (MixColumns): 1 byte spreads across all 4 bytes of Column 0",
    "Round 2 (ShiftRows + MixCols): Full avalanche — all 16/16 bytes differ!",
  ]

  return (
    <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-3.5 font-mono text-xs">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <span className="font-bold">SHANNON DIFFUSION: 1-BIT INPUT FLIP → FULL 128-BIT AVALANCHE</span>
        <span className="rounded-xs border border-[var(--ink-primary)] bg-[#EC8B53] px-2 py-0.5 text-[10px] font-bold text-[#1A202C]">
          ROUND {round} · {diffCount}/16 BYTES CHANGED
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {/* Matrix A */}
        <div className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] p-2.5">
          <div className="mb-1.5 text-[10px] font-bold text-sky-700 dark:text-sky-300">STATE A (Plaintext &quot;A...&quot;, B0 = 0x41)</div>
          <div className="grid grid-cols-4 gap-1">
            {Array.from({ length: 16 }, (_, i) => (
              <div key={i} className="rounded-xs border border-[var(--border-medium)] bg-[var(--bg-surface)] py-1 text-center text-[10px]">
                {round === 0 && i === 0 ? "41" : hexSlice(round * 31 + i * 7 + 1, 2)}
              </div>
            ))}
          </div>
        </div>

        {/* Matrix B (1-bit flipped) */}
        <div className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] p-2.5">
          <div className="mb-1.5 text-[10px] font-bold text-orange-600 dark:text-orange-300">STATE B (1 Bit Flipped, B0 = 0x40) — Orange = Mutated</div>
          <div className="grid grid-cols-4 gap-1">
            {Array.from({ length: 16 }, (_, i) => {
              const changed = (round === 0 && i === 0) || (round === 1 && i % 4 === 0) || round === 2
              const byteVal = changed
                ? round === 0 && i === 0
                  ? "40"
                  : hexSlice(round * 97 + i * 13 + 5, 2)
                : hexSlice(round * 31 + i * 7 + 1, 2)
              return (
                <div
                  key={i}
                  className={`rounded-xs border py-1 text-center text-[10px] font-bold transition-colors ${
                    changed
                      ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]"
                      : "border-[var(--border-medium)] bg-[var(--bg-surface)] text-[var(--ink-muted)]"
                  }`}
                >
                  {byteVal}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <p className="mt-2.5 flex h-[36px] items-center overflow-hidden text-[10.5px] leading-snug text-[var(--ink-secondary)]">
        {roundLabels[round]}
      </p>
    </div>
  )
}

/** Page 3 §1: Consistent Light/Dark Card Comparison — Symmetric Key Explosion vs 3-Step Public-Key Padlock */
export function AsymmetricTrapdoorVisual({ time }: CryptoVisualProps) {
  const step = safeIndex(time * 0.55, 3)
  const padlockSteps = [
    {
      num: "1",
      title: "Bob Publishes Open Padlock",
      badge: "PUBLIC KEY",
      detail: "Bob broadcasts Pub_Bob openly. Everyone (including Eve) may copy it freely.",
    },
    {
      num: "2",
      title: "Alice Locks Message With Pub_Bob",
      badge: "ONE-WAY LOCK",
      detail: "Alice snaps Pub_Bob shut on M. Even with Pub_Bob, Eve CANNOT snap it back open!",
    },
    {
      num: "3",
      title: "Bob Unlocks With Priv_Bob",
      badge: "PRIVATE KEY",
      detail: "Only Bob's secret Priv_Bob (never sent over the wire) unlocks the box to read M.",
    },
  ]

  return (
    <div className="grid gap-3 lg:grid-cols-[1fr_1.45fr] font-mono text-xs">
      {/* Left: Symmetric Scaling Problem */}
      <div className="flex flex-col justify-between rounded-md border-[1.5px] border-rose-600/70 bg-rose-50 p-3.5 text-rose-950 dark:bg-rose-950/50 dark:text-rose-100">
        <div>
          <div className="font-bold text-rose-700 dark:text-rose-300">WHY SYMMETRIC ALONE FAILS AT SCALE</div>
          <p className="mt-1 text-[11px] opacity-90">
            Without public keys, every pair of strangers must meet in secret first: <strong>N(N − 1) / 2</strong> keys.
          </p>
        </div>
        <div className="mt-3 space-y-1.5 text-[11px]">
          {[
            ["5 people", "10 secret keys"],
            ["1,000 users", "499,500 secret keys"],
            ["1,000,000 users", "500 Billion secret keys!"],
          ].map(([u, k]) => (
            <div key={u} className="flex items-center justify-between rounded-xs border border-rose-600/40 bg-[var(--bg-surface)] px-2.5 py-1 text-[var(--ink-primary)]">
              <span>{u}</span>
              <strong className="text-rose-700 dark:text-rose-300">{k}</strong>
            </div>
          ))}
        </div>
      </div>

      {/* Right: 3-Step Public-Key Padlock Solution */}
      <div className="flex flex-col justify-between rounded-md border-[1.5px] border-emerald-600/70 bg-emerald-50 p-3.5 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <strong className="text-emerald-800 dark:text-emerald-300">PUBLIC-KEY PADLOCK: ONLY 1 KEYPAIR PER USER</strong>
          <span className="rounded-xs bg-emerald-600 px-2 py-0.5 text-[9px] font-bold text-white">ZERO SECRET MEETINGS</span>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          {padlockSteps.map((s, idx) => {
            const active = idx === step
            return (
              <div
                key={s.num}
                className={`rounded-sm border-[1.5px] p-2.5 transition-all ${
                  active
                    ? "border-[#EC8B53] bg-[var(--bg-surface)] text-[var(--ink-primary)] ring-2 ring-[#EC8B53]"
                    : "border-emerald-600/40 bg-[var(--bg-surface)]/80 text-[var(--ink-primary)]"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="rounded-xs bg-[#EC8B53] px-1.5 py-0.5 text-[9px] font-bold text-[#1A202C]">
                    STEP {s.num}
                  </span>
                  <span className="text-[8.5px] font-bold opacity-75">{s.badge}</span>
                </div>
                <div className="mt-1.5 text-[10.5px] font-bold leading-snug">{s.title}</div>
                <p className="mt-1 text-[10px] leading-snug text-[var(--ink-secondary)]">{s.detail}</p>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/** Page 4 §1: Single-Admin Silent Rewrite vs Multi-Node Independent Verification & Rogue Rejection */
export function BlockchainConsensusVisual({ time, attackMode }: CryptoVisualProps) {
  const phase = safeIndex(time * 0.5, 3)
  const rogueActive = attackMode || phase === 2
  const peers = [
    { id: "Node 1", role: rogueActive ? "Rogue Edit!" : "Proposer", status: rogueActive ? "FORK ✗" : "Valid ✓", rogue: rogueActive },
    { id: "Node 2", role: "Auditor", status: rogueActive ? "Rejects N1" : "Hash ✓", rogue: false },
    { id: "Node 3", role: "Auditor", status: rogueActive ? "Rejects N1" : "Sig ✓", rogue: false },
    { id: "Node 4", role: "Auditor", status: rogueActive ? "Rejects N1" : "UTXO ✓", rogue: false },
    { id: "Node 5", role: "Auditor", status: rogueActive ? "Rejects N1" : "Synced ✓", rogue: false },
  ]
  return (
    <div className="grid gap-3 lg:grid-cols-[0.9fr_1.35fr] font-mono text-xs">
      <div className="flex flex-col justify-between rounded-md border-[1.5px] border-rose-600/70 bg-rose-50 p-3.5 text-rose-950 dark:bg-rose-950/50 dark:text-rose-100">
        <div className="font-bold text-rose-700 dark:text-rose-300">CENTRALIZED DB (1 ADMIN = SILENT REWRITE)</div>
        <div className="my-2 rounded-xs border border-rose-600/50 bg-[var(--bg-surface)] px-2.5 py-1.5 text-[10.5px] text-rose-700 dark:text-rose-300">
          SQL&gt; UPDATE accounts SET bal = 0 WHERE user = &apos;Alice&apos;;
        </div>
        <p className="text-[10.5px] opacity-90">
          One compromised admin can silently rewrite history—no external peer verifies the ledger.
        </p>
      </div>

      <div className="flex flex-col justify-between rounded-md border-[1.5px] border-emerald-600/70 bg-emerald-50 p-3.5 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100">
        <div className="flex h-6 items-center justify-between gap-2">
          <strong className="truncate text-emerald-800 dark:text-emerald-300">DECENTRALIZED CONSENSUS (5 PEERS)</strong>
          <span className={`shrink-0 whitespace-nowrap rounded-xs px-2 py-0.5 text-[9px] font-bold text-white ${rogueActive ? "bg-rose-600" : "bg-emerald-600"}`}>
            {rogueActive ? "N1 TAMPERED → 4/5 REJECT!" : "5/5 VERIFIED"}
          </span>
        </div>
        <div className="mt-2.5 grid grid-cols-5 gap-1.5">
          {peers.map((p) => (
            <div
              key={p.id}
              className={`rounded-xs border-[1.5px] p-1.5 text-center ${
                p.rogue
                  ? "border-rose-600 bg-rose-600 text-white"
                  : "border-emerald-600/60 bg-[var(--bg-surface)] text-[var(--ink-primary)]"
              }`}
            >
              <div className="text-[10px] font-bold">{p.id}</div>
              <div className="text-[8.5px] opacity-80">{p.role}</div>
              <div className={`mt-0.5 text-[9px] font-bold ${p.rogue ? "text-white" : "text-emerald-700 dark:text-emerald-300"}`}>
                {p.status}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/** Page 5 §1: Animated Split-Channel SVG — Copyable Digital File vs Global UTXO Double-Spend Gate */
export function CurrencyDoubleSpendVisual({ time }: CryptoVisualProps) {
  const t = safeFract(time * 0.35)
  const copyTop = cubicPoint([112, 94], [170, 62], [210, 58], [250, 58], t)
  const copyBot = cubicPoint([112, 122], [170, 152], [210, 156], [250, 156], t)
  const tx1Pt = cubicPoint([488, 94], [545, 62], [585, 58], [625, 58], t)
  const tx2Pt = cubicPoint([488, 122], [520, 146], [534, 156], [548, 156], t)

  return (
    <svg viewBox="0 0 740 205" className="h-auto w-full select-none" role="img" aria-label="Copyable digital file double-spend versus UTXO ledger rejecting duplicate spend">
      <rect width="740" height="205" fill={PALETTE.paper} rx={8} />

      {/* Left: Naive Digital File */}
      <rect x={12} y={12} width={346} height={181} rx={7} fill={PALETTE.redTint} stroke={PALETTE.redDeep} strokeWidth={1.3} />
      <text x={24} y={30} fontSize={9} fontWeight={700} fontFamily="monospace" fill={PALETTE.redDeep}>
        NAIVE DIGITAL FILE: INFINITE COPY (DOUBLE-SPEND!)
      </text>
      <AnimatedConduit d="M 110 94 C 170 62 210 58 254 58" time={time} color={PALETTE.redDeep} />
      <AnimatedConduit d="M 110 122 C 170 152 210 156 254 156" time={time} color={PALETTE.redDeep} />
      <rect x={24} y={84} width={86} height={48} rx={5} fill={PALETTE.surface} stroke={PALETTE.ink} strokeWidth={1.4} />
      <text x={67} y={104} textAnchor="middle" fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>ALICE</text>
      <text x={67} y={119} textAnchor="middle" fontSize={7.8} fontFamily="monospace" fill={PALETTE.redDeep}>Ctrl+C coin</text>

      <rect x={254} y={38} width={92} height={40} rx={5} fill={PALETTE.surface} stroke={PALETTE.redDeep} strokeWidth={1.2} />
      <text x={300} y={55} textAnchor="middle" fontSize={8} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>BOB GETS $10</text>
      <text x={300} y={69} textAnchor="middle" fontSize={7.5} fontFamily="monospace" fill={PALETTE.redDeep}>Duplicate #1</text>

      <rect x={254} y={136} width={92} height={40} rx={5} fill={PALETTE.surface} stroke={PALETTE.redDeep} strokeWidth={1.2} />
      <text x={300} y={153} textAnchor="middle" fontSize={8} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>CAROL GETS $10</text>
      <text x={300} y={167} textAnchor="middle" fontSize={7.5} fontFamily="monospace" fill={PALETTE.redDeep}>Duplicate #2!</text>

      {/* Right: UTXO Ledger Gate */}
      <rect x={372} y={12} width={356} height={181} rx={7} fill={PALETTE.greenTint} stroke={PALETTE.greenDeep} strokeWidth={1.3} />
      <text x={384} y={30} fontSize={9} fontWeight={700} fontFamily="monospace" fill={PALETTE.greenDeep}>
        CRYPTOCURRENCY UTXO LEDGER: SINGLE-SPEND ENFORCED
      </text>
      <AnimatedConduit d="M 486 94 C 545 62 585 58 624 58" time={time} color={PALETTE.greenDeep} />
      <AnimatedConduit d="M 486 122 C 520 146 534 156 554 156" time={time} color={PALETTE.redDeep} />
      <rect x={384} y={84} width={102} height={48} rx={5} fill={PALETTE.amber} stroke={PALETTE.ink} strokeWidth={1.4} />
      <text x={435} y={103} textAnchor="middle" fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>UTXO #481</text>
      <text x={435} y={118} textAnchor="middle" fontSize={7.5} fontFamily="monospace" fill={PALETTE.ink}>1.0 BTC (Once)</text>

      <rect x={624} y={38} width={94} height={40} rx={5} fill={PALETTE.green} stroke={PALETTE.ink} strokeWidth={1.3} />
      <text x={671} y={55} textAnchor="middle" fontSize={8} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>BOB ✓ PAID</text>
      <text x={671} y={69} textAnchor="middle" fontSize={7.5} fontFamily="monospace" fill={PALETTE.greenDeep}>#481 → SPENT</text>

      <rect x={556} y={136} width={162} height={40} rx={5} fill={PALETTE.red} stroke={PALETTE.redDeep} strokeWidth={1.3} />
      <text x={637} y={153} textAnchor="middle" fontSize={8} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>TX2 → CAROL BLOCKED!</text>
      <text x={637} y={167} textAnchor="middle" fontSize={7.5} fontFamily="monospace" fill={PALETTE.redDeep}>✗ Error: UTXO #481 spent</text>

      <PacketPill x={copyTop[0]} y={copyTop[1]} label="coin.pdf" fill={PALETTE.red} danger />
      <PacketPill x={copyBot[0]} y={copyBot[1]} label="coin.pdf" fill={PALETTE.red} danger />
      <PacketPill x={tx1Pt[0]} y={tx1Pt[1]} label="TX1 ✓" fill={PALETTE.green} />
      <PacketPill x={tx2Pt[0]} y={tx2Pt[1]} label="TX2 ✗" fill={PALETTE.red} danger />
    </svg>
  )
}

/** Page 6 §1: 4 Live AI × Cryptography Threat Vectors (Whole Field) */
export function PqcAiVectorsVisual({ time }: CryptoVisualProps) {
  const active = safeIndex(time * 0.85, 4)
  const vectors = [
    { title: "1. AI QEC DECODERS", badge: "ALPHAQUBIT", target: "RSA / ECC / DH", desc: "Neural surface-code decoders stabilize logical qubits faster—pulling Q-Day closer." },
    { title: "2. NEURAL SIDE-CHANNELS", badge: "EM / TIMING", target: "Hardware HSM & IoT", desc: "Deep nets extract private keys from power/EM waveforms with 10× fewer traces." },
    { title: "3. AI CODE VULN AGENTS", badge: "ZERO-DAYS", target: "Legacy C/C++ Crypto", desc: "Automated agents uncover padding oracles, weak RNGs, and nonce reuse bugs at scale." },
    { title: "4. AI HNDL CLASSIFIERS", badge: "ARCHIVE NOW", target: "TLS / VPN Traffic", desc: "Auto-tags long-lived secrets in encrypted fiber streams for future quantum decryption." },
  ]
  return (
    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4 font-mono text-xs">
      {vectors.map((v, idx) => (
        <div
          key={v.title}
          className={`rounded-md border-[1.5px] p-3 transition-all ${
            idx === active
              ? "border-[#EC8B53] bg-[var(--bg-surface)] ring-2 ring-[#EC8B53] shadow-[3px_3px_0_#EC8B53]"
              : "border-[var(--border-medium)] bg-[var(--bg-stage)]"
          }`}
        >
          <div className="text-[10px] font-bold text-[var(--ink-primary)]">{v.title}</div>
          <span className="mt-1 inline-block rounded-xs bg-rose-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
            {v.badge} → {v.target}
          </span>
          <p className="mt-1.5 text-[10px] leading-snug text-[var(--ink-secondary)]">{v.desc}</p>
        </div>
      ))}
    </div>
  )
}

/** Page 6 §5: Field-Wide Cryptographic Survival Matrix (Classical vs Post-Quantum Security Bits) */
export function PqcFieldImpactVisual({ time, attackMode }: CryptoVisualProps) {
  const showPq = attackMode || safeIndex(time * 0.45, 2) === 1
  const items = [
    { name: "RSA-2048 (Example)", classical: 112, pq: 0, note: "Broken by Shor QFT" },
    { name: "ECDSA / X25519 / DH", classical: 128, pq: 0, note: "Broken by Shor QFT" },
    { name: "AES-128-GCM", classical: 128, pq: 64, note: "Weakened by Grover → upgrade to 256" },
    { name: "AES-256 & SHA-256", classical: 256, pq: 128, note: "Quantum-safe (Grover √N)" },
    { name: "ML-KEM-768 / ML-DSA", classical: 192, pq: 192, note: "NIST FIPS 203/204 Lattice Safe" },
  ]
  return (
    <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 font-mono text-xs">
      <div className="mb-3 flex h-7 items-center justify-between gap-2">
        <span className="truncate font-bold">FIELD-WIDE CRYPTOGRAPHIC SURVIVAL</span>
        <span className={`shrink-0 whitespace-nowrap rounded-xs border px-2 py-0.5 text-[10px] font-bold ${showPq ? "border-rose-600 bg-rose-600 text-white" : "border-sky-600 bg-sky-600 text-white"}`}>
          {showPq ? "POST-QUANTUM ERA (Q-DAY)" : "CLASSICAL ERA (TODAY)"}
        </span>
      </div>
      <div className="space-y-2.5">
        {items.map((item) => {
          const bits = showPq ? item.pq : item.classical
          const broken = showPq && item.pq === 0
          return (
            <div key={item.name} className="space-y-1">
              <div className="flex flex-wrap justify-between gap-2 text-[11px]">
                <span className="font-bold">{item.name}</span>
                <span className={broken ? "font-bold text-rose-700 dark:text-rose-300" : "text-[var(--ink-secondary)]"}>
                  {broken ? "0 bits (BROKEN!)" : `${bits}-bit security`} · {item.note}
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-xs border border-[var(--ink-primary)] bg-[var(--bg-stage)]">
                <div
                  className={`h-full transition-all duration-500 ${broken ? "bg-rose-600" : bits >= 128 ? "bg-emerald-500" : "bg-amber-400"}`}
                  style={{ width: `${Math.max(broken ? 2 : 0, (bits / 256) * 100)}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
