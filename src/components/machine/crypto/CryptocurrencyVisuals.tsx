import type { CryptoVisualProps } from "./useCryptoClock"
import {
  AnimatedConduit,
  EntityBox,
  PALETTE,
  PacketPill,
  cubicPoint,
  safeFract,
  safeIndex,
} from "./svg-primitives"

/**
 * Page 5 Macro: 11-Entity Cryptocurrency Payment, UTXO, Mempool, PoW/PoS Consensus & Settlement
 */
export function CryptocurrencyMacroVisual({ time, attackMode }: CryptoVisualProps) {
  // Single synchronized 3-stage cycle: 0..0.40 Broadcast TX + Change -> 0.40..0.72 Consensus -> 0.72..1.00 Settle
  const cycle = safeFract(time * 0.16)
  const txPhase = cycle < 0.40
  const settlePhase = cycle >= 0.72
  const txT = Math.min(1, cycle / 0.40)
  const settleT = Math.max(0, Math.min(1, (cycle - 0.72) / 0.28))

  const txPt = cubicPoint([406, 152], [440, 152], [468, 152], [494, 152], txT)
  const changePt = cubicPoint([378, 242], [320, 272], [230, 272], [176, 250], txT)
  const doubleSpendPt = cubicPoint([416, 304], [452, 274], [482, 242], [504, 212], txT)
  const settlePt = cubicPoint([804, 152], [814, 152], [822, 152], [830, 152], settleT)

  return (
    <svg
      viewBox="0 0 980 375"
      className="h-auto w-full select-none"
      role="img"
      aria-label="End-to-end cryptocurrency transaction lifecycle with HD wallet, UTXO inputs and outputs, fee market, PoW and PoS consensus, and double-spend defense"
    >
      <defs>
        <pattern id="grid-cc" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#E2E6EC" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect width="980" height="375" fill={PALETTE.paper} rx={8} />
      <rect width="980" height="375" fill="url(#grid-cc)" rx={8} />

      {/* Conduits */}
      <AnimatedConduit d="M 168 92 L 204 128" time={time} color={PALETTE.orangeDeep} />
      <AnimatedConduit d="M 168 214 L 204 184" time={time} color={PALETTE.inkSoft} />
      <AnimatedConduit
        d="M 396 152 L 504 152"
        time={time}
        color={PALETTE.orangeDeep}
        speed={34}
        label="Signed TX + Fee"
        labelPos={[450, 126]}
      />
      <AnimatedConduit d="M 378 242 C 320 272 230 272 176 250" time={time} color={PALETTE.greenDeep} label="0.3498 Change" labelPos={[280, 252]} />
      <AnimatedConduit d="M 628 152 L 664 152" time={time} color={PALETTE.orangeDeep} />
      <AnimatedConduit d="M 796 152 L 838 152" time={time} color={PALETTE.greenDeep} />
      <AnimatedConduit d="M 730 236 L 730 272" time={time} color={PALETTE.amber} />
      {attackMode && (
        <AnimatedConduit
          d="M 412 316 C 460 280 486 242 516 204"
          time={time}
          color={PALETTE.redDeep}
          speed={42}
          label="CONFLICT TX!"
          labelPos={[468, 288]}
        />
      )}

      {/* Left: Alice HD Wallet + UTXO Vault */}
      <EntityBox x={18} y={34} w={150} h={104} title="ALICE HD WALLET" badge="BIP-39" accent={PALETTE.blue}>
        <text x={26} y={66} fontSize={8} fontFamily="monospace" fill={PALETTE.ink}>Holds KEYS, not coins!</text>
        <text x={26} y={82} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Priv: m/84'/0'/0'/0/0</text>
        <text x={26} y={98} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Addr: bc1q9x..7k</text>
        <text x={26} y={118} fontSize={8} fontFamily="monospace" fill={PALETTE.orangeDeep}>Signs with ECDSA</text>
      </EntityBox>

      <EntityBox x={18} y={162} w={150} h={108} title="UTXO VAULT" badge="UNSPENT" accent={PALETTE.amber}>
        <text x={26} y={194} fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>UTXO #481: 1.00 BTC</text>
        <text x={26} y={210} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Locked to Alice's PubH</text>
        <text x={26} y={228} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Must be spent whole</text>
        <text x={26} y={248} fontSize={8} fontFamily="monospace" fill={PALETTE.greenDeep}>+0.3498 change returns</text>
      </EntityBox>

      {/* TX Builder & Signer */}
      <EntityBox x={204} y={56} w={192} h={184} title="TX BUILDER & SIGNER" badge="ΣIN=ΣOUT+FEE" accent={PALETTE.orange} active={cycle < 0.35}>
        <rect x={212} y={84} width={176} height={32} rx={4} fill={PALETTE.amberTint} stroke={PALETTE.ink} strokeWidth={1} />
        <text x={220} y={98} fontSize={8} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>INPUT: UTXO #481 (1.00)</text>
        <text x={220} y={110} fontSize={7.5} fontFamily="monospace" fill={PALETTE.inkSoft}>Unlock: Sig(Priv_A) + Pub_A</text>

        <rect x={212} y={124} width={176} height={64} rx={4} fill={PALETTE.greenTint} stroke={PALETTE.ink} strokeWidth={1} />
        <text x={220} y={138} fontSize={8} fontWeight={700} fontFamily="monospace" fill={PALETTE.greenDeep}>OUT 0 → Bob:   0.6500 BTC</text>
        <text x={220} y={153} fontSize={8} fontFamily="monospace" fill={PALETTE.ink}>OUT 1 → Alice: 0.3498 BTC</text>
        <text x={220} y={168} fontSize={8} fontWeight={700} fontFamily="monospace" fill={PALETTE.orangeDeep}>FEE  → Miner:  0.0002 BTC</text>
        <text x={220} y={181} fontSize={7.5} fontFamily="monospace" fill={PALETTE.inkSoft}>1.00 = 0.65 + 0.3498 + 0.0002</text>

        <text x={212} y={214} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>TXID: 8f9c2e..1a04</text>
        <text x={212} y={228} fontSize={8} fontFamily="monospace" fill={PALETTE.orangeDeep}>Broadcast to P2P Mempool</text>
      </EntityBox>

      {/* Mempool Fee Market */}
      <EntityBox
        x={504}
        y={68}
        w={124}
        h={168}
        title="FEE MARKET"
        badge={attackMode ? "CONFLICT!" : "MEMPOOL"}
        accent={attackMode ? PALETTE.red : PALETTE.violet}
        danger={attackMode}
        active={cycle >= 0.3 && cycle < 0.7}
      >
        <text x={512} y={100} fontSize={8} fontFamily="monospace" fill={PALETTE.ink}>1. Verify ECDSA</text>
        <text x={512} y={115} fontSize={8} fontFamily="monospace" fill={PALETTE.ink}>2. Check UTXO #481</text>
        <text x={512} y={130} fontSize={8} fontWeight={700} fontFamily="monospace" fill={attackMode ? PALETTE.redDeep : PALETTE.greenDeep}>
          {attackMode ? "✗ ALREADY SPENT!" : "✓ Unspent & Valid"}
        </text>
        <rect x={512} y={144} width={108} height={36} rx={4} fill={PALETTE.surface} stroke={PALETTE.ink} strokeWidth={1} />
        <text x={518} y={159} fontSize={8} fontWeight={700} fontFamily="monospace" fill={PALETTE.orangeDeep}>Bid: 38 sat/vB</text>
        <text x={518} y={172} fontSize={7.5} fontFamily="monospace" fill={PALETTE.inkSoft}>Next-block priority</text>
        <text x={512} y={206} fontSize={7.8} fontFamily="monospace" fill={attackMode ? PALETTE.redDeep : PALETTE.inkSoft}>
          {attackMode ? "Double-spend dropped!" : "Selected by producer"}
        </text>
      </EntityBox>

      {/* PoW Miner / PoS Validator Consensus */}
      <EntityBox x={664} y={68} w={132} h={168} title="CONSENSUS" badge="PoW / PoS" accent={PALETTE.orange} active={cycle > 0.65}>
        <text x={672} y={100} fontSize={8} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>PoW (Bitcoin):</text>
        <text x={672} y={114} fontSize={7.8} fontFamily="monospace" fill={PALETTE.inkSoft}>ASIC grinds nonce</text>
        <text x={672} y={128} fontSize={7.8} fontFamily="monospace" fill={PALETTE.inkSoft}>H(Hdr) &lt; Target</text>
        <line x1={672} y1={140} x2={786} y2={140} stroke={PALETTE.inkSoft} strokeDasharray="3 2" />
        <text x={672} y={156} fontSize={8} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>PoS (Ethereum):</text>
        <text x={672} y={170} fontSize={7.8} fontFamily="monospace" fill={PALETTE.inkSoft}>32 ETH staked</text>
        <text x={672} y={184} fontSize={7.8} fontFamily="monospace" fill={PALETTE.inkSoft}>66% attestations</text>
        <text x={672} y={204} fontSize={7.8} fontWeight={700} fontFamily="monospace" fill={PALETTE.greenDeep}>Block #890,112 ✓</text>
      </EntityBox>

      {/* Coinbase Reward */}
      <EntityBox x={642} y={272} w={178} h={84} title="COINBASE ISSUANCE" badge="3.125 BTC" accent={PALETTE.amber}>
        <text x={650} y={304} fontSize={8} fontFamily="monospace" fill={PALETTE.ink}>New Subsidy: 3.125 BTC</text>
        <text x={650} y={320} fontSize={8} fontFamily="monospace" fill={PALETTE.ink}>+ All TX Fees: 0.42 BTC</text>
        <text x={650} y={338} fontSize={7.8} fontFamily="monospace" fill={PALETTE.orangeDeep}>Halves every 210,000 blks</text>
      </EntityBox>

      {/* Bob's Wallet */}
      <EntityBox x={838} y={84} w={126} h={136} title="BOB WALLET" badge="SETTLED" accent={PALETTE.green}>
        <text x={846} y={118} fontSize={9} fontWeight={700} fontFamily="monospace" fill={PALETTE.greenDeep}>+0.6500 BTC</text>
        <text x={846} y={136} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>New UTXO #912</text>
        <text x={846} y={152} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>6 confirmations</text>
        <text x={846} y={176} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>No bank or</text>
        <text x={846} y={190} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>intermediary!</text>
      </EntityBox>

      {/* Double-Spend Attacker */}
      <EntityBox
        x={234}
        y={294}
        w={178}
        h={64}
        title="DOUBLE-SPEND ATTACK"
        badge={attackMode ? "REJECTED" : "STANDBY"}
        accent={PALETTE.red}
        danger={attackMode}
      >
        <text x={242} y={326} fontSize={8} fontFamily="monospace" fill={attackMode ? PALETTE.redDeep : PALETTE.inkSoft}>
          {attackMode ? "Re-sends UTXO #481 → Eve" : "Click 'Double-Spend' to test"}
        </text>
        <text x={242} y={341} fontSize={7.8} fontFamily="monospace" fill={PALETTE.inkSoft}>
          {attackMode ? "✗ UTXO set enforces 1 spend" : "Global UTXO uniqueness guard"}
        </text>
      </EntityBox>

      {/* Moving Packets — strictly synchronized with cycle */}
      {txPhase && <PacketPill x={txPt[0]} y={txPt[1]} label="0.65 BTC" fill={PALETTE.orange} />}
      {txPhase && <PacketPill x={changePt[0]} y={changePt[1]} label="0.3498" fill={PALETTE.green} />}
      {txPhase && attackMode && <PacketPill x={doubleSpendPt[0]} y={doubleSpendPt[1]} label="DUP #481!" fill={PALETTE.red} danger />}
      {settlePhase && <PacketPill x={settlePt[0]} y={settlePt[1]} label="UTXO ✓" fill={PALETTE.green} />}
    </svg>
  )
}

