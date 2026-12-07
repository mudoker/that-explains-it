import type { CryptoVisualProps } from "./useCryptoClock"
import { cubicPoint, lerp, safeFract, safeIndex } from "./svg-primitives"
import { ISO_COLORS, IsoArrow, IsoBackdrop, IsoPacket, IsoPill } from "./iso-primitives"
import {
  IsoBlockCube,
  IsoCellTower,
  IsoHubTile,
  IsoPerson,
  IsoServerCluster,
} from "./iso-entities"

/**
 * Page 5 Macro: Illustrated Isometric Ligne Claire Cryptocurrency Payment Lifecycle
 * Alice (HD Wallet) -> UTXO Signer -> P2P Gossip Tower -> Mempool -> Miners/Nodes -> Bob (+ Double-Spend Defense)
 */
export function CryptocurrencyMacroVisual({ time, attackMode }: CryptoVisualProps) {
  const cycle = safeFract(time * 0.17)
  // 4 clean sequential stages along the isometric rail
  const s1 = Math.min(1, cycle / 0.28) // Alice -> TX Signer -> P2P Tower
  const s2 = Math.max(0, Math.min(1, (cycle - 0.25) / 0.25)) // P2P Tower -> Mempool
  const s3 = Math.max(0, Math.min(1, (cycle - 0.5) / 0.25)) // Mempool -> Miners/Nodes
  const s4 = Math.max(0, Math.min(1, (cycle - 0.72) / 0.28)) // Miners/Nodes -> Bob

  // Animated packet coordinates
  const p1x = lerp(112, 232, s1)
  const p1y = lerp(136, 194, s1)
  const changePt = cubicPoint([244, 214], [190, 250], [134, 224], [108, 168], s1)
  const p2x = lerp(322, 414, s2)
  const p2y = lerp(176, 134, s2)
  const p3x = lerp(474, 570, s3)
  const p3y = lerp(148, 198, s3)
  const p4x = lerp(652, 742, s3)
  const p4y = lerp(224, 178, s3)
  const p5x = lerp(806, 868, s4)
  const p5y = lerp(196, 228, s4)

  // Double-spend attack packet from Eve -> Mempool (blocked mid-way!)
  const attackT = safeFract(time * 0.42)
  const atkX = lerp(352, 542, Math.min(1, attackT * 1.15))
  const atkY = lerp(332, 240, Math.min(1, attackT * 1.15))

  return (
    <svg
      viewBox="0 0 980 432"
      className="h-auto w-full select-none"
      role="img"
      aria-label="Illustrated isometric Ligne Claire cryptocurrency payment lifecycle from Alice HD Wallet through P2P gossip tower, Mempool fee market, and Full Nodes/Miners to Bob"
    >
      <IsoBackdrop id="iso-grid-cc-macro" width={980} height={432} />

      {/* Top informational badges (centered clear of characters) */}
      <IsoPill x={242} y={24} label="ΣIn 1.00 = 0.65 + 0.3498 + 0.0002 Fee" icon="coin" compact />
      <IsoPill x={818} y={24} label="Coinbase: 3.125 BTC · No Bank" icon="block" compact />

      {/* Isometric directional arrows along 2:1 grid axes */}
      <IsoArrow x1={124} y1={154} x2={228} y2={204} time={time} />
      {/* Change return curve back to Alice */}
      <path
        d="M 244 222 C 190 258 134 234 114 184"
        fill="none"
        stroke={ISO_COLORS.sageDeep}
        strokeWidth={1.8}
        strokeDasharray="5 4"
        strokeDashoffset={-(time * 20)}
      />
      <IsoArrow x1={320} y1={184} x2={412} y2={140} time={time} />
      <IsoArrow x1={474} y1={156} x2={566} y2={204} time={time} />
      <IsoArrow x1={652} y1={232} x2={738} y2={188} time={time} />
      <IsoArrow x1={808} y1={204} x2={866} y2={234} time={time} color={ISO_COLORS.sageDeep} />

      {/* Attack vector from Eve -> Mempool */}
      {attackMode && (
        <IsoArrow
          x1={352}
          y1={342}
          x2={552}
          y2={242}
          color={ISO_COLORS.coralDeep}
          dashed
          time={time}
        />
      )}

      {/* 1. Alice (Sender with HD Wallet) */}
      <IsoPerson
        x={96}
        y={146}
        name="Alice (HD Wallet)"
        tunicColor={ISO_COLORS.teal}
        discColor={ISO_COLORS.tealLight}
        speech="send 0.65 BTC"
        speechIcon="phone"
        time={time}
      />

      {/* 2. UTXO TX Builder & ECDSA Signer */}
      <IsoHubTile
        x={276}
        y={210}
        label="TX Signer"
        sublabel="ECDSA · UTXO"
        icon="coin"
        topFill="#FDF0E6"
        sideFill="#E8C6AE"
        active={cycle < 0.3}
      />

      {/* 3. P2P Gossip Tower */}
      <IsoCellTower x={444} y={132} label="P2P gossip" time={time} />

      {/* 4. Mempool Fee Market */}
      <IsoHubTile
        x={608}
        y={222}
        label={attackMode ? "CONFLICT!" : "Mempool"}
        sublabel={attackMode ? "UTXO #481 spent" : "38 sat/vB"}
        icon="network"
        danger={attackMode}
        active={cycle >= 0.45 && cycle < 0.78}
      />

      {/* 5. Consensus Miners & Full Nodes Cluster */}
      <IsoServerCluster
        x={768}
        y={166}
        label="Miners & Nodes"
        time={time}
        danger={false}
      />
      {/* Newly sealed Block Cube next to Miners */}
      <IsoBlockCube x={838} y={110} label="#890k" />

      {/* 6. Bob (Receiver) */}
      <IsoPerson
        x={898}
        y={264}
        name="Bob's wallet"
        tunicColor={ISO_COLORS.cobalt}
        discColor="#86B6F6"
        hairColor="#2E2925"
        speech={cycle > 0.78 ? "+0.65 BTC ✓" : "waiting..."}
        speechIcon="coin"
        time={time}
      />

      {/* 7. Eve (Double-Spend Attacker at lower-left) */}
      <IsoPerson
        x={318}
        y={358}
        name={attackMode ? "Eve (Double-Spend!)" : "Eve (Standby)"}
        tunicColor={attackMode ? ISO_COLORS.coral : "#7E7870"}
        discColor={attackMode ? "#F7A69E" : ISO_COLORS.stoneMid}
        hairColor="#1E1B18"
        speech={attackMode ? "DUP UTXO #481!" : "click Attack"}
        speechIcon="alert"
        time={time}
        danger={attackMode}
      />

      {/* Animated gliding packets synchronized to lifecycle */}
      {cycle < 0.34 && <IsoPacket x={p1x} y={p1y} kind="envelope" label="Signed TX" />}
      {cycle < 0.34 && <IsoPacket x={changePt[0]} y={changePt[1]} kind="coin" label="0.3498" />}
      {cycle >= 0.25 && cycle < 0.56 && <IsoPacket x={p2x} y={p2y} kind="envelope" label="Broadcast" />}
      {cycle >= 0.5 && cycle < 0.78 && <IsoPacket x={p3x} y={p3y} kind="coin" label="0.65 BTC" />}
      {cycle >= 0.55 && cycle < 0.85 && <IsoPacket x={p4x} y={p4y} kind="envelope" label="Block TX" />}
      {cycle >= 0.72 && <IsoPacket x={p5x} y={p5y} kind="coin" label="+0.65 ✓" />}

      {/* Blocked Double-Spend Conflict Packet + Shield */}
      {attackMode && (
        <g>
          <IsoPacket x={atkX} y={atkY} kind="conflict" label="DUP #481!" danger />
          <IsoPill x={536} y={294} label="✗ REJECTED BY UTXO SET" icon="alert" danger compact />
        </g>
      )}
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
