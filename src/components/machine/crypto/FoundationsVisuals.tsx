import type { CryptoVisualProps } from "./useCryptoClock"
import {
  AnimatedConduit,
  EntityBox,
  PALETTE,
  PacketPill,
  cubicPoint,
  hexSlice,
  safeFract,
  safeIndex,
} from "./svg-primitives"

/**
 * Page 1 Macro: 9-Entity Cryptographic Pipeline
 * CSPRNG -> Key Vault -> Alice -> SHA-256 & ECDSA -> Untrusted Wire (Eve + Mallory) -> Bob Verifier -> Plaintext
 */
export function FoundationsMacroVisual({ time, attackMode }: CryptoVisualProps) {
  // Single master cycle (0..1) synchronizing ALL packets and entity highlights sequentially!
  const cycle = safeFract(time * 0.15)
  const packetIndex = Math.max(0, Math.floor(time * 0.15))
  const msgHex = hexSlice(packetIndex + 1, 6)
  const digestHex = hexSlice(packetIndex + 41, 8)
  const cipherHex = hexSlice(packetIndex + 97, 8)
  const tamperedHex = attackMode ? "ff" + cipherHex.slice(2) : cipherHex

  // Phase 1 (0.00..0.22): Entropy -> Key Vault
  const entActive = cycle < 0.22
  const entT = Math.min(1, cycle / 0.22)
  const entPt = cubicPoint([106, 108], [106, 118], [106, 130], [106, 140], entT)

  // Phase 2 (0.22..0.46): Alice -> SHA-256 & AEAD+ECDSA
  const sealActive = cycle >= 0.22 && cycle < 0.46
  const sealT = Math.max(0, Math.min(1, (cycle - 0.22) / 0.24))
  const hashPt = cubicPoint([322, 132], [344, 90], [356, 86], [374, 86], sealT)
  const signPt = cubicPoint([322, 184], [344, 222], [356, 224], [374, 224], sealT)

  // Phase 3 (0.46..0.84): Sealed packet crosses Hostile Wire -> Bob
  const wireActive = cycle >= 0.46 && cycle < 0.84
  const wireT = Math.max(0, Math.min(1, (cycle - 0.46) / 0.38))
  const wirePt = cubicPoint([536, 160], [595, 160], [645, 160], [708, 160], wireT)
  const isPastMallory = attackMode && wireT > 0.56
  const bobActive = cycle >= 0.84
  const bobRejected = attackMode && bobActive

  // Eve sniffs copy ONLY after wire packet passes x=592 (wireT > 0.32)
  const eveActive = wireActive && wireT > 0.32
  const eveT = Math.max(0, Math.min(1, (wireT - 0.32) / 0.68))
  const evePt = cubicPoint([592, 152], [592, 138], [592, 124], [592, 110], eveT)

  return (
    <svg
      viewBox="0 0 980 355"
      className="h-auto w-full select-none"
      role="img"
      aria-label="Multi-entity cryptography pipeline showing Alice, CSPRNG, SHA-256, ECDSA, Eve, Mallory, and Bob"
    >
      <defs>
        <pattern id="grid-fnd" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#E2E6EC" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect width="980" height="355" fill={PALETTE.paper} rx={8} />
      <rect width="980" height="355" fill="url(#grid-fnd)" rx={8} />

      {/* Zone Labels */}
      <rect x={16} y={14} width={520} height={326} rx={8} fill={PALETTE.blueTint} opacity={0.35} stroke={PALETTE.blue} strokeDasharray="5 4" />
      <text x={28} y={31} fontSize={9.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.inkSoft}>TRUSTED SENDER ZONE (ALICE)</text>

      <rect x={546} y={14} width={150} height={326} rx={8} fill={PALETTE.redTint} opacity={0.45} stroke={PALETTE.red} strokeDasharray="5 4" />
      <text x={556} y={31} fontSize={9.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.redDeep}>HOSTILE WIRE</text>

      <rect x={706} y={14} width={258} height={326} rx={8} fill={PALETTE.greenTint} opacity={0.42} stroke={PALETTE.green} strokeDasharray="5 4" />
      <text x={718} y={31} fontSize={9.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.greenDeep}>TRUSTED RECEIVER (BOB)</text>

      {/* Conduits */}
      <AnimatedConduit d="M 106 104 L 106 146" time={time} color={PALETTE.orangeDeep} />
      <AnimatedConduit d="M 184 176 L 210 176" time={time} color={PALETTE.orangeDeep} />
      <AnimatedConduit d="M 320 132 C 344 90 356 86 376 86" time={time} color={PALETTE.inkSoft} />
      <AnimatedConduit d="M 320 184 C 344 222 356 224 376 224" time={time} color={PALETTE.inkSoft} />
      <AnimatedConduit d="M 526 86 C 534 86 534 146 536 146" time={time} color={PALETTE.inkSoft} />
      <AnimatedConduit d="M 526 224 C 534 224 534 172 536 172" time={time} color={PALETTE.inkSoft} />
      <AnimatedConduit
        d="M 536 160 L 718 160"
        time={time}
        color={attackMode ? PALETTE.redDeep : PALETTE.orangeDeep}
        speed={36}
        label={attackMode ? "BIT FLIPPED!" : "TLS / AEAD WIRE"}
        labelPos={[654, 186]}
      />
      <AnimatedConduit d="M 592 160 L 592 100" time={time} color={PALETTE.redDeep} speed={22} />
      <AnimatedConduit d="M 642 160 L 642 238" time={time} color={PALETTE.redDeep} speed={attackMode ? 40 : 12} />
      <AnimatedConduit d="M 834 196 L 834 236" time={time} color={bobRejected ? PALETTE.redDeep : PALETTE.greenDeep} />

      {/* Entities */}
      <EntityBox x={28} y={44} w={156} h={60} title="CSPRNG ENTROPY" badge="TRNG" accent={PALETTE.amber}>
        <text x={36} y={77} fontSize={8.5} fontFamily="monospace" fill={PALETTE.inkSoft}>Jitter: 0x{hexSlice(time * 8, 10)}</text>
        <text x={36} y={92} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>256-bit unpredictable seed</text>
      </EntityBox>

      <EntityBox x={28} y={146} w={156} h={74} title="KEY VAULT" badge="HSM" accent={PALETTE.orange}>
        <text x={36} y={179} fontSize={8.5} fontFamily="monospace" fill={PALETTE.inkSoft}>K_sym: 9a4f..e21c</text>
        <text x={36} y={194} fontSize={8.5} fontFamily="monospace" fill={PALETTE.inkSoft}>Priv_A: 0x7b..3f</text>
        <text x={36} y={209} fontSize={8} fontFamily="monospace" fill={PALETTE.orangeDeep}>Zeroized after session</text>
      </EntityBox>

      <EntityBox x={28} y={240} w={278} h={84} title="CIA + AUTH GUARANTEES" badge="4 PILLARS" accent={PALETTE.slate}>
        <text x={36} y={272} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>• Confidentiality → AEAD Ciphertext</text>
        <text x={36} y={286} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>• Integrity       → SHA-256 + MAC Tag</text>
        <text x={36} y={300} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>• Authenticity    → ECDSA Public Verify</text>
        <text x={36} y={314} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>• Non-Repudiation → Only Alice holds Priv_A</text>
      </EntityBox>

      <EntityBox x={210} y={108} w={110} h={104} title="ALICE" badge="SENDER" accent={PALETTE.blue} active={cycle < 0.3}>
        <text x={218} y={141} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>Plaintext M:</text>
        <text x={218} y={155} fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>"Pay $100"</text>
        <text x={218} y={172} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>hex: {msgHex}</text>
        <text x={218} y={196} fontSize={8} fontFamily="monospace" fill={PALETTE.orangeDeep}>Seq #{packetIndex + 101}</text>
      </EntityBox>

      <EntityBox x={368} y={48} w={154} h={76} title="SHA-256 HASH" badge="32B" accent={PALETTE.violet} active={cycle >= 0.1 && cycle < 0.45}>
        <text x={376} y={81} fontSize={8.5} fontFamily="monospace" fill={PALETTE.inkSoft}>H(M) = {digestHex}..</text>
        <text x={376} y={96} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>64 rounds · one-way</text>
        <text x={376} y={110} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Feeds MAC + Signer</text>
      </EntityBox>

      <EntityBox x={368} y={182} w={154} h={84} title="AEAD + ECDSA" badge="SEAL" accent={PALETTE.orange} active={cycle >= 0.2 && cycle < 0.55}>
        <text x={376} y={214} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>C: {cipherHex}..</text>
        <text x={376} y={229} fontSize={8.5} fontFamily="monospace" fill={PALETTE.inkSoft}>Tag: a8f3..19d0</text>
        <text x={376} y={244} fontSize={8.5} fontFamily="monospace" fill={PALETTE.inkSoft}>Sig: (r, s) ECDSA</text>
        <text x={376} y={258} fontSize={8} fontFamily="monospace" fill={PALETTE.orangeDeep}>Sealed envelope</text>
      </EntityBox>

      {/* Adversaries */}
      <EntityBox x={554} y={42} w={134} h={58} title="EVE (SNIFFER)" badge="PASSIVE" accent={PALETTE.amber}>
        <text x={562} y={74} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Sees: {cipherHex}..</text>
        <text x={562} y={88} fontSize={8} fontWeight={700} fontFamily="monospace" fill={PALETTE.inkSoft}>Noise only (no K)</text>
      </EntityBox>

      <EntityBox
        x={554}
        y={238}
        w={134}
        h={86}
        title="MALLORY (MITM)"
        badge={attackMode ? "ACTIVE!" : "IDLE"}
        accent={PALETTE.red}
        danger={attackMode}
        active={attackMode && cycle > 0.42 && cycle < 0.68}
      >
        <text x={562} y={271} fontSize={8} fontFamily="monospace" fill={attackMode ? PALETTE.redDeep : PALETTE.inkSoft}>
          {attackMode ? "XOR bit-flip 0x01!" : "Watching wire..."}
        </text>
        <text x={562} y={286} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>
          {attackMode ? `C'=${tamperedHex}` : "Click 'Mallory MITM'"}
        </text>
        <text x={562} y={302} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>
          {attackMode ? "Cannot forge Tag!" : "to inject tamper"}
        </text>
      </EntityBox>

      {/* Bob Receiver */}
      <EntityBox
        x={718}
        y={96}
        w={234}
        h={100}
        title="BOB VERIFIER & DECRYPT"
        badge={bobRejected ? "REJECT" : "VERIFY"}
        accent={bobRejected ? PALETTE.red : PALETTE.green}
        danger={bobRejected}
        active={cycle > 0.65}
      >
        <text x={726} y={129} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>
          1. MAC Tag Check: {bobRejected ? "✗ MISMATCH!" : "✓ MATCH"}
        </text>
        <text x={726} y={145} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>
          2. ECDSA(Pub_A): {bobRejected ? "✗ INVALID" : "✓ VALID"}
        </text>
        <text x={726} y={161} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>
          3. AEAD Decrypt: {bobRejected ? "ABORTED" : "AES_K⁻¹(C)"}
        </text>
        <text x={726} y={182} fontSize={8} fontFamily="monospace" fill={bobRejected ? PALETTE.redDeep : PALETTE.greenDeep}>
          {bobRejected ? "Packet dropped before plaintext!" : "Zero-trust verification passed"}
        </text>
      </EntityBox>

      <EntityBox
        x={718}
        y={236}
        w={234}
        h={88}
        title="APPLICATION OUTPUT"
        badge={bobRejected ? "DROPPED" : "DELIVERED"}
        accent={bobRejected ? PALETTE.red : PALETTE.green}
        danger={bobRejected}
      >
        <text x={726} y={269} fontSize={10} fontWeight={700} fontFamily="monospace" fill={bobRejected ? PALETTE.redDeep : PALETTE.greenDeep}>
          {bobRejected ? "⚠ FORGERY BLOCKED" : '✓ "Pay $100"'}
        </text>
        <text x={726} y={287} fontSize={8.5} fontFamily="monospace" fill={PALETTE.inkSoft}>
          {bobRejected ? "Tampered bytes never reach app" : `Verified Sender: Alice · #${packetIndex + 101}`}
        </text>
        <text x={726} y={304} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>
          {bobRejected ? "Integrity guarantee enforced" : "Confidentiality + Auth intact"}
        </text>
      </EntityBox>

      {/* Moving animated packets — strictly synchronized with active phase */}
      {entActive && <PacketPill x={entPt[0]} y={entPt[1]} label="256b rand" fill={PALETTE.amber} />}
      {sealActive && <PacketPill x={hashPt[0]} y={hashPt[1]} label="M" fill={PALETTE.blue} />}
      {sealActive && <PacketPill x={signPt[0]} y={signPt[1]} label="H(M)" fill={PALETTE.violet} />}
      {eveActive && <PacketPill x={evePt[0]} y={evePt[1]} label={cipherHex.slice(0, 6)} fill={PALETTE.slate} />}
      {wireActive && (
        <PacketPill
          x={wirePt[0]}
          y={wirePt[1]}
          label={isPastMallory ? `[${tamperedHex.slice(0, 6)}!|Tag]` : `[${cipherHex.slice(0, 6)}|Tag|Sig]`}
          fill={isPastMallory ? PALETTE.red : PALETTE.orange}
          danger={isPastMallory}
        />
      )}
    </svg>
  )
}

