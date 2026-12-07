import type { CryptoVisualProps } from "./useCryptoClock"
import { lerp, safeFract, safeIndex } from "./svg-primitives"
import { ISO_COLORS, IsoArrow, IsoBackdrop, IsoPacket, IsoPill } from "./iso-primitives"
import {
  IsoBankBuilding,
  IsoBlockCube,
  IsoCellTower,
  IsoHubTile,
  IsoPerson,
  IsoServerCluster,
  IsoVault,
} from "./iso-entities"

/**
 * Page 5 §1: Illustrated Isometric Comparison —
 * Top: Traditional Bank Rail (Alice -> Cell Tower -> Carrier -> Internet & Cloud -> Bank)
 * Bottom: Decentralized Crypto UTXO Rail (No Bank + Double-Spend Rejected by Full Nodes)
 */
export function CurrencyDoubleSpendIsoVisual({ time }: CryptoVisualProps) {
  const tBank = safeFract(time * 0.24)
  const tCrypto = safeFract(time * 0.24 + 0.15)

  // Bank rail gliding envelope (4 hops)
  const bankSeg = Math.floor(tBank * 4)
  const bankLocal = (tBank * 4) % 1
  const bankHops: [[number, number], [number, number]][] = [
    [[118, 128], [220, 174]],
    [[284, 174], [386, 224]],
    [[462, 224], [552, 184]],
    [[644, 152], [750, 118]],
  ]
  const [bStart, bEnd] = bankHops[Math.min(3, bankSeg)] ?? bankHops[0]
  const bx = lerp(bStart[0], bEnd[0], bankLocal)
  const by = lerp(bStart[1], bEnd[1], bankLocal)

  // Crypto rail gliding coin + blocked duplicate
  const cx1 = lerp(120, 294, Math.min(1, tCrypto * 2))
  const cy1 = lerp(374, 404, Math.min(1, tCrypto * 2))
  const cx2 = lerp(374, 536, Math.max(0, Math.min(1, (tCrypto - 0.35) * 1.9)))
  const cy2 = lerp(404, 372, Math.max(0, Math.min(1, (tCrypto - 0.35) * 1.9)))
  const cx3 = lerp(636, 774, Math.max(0, Math.min(1, (tCrypto - 0.6) * 2.5)))
  const cy3 = lerp(366, 390, Math.max(0, Math.min(1, (tCrypto - 0.6) * 2.5)))
  const dupX = lerp(376, 514, Math.min(1, tCrypto * 1.4))
  const dupY = lerp(424, 470, Math.min(1, tCrypto * 1.4))

  return (
    <svg
      viewBox="0 0 960 515"
      className="h-auto w-full select-none"
      role="img"
      aria-label="Isometric comparison of traditional bank payment rail versus decentralized cryptocurrency UTXO ledger blocking double-spends without a bank"
    >
      <IsoBackdrop id="iso-grid-cc-ds" width={960} height={515} />

      {/* Section 1 Banner */}
      <IsoPill x={480} y={24} label="1. TRADITIONAL RAIL: TRUST 1 CENTRAL BANK" icon="bank" compact />

      {/* Top Rail Arrows */}
      <IsoArrow x1={120} y1={134} x2={214} y2={178} time={time} />
      <IsoArrow x1={284} y1={180} x2={378} y2={226} time={time} />
      <IsoArrow x1={462} y1={230} x2={546} y2={192} time={time} />
      <IsoArrow x1={648} y1={158} x2={748} y2={124} time={time} />

      {/* Top Rail Entities (Reference Style!) */}
      <IsoPerson x={92} y={126} name="Alice" speech="balance?" speechIcon="phone" time={time} />
      <IsoCellTower x={252} y={174} label="cell tower" time={time} />
      <IsoHubTile x={422} y={220} label="Carrier" icon="network" />
      <IsoServerCluster x={598} y={172} label="internet & cloud" time={time} />
      <IsoBankBuilding x={816} y={120} label="Alice's bank" />

      <IsoPacket x={bx} y={by + 6} kind="envelope" />

      {/* Crisp Divider */}
      <line x1={28} y1={276} x2={932} y2={276} stroke={ISO_COLORS.ink} strokeWidth={1.2} strokeDasharray="6 6" opacity={0.35} />
      <IsoPill x={480} y={298} label="2. CRYPTO UTXO RAIL: NO BANK · DOUBLE-SPEND BLOCKED" icon="shield" compact />

      {/* Bottom Rail Arrows */}
      <IsoArrow x1={122} y1={374} x2={290} y2={402} time={time} color={ISO_COLORS.sageDeep} />
      <IsoArrow x1={374} y1={404} x2={534} y2={372} time={time} color={ISO_COLORS.sageDeep} />
      <IsoArrow x1={636} y1={366} x2={772} y2={390} time={time} color={ISO_COLORS.sageDeep} />
      <IsoArrow x1={374} y1={422} x2={528} y2={474} time={time} color={ISO_COLORS.coralDeep} dashed />

      {/* Bottom Rail Entities */}
      <IsoPerson
        x={92}
        y={380}
        name="Alice"
        speech="spend #481"
        speechIcon="coin"
        time={time}
      />
      <IsoHubTile
        x={334}
        y={410}
        label="UTXO Guard"
        sublabel="1 spend only"
        icon="coin"
        topFill="#FDF0E6"
        sideFill="#E8C6AE"
        active
      />
      <IsoServerCluster x={586} y={374} label="Full Nodes" time={time} />
      <IsoPerson
        x={816}
        y={404}
        name="Bob (Settled)"
        tunicColor={ISO_COLORS.cobalt}
        discColor="#86B6F6"
        hairColor="#2E2925"
        speech="+1.0 BTC ✓"
        speechIcon="coin"
        time={time}
      />

      {/* Blocked Double-Spend Callout */}
      <IsoPill x={614} y={482} label="✗ TX2 → Eve BLOCKED (UTXO #481 spent!)" icon="alert" danger compact />

      {/* Gliding Crypto Packets */}
      {tCrypto < 0.55 && <IsoPacket x={cx1} y={cy1} kind="coin" label="UTXO #481" />}
      {tCrypto >= 0.35 && tCrypto < 0.9 && <IsoPacket x={cx2} y={cy2} kind="coin" label="Valid ✓" />}
      {tCrypto >= 0.6 && <IsoPacket x={cx3} y={cy3} kind="coin" label="+1 BTC" />}
      <IsoPacket x={dupX} y={dupY} kind="conflict" label="DUP ✗" danger />
    </svg>
  )
}