const SCRIPT_STEPS = [
  { op: "PUSH <Sig_Alice>", stack: ["Sig_Alice"], note: "Unlocking script pushes Alice's ECDSA signature onto the stack." },
  { op: "PUSH <PubKey_A>", stack: ["PubKey_A", "Sig_Alice"], note: "Unlocking script pushes Alice's compressed 33-byte public key." },
  { op: "OP_DUP", stack: ["PubKey_A", "PubKey_A", "Sig_Alice"], note: "Locking script duplicates the top item (PubKey_A) so one copy can be hashed." },
  { op: "OP_HASH160", stack: ["Hash160(Pub_A)", "PubKey_A", "Sig_Alice"], note: "Hashes top PubKey with SHA-256 then RIPEMD-160 to produce 20-byte address hash." },
  { op: "OP_EQUALVERIFY", stack: ["PubKey_A", "Sig_Alice"], note: "Compares Hash160(Pub_A) against UTXO's locked PubKeyHash → MATCH! Pops both." },
  { op: "OP_CHECKSIG", stack: ["TRUE (0x01) ✓"], note: "Verifies Sig_Alice against PubKey_A & TX digest → TRUE! Coin unlocked." },
] as const

/**
 * Page 5 Micro: Bitcoin P2PKH Script Stack Machine & BIP-39/32 HD Wallet Tree
 */