/**
 * Page 1 Micro: SHA-256 Avalanche Effect & 64-Round Compression Engine
 */
export function FoundationsMicroVisual({ time }: CryptoVisualProps) {
  const round = safeIndex(time * 7, 64)
  const hashA = "4f8b92c1e03a7d56b12f90e4c83a51d27c0e4a9b6f1238d4a5c7e9012b34f678"
  const hashB = "c91e3a74b8d20f65e41a8c39d72b0f813e5c9a42d1786b0f9c2a4d68e13f5092"

  const nibblesA = hashA.split("")
  const nibblesB = hashB.split("")
  const revealed = Math.min(64, round + 1)

  let diffBits = 0
  for (let i = 0; i < 64; i++) {
    const xor = parseInt(nibblesA[i], 16) ^ parseInt(nibblesB[i], 16)
    diffBits += ((xor >> 3) & 1) + ((xor >> 2) & 1) + ((xor >> 1) & 1) + (xor & 1)
  }

  const regs = ["a", "b", "c", "d", "e", "f", "g", "h"]

  return (
    <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
      {/* Left: 64-Round Compression Pipeline */}
      <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <span className="font-bold">SHA-256 COMPRESSION ROUND</span>
          <span className="rounded-xs border border-[var(--ink-primary)] bg-[var(--iso-claude-orange)] px-2 py-0.5 text-[11px] font-bold">
            ROUND {String(round).padStart(2, "0")} / 63
          </span>
        </div>

        {/* Working registers a..h */}
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {regs.map((r, idx) => {
            const active = idx === round % 8 || idx === (round + 4) % 8
            return (
              <div
                key={r}
                className={`rounded-sm border-[1.5px] border-[var(--ink-primary)] p-1.5 text-center font-mono transition-colors ${
                  active ? "bg-[var(--iso-claude-orange)]" : "bg-[var(--bg-stage)]"
                }`}
              >
                <div className="text-[10px] font-bold uppercase">{r}</div>
                <div className="mt-0.5 text-[10px]">{hexSlice(round * 13 + idx * 7, 4)}</div>
              </div>
            )
          })}
        </div>

        {/* Mixing functions */}
        <div className="mt-3 grid grid-cols-2 gap-2 font-mono text-[11px]">
          <div className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] p-2">
            <span className="text-[10px] text-[var(--ink-muted)]">T₁ = h + Σ₁(e) + Ch(e,f,g) + K[{round}] + W[{round}]</span>
            <div className="mt-1 font-bold text-[var(--iso-claude-orange-hover)]">0x{hexSlice(round * 31 + 5, 8)}</div>
          </div>
          <div className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] p-2">
            <span className="text-[10px] text-[var(--ink-muted)]">T₂ = Σ₀(a) + Maj(a,b,c)</span>
            <div className="mt-1 font-bold text-[var(--ink-primary)]">0x{hexSlice(round * 19 + 11, 8)}</div>
          </div>
        </div>

        {/* Input diff */}
        <div className="mt-3 space-y-1.5 font-mono text-xs">
          <div className="flex items-center justify-between rounded-sm border border-sky-600/60 bg-sky-50 px-2.5 py-1.5 text-sky-950 dark:bg-sky-950/50 dark:text-sky-100">
            <span>Input A: <strong>&quot;Pay $100&quot;</strong></span>
            <span className="text-[11px]">last byte: 0x30 (0011000<strong>0</strong>)</span>
          </div>
          <div className="flex items-center justify-between rounded-sm border border-rose-600/60 bg-rose-50 px-2.5 py-1.5 text-rose-950 dark:bg-rose-950/50 dark:text-rose-100">
            <span>Input B: <strong>&quot;Pay $101&quot;</strong></span>
            <span className="text-[11px] text-rose-700 dark:text-rose-300">last byte: 0x31 (0011000<strong>1</strong>) ← 1 bit!</span>
          </div>
        </div>
      </div>

      {/* Right: 256-Bit Avalanche Diff Heatmap */}
      <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <span className="font-bold">256-BIT AVALANCHE MATRIX</span>
          <span className="font-bold text-[var(--iso-claude-orange-hover)]">
            {diffBits}/256 bits flipped ({((diffBits / 256) * 100).toFixed(1)}%)
          </span>
        </div>
        <div className="grid grid-cols-16 gap-1">
          {nibblesA.map((charA, idx) => {
            const charB = nibblesB[idx]
            const changed = charA !== charB
            const isHead = idx === revealed - 1
            return (
              <div
                key={idx}
                title={`Nibble ${idx}: ${charA} vs ${charB}`}
                className={`flex h-5 items-center justify-center rounded-[2px] border font-mono text-[9px] font-bold transition-colors ${
                  isHead
                    ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]"
                    : changed
                    ? "border-orange-500/70 bg-amber-50 text-orange-700 dark:bg-amber-950/60 dark:text-orange-300"
                    : "border-emerald-600/50 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                }`}
              >
                {charB}
              </div>
            )
          })}
        </div>
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-[var(--ink-secondary)]">
          <span>Orange = mutated nibble · Green = unchanged</span>
          <span>Zero correlation between A & B</span>
        </div>
      </div>
    </div>
  )
}