/**
 * Page 5 §4: Isometric 3D-Extruded Bitcoin Halving Supply Staircase + UTXO vs Ethereum EIP-1559
 */
export function CurrencyEconomicsIsoVisual({ time }: CryptoVisualProps) {
  const halvings = [
    { yr: "2009", sub: "50 BTC", cum: "10.5M", h: 52 },
    { yr: "2012", sub: "25 BTC", cum: "15.75M", h: 78 },
    { yr: "2016", sub: "12.5 BTC", cum: "18.37M", h: 94 },
    { yr: "2020", sub: "6.25 BTC", cum: "19.68M", h: 104 },
    { yr: "2024", sub: "3.125 BTC", cum: "20.34M", h: 112 },
    { yr: "2140", sub: "0 (Fees)", cum: "21.0M", h: 118 },
  ]
  const epoch = safeIndex(time * 0.55, halvings.length)
  const cur = halvings[epoch] ?? halvings[0]
  const ethNonce = 142 + Math.max(0, Math.floor(time * 0.5))

  return (
    <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr] font-mono text-xs">
      {/* Left: Isometric Extruded Halving Supply Pillars on Diamond Drafting Paper */}
      <div className="overflow-hidden rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[#F9F4EA]">
        <svg viewBox="0 0 540 250" className="h-auto w-full select-none" role="img" aria-label="Isometric Bitcoin halving supply staircase converging to 21 million cap">
          <IsoBackdrop id="iso-grid-cc-econ" width={540} height={250} rx={0} />
          <IsoPill x={156} y={24} label="BITCOIN HALVING (21M CAP)" icon="coin" compact />
          <IsoPill x={436} y={24} label={`${cur.yr} · ${cur.sub}`} icon="block" fill="#FDF0E6" compact />

          {/* 21M Asymptote Dashed Ceiling */}
          <line x1={32} y1={72} x2={508} y2={72} stroke={ISO_COLORS.orangeDeep} strokeWidth={1.3} strokeDasharray="5 4" />
          <text x={504} y={66} textAnchor="end" fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={ISO_COLORS.orangeDeep}>
            21,000,000 BTC HARD CAP
          </text>

          {/* 6 Isometric Extruded Pillars */}
          {halvings.map((item, idx) => {
            const x = 68 + idx * 78
            const baseY = 198
            const topY = baseY - item.h
            const isActive = idx === epoch
            const topFill = isActive ? ISO_COLORS.orange : idx < epoch ? ISO_COLORS.tealLight : ISO_COLORS.amber
            const leftFill = isActive ? ISO_COLORS.orangeDeep : idx < epoch ? ISO_COLORS.teal : ISO_COLORS.amberDeep
            const rightFill = isActive ? "#B85222" : idx < epoch ? "#15736A" : "#B57614"

            return (
              <g key={item.yr}>
                <ellipse cx={x} cy={baseY + 8} rx={24} ry={10} fill={ISO_COLORS.shadow} />
                {/* Left face */}
                <polygon
                  points={`${x - 20},${topY} ${x},${topY + 10} ${x},${baseY + 10} ${x - 20},${baseY}`}
                  fill={leftFill}
                  stroke={ISO_COLORS.ink}
                  strokeWidth={1.5}
                  strokeLinejoin="round"
                />
                {/* Right face */}
                <polygon
                  points={`${x},${topY + 10} ${x + 20},${topY} ${x + 20},${baseY} ${x},${baseY + 10}`}
                  fill={rightFill}
                  stroke={ISO_COLORS.ink}
                  strokeWidth={1.5}
                  strokeLinejoin="round"
                />
                {/* Top diamond face */}
                <polygon
                  points={`${x},${topY - 10} ${x + 20},${topY} ${x},${topY + 10} ${x - 20},${topY}`}
                  fill={topFill}
                  stroke={ISO_COLORS.ink}
                  strokeWidth={1.5}
                  strokeLinejoin="round"
                />
                <text x={x} y={topY - 16} textAnchor="middle" fontSize={9} fontWeight={800} fontFamily="monospace" fill={ISO_COLORS.ink}>
                  {item.cum}
                </text>
                <text x={x} y={baseY + 25} textAnchor="middle" fontSize={9.5} fontWeight={isActive ? 800 : 600} fontFamily="monospace" fill={isActive ? ISO_COLORS.orangeDeep : ISO_COLORS.inkSoft}>
                  {item.yr}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Right: UTXO Melting vs Ethereum Account/Nonce/EIP-1559 Gas Burn */}
      <div className="flex flex-col justify-between gap-2.5 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4">
        <div className="font-bold">STATE MACHINE: UTXO vs ACCOUNT / GAS</div>
        <div className="rounded-sm border-[1.5px] border-amber-600/70 bg-amber-50 p-3 text-amber-950 dark:bg-amber-950/50 dark:text-amber-100">
          <div className="text-[10px] font-bold text-orange-700 dark:text-orange-300">BITCOIN UTXO MODEL (DIGITAL BILLS)</div>
          <div className="mt-1 text-[11px] leading-relaxed">
            Melt <strong>1.00 BTC</strong> bill → Mint <strong>0.65</strong> (Bob) + <strong>0.3498</strong> (Change) + <strong>0.0002</strong> (Miner)
          </div>
        </div>
        <div className="rounded-sm border-[1.5px] border-violet-600/70 bg-violet-50 p-3 text-violet-950 dark:bg-violet-950/50 dark:text-violet-100">
          <div className="flex items-center justify-between text-[10px] font-bold">
            <span>ETHEREUM ACCOUNT / EVM (EIP-1559)</span>
            <span className="rounded-xs bg-violet-600 px-1.5 py-0.5 text-[9px] text-white">nonce: #{ethNonce}</span>
          </div>
          <div className="mt-1 text-[11px] leading-relaxed">
            Alice.balance -= (0.65 ETH + Gas) · Bob.balance += 0.65 ETH
          </div>
          <div className="mt-1 text-[10px] text-rose-700 dark:text-rose-300">
            BaseFee burned permanently · PriorityTip → Staked Validator
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Page 5 §6: Animated Isometric Lightning 2-of-2 Payment Channel + 2-of-3 Multi-Sig Custody Vault
 */
export function CurrencyLightningIsoVisual({ time }: CryptoVisualProps) {
  const step = safeIndex(time * 0.9, 4)
  const aliceSats = [600, 560, 520, 580][step] ?? 600
  const bobSats = 1000 - aliceSats
  const ping = safeFract(time * 0.65)
  const forward = step !== 3
  const boltX = forward ? lerp(136, 482, ping) : lerp(482, 136, ping)
  const boltY = forward ? lerp(128, 128, ping) : lerp(128, 128, ping)

  const keyPulse = safeFract(time * 0.5)
  const k1x = lerp(692, 782, keyPulse)
  const k1y = lerp(96, 152, keyPulse)
  const k2x = lerp(892, 818, keyPulse)
  const k2y = lerp(96, 152, keyPulse)

  return (
    <svg
      viewBox="0 0 960 315"
      className="h-auto w-full select-none"
      role="img"
      aria-label="Isometric Lightning Network 2-of-2 instant payment channel above L1 blockchain paired with a 2-of-3 Multi-Sig hardware custody vault"
    >
      <IsoBackdrop id="iso-grid-cc-ln" width={960} height={315} />

      {/* Top Labels */}
      <IsoPill x={182} y={24} label="LIGHTNING 2-OF-2 CHANNEL (50ms · <1 SAT)" icon="bolt" fill="#FDF0E6" compact />
      <IsoPill x={796} y={24} label="2-OF-3 MULTI-SIG CUSTODY VAULT" icon="shield" compact />

      {/* Vertical Divider */}
      <line x1={620} y1={18} x2={620} y2={298} stroke={ISO_COLORS.ink} strokeWidth={1.2} strokeDasharray="5 5" opacity={0.35} />

      {/* LEFT: Lightning Off-Chain Channel */}
      <IsoArrow x1={134} y1={128} x2={266} y2={128} color={ISO_COLORS.orangeDeep} dashed time={time} doubleHead />
      <IsoArrow x1={356} y1={128} x2={482} y2={128} color={ISO_COLORS.orangeDeep} dashed time={time} doubleHead />

      {/* Vertical anchor lines down to L1 Settlement Blocks */}
      <line x1={104} y1={180} x2={212} y2={252} stroke={ISO_COLORS.inkSoft} strokeWidth={1.3} strokeDasharray="4 4" />
      <line x1={514} y1={180} x2={406} y2={252} stroke={ISO_COLORS.inkSoft} strokeWidth={1.3} strokeDasharray="4 4" />

      <IsoPerson
        x={102}
        y={128}
        name={`Alice: ${aliceSats}k`}
        speech="⚡ coffee $4"
        speechIcon="bolt"
        time={time}
      />
      <IsoHubTile
        x={310}
        y={128}
        label="Lightning"
        sublabel="HTLC 2-of-2"
        icon="bolt"
        topFill="#FDF0E6"
        sideFill="#E8C6AE"
        active
      />
      <IsoPerson
        x={518}
        y={128}
        name={`Bob: ${bobSats}k`}
        tunicColor={ISO_COLORS.cobalt}
        discColor="#86B6F6"
        hairColor="#2E2925"
        speech="instant ✓"
        speechIcon="coin"
        time={time}
      />

      {/* Zipping Lightning Bolt Packet */}
      <IsoPacket x={boltX} y={boltY} kind="bolt" label={forward ? "40k sats →" : "← 60k sats"} />

      {/* Bottom L1 Settlement Chain */}
      <IsoArrow x1={236} y1={258} x2={284} y2={258} color={ISO_COLORS.ink} />
      <IsoArrow x1={336} y1={258} x2={384} y2={258} color={ISO_COLORS.ink} />
      <IsoBlockCube x={212} y={258} label="OPEN" fillTop={ISO_COLORS.stoneTop} fillLeft={ISO_COLORS.stoneMid} fillRight={ISO_COLORS.stoneDark} />
      <IsoBlockCube x={310} y={258} label="#890k" />
      <IsoBlockCube x={408} y={258} label="CLOSE" fillTop={ISO_COLORS.sage} fillLeft="#4DA668" fillRight={ISO_COLORS.sageDeep} />
      <IsoPill x={310} y={295} label="Layer-1 Settlement (only open & close hit chain)" icon="block" compact />

      {/* RIGHT: 2-of-3 Multi-Sig Custody Vault */}
      <IsoArrow x1={692} y1={96} x2={780} y2={150} color={ISO_COLORS.sageDeep} dashed time={time} />
      <IsoArrow x1={892} y1={96} x2={820} y2={150} color={ISO_COLORS.sageDeep} dashed time={time} />
      <line x1={798} y1={246} x2={798} y2={266} stroke={ISO_COLORS.inkSoft} strokeWidth={1.3} strokeDasharray="3 3" />

      <IsoPill x={692} y={82} label="Key 1: Home ✓" icon="key" fill="#EBF7E8" compact />
      <IsoPill x={892} y={82} label="Key 2: Bank ✓" icon="key" fill="#EBF7E8" compact />
      <IsoVault x={798} y={176} label="2-of-3 Vault · UNLOCKED" unlocked />
      <IsoPill x={798} y={280} label="Key 3: Cold Backup (Standby)" icon="key" compact />

      {/* Animated signing packets from Key 1 & Key 2 into Vault */}
      <circle cx={k1x} cy={k1y} r={4.5} fill={ISO_COLORS.sage} stroke={ISO_COLORS.ink} strokeWidth={1.3} />
      <circle cx={k2x} cy={k2y} r={4.5} fill={ISO_COLORS.sage} stroke={ISO_COLORS.ink} strokeWidth={1.3} />
    </svg>
  )
}
