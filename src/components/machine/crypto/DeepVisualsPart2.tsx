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
 * Page 4 Visual #3: SPV Light Client Logarithmic Merkle Inclusion Proof
 */
export function BlockchainSpvVisual({ time, attackMode }: CryptoVisualProps) {
  const t = safeFract(time * 0.3)
  const proofPt = cubicPoint([338, 122], [410, 122], [470, 122], [538, 122], t)
  const verified = !attackMode && t > 0.65

  return (
    <svg
      viewBox="0 0 960 245"
      className="h-auto w-full select-none"
      role="img"
      aria-label="SPV light client verifying a transaction using only 2 sibling Merkle hashes against an 80-byte block header"
    >
      <rect width="960" height="245" fill={PALETTE.paper} rx={8} />
      <AnimatedConduit
        d="M 326 118 L 550 118"
        time={time}
        color={attackMode ? PALETTE.redDeep : PALETTE.orangeDeep}
        label="Merkle Proof: [H(TX1), H23] (64B)"
        labelPos={[438, 102]}
      />

      {/* Untrusted Full Node */}
      <EntityBox x={18} y={24} w={308} h={194} title="UNTRUSTED FULL NODE (600 GB)" badge="PROVIDES BRANCH" accent={PALETTE.blue}>
        <text x={28} y={56} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>Holds all 2,048 transactions in Block #1044.</text>
        <text x={28} y={72} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Phone asks: "Is TX0 really in Block #1044?"</text>
        <rect x={28} y={88} width={286} height={64} rx={4} fill={PALETTE.orangeTint} stroke={PALETTE.ink} strokeWidth={1} />
        <text x={36} y={106} fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>Only sends O(log₂ N) sibling hashes:</text>
        <text x={36} y={122} fontSize={8} fontFamily="monospace" fill={PALETTE.ink}>• Sibling 1: H(TX1) = 8e4c..19</text>
        <text x={36} y={138} fontSize={8} fontFamily="monospace" fill={PALETTE.ink}>• Sibling 2: H(23)  = 41b7..f0</text>
        <text x={28} y={176} fontSize={8} fontFamily="monospace" fill={PALETTE.orangeDeep}>Cannot lie without breaking SHA-256!</text>
        <text x={28} y={194} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Saves 99.98% bandwidth vs full block download</text>
      </EntityBox>

      {/* SPV Mobile Light Client */}
      <EntityBox
        x={550}
        y={24}
        w={392}
        h={194}
        title="MOBILE SPV LIGHT CLIENT (80 MB HEADERS)"
        badge={attackMode ? "✗ FORGED" : verified ? "✓ PROVEN" : "HASHING"}
        accent={attackMode ? PALETTE.red : PALETTE.green}
        danger={attackMode}
        active
      >
        <text x={560} y={56} fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>
          Local Trusted Header #1044 → MerkleRoot = 3c9e7b..04
        </text>
        <text x={560} y={78} fontSize={8.2} fontFamily="monospace" fill={PALETTE.inkSoft}>
          Step 1: H01   = SHA256( H(TX0) ∥ H(TX1) ) = {attackMode ? "e81f..!" : "9a4c..21"}
        </text>
        <text x={560} y={96} fontSize={8.2} fontFamily="monospace" fill={PALETTE.inkSoft}>
          Step 2: Root' = SHA256( H01 ∥ H(23) )     = {attackMode ? "ff09..33" : "3c9e7b..04"}
        </text>
        <rect
          x={560}
          y={114}
          width={370}
          height={54}
          rx={4}
          fill={attackMode ? PALETTE.redTint : PALETTE.greenTint}
          stroke={attackMode ? PALETTE.redDeep : PALETTE.greenDeep}
          strokeWidth={1.2}
        />
        <text x={570} y={134} fontSize={9} fontWeight={700} fontFamily="monospace" fill={attackMode ? PALETTE.redDeep : PALETTE.greenDeep}>
          {attackMode ? "✗ Root' (ff09..33) ≠ Header Root (3c9e7b..04)" : "✓ Root' (3c9e7b..04) == Header Root (3c9e7b..04)"}
        </text>
        <text x={570} y={152} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>
          {attackMode ? "Malicious Full Node caught faking TX!" : "TX0 mathematically proven inside Block #1044!"}
        </text>
        <text x={560} y={194} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>
          Only 352 bytes needed to prove 1 TX inside a 2,048-TX block.
        </text>
      </EntityBox>

      <PacketPill x={proofPt[0]} y={proofPt[1]} label="[H1, H23]" fill={attackMode ? PALETTE.red : PALETTE.orange} danger={attackMode} />
    </svg>
  )
}

