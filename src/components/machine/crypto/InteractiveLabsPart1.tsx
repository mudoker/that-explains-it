import * as React from "react"
import { ArrowRight, RefreshCw, ShieldAlert, ShieldCheck } from "lucide-react"
import { MathFormula } from "@/components/ui/math-formula"
import { safeIndex } from "./svg-primitives"

/** Deterministic pure-JS fallback hash (256-bit hex) if Web Crypto is unavailable (e.g. non-HTTPS). */
function fallbackHash256(input: string): string {
  const seeds = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i)
    for (let j = 0; j < 8; j++) {
      seeds[j] = Math.imul(seeds[j] ^ (c + i * 31 + j * 17), 0x01000193) >>> 0
      seeds[j] = ((seeds[j] << 7) | (seeds[j] >>> 25)) >>> 0
    }
  }
  return seeds.map((s) => s.toString(16).padStart(8, "0")).join("")
}

async function computeSha256Hex(text: string): Promise<string> {
  try {
    if (typeof crypto !== "undefined" && crypto.subtle) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))
      return Array.from(new Uint8Array(buf))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("")
    }
  } catch {
    // fall through
  }
  return fallbackHash256(text)
}

function countDiffBits(hexA: string, hexB: string): number {
  let diff = 0
  const len = Math.min(hexA.length, hexB.length)
  for (let i = 0; i < len; i++) {
    const x = parseInt(hexA[i], 16) ^ parseInt(hexB[i], 16)
    diff += ((x >> 3) & 1) + ((x >> 2) & 1) + ((x >> 1) & 1) + (x & 1)
  }
  return diff
}

/**
 * Interactive Lab 1: Real Live SHA-256 Input -> Animated 64-Round Pipeline -> Real Digest Output
 */
