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
 * Page 1 Visual #3: ECDSA Digital Signature Sign -> Broadcast -> 3 Independent Verifiers
 */
export function FoundationsSignatureVisual({ time, attackMode }: CryptoVisualProps) {
  const t = safeFract(time * 0.28)
  const pTop = cubicPoint([512, 114], [576, 62], [634, 56], [688, 56], t)
  const pMid = cubicPoint([512, 140], [576, 140], [634, 140], [688, 140], safeFract(t + 0.15))
  const pBot = cubicPoint([512, 166], [576, 224], [634, 224], [688, 224], safeFract(t + 0.3))
  const sigHex = hexSlice(Math.max(0, Math.floor(time * 0.28)) + 21, 6)

  return (
    <svg
      viewBox="0 0 960 280"
      className="h-auto w-full select-none"
      role="img"
      aria-label="ECDSA Digital Signature signing by Alice and independent verification by Bob, Auditor, and Browser"
    >
      <rect width="960" height="280" fill={PALETTE.paper} rx={8} />
      <AnimatedConduit d="M 186 92 L 246 124" time={time} color={PALETTE.orangeDeep} />
      <AnimatedConduit d="M 186 196 L 246 164" time={time} color={PALETTE.violet} />
      <AnimatedConduit d="M 500 118 C 580 56 640 56 700 56" time={time} color={attackMode ? PALETTE.redDeep : PALETTE.greenDeep} />
      <AnimatedConduit d="M 500 140 L 700 140" time={time} color={attackMode ? PALETTE.redDeep : PALETTE.greenDeep} label={attackMode ? "1 BYTE ALTERED!" : "[M ∥ (r, s)]"} labelPos={[600, 126]} />
      <AnimatedConduit d="M 500 162 C 580 224 640 224 700 224" time={time} color={attackMode ? PALETTE.redDeep : PALETTE.greenDeep} />

      <EntityBox x={18} y={38} w={168} h={92} title="ALICE PRIVATE KEY" badge="SECRET d_A" accent={PALETTE.orange}>
        <text x={26} y={70} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>d_A = 0x7b9f..2e</text>
        <text x={26} y={86} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>RFC 6979 Nonce k</text>
        <text x={26} y={102} fontSize={8} fontFamily="monospace" fill={PALETTE.orangeDeep}>Never reused (PS3 bug!)</text>
      </EntityBox>

      <EntityBox x={18} y={150} w={168} h={92} title="DOCUMENT DIGEST" badge="SHA-256" accent={PALETTE.violet}>
        <text x={26} y={182} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>M: "Release v4.2"</text>
        <text x={26} y={198} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>z = H(M) = 4f8b..c1</text>
        <text x={26} y={214} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>32-byte fingerprint</text>
      </EntityBox>

      <EntityBox x={246} y={74} w={254} h={132} title="ECDSA SIGNER (secp256k1)" badge="64B SIG" accent={PALETTE.blue} active>
        <text x={254} y={108} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>1. R = k · G → r = R.x mod n</text>
        <text x={254} y={126} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>2. s = k⁻¹(z + r · d_A) mod n</text>
        <rect x={254} y={140} width={236} height={46} rx={4} fill={PALETTE.orangeTint} stroke={PALETTE.ink} strokeWidth={1} />
        <text x={262} y={158} fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>Output Signature (r, s):</text>
        <text x={262} y={174} fontSize={8} fontFamily="monospace" fill={PALETTE.orangeDeep}>(0x{sigHex}.., 0x{hexSlice(sigHex.length + 7, 6)}..)</text>
      </EntityBox>

      {[
        { y: 20, name: "VERIFIER 1: BOB", role: "Uses Public Key Q_A only" },
        { y: 104, name: "VERIFIER 2: AUDITOR", role: "Checks (u₁G + u₂Q_A)_x == r" },
        { y: 188, name: "VERIFIER 3: BROWSER", role: "Zero shared secret needed!" },
      ].map((v) => (
        <EntityBox
          key={v.name}
          x={700}
          y={v.y}
          w={242}
          h={72}
          title={v.name}
          badge={attackMode ? "✗ INVALID" : "✓ VALID"}
          accent={attackMode ? PALETTE.red : PALETTE.green}
          danger={attackMode}
        >
          <text x={708} y={v.y + 36} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>{v.role}</text>
          <text x={708} y={v.y + 54} fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={attackMode ? PALETTE.redDeep : PALETTE.greenDeep}>
            {attackMode ? "✗ z' ≠ z → Signature Rejected" : "✓ Proves Alice signed M"}
          </text>
        </EntityBox>
      ))}

      <PacketPill x={pTop[0]} y={pTop[1]} label="(r,s)" fill={attackMode ? PALETTE.red : PALETTE.green} danger={attackMode} />
      <PacketPill x={pMid[0]} y={pMid[1]} label={attackMode ? "M'!" : "M+(r,s)"} fill={attackMode ? PALETTE.red : PALETTE.orange} danger={attackMode} />
      <PacketPill x={pBot[0]} y={pBot[1]} label="(r,s)" fill={attackMode ? PALETTE.red : PALETTE.green} danger={attackMode} />
    </svg>
  )
}

