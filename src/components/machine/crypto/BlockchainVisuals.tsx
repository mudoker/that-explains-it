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

const PEERS: { id: string; x: number; y: number; role: string }[] = [
  { id: "N1", x: 390, y: 66, role: "Miner A" },
  { id: "N2", x: 515, y: 46, role: "Full Node" },
  { id: "N3", x: 645, y: 68, role: "Miner B" },
  { id: "N4", x: 432, y: 158, role: "Archive" },
  { id: "N5", x: 560, y: 148, role: "Full Node" },
  { id: "N6", x: 678, y: 162, role: "SPV Light" },
]

const PEER_LINKS: [number, number][] = [
  [0, 1], [1, 2], [0, 3], [1, 3], [1, 4], [2, 4], [2, 5], [3, 4], [4, 5],
]

/**
 * Page 4 Macro: Multi-Entity P2P Gossip Mesh, Fork Resolution & Hash-Linked Chain
 */
export function BlockchainMacroVisual({ time, attackMode }: CryptoVisualProps) {
  const gossipT = safeFract(time * 0.45)
  const txPt = cubicPoint([142, 108], [162, 108], [176, 108], [196, 108], safeFract(time * 0.55))
  const memToMesh = cubicPoint([330, 104], [346, 90], [362, 78], [374, 70], safeFract(time * 0.45 + 0.3))

  const blocks = [
    { num: 1041, prev: "00008a3c", hash: "00004f1e", merkle: "7a2b..91", broken: false },
    { num: 1042, prev: "00004f1e", hash: attackMode ? "9d71e4b2" : "0000c82a", merkle: attackMode ? "ff09..33!" : "3c9e..04", broken: attackMode },
    { num: 1043, prev: "0000c82a", hash: attackMode ? "e3a8120c" : "000019b7", merkle: "81de..f2", broken: attackMode },
    { num: 1044, prev: "000019b7", hash: attackMode ? "7c44aa91" : "0000a5d0", merkle: "19bf..6e", broken: attackMode },
  ]

  return (
    <svg
      viewBox="0 0 980 375"
      className="h-auto w-full select-none"
      role="img"
      aria-label="Distributed blockchain P2P gossip network, mempool, orphan fork, and hash-linked block chain"
    >
      <defs>
        <pattern id="grid-bc" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#E2E6EC" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect width="980" height="375" fill={PALETTE.paper} rx={8} />
      <rect width="980" height="375" fill="url(#grid-bc)" rx={8} />

      {/* Top Left: Wallets & Mempool */}
      <EntityBox x={18} y={48} w={116} h={124} title="USER WALLETS" badge="SIGN TX" accent={PALETTE.blue}>
        <text x={26} y={82} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>TX_81: A→B</text>
        <text x={26} y={98} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>TX_82: C→D</text>
        <text x={26} y={114} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>TX_83: E→F</text>
        <text x={26} y={142} fontSize={8} fontFamily="monospace" fill={PALETTE.orangeDeep}>Broadcast to peers</text>
      </EntityBox>

      <EntityBox x={204} y={48} w={120} h={124} title="MEMPOOL RAM" badge="PENDING" accent={PALETTE.amber}>
        <text x={212} y={82} fontSize={8} fontFamily="monospace" fill={PALETTE.ink}>Queue: 1,428 TXs</text>
        <text x={212} y={98} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Sorted by fee/vB</text>
        <rect x={212} y={110} width={102} height={14} rx={2} fill={PALETTE.orangeTint} stroke={PALETTE.ink} strokeWidth={0.8} />
        <text x={218} y={120} fontSize={7.5} fontFamily="monospace" fill={PALETTE.ink}>Top: 42 sat/vB</text>
        <rect x={212} y={129} width={102} height={14} rx={2} fill={PALETTE.surface} stroke={PALETTE.inkSoft} strokeWidth={0.8} />
        <text x={218} y={139} fontSize={7.5} fontFamily="monospace" fill={PALETTE.inkSoft}>Mid: 18 sat/vB</text>
      </EntityBox>

      {/* P2P Gossip Network Container */}
      <rect x={350} y={16} width={376} height={182} rx={8} fill={PALETTE.blueTint} opacity={0.38} stroke={PALETTE.ink} strokeWidth={1.3} strokeDasharray="5 4" />
      <text x={362} y={32} fontSize={9.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>
        GLOBAL P2P GOSSIP MESH (ZERO CENTRAL SERVER)
      </text>

      {/* P2P Links + Travelling Gossip Dots */}
      {PEER_LINKS.map(([a, b], idx) => {
        const pa = PEERS[a]
        const pb = PEERS[b]
        const localT = (gossipT + idx * 0.13) % 1
        const gx = pa.x + (pb.x - pa.x) * localT
        const gy = pa.y + (pb.y - pa.y) * localT
        return (
          <g key={`${a}-${b}`}>
            <line x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} stroke={PALETTE.inkSoft} strokeWidth={1.3} strokeDasharray="4 4" />
            <circle cx={gx} cy={gy} r={3.5} fill={attackMode ? PALETTE.redDeep : PALETTE.orange} stroke={PALETTE.ink} strokeWidth={0.9} />
          </g>
        )
      })}

      {/* P2P Peer Nodes */}
      {PEERS.map((p, idx) => {
        const pulse = Math.sin(time * 4 + idx) > 0.5
        return (
          <g key={p.id}>
            <circle
              cx={p.x}
              cy={p.y}
              r={pulse ? 19 : 16}
              fill="none"
              stroke={PALETTE.orange}
              strokeWidth={1.1}
              opacity={pulse ? 0.6 : 0.15}
            />
            <circle cx={p.x} cy={p.y} r={14} fill={idx === 5 ? PALETTE.green : idx === 0 || idx === 2 ? PALETTE.orange : PALETTE.surface} stroke={PALETTE.ink} strokeWidth={1.5} />
            <text x={p.x} y={p.y + 3.5} textAnchor="middle" fontSize={9} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>{p.id}</text>
            <text x={p.x} y={p.y + 25} textAnchor="middle" fontSize={7.8} fontFamily="monospace" fill={PALETTE.inkSoft}>{p.role}</text>
          </g>
        )
      })}

      {/* Right Top: Temporary Fork / Orphan Branch */}
      <EntityBox x={748} y={24} w={214} h={168} title="FORK RESOLUTION RULE" badge="LONGEST WINS" accent={PALETTE.violet}>
        <text x={756} y={56} fontSize={8.2} fontFamily="monospace" fill={PALETTE.ink}>If Miner A & B seal simultaneously:</text>
        <rect x={756} y={66} width={196} height={34} rx={4} fill={PALETTE.greenTint} stroke={PALETTE.greenDeep} strokeWidth={1} />
        <text x={764} y={80} fontSize={8} fontWeight={700} fontFamily="monospace" fill={PALETTE.greenDeep}>Branch A: #1043 → #1044 ✓</text>
        <text x={764} y={93} fontSize={7.5} fontFamily="monospace" fill={PALETTE.inkSoft}>Heaviest cumulative work (Canonical)</text>
        <rect x={756} y={108} width={196} height={34} rx={4} fill={PALETTE.slate} stroke={PALETTE.inkSoft} strokeDasharray="3 2" />
        <text x={764} y={122} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Branch B: #1043' (Orphaned)</text>
        <text x={764} y={135} fontSize={7.5} fontFamily="monospace" fill={PALETTE.inkSoft}>Unincluded TXs return to Mempool</text>
        <text x={756} y={162} fontSize={8} fontFamily="monospace" fill={PALETTE.orangeDeep}>All honest peers converge automatically</text>
      </EntityBox>

      {/* Conduits */}
      <AnimatedConduit d="M 134 108 L 204 108" time={time} color={PALETTE.inkSoft} />
      <AnimatedConduit d="M 324 108 C 348 86 368 72 390 66" time={time} color={PALETTE.orangeDeep} />
      <AnimatedConduit d="M 540 198 L 540 226" time={time} color={attackMode ? PALETTE.redDeep : PALETTE.greenDeep} label="Verified Blocks" labelPos={[606, 212]} />

      {/* Bottom: Canonical Hash-Linked Block Chain */}
      <text x={20} y={222} fontSize={9.5} fontWeight={700} fontFamily="monospace" fill={attackMode ? PALETTE.redDeep : PALETTE.ink}>
        {attackMode
          ? "⚠ TAMPER AVALANCHE: EDITING 1 BYTE IN BLOCK #1042 BREAKS ALL SUBSEQUENT HASH LINKS!"
          : "IMMUTABLE HASH-LINKED CHAIN (EACH BLOCK EMBEDS PREVIOUS BLOCK'S SHA-256² HASH)"}
      </text>

      {blocks.map((blk, i) => {
        const bx = 20 + i * 240
        const by = 232
        const nextLinkBroken = attackMode && i >= 1
        return (
          <g key={blk.num}>
            {i < blocks.length - 1 && (
              <AnimatedConduit
                d={`M ${bx + 216} ${by + 62} L ${bx + 240} ${by + 62}`}
                time={time}
                color={nextLinkBroken ? PALETTE.redDeep : PALETTE.greenDeep}
                speed={nextLinkBroken ? 0 : 24}
              />
            )}
            <EntityBox
              x={bx}
              y={by}
              w={216}
              h={126}
              title={`BLOCK #${blk.num}`}
              badge={blk.broken ? "INVALID!" : "SEALED"}
              accent={blk.broken ? PALETTE.red : i === 3 ? PALETTE.orange : PALETTE.green}
              danger={blk.broken}
              active={i === 3 || blk.broken}
            >
              <text x={bx + 8} y={by + 36} fontSize={8} fontFamily="monospace" fill={blk.broken && i > 1 ? PALETTE.redDeep : PALETTE.inkSoft}>
                prevHash: {blk.prev}.. {blk.broken && i > 1 ? "✗" : "✓"}
              </text>
              <text x={bx + 8} y={by + 52} fontSize={8} fontFamily="monospace" fill={blk.broken && i === 1 ? PALETTE.redDeep : PALETTE.ink}>
                merkleRt: {blk.merkle}
              </text>
              <text x={bx + 8} y={by + 68} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>
                nonce:    {108420 + i * 9411}
              </text>
              <rect
                x={bx + 8}
                y={by + 80}
                width={200}
                height={34}
                rx={4}
                fill={blk.broken ? PALETTE.redTint : PALETTE.greenTint}
                stroke={blk.broken ? PALETTE.redDeep : PALETTE.greenDeep}
                strokeWidth={1}
              />
              <text x={bx + 14} y={by + 95} fontSize={8} fontWeight={700} fontFamily="monospace" fill={blk.broken ? PALETTE.redDeep : PALETTE.greenDeep}>
                Hash: {blk.hash}..
              </text>
              <text x={bx + 14} y={by + 108} fontSize={7.5} fontFamily="monospace" fill={PALETTE.inkSoft}>
                {blk.broken ? "Failed PoW target & link!" : "Matches < 0000ffff target"}
              </text>
            </EntityBox>
          </g>
        )
      })}

      {/* Travelling Packets */}
      <PacketPill x={txPt[0]} y={txPt[1]} label="TX_81" fill={PALETTE.blue} />
      <PacketPill x={memToMesh[0]} y={memToMesh[1]} label="Batch" fill={PALETTE.amber} />
    </svg>
  )
}

