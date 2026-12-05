import type { CryptoVisualProps } from "./useCryptoClock"
import { AnimatedConduit, PALETTE, PacketPill, cubicPoint, safeFract, safeIndex } from "./svg-primitives"

/** Page 1 §6: Password KDF — Plain SHA-256 GPU Brute-Force vs Salted Memory-Hard Argon2id */
export function FoundationsKdfVisual({ time }: CryptoVisualProps) {
  const gpuGuesses = Math.floor((time * 95_000_000) % 999_999_999).toLocaleString()
  const argonGuesses = Math.floor((time * 42) % 9999)
  return (
    <div className="grid gap-3 md:grid-cols-2 font-mono text-xs">
      <div className="rounded-md border-[1.5px] border-rose-600/70 bg-rose-50 p-3.5 text-rose-950 dark:bg-rose-950/50 dark:text-rose-100">
        <div className="flex items-center justify-between font-bold text-rose-700 dark:text-rose-300">
          <span>PLAIN SHA-256 (UNSAFE FOR PASSWORDS)</span>
          <span>~100B / sec</span>
        </div>
        <div className="my-2 rounded-xs border border-rose-600/60 bg-[var(--bg-surface)] px-2.5 py-1.5 text-sm font-bold text-rose-700 dark:text-rose-300">
          GPU Rig Tried: {gpuGuesses} guesses
        </div>
        <p className="text-[10px] opacity-85">
          SHA-256 is intentionally ultra-fast &amp; uses 0 KB RAM—an RTX 4090 cluster cracks 8-char passwords in minutes!
        </p>
      </div>

      <div className="rounded-md border-[1.5px] border-emerald-600/70 bg-emerald-50 p-3.5 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100">
        <div className="flex items-center justify-between font-bold text-emerald-800 dark:text-emerald-300">
          <span>SALTED ARGON2id (MEMORY-HARD KDF)</span>
          <span>64 MB RAM / guess</span>
        </div>
        <div className="my-2 rounded-xs border border-emerald-600/60 bg-[var(--bg-surface)] px-2.5 py-1.5 text-sm font-bold text-emerald-700 dark:text-emerald-300">
          Attacker Tried: {argonGuesses} guesses (RAM-bound!)
        </div>
        <p className="text-[10px] opacity-85">
          Unique 128-bit Salt defeats rainbow tables; 64 MB memory fills force GPUs &amp; ASICs to stall on memory bandwidth.
        </p>
      </div>
    </div>
  )
}

/** Page 2 §6: ChaCha20 4×4 32-bit Word Matrix & ARX Quarter-Round */
export function SymmetricChaChaVisual({ time }: CryptoVisualProps) {
  const col = safeIndex(time * 1.1, 4)
  const words = [
    "expa", "nd 3", "2-by", "te k",
    "Key0", "Key1", "Key2", "Key3",
    "Key4", "Key5", "Key6", "Key7",
    "Ctr0", "Non0", "Non1", "Non2",
  ]
  return (
    <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-3.5 font-mono text-xs">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <span className="font-bold">CHACHA20 4×4 32-BIT WORD MATRIX (CONSTANT-TIME ARX)</span>
        <span className="rounded-xs border border-[var(--ink-primary)] bg-[#EC8B53] px-2 py-0.5 text-[10px] font-bold text-[#1A202C]">
          QUARTER-ROUND COL {col} (ADD · XOR · ROTL)
        </span>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {words.map((w, idx) => {
          const isCol = idx % 4 === col
          return (
            <div
              key={`${w}-${idx}`}
              className={`rounded-xs border-[1.5px] px-2 py-1.5 text-center text-[11px] font-bold transition-colors ${
                isCol
                  ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]"
                  : idx < 4
                  ? "border-sky-600/50 bg-sky-50 text-sky-950 dark:bg-sky-950/50 dark:text-sky-100"
                  : idx < 12
                  ? "border-amber-600/50 bg-amber-50 text-amber-950 dark:bg-amber-950/50 dark:text-amber-100"
                  : "border-emerald-600/50 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100"
              }`}
            >
              {w}
            </div>
          )
        })}
      </div>
      <p className="mt-2 text-[10px] text-[var(--ink-secondary)]">
        Zero S-Box lookup tables → 100% immune to CPU cache-timing attacks; runs 3× faster than software AES on ARM phones!
      </p>
    </div>
  )
}

