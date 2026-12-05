import * as React from "react"
import { Pickaxe, Send } from "lucide-react"
import { MathFormula } from "@/components/ui/math-formula"

function miniBlockHash(prev: string, data: string, nonce: number): string {
  const input = `${prev}|${data}|${nonce}`
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761) >>> 0
    h2 = Math.imul(h2 ^ ch, 1597334677) >>> 0
  }
  h1 = (Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)) >>> 0
  h2 = (Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)) >>> 0
  return h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0")
}

function mineNonce(prev: string, data: string, difficulty: number): number {
  const prefix = "0".repeat(difficulty)
  for (let n = 0; n < 60000; n++) {
    if (miniBlockHash(prev, data, n).startsWith(prefix)) return n
  }
  return 0
}

/**
 * Interactive Lab 4: Real Interactive Blockchain Miner & Live Tamper Cascade
 */
export function BlockchainMinerLab() {
  const [difficulty, setDifficulty] = React.useState<1 | 2>(2)
  const [blocks, setBlocks] = React.useState(() => {
    const d1 = "Alice -> Bob 2.5 BTC"
    const n1 = mineNonce("0000000000000000", d1, 2)
    const h1 = miniBlockHash("0000000000000000", d1, n1)
    const d2 = "Bob -> Carol 1.1 BTC"
    const n2 = mineNonce(h1, d2, 2)
    const h2 = miniBlockHash(h1, d2, n2)
    const d3 = "Carol -> Dave 0.4 BTC"
    const n3 = mineNonce(h2, d3, 2)
    return [
      { id: 1, data: d1, nonce: n1 },
      { id: 2, data: d2, nonce: n2 },
      { id: 3, data: d3, nonce: n3 },
    ]
  })

  const prefix = "0".repeat(difficulty)

  const computed = React.useMemo(() => {
    const out: { id: number; data: string; nonce: number; prev: string; hash: string; valid: boolean }[] = []
    let prevHash = "0000000000000000"
    let chainValid = true
    for (const b of blocks) {
      const hash = miniBlockHash(prevHash, b.data, b.nonce)
      const valid: boolean = chainValid && hash.startsWith(prefix)
      chainValid = valid
      out.push({ ...b, prev: prevHash, hash, valid })
      prevHash = hash
    }
    return out
  }, [blocks, prefix])

  const handleEdit = (idx: number, nextData: string) => {
    setBlocks((prev) => prev.map((b, i) => (i === idx ? { ...b, data: nextData } : b)))
  }

  const handleMine = (idx: number) => {
    const prevHash = idx === 0 ? "0000000000000000" : computed[idx - 1].hash
    const nextNonce = mineNonce(prevHash, blocks[idx].data, difficulty)
    setBlocks((prev) => prev.map((b, i) => (i === idx ? { ...b, nonce: nextNonce } : b)))
  }

  return (
    <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 shadow-[3px_3px_0_var(--ink-primary)]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold uppercase tracking-wide text-[var(--iso-claude-orange-hover)]">
          Interactive Lab · Edit Any Block &amp; Mine Valid Proof-of-Work Nonces
        </span>
        <div className="flex items-center gap-1.5 font-mono text-[10px]">
          <span className="text-[var(--ink-muted)]">Target:</span>
          {([1, 2] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDifficulty(d)}
              className={`rounded-xs border px-2 py-0.5 font-bold ${
                difficulty === d
                  ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]"
                  : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-primary)]"
              }`}
            >
              {"0".repeat(d)}xxx ({d} zero{d > 1 ? "s" : ""})
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3 font-mono text-xs">
        {computed.map((blk, idx) => (
          <div
            key={blk.id}
            className={`rounded-md border-[1.5px] p-3 transition-colors ${
              blk.valid
                ? "border-emerald-600/70 bg-emerald-50 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100"
                : "border-rose-600/70 bg-rose-50 text-rose-950 dark:bg-rose-950/50 dark:text-rose-100"
            }`}
          >
            <div className="flex items-center justify-between font-bold">
              <span>BLOCK #{blk.id}</span>
              <span className={blk.valid ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"}>
                {blk.valid ? "✓ VALID" : "✗ BROKEN"}
              </span>
            </div>
            <label className="mt-2 block text-[9px] uppercase opacity-75">
              TX Payload (Edit to tamper!)
              <input
                value={blk.data}
                onChange={(e) => handleEdit(idx, e.target.value)}
                className="mt-1 w-full rounded-xs border border-[var(--border-medium)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] text-[var(--ink-primary)]"
              />
            </label>
            <div className="mt-2 space-y-0.5 text-[10px] opacity-90">
              <div>prev: {blk.prev.slice(0, 12)}..</div>
              <div>nonce: <strong>{blk.nonce}</strong></div>
              <div className={`font-bold ${blk.valid ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"}`}>
                hash: {blk.hash.slice(0, 12)}..
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleMine(idx)}
              className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xs border-[1.5px] border-[var(--ink-primary)] bg-[#EC8B53] px-2 py-1 text-[10px] font-bold text-[#1A202C] hover:bg-[#D96D36] hover:text-white"
            >
              <Pickaxe className="size-3" />
              Mine Block #{blk.id}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * Interactive Lab 5: Live UTXO Coin-Splitting & Fee Market Simulator
 */
export function CurrencyUtxoLab() {
  const [sendBtc, setSendBtc] = React.useState(0.65)
  const [feeSatVb, setFeeSatVb] = React.useState(38)

  const utxoIn = 1.0
  const txVbytes = 141 // standard P2WPKH 1-in 2-out SegWit tx
  const feeBtc = Number(((txVbytes * feeSatVb) / 1e8).toFixed(6))
  const changeBtc = Math.max(0, Number((utxoIn - sendBtc - feeBtc).toFixed(6)))
  const eta = feeSatVb >= 30 ? "Next Block (~10 min)" : feeSatVb >= 12 ? "2–3 Blocks (~30 min)" : "Low Priority (~1–2 hrs)"

  return (
    <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 shadow-[3px_3px_0_var(--ink-primary)]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold uppercase tracking-wide text-[var(--iso-claude-orange-hover)]">
          Interactive Lab · UTXO Transaction Builder &amp; Fee Market Simulator
        </span>
        <span className="inline-flex items-center gap-1 rounded-xs border border-emerald-600/70 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
          <Send className="size-3" /> ETA: {eta}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2 font-mono text-xs">
        <div className="space-y-3 rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] p-3">
          <div>
            <div className="flex justify-between text-[11px]">
              <span>Send to Bob:</span>
              <strong className="text-[var(--iso-claude-orange-hover)]">{sendBtc.toFixed(2)} BTC</strong>
            </div>
            <input
              type="range"
              min={0.05}
              max={0.95}
              step={0.05}
              value={sendBtc}
              onChange={(e) => setSendBtc(Number(e.target.value))}
              className="mt-1 w-full accent-[#EC8B53]"
            />
          </div>
          <div>
            <div className="flex justify-between text-[11px]">
              <span>Miner Fee Rate ({txVbytes} vB):</span>
              <strong>{feeSatVb} sat/vB ({feeBtc.toFixed(6)} BTC)</strong>
            </div>
            <input
              type="range"
              min={2}
              max={100}
              step={2}
              value={feeSatVb}
              onChange={(e) => setFeeSatVb(Number(e.target.value))}
              className="mt-1 w-full accent-[#EC8B53]"
            />
          </div>
        </div>

        {/* Live Animated Visual Proportion Bar */}
        <div className="flex flex-col justify-between rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] p-3">
          <div className="text-[10px] font-bold uppercase text-[var(--ink-muted)]">
            Live UTXO Split (1.000000 BTC Input Consumed Whole)
          </div>
          <div className="my-2 flex h-7 w-full overflow-hidden rounded-sm border-[1.5px] border-[var(--ink-primary)] text-[#1A202C]">
            <div
              className="flex items-center justify-center bg-[#B8DFB0] text-[10px] font-bold transition-all"
              style={{ width: `${sendBtc * 100}%` }}
            >
              Bob {sendBtc.toFixed(2)}
            </div>
            <div
              className="flex items-center justify-center bg-[#A6C8F0] text-[10px] font-bold transition-all"
              style={{ width: `${Math.max(4, changeBtc * 100)}%` }}
            >
              Chg {changeBtc.toFixed(2)}
            </div>
            <div className="min-w-3 flex-1 bg-[#EC8B53]" title={`Miner Fee: ${feeBtc} BTC`} />
          </div>
          <div className="flex flex-wrap justify-between text-[10px] text-[var(--ink-secondary)]">
            <span>Out 0 (Bob): <strong>{sendBtc.toFixed(4)}</strong></span>
            <span>Out 1 (Change): <strong>{changeBtc.toFixed(6)}</strong></span>
            <span>Fee: <strong>{feeBtc.toFixed(6)}</strong></span>
          </div>
        </div>
      </div>

      <div className="mt-3 overflow-x-auto rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-stage)] px-3 py-1.5">
        <MathFormula
          latex={`1.000000\\text{ BTC} = {\\color{#2F7D3E}${sendBtc.toFixed(4)}}_{\\text{Bob}} + {\\color{#1A202C}${changeBtc.toFixed(6)}}_{\\text{Change}} + {\\color{#D96D36}${feeBtc.toFixed(6)}}_{\\text{Miner Fee}}`}
          displayMode={false}
        />
      </div>
    </div>
  )
}