/**
 * Page 5 Visual #3: Bitcoin Halving Supply Curve + UTXO vs Ethereum Account/Gas State Machine
 */
export function CurrencyEconomicsVisual({ time }: CryptoVisualProps) {
  const halvings = [
    { yr: "2009", sub: "50 BTC", cum: "10.5M", pct: 50 },
    { yr: "2012", sub: "25 BTC", cum: "15.75M", pct: 75 },
    { yr: "2016", sub: "12.5 BTC", cum: "18.37M", pct: 87.5 },
    { yr: "2020", sub: "6.25 BTC", cum: "19.68M", pct: 93.7 },
    { yr: "2024", sub: "3.125 BTC", cum: "20.34M", pct: 96.8 },
    { yr: "2140", sub: "0 BTC (Fees)", cum: "21.00M", pct: 100 },
  ]
  const epoch = safeIndex(time * 0.55, halvings.length)
  const cur = halvings[epoch] ?? halvings[0]
  const ethNonce = 142 + Math.max(0, Math.floor(time * 0.5))

  return (
    <div className="grid gap-4 lg:grid-cols-2 font-mono text-xs">
      {/* Left: Geometric Halving Supply Curve */}
      <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4">
        <div className="mb-3 flex h-7 items-center justify-between gap-2">
          <span className="truncate font-bold">BITCOIN HALVING ISSUANCE (21M CAP)</span>
          <span className="shrink-0 whitespace-nowrap rounded-xs border border-[var(--ink-primary)] bg-[#EC8B53] px-2 py-0.5 text-[10px] font-bold text-[#1A202C]">
            {cur.yr} · {cur.sub}
          </span>
        </div>
        <div className="flex h-[152px] items-end gap-2.5 border-b border-[var(--border-medium)] pb-2">
          {halvings.map((h, i) => {
            const barPx = Math.round(h.pct * 1.1)
            return (
              <div key={h.yr} className="flex flex-1 flex-col items-center justify-end gap-1">
                <span className="text-[9px] font-bold text-[var(--ink-secondary)]">{h.cum}</span>
                <div
                  className={`w-full rounded-t-xs border-[1.5px] border-[var(--ink-primary)] transition-colors ${
                    i === epoch
                      ? "bg-[#EC8B53]"
                      : i < epoch
                      ? "bg-emerald-500"
                      : "bg-sky-400"
                  }`}
                  style={{ height: `${barPx}px` }}
                />
                <span className="text-[9px] text-[var(--ink-muted)]">{h.yr}</span>
              </div>
            )
          })}
        </div>
        <p className="mt-2.5 text-[10px] text-[var(--ink-secondary)]">
          Every 210,000 blocks (~4 years), new coin issuance cuts in half—asymptotically converging to 21,000,000 BTC as fees replace subsidy.
        </p>
      </div>

      {/* Right: UTXO Melting vs Ethereum Account/Nonce/Gas Burn */}
      <div className="flex flex-col justify-between gap-2.5 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4">
        <div className="font-bold">STATE MACHINE: UTXO vs ACCOUNT / GAS</div>
        <div className="rounded-sm border border-amber-600/60 bg-amber-50 p-2.5 text-amber-950 dark:bg-amber-950/50 dark:text-amber-100">
          <div className="text-[10px] font-bold text-orange-700 dark:text-orange-300">BITCOIN UTXO MODEL (DIGITAL BILLS)</div>
          <div className="mt-1 text-[11px]">Melt 1.00 BTC bill → Mint 0.65 (Bob) + 0.3498 (Change) + 0.0002 (Miner)</div>
        </div>
        <div className="rounded-sm border border-violet-600/60 bg-violet-50 p-2.5 text-violet-950 dark:bg-violet-950/50 dark:text-violet-100">
          <div className="flex items-center justify-between text-[10px] font-bold">
            <span>ETHEREUM ACCOUNT / EVM (EIP-1559)</span>
            <span>nonce: #{ethNonce}</span>
          </div>
          <div className="mt-1 text-[11px]">Alice.balance -= (0.65 ETH + Gas) · Bob.balance += 0.65 ETH</div>
          <div className="mt-1 text-[10px] text-rose-700 dark:text-rose-300">🔥 BaseFee burned permanently · PriorityTip → Staked Validator</div>
        </div>
      </div>
    </div>
  )
}