/**
 * Page 2 Visual #3: Block Cipher Modes — ECB Leak vs CBC Serial vs CTR/GCM Parallel
 */
export function SymmetricModesVisual({ time }: CryptoVisualProps) {
  const activeBlk = safeIndex(time * 1.1, 4)
  const blocks = [
    { id: "P0", txt: "HDR1", dup: false },
    { id: "P1", txt: "A1B2", dup: true },
    { id: "P2", txt: "99FF", dup: false },
    { id: "P3", txt: "A1B2", dup: true },
  ]
  const ecbOut = ["7c91", "e40a", "3b2d", "e40a"] // Notice P1==P3 -> e40a == e40a!
  const cbcOut = ["91f0", "2a8c", "d71e", "5f04"]
  const ctrOut = ["4d22", "b819", "6a30", "1c7e"]

  return (
    <div className="grid gap-3 md:grid-cols-3 font-mono text-xs">
      {/* ECB */}
      <div className="rounded-md border-[1.5px] border-rose-600/70 bg-rose-50 p-3 text-rose-950 dark:bg-rose-950/50 dark:text-rose-100">
        <div className="mb-2 flex items-center justify-between">
          <strong className="text-rose-700 dark:text-rose-300">ECB (UNSAFE LEAK)</strong>
          <span className="rounded-xs bg-rose-600 px-1.5 py-0.5 text-[9px] font-bold text-white">P1=P3 → C1=C3!</span>
        </div>
        <div className="space-y-1.5">
          {blocks.map((b, i) => (
            <div key={b.id} className={`flex items-center justify-between rounded-xs border px-2 py-1 text-[11px] ${b.dup ? "border-rose-600 bg-rose-600/20 font-bold" : "border-[var(--border-medium)] bg-[var(--bg-surface)] text-[var(--ink-primary)]"}`}>
              <span>{b.id}: {b.txt}</span>
              <span>→ AES(K) →</span>
              <span className={b.dup ? "text-rose-700 dark:text-rose-300" : ""}>C{i}: {ecbOut[i]}</span>
            </div>
          ))}
        </div>
        <p className="mt-2 text-[10px] text-rose-700 dark:text-rose-300">Identical plaintext blocks produce identical ciphertext (e40a = e40a), leaking structure!</p>
      </div>

      {/* CBC */}
      <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-3">
        <div className="mb-2 flex items-center justify-between">
          <strong>CBC (SERIAL CHAIN)</strong>
          <span className="rounded-xs bg-sky-600 px-1.5 py-0.5 text-[9px] font-bold text-white">⊕ C[i-1]</span>
        </div>
        <div className="space-y-1.5">
          {blocks.map((b, i) => (
            <div key={b.id} className={`flex items-center justify-between rounded-xs border px-2 py-1 text-[11px] transition-colors ${i === activeBlk ? "border-[var(--ink-primary)] bg-[#EC8B53] font-bold text-[#1A202C]" : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-primary)]"}`}>
              <span>{b.id} ⊕ {i === 0 ? "IV" : `C${i - 1}`}</span>
              <span>→</span>
              <span>C{i}: {cbcOut[i]}</span>
            </div>
          ))}
        </div>
        <p className="mt-2 text-[10px] text-[var(--ink-secondary)]">Hides patterns (2a8c ≠ 5f04), but block i must wait for C[i-1] (cannot parallelize).</p>
      </div>

      {/* CTR / GCM */}
      <div className="rounded-md border-[1.5px] border-emerald-600/70 bg-emerald-50 p-3 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100">
        <div className="mb-2 flex items-center justify-between">
          <strong className="text-emerald-800 dark:text-emerald-300">CTR / GCM (PARALLEL)</strong>
          <span className="rounded-xs bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold text-white">4× CORES + TAG</span>
        </div>
        <div className="space-y-1.5">
          {blocks.map((b, i) => (
            <div key={b.id} className="flex items-center justify-between rounded-xs border border-emerald-600/60 bg-[var(--bg-surface)] px-2 py-1 text-[11px] text-[var(--ink-primary)]">
              <span>E(IV∥{i + 1}) ⊕ {b.id}</span>
              <span>→</span>
              <span className="font-bold text-emerald-700 dark:text-emerald-300">C{i}: {ctrOut[i]}</span>
            </div>
          ))}
        </div>
        <p className="mt-2 text-[10px] text-emerald-800 dark:text-emerald-300">All 4 blocks encrypt simultaneously + feed GHASH 128-bit auth tag!</p>
      </div>
    </div>
  )
}