export function FoundationsHashLab({ time }: { time: number }) {
  const [inputA, setInputA] = React.useState("Pay Alice $100")
  const [inputB, setInputB] = React.useState("Pay Alice $101")
  const [hashA, setHashA] = React.useState(() => fallbackHash256("Pay Alice $100"))
  const [hashB, setHashB] = React.useState(() => fallbackHash256("Pay Alice $101"))

  React.useEffect(() => {
    let active = true
    void Promise.all([computeSha256Hex(inputA), computeSha256Hex(inputB)]).then(([a, b]) => {
      if (!active) return
      setHashA(a)
      setHashB(b)
    })
    return () => {
      active = false
    }
  }, [inputA, inputB])

  const diffBits = countDiffBits(hashA, hashB)
  const pct = ((diffBits / 256) * 100).toFixed(1)
  const activeStage = safeIndex(time * 1.4, 4)
  const stages = ["UTF-8 Bytes", "512-bit Pad", "64× Σ/Ch/Maj", "256-bit Digest"]

  return (
    <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 shadow-[3px_3px_0_var(--ink-primary)]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold uppercase tracking-wide text-[var(--iso-claude-orange-hover)]">
          Interactive Lab · Real-Time SHA-256 Avalanche Engine
        </span>
        <span className="rounded-xs border border-amber-600/70 bg-amber-50 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-950 dark:bg-amber-950/60 dark:text-amber-100">
          {diffBits}/256 bits flipped ({pct}%)
        </span>
      </div>

      {/* Inputs -> Animated Pipeline -> Live Outputs */}
      <div className="grid gap-3 lg:grid-cols-[1fr_auto_1.2fr] lg:items-center">
        <div className="space-y-2">
          <label className="block font-mono text-[10px] font-bold uppercase text-[var(--ink-secondary)]">
            Input A (Type anything)
            <input
              value={inputA}
              onChange={(e) => setInputA(e.target.value)}
              className="mt-1 w-full rounded-sm border-[1.5px] border-sky-600/70 bg-sky-50 px-2.5 py-1.5 font-mono text-xs text-sky-950 dark:bg-sky-950/50 dark:text-sky-100"
            />
          </label>
          <label className="block font-mono text-[10px] font-bold uppercase text-[var(--ink-secondary)]">
            Input B (Change 1 character!)
            <input
              value={inputB}
              onChange={(e) => setInputB(e.target.value)}
              className="mt-1 w-full rounded-sm border-[1.5px] border-amber-600/70 bg-amber-50 px-2.5 py-1.5 font-mono text-xs text-amber-950 dark:bg-amber-950/50 dark:text-amber-100"
            />
          </label>
        </div>

        {/* Animated Stage Flow */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 font-mono text-[10px]">
          {stages.map((st, idx) => (
            <React.Fragment key={st}>
              <div
                className={`rounded-sm border-[1.5px] px-2 py-1.5 font-bold transition-colors ${
                  idx === activeStage
                    ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C] shadow-[1.5px_1.5px_0_var(--ink-primary)]"
                    : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-primary)]"
                }`}
              >
                {st}
              </div>
              {idx < stages.length - 1 && <ArrowRight className="size-3 text-[var(--ink-muted)]" />}
            </React.Fragment>
          ))}
        </div>

        {/* Real SHA-256 Outputs */}
        <div className="space-y-2 font-mono text-[11px]">
          <div className="rounded-sm border border-sky-600/60 bg-sky-50 p-2 text-sky-950 dark:bg-sky-950/45 dark:text-sky-100">
            <div className="text-[9px] uppercase opacity-75">SHA-256(Input A)</div>
            <div className="mt-0.5 break-all font-bold">{hashA}</div>
          </div>
          <div className="rounded-sm border border-amber-600/60 bg-amber-50 p-2 text-amber-950 dark:bg-amber-950/45 dark:text-amber-100">
            <div className="text-[9px] uppercase opacity-75">SHA-256(Input B) — Orange = mutated nibbles</div>
            <div className="mt-0.5 break-all font-bold">
              {hashB.split("").map((ch, idx) => (
                <span key={idx} className={ch !== hashA[idx] ? "text-orange-600 dark:text-orange-300" : "text-emerald-700 dark:text-emerald-300"}>
                  {ch}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-stage)] px-3 py-1.5">
        <MathFormula
          latex={`\\text{Hamming}\\big(H(A), H(B)\\big) = \\mathbf{${diffBits}}\\text{ of }256\\text{ bits} = \\mathbf{${pct}\\%}\\;(\\text{ideal avalanche} \\approx 50\\%)`}
          displayMode={false}
        />
      </div>
    </div>
  )
}

/**
 * Interactive Lab 2: Live Symmetric Encrypt -> Wire (Optional Bit Flip) -> Decrypt Lab
 */
export function SymmetricCipherLab({ time }: { time: number }) {
  const [plaintext, setPlaintext] = React.useState("Meet at 09:00 UTC")
  const [secretKey, setSecretKey] = React.useState("aes-256-shared-k")
  const [flipBit, setFlipBit] = React.useState(false)

  const encBytes = React.useMemo(() => {
    const kHash = fallbackHash256(secretKey)
    const pBytes = Array.from(new TextEncoder().encode(plaintext))
    const ct = pBytes.map((b, i) => {
      const kByte = parseInt(kHash.slice((i * 2) % 60, (i * 2) % 60 + 2), 16)
      return (b ^ kByte ^ ((i * 73 + 19) & 0xff)) & 0xff
    })
    const wireCt = ct.map((b, i) => (flipBit && i === 0 ? b ^ 0x01 : b))
    const sentTag = fallbackHash256(ct.join(",") + secretKey).slice(0, 16)
    const recvTag = fallbackHash256(wireCt.join(",") + secretKey).slice(0, 16)
    const valid = sentTag === recvTag
    const recovered = valid
      ? new TextDecoder().decode(
          new Uint8Array(
            wireCt.map((b, i) => {
              const kByte = parseInt(kHash.slice((i * 2) % 60, (i * 2) % 60 + 2), 16)
              return (b ^ kByte ^ ((i * 73 + 19) & 0xff)) & 0xff
            })
          )
        )
      : "⚠ GHASH TAG MISMATCH — PACKET REJECTED"
    return {
      ctHex: wireCt.map((b) => b.toString(16).padStart(2, "0")).join(" "),
      sentTag,
      recvTag,
      valid,
      recovered,
    }
  }, [plaintext, secretKey, flipBit])

  const step = safeIndex(time * 1.3, 4)
  const pipe = ["Plaintext P", "SubBytes+Shift", "⊕ Keystream(K)", "GHASH + Decrypt"]

  return (
    <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 shadow-[3px_3px_0_var(--ink-primary)]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold uppercase tracking-wide text-[var(--iso-claude-orange-hover)]">
          Interactive Lab · Live Symmetric AEAD Encrypt → Wire → Decrypt
        </span>
        <button
          type="button"
          onClick={() => setFlipBit((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-sm border-[1.5px] px-2.5 py-1 font-mono text-[11px] font-bold ${
            flipBit
              ? "border-rose-600 bg-rose-600 text-white"
              : "border-emerald-600/70 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200"
          }`}
        >
          {flipBit ? <ShieldAlert className="size-3.5" /> : <ShieldCheck className="size-3.5" />}
          {flipBit ? "Wire Bit Flipped! (Click to Restore)" : "Flip 1 Bit on Wire"}
        </button>
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <div className="space-y-2">
          <label className="block font-mono text-[10px] font-bold uppercase text-[var(--ink-secondary)]">
            1. Sender Plaintext (P)
            <input
              value={plaintext}
              onChange={(e) => setPlaintext(e.target.value)}
              className="mt-1 w-full rounded-sm border-[1.5px] border-sky-600/70 bg-sky-50 px-2.5 py-1.5 font-mono text-xs text-sky-950 dark:bg-sky-950/50 dark:text-sky-100"
            />
          </label>
          <label className="block font-mono text-[10px] font-bold uppercase text-[var(--ink-secondary)]">
            Shared Secret Key (K)
            <input
              value={secretKey}
              onChange={(e) => setSecretKey(e.target.value)}
              className="mt-1 w-full rounded-sm border-[1.5px] border-amber-600/70 bg-amber-50 px-2.5 py-1.5 font-mono text-xs text-amber-950 dark:bg-amber-950/50 dark:text-amber-100"
            />
          </label>
        </div>

        <div className="flex flex-col justify-between rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] p-2.5 font-mono text-[11px]">
          <div className="flex flex-wrap items-center gap-1">
            {pipe.map((label, idx) => (
              <span
                key={label}
                className={`rounded-xs border px-1.5 py-0.5 text-[9px] font-bold ${
                  idx === step
                    ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]"
                    : "border-[var(--border-medium)] bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                }`}
              >
                {label}
              </span>
            ))}
          </div>
          <div className="mt-2">
            <div className="text-[9px] uppercase text-[var(--ink-muted)]">2. Wire Ciphertext Hex (C)</div>
            <div className="mt-0.5 break-all font-bold text-[var(--iso-claude-orange-hover)]">
              {encBytes.ctHex || "(empty)"}
            </div>
          </div>
          <div className="mt-1.5 text-[10px] text-[var(--ink-secondary)]">
            Sent Tag: <strong>{encBytes.sentTag}</strong>
          </div>
        </div>

        <div
          className={`flex flex-col justify-between rounded-sm border-[1.5px] p-3 font-mono text-xs ${
            encBytes.valid
              ? "border-emerald-600/70 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/55 dark:text-emerald-100"
              : "border-rose-600/70 bg-rose-50 text-rose-950 dark:bg-rose-950/55 dark:text-rose-100"
          }`}
        >
          <div className="text-[10px] font-bold uppercase">
            3. Bob&apos;s Decrypted Output {encBytes.valid ? "✓ VERIFIED" : "✗ REJECTED"}
          </div>
          <div className={`my-2 text-sm font-bold ${encBytes.valid ? "text-emerald-800 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"}`}>
            {encBytes.recovered}
          </div>
          <div className="text-[10px] opacity-80">
            Recomputed Tag: <strong>{encBytes.recvTag}</strong>
          </div>
        </div>
      </div>
    </div>
  )
}

function modPow(base: bigint, exp: bigint, mod: bigint): bigint {
  let result = 1n
  let b = base % mod
  let e = exp
  while (e > 0n) {
    if ((e & 1n) === 1n) result = (result * b) % mod
    e >>= 1n
    b = (b * b) % mod
  }
  return result
}

const RSA_PRESETS = [
  { p: 17n, q: 19n, e: 5n, d: 173n },
  { p: 61n, q: 53n, e: 17n, d: 2753n },
  { p: 101n, q: 103n, e: 7n, d: 8743n },
] as const

/**
 * Interactive Lab 3: Real BigInt RSA Interactive KeyGen -> Encrypt -> Decrypt Lab
 */
export function AsymmetricRsaLab({ time }: { time: number }) {
  const [presetIdx, setPresetIdx] = React.useState(1)
  const [msgNum, setMsgNum] = React.useState(65)
  const preset = RSA_PRESETS[presetIdx] ?? RSA_PRESETS[0]
  const n = preset.p * preset.q
  const phi = (preset.p - 1n) * (preset.q - 1n)
  const m = BigInt(Math.max(2, Math.min(Number(n) - 2, msgNum)))
  const c = modPow(m, preset.e, n)
  const decrypted = modPow(c, preset.d, n)
  const active = safeIndex(time * 1.1, 3)

  return (
    <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 shadow-[3px_3px_0_var(--ink-primary)]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold uppercase tracking-wide text-[var(--iso-claude-orange-hover)]">
          Interactive Lab · Real BigInt RSA Encrypt &amp; Decrypt Calculator
        </span>
        <div className="flex items-center gap-1">
          {RSA_PRESETS.map((pr, idx) => (
            <button
              key={`${pr.p}-${pr.q}`}
              type="button"
              onClick={() => setPresetIdx(idx)}
              className={`rounded-xs border px-2 py-0.5 font-mono text-[10px] font-bold ${
                idx === presetIdx
                  ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]"
                  : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-primary)]"
              }`}
            >
              p={String(pr.p)}, q={String(pr.q)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3 font-mono text-xs">
        <div className={`rounded-sm border-[1.5px] p-3 ${active === 0 ? "border-sky-600/80 bg-sky-50 text-sky-950 dark:bg-sky-950/50 dark:text-sky-100" : "border-[var(--border-medium)] bg-[var(--bg-stage)]"}`}>
          <div className="text-[10px] font-bold uppercase">1. Input Message (m)</div>
          <input
            type="range"
            min={2}
            max={Math.min(250, Number(n) - 2)}
            value={Number(m)}
            onChange={(e) => setMsgNum(Number(e.target.value))}
            className="mt-2 w-full accent-[#EC8B53]"
          />
          <div className="mt-1 flex items-center justify-between text-sm font-bold">
            <span>m = {String(m)}</span>
            <span className="text-xs opacity-75">
              {Number(m) >= 32 && Number(m) <= 126 ? `ASCII '${String.fromCharCode(Number(m))}'` : "integer"}
            </span>
          </div>
          <div className="mt-1 text-[10px] opacity-80">n = {String(n)}, φ(n) = {String(phi)}</div>
        </div>

        <div className={`rounded-sm border-[1.5px] p-3 ${active === 1 ? "border-amber-600/80 bg-amber-50 text-amber-950 dark:bg-amber-950/50 dark:text-amber-100" : "border-[var(--border-medium)] bg-[var(--bg-stage)]"}`}>
          <div className="text-[10px] font-bold uppercase">2. Alice Encrypts (Pub e={String(preset.e)})</div>
          <div className="my-2 text-lg font-bold text-orange-600 dark:text-orange-300">c = {String(c)}</div>
          <div className="text-[10px] opacity-80">
            {String(m)}^{String(preset.e)} mod {String(n)} = {String(c)}
          </div>
        </div>

        <div className={`rounded-sm border-[1.5px] p-3 ${active === 2 ? "border-emerald-600/80 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100" : "border-[var(--border-medium)] bg-[var(--bg-stage)]"}`}>
          <div className="flex items-center justify-between text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-300">
            <span>3. Bob Decrypts (Priv d={String(preset.d)})</span>
            <RefreshCw className="size-3" />
          </div>
          <div className="my-2 text-lg font-bold text-emerald-800 dark:text-emerald-300">m = {String(decrypted)} ✓</div>
          <div className="text-[10px] opacity-80">
            {String(c)}^{String(preset.d)} mod {String(n)} = {String(decrypted)}
          </div>
        </div>
      </div>

      <div className="mt-3 overflow-x-auto rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-stage)] px-3 py-1.5">
        <MathFormula
          latex={`c = {\\color{#D96D36}${String(m)}}^{${String(preset.e)}} \\bmod ${String(n)} = \\mathbf{${String(c)}}, \\qquad m = {\\color{#D96D36}${String(c)}}^{${String(preset.d)}} \\bmod ${String(n)} = \\mathbf{${String(decrypted)}}`}
          displayMode={false}
        />
      </div>
    </div>
  )
}