/** Page 3 §6: Real-World TLS 1.3 1-RTT Handshake Sequence (Strict 3-Phase Sequential Sync) */
export function AsymmetricTls13Visual({ time }: CryptoVisualProps) {
  const cycle = safeFract(time * 0.2)
  const phase = cycle < 0.33 ? 0 : cycle < 0.66 ? 1 : 2
  const localT = phase === 0 ? cycle / 0.33 : phase === 1 ? (cycle - 0.33) / 0.33 : (cycle - 0.66) / 0.34

  const p1 = cubicPoint([168, 58], [320, 58], [460, 58], [572, 58], localT)
  const p2 = cubicPoint([572, 114], [460, 114], [320, 114], [168, 114], localT)
  const p3 = cubicPoint([168, 170], [320, 170], [460, 170], [572, 170], localT)

  return (
    <svg viewBox="0 0 740 205" className="h-auto w-full select-none" role="img" aria-label="TLS 1.3 1-RTT Handshake sequence between browser and server">
      <rect width="740" height="205" fill={PALETTE.paper} rx={8} />
      <rect x={24} y={20} width={136} height={166} rx={6} fill={PALETTE.blueTint} stroke={phase !== 1 ? PALETTE.orangeDeep : PALETTE.ink} strokeWidth={phase !== 1 ? 2.2 : 1.5} />
      <text x={92} y={42} textAnchor="middle" fontSize={10} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>BROWSER</text>
      <text x={92} y={106} textAnchor="middle" fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Verifies X.509</text>
      <text x={92} y={122} textAnchor="middle" fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Derives HKDF</text>

      <rect x={580} y={20} width={136} height={166} rx={6} fill={PALETTE.greenTint} stroke={phase === 1 ? PALETTE.orangeDeep : PALETTE.ink} strokeWidth={phase === 1 ? 2.2 : 1.5} />
      <text x={648} y={42} textAnchor="middle" fontSize={10} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>HTTPS SERVER</text>
      <text x={648} y={106} textAnchor="middle" fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Signs w/ PrivKey</text>
      <text x={648} y={122} textAnchor="middle" fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Derives HKDF</text>

      <AnimatedConduit d="M 160 58 L 580 58" time={time} color={phase === 0 ? PALETTE.orangeDeep : PALETTE.inkSoft} speed={phase === 0 ? 30 : 0} label="1. ClientHello + X25519_pub (+ ML-KEM)" labelPos={[370, 38]} />
      <AnimatedConduit d="M 580 114 L 160 114" time={time} color={phase === 1 ? PALETTE.greenDeep : PALETTE.inkSoft} speed={phase === 1 ? 30 : 0} label="2. ServerHello + Cert + Sig + Finished" labelPos={[370, 94]} />
      <AnimatedConduit d="M 160 170 L 580 170" time={time} color={phase === 2 ? PALETTE.orangeDeep : PALETTE.inkSoft} speed={phase === 2 ? 30 : 0} label="3. Encrypted HTTP/3 (AES-256-GCM)" labelPos={[370, 150]} />

      {phase === 0 && <PacketPill x={p1[0]} y={p1[1]} label="1. ClientHello" fill={PALETTE.blue} />}
      {phase === 1 && <PacketPill x={p2[0]} y={p2[1]} label="2. Cert + KeyShare" fill={PALETTE.green} />}
      {phase === 2 && <PacketPill x={p3[0]} y={p3[1]} label="3. AES-GCM Data" fill={PALETTE.orange} />}
    </svg>
  )
}