/**
 * Page 3 Visual #3: Worked Numerical RSA Pipeline (p=61, q=53, n=3233, e=17, d=2753)
 */
export function AsymmetricRsaVisual({ time }: CryptoVisualProps) {
  const step = safeIndex(time * 0.65, 4)
  const stages = [
    {
      title: "1. BOB KEYGEN (SECRET)",
      badge: "p=61, q=53",
      lines: ["n = 61 × 53 = 3,233", "φ(n) = 60 × 52 = 3,120", "Pub e = 17 · Priv d = 2,753", "17 × 2753 ≡ 1 (mod 3120)"],
      accent: PALETTE.violet,
    },
    {
      title: "2. ALICE ENCRYPTS m=65",
      badge: "PUB (3233, 17)",
      lines: ["Plaintext 'A' → m = 65", "c = 65¹⁷ mod 3,233", "c = 2,790 (Ciphertext)", "Sends 2,790 on wire"],
      accent: PALETTE.orange,
    },
    {
      title: "3. EVE INTERCEPTS c=2790",
      badge: "FACTORING WALL",
      lines: ["Knows n=3233, e=17, c=2790", "Must factor n → p, q to get d", "At 3072-bit n (~925 digits):", "Best supercomputer > 10¹⁵ yrs"],
      accent: PALETTE.red,
    },
    {
      title: "4. BOB DECRYPTS WITH d",
      badge: "PRIV d=2753",
      lines: ["Applies trapdoor d = 2,753", "m = 2790²⁷⁵³ mod 3,233", "m = 65 → ASCII 'A' ✓", "Exact original byte restored!"],
      accent: PALETTE.green,
    },
  ]

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 font-mono">
      {stages.map((s, idx) => {
        const active = idx === step
        return (
          <div
            key={s.title}
            className={`rounded-md border-[1.5px] p-3 transition-all ${
              active
                ? "border-[var(--ink-primary)] bg-[var(--tint-sand-orange)] shadow-[3px_3px_0_var(--ink-primary)]"
                : "border-[var(--border-medium)] bg-[var(--bg-surface)]"
            }`}
          >
            <div className="flex items-center justify-between gap-1 text-[10px] font-bold">
              <span>{s.title}</span>
            </div>
            <div className="mt-1 inline-block rounded-xs border border-[var(--ink-primary)] px-1.5 py-0.5 text-[9px] font-bold" style={{ backgroundColor: s.accent }}>
              {s.badge}
            </div>
            <div className="mt-2 space-y-1 text-[11px] text-[var(--ink-secondary)]">
              {s.lines.map((line) => (
                <div key={line}>{line}</div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
