import * as React from "react"
import { MathFormula } from "@/components/ui/math-formula"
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
 * Interactive Lab 6: Live Learning With Errors (LWE / ML-KEM) Noisy Lattice Sandbox
 */
export function PostQuantumLatticeLab() {
  const [secretS, setSecretS] = React.useState(5)
  const [noiseE, setNoiseE] = React.useState(2)
  const q = 97
  const matrixA = [14, 29, 43, 61]
  const exactB = matrixA.map((a) => (a * secretS) % q)
  const noisyB = exactB.map((v, i) => (v + (i % 2 === 0 ? noiseE : -noiseE) + q) % q)

  return (
    <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 shadow-[3px_3px_0_var(--ink-primary)]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold uppercase tracking-wide text-[var(--iso-claude-orange-hover)]">
          Interactive Lab · ML-KEM Learning With Errors (b = A·s + e mod q)
        </span>
        <span className="rounded-xs border border-emerald-600/70 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
          {noiseE === 0 ? "⚠ e=0 → Trivial Linear Algebra!" : `✓ Noise e=±${noiseE} blocks Shor & Gaussian Elim!`}
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-3 font-mono text-xs">
        <div className="space-y-2.5 rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] p-3">
          <div>
            <div className="flex justify-between text-[11px]">
              <span>Secret Vector s:</span>
              <strong className="text-[var(--iso-claude-orange-hover)]">s = {secretS}</strong>
            </div>
            <input type="range" min={1} max={15} value={secretS} onChange={(e) => setSecretS(Number(e.target.value))} className="mt-1 w-full accent-[#EC8B53]" />
          </div>
          <div>
            <div className="flex justify-between text-[11px]">
              <span>Lattice Noise e:</span>
              <strong className={noiseE === 0 ? "text-[#C93B2B]" : "text-[#2F7D3E]"}>e = ±{noiseE}</strong>
            </div>
            <input type="range" min={0} max={5} value={noiseE} onChange={(e) => setNoiseE(Number(e.target.value))} className="mt-1 w-full accent-[#EC8B53]" />
          </div>
          <div className="text-[10px] text-[var(--ink-muted)]">Modulus q = {q} (ML-KEM uses q = 3329, dim = 768)</div>
        </div>

        <div className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] p-3">
          <div className="mb-1.5 text-[10px] font-bold uppercase text-[var(--ink-muted)]">Exact vs Noisy Public Vector b</div>
          <div className="space-y-1 text-[11px]">
            {matrixA.map((a, i) => (
              <div key={a} className="flex items-center justify-between rounded-xs border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 text-[var(--ink-primary)]">
                <span>{a}·{secretS} {i % 2 === 0 ? `+${noiseE}` : `-${noiseE}`}</span>
                <span className="font-bold text-[var(--iso-claude-orange-hover)]">≡ {noisyB[i]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={`flex flex-col justify-between rounded-sm border-[1.5px] p-3 ${noiseE === 0 ? "border-rose-600/70 bg-rose-50 text-rose-950 dark:bg-rose-950/55 dark:text-rose-100" : "border-emerald-600/70 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/55 dark:text-emerald-100"}`}>
          <div className="text-[10px] font-bold uppercase">
            {noiseE === 0 ? "✗ BROKEN (NO NOISE)" : "✓ QUANTUM-RESISTANT"}
          </div>
          <p className="my-1.5 text-[11px] leading-snug opacity-95">
            {noiseE === 0
              ? "With e = 0, Eve divides b[0] / A[0] mod 97 and instantly recovers s = " + secretS + "!"
              : "With tiny noise e added across 768 dimensions, neither Gaussian elimination nor Shor's QFT can isolate s."}
          </p>
          <div className="text-[10px] opacity-80">Bob&apos;s secret s rounds off ±{noiseE} to recover exact bit!</div>
        </div>
      </div>

      <div className="mt-3 overflow-x-auto rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-stage)] px-3 py-1.5">
        <MathFormula
          latex={`\\mathbf{b} = [14,29,43,61]\\cdot{\\color{#D96D36}${secretS}} \\pm {\\color{#2F7D3E}${noiseE}} \\pmod{${q}} = \\mathbf{[${noisyB.join(",\\,")}]}`}
          displayMode={false}
        />
      </div>
    </div>
  )
}

/**
 * Page 6 Macro: 10-Entity Harvest-Now-Decrypt-Later (AI + Shor QPU) vs Hybrid X25519 + ML-KEM-768
 */
export function PostQuantumMacroVisual({ time, attackMode }: CryptoVisualProps) {
  // Synchronized 2-step Track A (0..0.50 Harvest -> 0.50..1.00 Shor QPU) + parallel Track B Hybrid PQC
  const t = safeFract(time * 0.2)
  const harvestPhase = t < 0.5
  const rsaPt = cubicPoint([192, 86], [280, 86], [340, 86], [416, 86], Math.min(1, t / 0.5))
  const qpuPt = cubicPoint([586, 86], [622, 86], [652, 86], [688, 86], Math.max(0, (t - 0.5) / 0.5))
  const pqcPt = cubicPoint([196, 256], [340, 256], [520, 256], [686, 256], t)

  return (
    <svg
      viewBox="0 0 980 345"
      className="h-auto w-full select-none"
      role="img"
      aria-label="Comparison of Legacy RSA-2048 under Harvest-Now-Decrypt-Later and Shor quantum attack versus Hybrid X25519 plus ML-KEM-768"
    >
      <rect width="980" height="345" fill={PALETTE.paper} rx={8} />

      {/* Top Track: Legacy RSA */}
      <rect x={16} y={16} width={948} height={148} rx={8} fill={PALETTE.redTint} opacity={0.45} stroke={PALETTE.red} strokeDasharray="5 4" />
      <text x={28} y={33} fontSize={9.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.redDeep}>
        TRACK A · LEGACY RSA-2048 / ECC-256 (VULNERABLE TO HNDL + AI QEC + SHOR&apos;S QPU)
      </text>

      {/* Bottom Track: Hybrid Post-Quantum */}
      <rect x={16} y={180} width={948} height={148} rx={8} fill={PALETTE.greenTint} opacity={0.45} stroke={PALETTE.green} strokeDasharray="5 4" />
      <text x={28} y={197} fontSize={9.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.greenDeep}>
        TRACK B · HYBRID POST-QUANTUM TLS 1.3 (X25519 + NIST FIPS 203 ML-KEM-768 + AES-256-GCM)
      </text>

      {/* Conduits */}
      <AnimatedConduit d="M 186 86 L 424 86" time={time} color={PALETTE.redDeep} label="AI HNDL Capture" labelPos={[305, 64]} />
      <AnimatedConduit d="M 578 86 L 696 86" time={time} color={PALETTE.redDeep} speed={attackMode ? 44 : 20} label={attackMode ? "SHOR CRACKS!" : "Q-Day Feed"} labelPos={[636, 64]} />
      <AnimatedConduit d="M 186 256 L 696 256" time={time} color={PALETTE.greenDeep} label="Hybrid KEM Ciphertext (1,088B Lattice + 32B X25519)" labelPos={[440, 232]} />

      {/* Top Track Entities */}
      <EntityBox x={28} y={46} w={158} h={104} title="LEGACY RSA-2048" badge="DEPRECATE" accent={PALETTE.amber} danger={attackMode}>
        <text x={36} y={78} fontSize={8} fontFamily="monospace" fill={PALETTE.ink}>n = p·q (2048-bit)</text>
        <text x={36} y={94} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Recorded on wire today</text>
        <text x={36} y={114} fontSize={8} fontFamily="monospace" fill={PALETTE.redDeep}>NIST deprecate: 2030</text>
      </EntityBox>

      <EntityBox x={424} y={46} w={154} h={104} title="AI + HNDL VAULT" badge="ARCHIVED" accent={PALETTE.red} danger={attackMode} active={attackMode}>
        <text x={432} y={78} fontSize={8} fontFamily="monospace" fill={PALETTE.ink}>1. AI filters high-value</text>
        <text x={432} y={94} fontSize={8} fontFamily="monospace" fill={PALETTE.ink}>2. Stores petabytes</text>
        <text x={432} y={110} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>3. AI QEC speeds QPU</text>
      </EntityBox>

      <EntityBox x={696} y={46} w={254} h={104} title="SHOR QPU (<1M QUBITS)" badge={attackMode ? "CRACKED!" : "Q-DAY"} accent={PALETTE.red} danger={attackMode} active={attackMode}>
        <text x={704} y={78} fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.redDeep}>
          {attackMode ? "✗ PRIVATE KEY d RECOVERED!" : "QFT finds period r of a^x mod N"}
        </text>
        <text x={704} y={96} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>
          {attackMode ? "All archived RSA traffic exposed!" : "Gidney (2025): <1M noisy qubits"}
        </text>
        <text x={704} y={114} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>
          AlphaQubit AI decoder stabilizes qubits
        </text>
      </EntityBox>

      {/* Bottom Track Entities */}
      <EntityBox x={28} y={208} w={158} h={106} title="HYBRID SENDER" badge="FIPS 203" accent={PALETTE.green} active>
        <text x={36} y={240} fontSize={8} fontFamily="monospace" fill={PALETTE.ink}>K₁ = X25519 (ECC)</text>
        <text x={36} y={256} fontSize={8} fontFamily="monospace" fill={PALETTE.ink}>K₂ = ML-KEM-768</text>
        <text x={36} y={274} fontSize={8} fontWeight={700} fontFamily="monospace" fill={PALETTE.greenDeep}>K = HKDF(K₁ ∥ K₂)</text>
        <text x={36} y={292} fontSize={7.8} fontFamily="monospace" fill={PALETTE.inkSoft}>AES-256-GCM payload</text>
      </EntityBox>

      <EntityBox x={696} y={208} w={254} h={106} title="POST-QUANTUM RECEIVER" badge="✓ SECURE" accent={PALETTE.green} active>
        <text x={704} y={240} fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.greenDeep}>
          ✓ IMMUNE TO SHOR &amp; HNDL!
        </text>
        <text x={704} y={258} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>
          Even if QPU breaks X25519, ML-KEM-768
        </text>
        <text x={704} y={274} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>
          768-D LWE lattice noise blocks QFT!
        </text>
        <text x={704} y={294} fontSize={8} fontFamily="monospace" fill={PALETTE.greenDeep}>
          Live in Chrome · Cloudflare · Signal PQ3
        </text>
      </EntityBox>

      {/* Travelling Packets — sequential harvest -> QPU on Track A */}
      {harvestPhase && <PacketPill x={rsaPt[0]} y={rsaPt[1]} label="1. RSA-2048" fill={PALETTE.amber} danger={attackMode} />}
      {!harvestPhase && <PacketPill x={qpuPt[0]} y={qpuPt[1]} label={attackMode ? "2. p, q!" : "2. a^x mod N"} fill={PALETTE.red} danger={attackMode} />}
      <PacketPill x={pqcPt[0]} y={pqcPt[1]} label="X25519+ML-KEM" fill={PALETTE.green} />
    </svg>
  )
}

/**
 * Page 6 Visual #2: Shor's Quantum Fourier Transform (QFT) Interference Spikes vs LWE Lattice Noise Floor
 */
export function PostQuantumShorVisual({ time }: CryptoVisualProps) {
  const pulse = Math.sin(time * 2.6) * 0.12 + 0.88
  const qftBars = [8, 12, 92, 10, 11, 90, 9, 13, 94, 10, 8, 91]
  const lweBars = [26, 31, 22, 29, 25, 33, 24, 28, 30, 23, 27, 29]

  return (
    <div className="grid gap-4 lg:grid-cols-2 font-mono text-xs">
      {/* Left: RSA / ECC Periodic Signal -> Sharp QFT Resonance Spikes */}
      <div className="rounded-md border-[1.5px] border-rose-600/70 bg-rose-50 p-4 text-rose-950 dark:bg-rose-950/50 dark:text-rose-100">
        <div className="mb-2 flex items-center justify-between gap-2">
          <strong className="text-rose-700 dark:text-rose-300">SHOR QFT ON RSA / ECC (PERIODIC!)</strong>
          <span className="rounded-xs bg-rose-600 px-1.5 py-0.5 text-[9px] font-bold text-white">SPIKES AT k/r → CRACKED</span>
        </div>
        <div className="flex h-[116px] items-end gap-1.5 rounded-sm border border-rose-600/40 bg-[var(--bg-surface)] p-2.5">
          {qftBars.map((val, i) => {
            const isSpike = val > 50
            const px = Math.round((isSpike ? val * pulse : val) * 0.92)
            return (
              <div key={i} className="flex flex-1 flex-col items-center justify-end">
                <div
                  className={`w-full rounded-t-[2px] border border-[var(--ink-primary)] ${isSpike ? "bg-rose-600" : "bg-slate-400/50"}`}
                  style={{ height: `${px}px` }}
                />
              </div>
            )
          })}
        </div>
        <p className="mt-2 text-[10.5px] opacity-90">
          Modular exponentiation <code className="font-bold">a^x mod N</code> repeats with period <strong>r</strong>. QFT constructive interference amplifies spikes at <strong>k/r</strong>, revealing factors <strong>p, q</strong>!
        </p>
      </div>

      {/* Right: ML-KEM Lattice Noise -> Flat Spectrum (QFT Fails) */}
      <div className="rounded-md border-[1.5px] border-emerald-600/70 bg-emerald-50 p-4 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100">
        <div className="mb-2 flex items-center justify-between gap-2">
          <strong className="text-emerald-800 dark:text-emerald-300">SHOR QFT ON ML-KEM LATTICE (NOISY!)</strong>
          <span className="rounded-xs bg-emerald-600 px-1.5 py-0.5 text-[9px] font-bold text-white">ZERO PEAKS → SAFE ✓</span>
        </div>
        <div className="flex h-[116px] items-end gap-1.5 rounded-sm border border-emerald-600/40 bg-[var(--bg-surface)] p-2.5">
          {lweBars.map((val, i) => {
            const jitter = Math.round(Math.sin(time * 2 + i) * 4)
            return (
              <div key={i} className="flex flex-1 flex-col items-center justify-end">
                <div
                  className="w-full rounded-t-[2px] border border-[var(--ink-primary)] bg-emerald-500"
                  style={{ height: `${Math.max(12, val + jitter)}px` }}
                />
              </div>
            )
          })}
        </div>
        <p className="mt-2 text-[10.5px] opacity-90">
          Adding random error <strong>e</strong> in <code className="font-bold">b = A·s + e (mod q)</code> destroys hidden periodicity—QFT produces a flat noise floor with no shortcut!
        </p>
      </div>
    </div>
  )
}

/**
 * Page 6 Visual #3: Global PQC Migration Roadmap (2024-2035) + Gidney Qubit Collapse
 */
export function PostQuantumTimelineVisual({ time }: CryptoVisualProps) {
  const active = safeIndex(time * 0.55, 4)
  const milestones = [
    { yr: "Aug 2024", title: "NIST FIPS 203/204/205", note: "ML-KEM, ML-DSA & SLH-DSA finalized as federal standards." },
    { yr: "2025", title: "Gidney <1M Qubits & Hybrid Rollout", note: "20× qubit drop for RSA-2048; Chrome, Cloudflare, Apple PQ3 live." },
    { yr: "2030", title: "RSA-2048 & ECC-256 Deprecated", note: "NIST IR 8547 & NSA CNSA 2.0 phase-out deadline for new systems." },
    { yr: "2035", title: "Classical RSA/ECC Disallowed", note: "Complete global cutover to Post-Quantum cryptography required." },
  ]

  return (
    <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr] font-mono text-xs">
      <div className="grid gap-2 sm:grid-cols-2">
        {milestones.map((m, idx) => (
          <div
            key={m.yr}
            className={`rounded-sm border-[1.5px] p-3 transition-all ${
              idx === active
                ? "border-[#EC8B53] bg-[var(--bg-surface)] ring-2 ring-[#EC8B53] shadow-[2px_2px_0_#EC8B53]"
                : "border-[var(--border-medium)] bg-[var(--bg-stage)]"
            }`}
          >
            <span className="rounded-xs border border-[var(--ink-primary)] bg-[#EC8B53] px-1.5 py-0.5 text-[10px] font-bold text-[#1A202C]">
              {m.yr}
            </span>
            <div className="mt-1.5 font-bold">{m.title}</div>
            <p className="mt-1 text-[10px] leading-snug text-[var(--ink-secondary)]">{m.note}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col justify-between rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-3.5">
        <div className="text-[10px] font-bold uppercase">RSA-2048 PHYSICAL QUBIT ESTIMATES DROPPING</div>
        <div className="my-2 space-y-2.5 text-[11px]">
          <div>
            <div className="flex justify-between"><span>2012 Estimate</span><strong>~1 Billion qubits</strong></div>
            <div className="mt-1 h-3 w-full rounded-xs border border-[var(--ink-primary)] bg-[#A6C8F0]" />
          </div>
          <div>
            <div className="flex justify-between"><span>2019 (Gidney–Ekerå)</span><strong>20 Million qubits</strong></div>
            <div className="mt-1 h-3 w-[38%] rounded-xs border border-[var(--ink-primary)] bg-[#F5C378]" />
          </div>
          <div>
            <div className="flex justify-between text-[#C93B2B]"><span>2025 (Gidney + AI QEC)</span><strong>&lt; 1 Million qubits</strong></div>
            <div className="mt-1 h-3 w-[12%] rounded-xs border border-[#C93B2B] bg-[#F5A69E]" />
          </div>
        </div>
        <p className="text-[10px] text-[var(--ink-secondary)]">
          Algorithmic + AI error-correction breakthroughs shrink Q-Day hardware barriers faster than raw qubit scaling alone.
        </p>
      </div>
    </div>
  )
}