/**
 * Page 4 Micro: Merkle Tree Hash Cascade + 80-Byte Block Header Nonce Grinder
 */
export function BlockchainMicroVisual({ time, attackMode }: CryptoVisualProps) {
  const activeLayer = safeIndex(time * 0.42, 4)
  const nonce = safeIndex(time * 6, 99999)
  const foundPow = nonce % 12 === 0
  const candidateHash = foundPow ? `00000${hexSlice(nonce, 11)}` : `${hexSlice(nonce + 7, 16)}`

  return (
    <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
      {/* Left: Merkle Tree Bottom-Up Hash Cascade */}
      <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <span className="font-bold">MERKLE TREE PAIRWISE HASH CASCADE</span>
          <span className="rounded-xs border border-[var(--ink-primary)] bg-[#EC8B53] px-2 py-0.5 text-[10px] font-bold text-[#1A202C]">
            {attackMode ? "TX1 TAMPERED → ROOT MUTATED!" : `STEP ${activeLayer + 1} / 4`}
          </span>
        </div>

        <svg viewBox="0 0 460 195" className="h-48 w-full" role="img" aria-label="Binary Merkle tree hashing 4 transactions up to Merkle root">
          <rect width="460" height="195" fill={PALETTE.paper} rx={6} />
          {/* Edges */}
          <line x1={230} y1={34} x2={120} y2={84} stroke={attackMode ? PALETTE.redDeep : PALETTE.ink} strokeWidth={1.6} />
          <line x1={230} y1={34} x2={340} y2={84} stroke={PALETTE.ink} strokeWidth={1.6} />
          <line x1={120} y1={84} x2={65} y2={145} stroke={PALETTE.ink} strokeWidth={1.4} />
          <line x1={120} y1={84} x2={175} y2={145} stroke={attackMode ? PALETTE.redDeep : PALETTE.ink} strokeWidth={1.6} />
          <line x1={340} y1={84} x2={285} y2={145} stroke={PALETTE.ink} strokeWidth={1.4} />
          <line x1={340} y1={84} x2={395} y2={145} stroke={PALETTE.ink} strokeWidth={1.4} />

          {/* Root */}
          <g transform="translate(155, 14)">
            <rect width={150} height={32} rx={5} fill={attackMode ? PALETTE.red : activeLayer === 3 ? PALETTE.orange : PALETTE.green} stroke={PALETTE.ink} strokeWidth={1.6} />
            <text x={75} y={13} textAnchor="middle" fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>MERKLE ROOT</text>
            <text x={75} y={25} textAnchor="middle" fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>
              {attackMode ? "ff09a2..33 (BROKEN)" : "3c9e7b..04"}
            </text>
          </g>

          {/* Mid Layer */}
          {[
            { x: 55, label: "H(01)", hash: attackMode ? "e81f..!" : "9a4c..", dirty: attackMode },
            { x: 275, label: "H(23)", hash: "41b7..", dirty: false },
          ].map((node) => (
            <g key={node.label} transform={`translate(${node.x}, 74)`}>
              <rect width={130} height={30} rx={4} fill={node.dirty ? PALETTE.red : activeLayer === 2 ? PALETTE.orange : PALETTE.violet} stroke={PALETTE.ink} strokeWidth={1.4} />
              <text x={65} y={13} textAnchor="middle" fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>{node.label}</text>
              <text x={65} y={24} textAnchor="middle" fontSize={8} fontFamily="monospace" fill={PALETTE.ink}>{node.hash}</text>
            </g>
          ))}

          {/* Leaf Transactions */}
          {[
            { x: 18, label: "TX 0", val: "A→B 2.0", dirty: false },
            { x: 128, label: "TX 1", val: attackMode ? "A→M 9.9!" : "C→D 0.5", dirty: attackMode },
            { x: 238, label: "TX 2", val: "E→F 1.2", dirty: false },
            { x: 348, label: "TX 3", val: "G→H 0.8", dirty: false },
          ].map((tx) => (
            <g key={tx.label} transform={`translate(${tx.x}, 142)`}>
              <rect width={94} height={36} rx={4} fill={tx.dirty ? PALETTE.red : activeLayer === 0 ? PALETTE.orange : PALETTE.blue} stroke={PALETTE.ink} strokeWidth={1.4} />
              <text x={47} y={14} textAnchor="middle" fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>{tx.label}</text>
              <text x={47} y={27} textAnchor="middle" fontSize={8} fontFamily="monospace" fill={PALETTE.ink}>{tx.val}</text>
            </g>
          ))}
        </svg>
      </div>

      {/* Right: 80-Byte Block Header & Live Nonce Grinder */}
      <div className="flex flex-col justify-between gap-2 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 font-mono text-xs">
        <div className="flex items-center justify-between">
          <span className="font-bold">80-BYTE BLOCK HEADER</span>
          <span className="text-[10px] text-[var(--ink-muted)]">SHA-256² NONCE SEARCH</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
          <div className="rounded-xs border border-[var(--border-medium)] bg-[var(--bg-stage)] p-2">
            <span className="block text-[9px] text-[var(--ink-muted)]">prevHash (32B)</span>
            <strong>00004f1e..c2</strong>
          </div>
          <div className="rounded-xs border border-[var(--border-medium)] bg-[var(--bg-stage)] p-2">
            <span className="block text-[9px] text-[var(--ink-muted)]">merkleRoot (32B)</span>
            <strong>{attackMode ? "ff09a2..33" : "3c9e7b..04"}</strong>
          </div>
          <div className="rounded-xs border border-[var(--border-medium)] bg-[var(--bg-stage)] p-2">
            <span className="block text-[9px] text-[var(--ink-muted)]">bits / target (4B)</span>
            <strong>&lt; 00000fff..</strong>
          </div>
          <div className="rounded-xs border-[1.5px] border-[var(--ink-primary)] bg-[var(--tint-sand-orange)] p-2">
            <span className="block text-[9px] text-[var(--iso-claude-orange-hover)]">LIVE NONCE (4B)</span>
            <strong>{nonce.toLocaleString()}</strong>
          </div>
        </div>
        <div
          className={`flex h-[58px] flex-col justify-center overflow-hidden rounded-sm border-[1.5px] px-2.5 py-1.5 text-[11px] ${
            foundPow
              ? "border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/55 dark:text-emerald-200"
              : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-secondary)]"
          }`}
        >
          <div className="text-[10px] uppercase">Candidate Header Hash:</div>
          <div className="mt-0.5 truncate font-bold">0x{candidateHash}... {foundPow ? "✓ VALID BLOCK FOUND!" : "→ retry nonce++"}</div>
        </div>
      </div>
    </div>
  )
}
