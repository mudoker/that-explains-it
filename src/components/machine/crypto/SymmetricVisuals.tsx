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
 * Page 2 Macro: 9-Entity Symmetric AES-256-GCM Encrypt / Decrypt Pipeline
 */
export function SymmetricMacroVisual({ time, attackMode }: CryptoVisualProps) {
  // Single synchronized cycle: 0..0.28 Key Schedule -> 0.28..0.76 Wire -> 0.76..1.00 Bob Decrypt
  const cycle = safeFract(time * 0.18)
  const blockNum = Math.max(0, Math.floor(time * 0.18)) + 1
  const nonceHex = `7f3c91a0${String(blockNum).padStart(4, "0")}`
  const ctHex = hexSlice(blockNum * 17, 8)
  const forgedHex = attackMode ? "e0" + ctHex.slice(2) : ctHex

  const keyPhase = cycle < 0.28
  const keyT = Math.min(1, cycle / 0.28)
  const keyL = cubicPoint([384, 52], [336, 54], [306, 80], [296, 110], keyT)
  const keyR = cubicPoint([596, 52], [644, 54], [674, 80], [684, 110], keyT)

  const wirePhase = cycle >= 0.28 && cycle < 0.76
  const wireT = Math.max(0, Math.min(1, (cycle - 0.28) / 0.48))
  const wirePt = cubicPoint([422, 178], [468, 178], [512, 178], [558, 178], wireT)
  const isForged = attackMode && wireT > 0.5
  const tagFail = attackMode && cycle >= 0.76

  return (
    <svg
      viewBox="0 0 980 355"
      className="h-auto w-full select-none"
      role="img"
      aria-label="Symmetric AES-256-GCM encryption and decryption pipeline with shared secret key, nonce, GHASH tag, and Eve"
    >
      <defs>
        <pattern id="grid-sym" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#E2E6EC" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect width="980" height="355" fill={PALETTE.paper} rx={8} />
      <rect width="980" height="355" fill="url(#grid-sym)" rx={8} />

      {/* Shared Key Vault at Top Center */}
      <EntityBox x={388} y={16} w={204} h={64} title="SHARED SECRET KEY (K)" badge="256-BIT" accent={PALETTE.orange} active>
        <text x={396} y={49} fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>K = 8f3a..c91b (Identical)</text>
        <text x={396} y={65} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Pre-shared via ECDHE · Never on wire</text>
      </EntityBox>

      {/* Key Distribution Conduits */}
      <AnimatedConduit d="M 388 48 C 310 48 295 82 295 118" time={time} color={PALETTE.orangeDeep} label="Key Schedule" labelPos={[310, 56]} />
      <AnimatedConduit d="M 592 48 C 670 48 685 82 685 118" time={time} color={PALETTE.orangeDeep} label="Same Key K" labelPos={[670, 56]} />

      {/* Main Data Conduits */}
      <AnimatedConduit d="M 164 175 L 204 175" time={time} color={PALETTE.inkSoft} />
      <AnimatedConduit d="M 164 274 C 190 274 190 212 204 212" time={time} color={PALETTE.amber} />
      <AnimatedConduit
        d="M 412 178 L 568 178"
        time={time}
        color={attackMode ? PALETTE.redDeep : PALETTE.orangeDeep}
        speed={36}
        label={attackMode ? "TAMPERED CT!" : "UNTRUSTED WIRE"}
        labelPos={[490, 150]}
      />
      <AnimatedConduit d="M 490 175 L 490 248" time={time} color={PALETTE.redDeep} speed={attackMode ? 36 : 16} />
      <AnimatedConduit d="M 776 175 L 814 175" time={time} color={tagFail ? PALETTE.redDeep : PALETTE.greenDeep} />

      {/* Left: Plaintext + Nonce */}
      <EntityBox x={20} y={120} w={144} h={108} title="PLAINTEXT P" badge={`BLK #${blockNum}`} accent={PALETTE.blue} active={cycle < 0.28}>
        <text x={28} y={154} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>16-byte block:</text>
        <text x={28} y={170} fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>"TRANSFER 500"</text>
        <text x={28} y={188} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>54 52 41 4e 53...</text>
        <text x={28} y={208} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>4×4 byte state</text>
      </EntityBox>

      <EntityBox x={20} y={244} w={144} h={74} title="NONCE + CTR" badge="96+32b" accent={PALETTE.amber}>
        <text x={28} y={278} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>IV: {nonceHex}</text>
        <text x={28} y={294} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Fresh per message!</text>
        <text x={28} y={308} fontSize={8} fontFamily="monospace" fill={PALETTE.orangeDeep}>Blocks ECB patterns</text>
      </EntityBox>

      {/* AES-GCM Encrypt Core */}
      <EntityBox x={204} y={118} w={208} h={198} title="AES-256-GCM ENCRYPT" badge="14 ROUNDS" accent={PALETTE.orange} active={cycle >= 0.12 && cycle < 0.45}>
        <text x={212} y={150} fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>1. Key Expansion: K0 → K14</text>
        <text x={212} y={166} fontSize={8.5} fontFamily="monospace" fill={PALETTE.inkSoft}>2. SubBytes (Rijndael S-Box)</text>
        <text x={212} y={182} fontSize={8.5} fontFamily="monospace" fill={PALETTE.inkSoft}>3. ShiftRows (0, 1, 2, 3)</text>
        <text x={212} y={198} fontSize={8.5} fontFamily="monospace" fill={PALETTE.inkSoft}>4. MixColumns (GF(2⁸))</text>
        <text x={212} y={214} fontSize={8.5} fontFamily="monospace" fill={PALETTE.inkSoft}>5. AddRoundKey (⊕ K_r)</text>
        <rect x={212} y={228} width={192} height={36} rx={4} fill={PALETTE.violetTint} stroke={PALETTE.ink} strokeWidth={1} />
        <text x={220} y={244} fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>GHASH AUTH TAG (128b)</text>
        <text x={220} y={257} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Tag = Σ C_i·H^i ⊕ E_K(IV)</text>
        <text x={212} y={286} fontSize={8} fontFamily="monospace" fill={PALETTE.orangeDeep}>Out: [Nonce ∥ {ctHex} ∥ Tag]</text>
      </EntityBox>

      {/* Eve / Forgery in Middle */}
      <EntityBox
        x={424}
        y={248}
        w={132}
        h={88}
        title={attackMode ? "FORGERY BIT-FLIP" : "EVE (SNIFFER)"}
        badge={attackMode ? "ATTACK" : "BLIND"}
        accent={PALETTE.red}
        danger={attackMode}
        active={attackMode && cycle > 0.42 && cycle < 0.7}
      >
        <text x={432} y={280} fontSize={8} fontFamily="monospace" fill={attackMode ? PALETTE.redDeep : PALETTE.inkSoft}>
          {attackMode ? "Flips byte[0] ^ 0xFF" : "Sees uniform noise"}
        </text>
        <text x={432} y={296} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>
          {attackMode ? `C' = ${forgedHex}` : `CT: ${ctHex}..`}
        </text>
        <text x={432} y={312} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>
          {attackMode ? "No K → bad GHASH!" : "2^256 key space"}
        </text>
      </EntityBox>

      {/* AES-GCM Decrypt Core */}
      <EntityBox
        x={568}
        y={118}
        w={208}
        h={198}
        title="AES-256-GCM DECRYPT"
        badge={tagFail ? "ABORT!" : "MIRROR"}
        accent={tagFail ? PALETTE.red : PALETTE.green}
        danger={tagFail}
        active={cycle > 0.62}
      >
        <rect x={576} y={146} width={192} height={42} rx={4} fill={tagFail ? PALETTE.redTint : PALETTE.greenTint} stroke={tagFail ? PALETTE.redDeep : PALETTE.ink} strokeWidth={1} />
        <text x={584} y={163} fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={tagFail ? PALETTE.redDeep : PALETTE.greenDeep}>
          1. VERIFY GHASH: {tagFail ? "✗ FAIL!" : "✓ MATCH"}
        </text>
        <text x={584} y={178} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>
          {tagFail ? "T' ≠ T → Halts immediately" : "Authenticity proven first"}
        </text>
        <text x={576} y={208} fontSize={8.5} fontFamily="monospace" fill={PALETTE.inkSoft}>2. Derive same K0..K14</text>
        <text x={576} y={224} fontSize={8.5} fontFamily="monospace" fill={PALETTE.inkSoft}>3. Keystream = AES_K(IV∥ctr)</text>
        <text x={576} y={240} fontSize={8.5} fontFamily="monospace" fill={PALETTE.inkSoft}>4. Plaintext = C ⊕ Keystream</text>
        <text x={576} y={260} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>(or InvShift/InvSub/InvMix)</text>
        <text x={576} y={288} fontSize={8} fontWeight={700} fontFamily="monospace" fill={tagFail ? PALETTE.redDeep : PALETTE.greenDeep}>
          {tagFail ? "Zero corrupted bytes released" : "Exact original bytes restored"}
        </text>
      </EntityBox>

      {/* Output Plaintext */}
      <EntityBox
        x={814}
        y={120}
        w={146}
        h={108}
        title="RECOVERED P"
        badge={tagFail ? "ERROR" : "EXACT"}
        accent={tagFail ? PALETTE.red : PALETTE.green}
        danger={tagFail}
      >
        <text x={822} y={156} fontSize={9} fontWeight={700} fontFamily="monospace" fill={tagFail ? PALETTE.redDeep : PALETTE.greenDeep}>
          {tagFail ? "⚠ TAG INVALID" : '✓ "TRANSFER 500"'}
        </text>
        <text x={822} y={176} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>
          {tagFail ? "Ciphertext discarded" : "54 52 41 4e 53..."}
        </text>
        <text x={822} y={196} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>
          {tagFail ? "AEAD protected app" : "100% bit-identical"}
        </text>
      </EntityBox>

      {/* Moving Packets — strictly synchronized with cycle */}
      {keyPhase && <PacketPill x={keyL[0]} y={keyL[1]} label="K_256" fill={PALETTE.orange} />}
      {keyPhase && <PacketPill x={keyR[0]} y={keyR[1]} label="K_256" fill={PALETTE.orange} />}
      {wirePhase && (
        <PacketPill
          x={wirePt[0]}
          y={wirePt[1]}
          label={isForged ? `[${forgedHex.slice(0, 6)}!|T]` : `[IV|${ctHex.slice(0, 6)}|T]`}
          fill={isForged ? PALETTE.red : PALETTE.orange}
          danger={isForged}
        />
      )}
    </svg>
  )
}