export function CryptocurrencyMicroVisual({ time }: CryptoVisualProps) {
  const stepIdx = safeIndex(time * 0.6, SCRIPT_STEPS.length)
  const current = SCRIPT_STEPS[stepIdx] ?? SCRIPT_STEPS[0]

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Left: Live UTXO Script Stack Machine (strictly fixed heights — zero layout shift) */}
      <div className="flex flex-col justify-between rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 font-mono">
        <div className="mb-3 flex h-7 items-center justify-between gap-2 text-xs">
          <span className="truncate font-bold">UTXO SCRIPT STACK</span>
          <span className="shrink-0 whitespace-nowrap rounded-xs border border-[var(--ink-primary)] bg-[#EC8B53] px-2 py-0.5 text-[10px] font-bold text-[#1A202C]">
            OP {stepIdx + 1}/{SCRIPT_STEPS.length}: {current.op}
          </span>
        </div>

        <div className="grid grid-cols-[1.1fr_1fr] gap-3">
          {/* Opcode Tape */}
          <div className="space-y-1">
            {SCRIPT_STEPS.map((s, idx) => (
              <div
                key={s.op}
                className={`truncate rounded-xs border px-2 py-1 text-[10px] ${
                  idx === stepIdx
                    ? "border-[var(--ink-primary)] bg-[#EC8B53] font-bold text-[#1A202C]"
                    : idx < stepIdx
                    ? "border-emerald-600/60 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/55 dark:text-emerald-200"
                    : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-muted)]"
                }`}
              >
                {idx + 1}. {s.op}
              </div>
            ))}
          </div>

          {/* Live Stack Visualization (strictly fixed height) */}
          <div className="flex h-[172px] flex-col justify-end overflow-hidden rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)] p-2.5">
            <div className="mb-auto text-[9px] uppercase text-[var(--ink-muted)]">EXECUTION STACK (TOP ↑)</div>
            <div className="space-y-1.5">
              {current.stack.map((item, i) => (
                <div
                  key={`${item}-${i}`}
                  className={`truncate rounded-xs border-[1.5px] border-[var(--ink-primary)] px-2 py-1.5 text-center text-[11px] font-bold shadow-[1px_1px_0_var(--ink-primary)] ${
                    item.includes("TRUE")
                      ? "bg-emerald-600 text-white"
                      : i === 0
                      ? "bg-[#EC8B53] text-[#1A202C]"
                      : "bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                  }`}
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-3 flex h-[60px] items-center overflow-hidden rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2.5 py-1.5 text-[11px] leading-snug text-[var(--ink-secondary)]">
          {current.note}
        </p>
      </div>

      {/* Right: BIP-39 / BIP-32 HD Wallet Deterministic Tree */}
      <div className="flex flex-col justify-between gap-2.5 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 font-mono text-xs">
        <div className="flex items-center justify-between">
          <span className="font-bold">BIP-39 / BIP-32 HD WALLET TREE</span>
          <span className="text-[10px] text-[var(--ink-muted)]">1 SEED → BILLIONS OF KEYS</span>
        </div>

        <div className="space-y-2 text-[11px]">
          <div className="rounded-sm border-[1.5px] border-sky-600/70 bg-sky-50 p-2 text-sky-950 dark:bg-sky-950/50 dark:text-sky-100">
            <span className="text-[9px] uppercase opacity-75">1. 12-Word Mnemonic (128-bit Entropy)</span>
            <div className="mt-0.5 font-bold">witch collapse practice feed shame open despair creek road again ice least</div>
          </div>
          <div className="text-center text-[10px] text-[var(--iso-claude-orange-hover)]">↓ PBKDF2-HMAC-SHA512 (2,048 rounds)</div>
          <div className="rounded-sm border-[1.5px] border-amber-600/70 bg-amber-50 p-2 text-amber-950 dark:bg-amber-950/50 dark:text-amber-100">
            <span className="text-[9px] uppercase opacity-75">2. Master Extended Key (m)</span>
            <div className="mt-0.5 font-bold">xprv9s21ZrQH143K3QTDL4LXw2F7HEK3wJUD2nW2nRk4stb...</div>
          </div>
          <div className="text-center text-[10px] text-[var(--iso-claude-orange-hover)]">↓ HMAC-SHA512 Child Derivation (m/84&apos;/0&apos;/0&apos;/0/i)</div>
          <div className="grid grid-cols-3 gap-2 text-[10px]">
            {["/0 → bc1q9x..7k", "/1 → bc1q4m..2p", "/2 → bc1q7v..9e"].map((addr, idx) => (
              <div
                key={addr}
                className={`rounded-xs border-[1.5px] p-1.5 text-center font-bold ${
                  idx === stepIdx % 3
                    ? "border-emerald-700 bg-emerald-600 text-white"
                    : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-primary)]"
                }`}
              >
                {addr}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