/** Page 4 §6: Layer-2 Rollups (1,000 Off-Chain TXs -> Compressed Blob + ZK Validity Proof -> L1) */
export function BlockchainL2Visual({ time }: CryptoVisualProps) {
  const step = safeIndex(time * 0.7, 3)
  const stages = [
    { title: "1. L2 SEQUENCER (10,000 TPS)", body: "Executes 1,000 user TXs off-chain in milliseconds for <$0.01 gas.", badge: "Batching" },
    { title: "2. ZK-SNARK PROVER + BLOB", body: "Compresses TX deltas into EIP-4844 blob + 256-byte mathematical validity proof.", badge: "Proving" },
    { title: "3. L1 BASE BLOCKCHAIN", body: "Verifies 1 compact ZK proof on-chain → inherits full L1 security!", badge: "Finalized" },
  ]
  return (
    <div className="grid gap-3 md:grid-cols-3 font-mono text-xs">
      {stages.map((s, idx) => (
        <div
          key={s.title}
          className={`rounded-md border-[1.5px] p-3 transition-all ${
            idx === step
              ? "border-[#EC8B53] bg-[var(--bg-surface)] ring-2 ring-[#EC8B53] shadow-[3px_3px_0_#EC8B53]"
              : "border-[var(--border-medium)] bg-[var(--bg-stage)]"
          }`}
        >
          <div className="flex items-center justify-between gap-1 text-[10px] font-bold">
            <span>{s.title}</span>
          </div>
          <span className="mt-1 inline-block rounded-xs bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold text-white">
            {s.badge}
          </span>
          <p className="mt-1.5 text-[10px] leading-snug text-[var(--ink-secondary)]">{s.body}</p>
        </div>
      ))}
    </div>
  )
}

/** Page 5 §6: Lightning Network 2-of-2 Payment Channel + 2-of-3 Multi-Sig Custody */
export function CurrencyLightningVisual({ time }: CryptoVisualProps) {
  const hop = safeIndex(time * 0.9, 4)
  const aliceSats = [800_000, 750_000, 680_000, 620_000][hop] ?? 800_000
  const bobSats = 1_000_000 - aliceSats
  return (
    <div className="grid gap-3 md:grid-cols-2 font-mono text-xs">
      <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-3.5">
        <div className="flex items-center justify-between font-bold">
          <span>LIGHTNING 2-OF-2 CHANNEL (OFF-CHAIN)</span>
          <span className="text-[10px] text-[#2F7D3E]">50ms · &lt;1 sat fee</span>
        </div>
        <div className="my-2.5 flex h-6 w-full overflow-hidden rounded-xs border-[1.5px] border-[var(--ink-primary)] text-[#1A202C]">
          <div className="flex items-center justify-center bg-[#A6C8F0] text-[10px] font-bold transition-all" style={{ width: `${(aliceSats / 1_000_000) * 100}%` }}>
            Alice {(aliceSats / 1000).toFixed(0)}k
          </div>
          <div className="flex flex-1 items-center justify-center bg-[#B8DFB0] text-[10px] font-bold transition-all">
            Bob {(bobSats / 1000).toFixed(0)}k
          </div>
        </div>
        <p className="text-[10px] text-[var(--ink-secondary)]">
          Balances slide back &amp; forth off-chain via signed HTLC commitments; only opening &amp; closing hit L1!
        </p>
      </div>

      <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-3.5">
        <div className="font-bold">2-OF-3 MULTI-SIG SELF-CUSTODY VAULT</div>
        <div className="my-2.5 grid grid-cols-3 gap-1.5 text-center text-[10px]">
          {["Key 1: Home ✓", "Key 2: Bank ✓", "Key 3: Backup"].map((k, i) => (
            <div key={k} className={`rounded-xs border-[1.5px] py-1.5 font-bold ${i < 2 ? "border-emerald-600/70 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200" : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-muted)]"}`}>
              {k}
            </div>
          ))}
        </div>
        <p className="text-[10px] text-[var(--ink-secondary)]">
          Any 2 of 3 hardware keys sign a spend—losing 1 key or having 1 stolen never compromises funds.
        </p>
      </div>
    </div>
  )
}