const AES_STAGES = [
  { name: "SubBytes", desc: "Non-linear Rijndael S-Box lookup in GF(2⁸) — destroys linear structure (Confusion)", inverse: "InvSubBytes (Inverse S-Box)" },
  { name: "ShiftRows", desc: "Row 0 shifts 0, Row 1 shifts ←1, Row 2 shifts ←2, Row 3 shifts ←3 bytes", inverse: "InvShiftRows (Cyclic right shift →)" },
  { name: "MixColumns", desc: "Each 4-byte column multiplies by MDS matrix [2 3 1 1] in GF(2⁸) (Diffusion)", inverse: "InvMixColumns ([14 11 13 9])" },
  { name: "AddRoundKey", desc: "Bitwise XOR of all 16 state bytes with expanded 128-bit Round Key K[r]", inverse: "AddRoundKey (XOR is self-inverse!)" },
] as const

const BASE_BYTES = [
  "54", "52", "41", "4e",
  "53", "46", "45", "52",
  "20", "35", "30", "30",
  "2e", "30", "30", "24",
]

const SUB_BYTES = [
  "20", "00", "83", "2f",
  "ed", "5a", "6e", "00",
  "b7", "96", "04", "04",
  "31", "04", "04", "36",
]

/**
 * Page 2 Micro: Live Animated AES 4×4 Byte State Matrix
 */
export function SymmetricMicroVisual({ time }: CryptoVisualProps) {
  const stageIdx = safeIndex(time * 0.55, AES_STAGES.length)
  const roundNum = safeIndex(time * 0.14, 14) + 1
  const stage = AES_STAGES[stageIdx] ?? AES_STAGES[0]

  const getMatrixBytes = () => {
    if (stageIdx === 0) return SUB_BYTES
    if (stageIdx === 1) {
      // ShiftRows: row r shifted left by r
      const out = [...SUB_BYTES]
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          out[r * 4 + c] = SUB_BYTES[r * 4 + ((c + r) % 4)]
        }
      }
      return out
    }
    if (stageIdx === 2) {
      return SUB_BYTES.map((_, i) => hexSlice(roundNum * 19 + i * 7 + 3, 2))
    }
    return SUB_BYTES.map((_, i) => hexSlice(roundNum * 37 + i * 11 + 9, 2))
  }

  const stateBytes = getMatrixBytes()
  const roundKeyBytes = Array.from({ length: 16 }, (_, i) => hexSlice(roundNum * 53 + i * 5, 2))

  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
      {/* Left: Active 4×4 State Matrix */}
      <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4">
        <div className="mb-3 flex h-7 items-center justify-between gap-2 font-mono text-xs">
          <span className="truncate font-bold">AES 4×4 BYTE STATE · ROUND {roundNum}/14</span>
          <span className="shrink-0 whitespace-nowrap rounded-xs border border-[var(--ink-primary)] bg-[#EC8B53] px-2 py-0.5 text-[11px] font-bold text-[#1A202C]">
            {stage.name}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {stateBytes.map((byte, idx) => {
            const row = Math.floor(idx / 4)
            const col = idx % 4
            const highlight =
              (stageIdx === 0 && idx % 5 === Math.floor(time * 4) % 5) ||
              (stageIdx === 1 && row > 0) ||
              (stageIdx === 2 && col === Math.floor(time * 2) % 4) ||
              stageIdx === 3
            return (
              <div
                key={idx}
                className={`flex h-[62px] flex-col justify-center rounded-sm border-[1.5px] border-[var(--ink-primary)] px-2 py-1 text-center font-mono transition-colors ${
                  highlight ? "bg-amber-50 text-amber-950 dark:bg-amber-950/50 dark:text-amber-100" : "bg-[var(--bg-stage)]"
                }`}
              >
                <div className="text-[9px] opacity-70">
                  s[{row},{col}] {stageIdx === 1 && row > 0 ? `←${row}` : ""}
                </div>
                <div className="mt-0.5 text-sm font-bold">0x{byte}</div>
                <div className="h-[13px] text-[9px] text-orange-600 dark:text-orange-300">
                  {stageIdx === 0 ? `from ${BASE_BYTES[idx]}` : stageIdx === 3 ? `⊕ ${roundKeyBytes[idx]}` : ""}
                </div>
              </div>
            )
          })}
        </div>

        <p className="mt-3 flex h-[60px] items-center overflow-hidden rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2.5 py-1.5 font-mono text-[11px] leading-snug text-[var(--ink-secondary)]">
          <span><strong>{stage.name}:</strong> {stage.desc}</span>
        </p>
      </div>

      {/* Right: 4-Stage Pipeline & Inverse Mirror */}
      <div className="flex flex-col justify-between gap-2 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4">
        <div className="font-mono text-xs font-bold">ROUND PIPELINE ↔ INVERSE DECRYPTION MIRROR</div>
        <div className="space-y-2">
          {AES_STAGES.map((item, idx) => {
            const isCurrent = idx === stageIdx
            return (
              <div
                key={item.name}
                className={`rounded-sm border-[1.5px] px-3 py-2 font-mono text-xs transition-colors ${
                  isCurrent
                    ? "border-[var(--ink-primary)] bg-[var(--iso-claude-orange)] shadow-[2px_2px_0_var(--ink-primary)]"
                    : "border-[var(--border-medium)] bg-[var(--bg-stage)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold">0{idx + 1}. {item.name}</span>
                  <span className="text-[10px] opacity-85">↔ {item.inverse}</span>
                </div>
              </div>
            )
          })}
        </div>
        <div className="rounded-sm border border-emerald-600/60 bg-emerald-50 p-2.5 font-mono text-[10px] text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200">
          Because every operation is invertible (bijection in GF(2⁸)), applying the exact inverse stages in reverse key order K14→K0 recovers the exact original plaintext.
        </div>
      </div>
    </div>
  )
}
