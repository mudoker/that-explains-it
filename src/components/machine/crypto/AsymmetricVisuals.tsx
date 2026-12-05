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
 * Page 3 Macro: 10-Entity Asymmetric Public-Key + CA + Hybrid TLS Envelope
 */
export function AsymmetricMacroVisual({ time, attackMode }: CryptoVisualProps) {
  // Single synchronized 3-stage cycle: 0..0.30 Publish Q -> 0.30..0.60 CA Cert -> 0.60..0.95 Hybrid Envelope
  const cycle = safeFract(time * 0.16)
  const pubPhase = cycle < 0.30
  const certPhase = cycle >= 0.30 && cycle < 0.60
  const envPhase = cycle >= 0.60
  const pubPublishPt = cubicPoint([792, 110], [748, 66], [682, 56], [616, 56], Math.min(1, cycle / 0.30))
  const certPt = cubicPoint([380, 56], [312, 62], [268, 82], [238, 110], Math.max(0, Math.min(1, (cycle - 0.30) / 0.30)))
  const envPt = cubicPoint([438, 224], [490, 224], [550, 224], [600, 224], Math.max(0, Math.min(1, (cycle - 0.60) / 0.35)))
  const blocked = attackMode && cycle >= 0.52

  return (
    <svg
      viewBox="0 0 980 365"
      className="h-auto w-full select-none"
      role="img"
      aria-label="Asymmetric public key infrastructure and hybrid encryption envelope between Alice, CA, Eve, and Bob"
    >
      <defs>
        <pattern id="grid-asym" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#E2E6EC" strokeWidth="0.7" />
        </pattern>
      </defs>
      <rect width="980" height="365" fill={PALETTE.paper} rx={8} />
      <rect width="980" height="365" fill="url(#grid-asym)" rx={8} />

      {/* Top PKI & CA Trust Plane */}
      <EntityBox
        x={386}
        y={18}
        w={224}
        h={68}
        title="CERTIFICATE AUTHORITY (CA)"
        badge={attackMode ? "CA ALERT!" : "X.509 ROOT"}
        accent={attackMode ? PALETTE.red : PALETTE.green}
        danger={attackMode}
        active
      >
        <text x={394} y={51} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>
          Cert(Bob) = Sign_CA("bob.io", Q_Bob)
        </text>
        <text x={394} y={67} fontSize={8} fontFamily="monospace" fill={attackMode ? PALETTE.redDeep : PALETTE.greenDeep}>
          {attackMode ? "✗ Mallory's Q_fake lacks CA signature!" : "✓ Public key Q_Bob openly published"}
        </text>
      </EntityBox>

      {/* Conduits */}
      <AnimatedConduit d="M 810 118 C 760 52 670 52 610 52" time={time} color={PALETTE.greenDeep} label="Publish Q_Bob" labelPos={[730, 52]} />
      <AnimatedConduit d="M 386 52 C 300 52 245 78 230 118" time={time} color={attackMode ? PALETTE.redDeep : PALETTE.greenDeep} label="Verify Cert" labelPos={[280, 52]} />
      <AnimatedConduit d="M 186 224 L 222 224" time={time} color={PALETTE.orangeDeep} />
      <AnimatedConduit
        d="M 428 224 L 610 224"
        time={time}
        color={blocked ? PALETTE.redDeep : PALETTE.orangeDeep}
        speed={blocked ? 10 : 34}
        label={blocked ? "HANDSHAKE ABORTED" : "HYBRID ENVELOPE"}
        labelPos={[520, 198]}
      />
      <AnimatedConduit d="M 520 224 L 520 282" time={time} color={PALETTE.redDeep} speed={24} />
      <AnimatedConduit d="M 796 224 L 824 224" time={time} color={PALETTE.greenDeep} />

      {/* Left: Alice Ephemeral AES Key & Message */}
      <EntityBox x={20} y={120} w={166} h={84} title="ALICE PLAINTEXT" badge="BULK DATA" accent={PALETTE.blue}>
        <text x={28} y={153} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>10 MB Document M</text>
        <text x={28} y={169} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Too slow for raw RSA</text>
        <text x={28} y={185} fontSize={8} fontFamily="monospace" fill={PALETTE.orangeDeep}>Uses hybrid AES+ECC!</text>
      </EntityBox>

      <EntityBox x={20} y={222} w={166} h={92} title="EPHEMERAL AES KEY" badge="1-TIME K" accent={PALETTE.amber}>
        <text x={28} y={255} fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>K_sess = {hexSlice(Math.floor(time * 0.22) + 9, 8)}</text>
        <text x={28} y={271} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Random 256-bit key</text>
        <text x={28} y={287} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Forward secrecy!</text>
      </EntityBox>

      {/* Alice Hybrid Encapsulator */}
      <EntityBox
        x={222}
        y={118}
        w={206}
        h={198}
        title="ALICE HYBRID SEALER"
        badge={blocked ? "BLOCKED" : "KEM+AEAD"}
        accent={blocked ? PALETTE.red : PALETTE.orange}
        danger={blocked}
        active={cycle < 0.45}
      >
        <text x={230} y={150} fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={blocked ? PALETTE.redDeep : PALETTE.greenDeep}>
          1. CA Cert: {blocked ? "✗ ROGUE KEY!" : "✓ Q_Bob Trusted"}
        </text>
        <text x={230} y={168} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>2. Wrap Key (Asymmetric):</text>
        <text x={230} y={183} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>   C_key = Enc(Q_Bob, K_sess)</text>
        <text x={230} y={203} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>3. Bulk Encrypt (Symmetric):</text>
        <text x={230} y={218} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>   C_msg = AES-GCM(K_sess, M)</text>
        <rect x={230} y={236} width={190} height={64} rx={4} fill={PALETTE.orangeTint} stroke={PALETTE.ink} strokeWidth={1} />
        <text x={238} y={254} fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>WIRE ENVELOPE</text>
        <text x={238} y={270} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Header: C_key (32B ECC)</text>
        <text x={238} y={285} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Body:   C_msg + 128b Tag</text>
      </EntityBox>

      {/* Eve / Mallory */}
      <EntityBox
        x={448}
        y={282}
        w={146}
        h={70}
        title={attackMode ? "MALLORY SPOOF" : "EVE ON WIRE"}
        badge={attackMode ? "CAUGHT" : "STUCK"}
        accent={PALETTE.red}
        danger={attackMode}
      >
        <text x={456} y={314} fontSize={8} fontFamily="monospace" fill={attackMode ? PALETTE.redDeep : PALETTE.inkSoft}>
          {attackMode ? "Injected fake Q_mal" : "Has Q_Bob & C_key"}
        </text>
        <text x={456} y={329} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>
          {attackMode ? "Caught by CA cert!" : "Cannot find private d"}
        </text>
      </EntityBox>

      {/* Bob Private HSM & Unwrapper */}
      <EntityBox
        x={610}
        y={118}
        w={186}
        h={198}
        title="BOB PRIVATE HSM"
        badge="TRAPDOOR d"
        accent={PALETTE.violet}
        active={!blocked && cycle > 0.6}
      >
        <rect x={618} y={146} width={170} height={42} rx={4} fill={PALETTE.violetTint} stroke={PALETTE.ink} strokeWidth={1} />
        <text x={626} y={163} fontSize={8.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>Private Scalar d_Bob</text>
        <text x={626} y={178} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>Never leaves hardware!</text>
        <text x={618} y={208} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>1. Unwrap Session Key:</text>
        <text x={618} y={223} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>   K_sess = Dec(d_Bob, C_key)</text>
        <text x={618} y={244} fontSize={8.5} fontFamily="monospace" fill={PALETTE.ink}>2. Fast AES-GCM Decrypt:</text>
        <text x={618} y={259} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>   M = AES⁻¹(K_sess, C_msg)</text>
        <text x={618} y={288} fontSize={8} fontWeight={700} fontFamily="monospace" fill={PALETTE.greenDeep}>
          {blocked ? "Waiting for valid TLS..." : "✓ Session key recovered"}
        </text>
      </EntityBox>

      {/* Decrypted Output */}
      <EntityBox x={824} y={148} w={136} h={132} title="BOB OUTPUT" badge={blocked ? "SAFE" : "DECRYPTED"} accent={PALETTE.green}>
        <text x={832} y={184} fontSize={9} fontWeight={700} fontFamily="monospace" fill={PALETTE.greenDeep}>
          {blocked ? "MITM Blocked" : "✓ 10 MB Doc M"}
        </text>
        <text x={832} y={204} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>
          {blocked ? "Zero secret leaked" : "Asymmetric trust +"}
        </text>
        <text x={832} y={219} fontSize={8} fontFamily="monospace" fill={PALETTE.inkSoft}>
          {blocked ? "to Mallory." : "Symmetric wire speed"}
        </text>
      </EntityBox>

      {/* Moving Packets — strictly synchronized sequential stages */}
      {pubPhase && <PacketPill x={pubPublishPt[0]} y={pubPublishPt[1]} label="1. Q_Bob" fill={PALETTE.green} />}
      {certPhase && <PacketPill x={certPt[0]} y={certPt[1]} label={attackMode ? "2. Q_fake!" : "2. Cert(Q)"} fill={attackMode ? PALETTE.red : PALETTE.green} danger={attackMode} />}
      {envPhase && !blocked && <PacketPill x={envPt[0]} y={envPt[1]} label="3. [C_key|C_msg]" fill={PALETTE.orange} />}
    </svg>
  )
}

/**
 * Page 3 Micro: Elliptic Curve Point Addition (y² = x³ + 7) & ECDH Shared Secret
 */
export function AsymmetricMicroVisual({ time }: CryptoVisualProps) {
  const pts: { label: string; x: number; y: number }[] = [
    { label: "G (1·G)", x: 118, y: 148 },
    { label: "2·G", x: 186, y: 62 },
    { label: "3·G", x: 258, y: 182 },
    { label: "4·G", x: 148, y: 174 },
    { label: "Q = d·G", x: 288, y: 44 },
  ]
  const step = safeIndex(time * 0.7, pts.length)
  const cur = pts[step] ?? pts[0]
  const next = pts[(step + 1) % pts.length] ?? pts[1]
  const reflectY = 230 - next.y

  return (
    <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
      {/* Left: Geometric Elliptic Curve Bounce */}
      <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4">
        <div className="mb-2 flex h-7 items-center justify-between gap-2 font-mono text-xs">
          <span className="truncate font-bold">ELLIPTIC CURVE: y² = x³ + 7</span>
          <span className="shrink-0 whitespace-nowrap rounded-xs border border-[var(--ink-primary)] bg-[#EC8B53] px-2 py-0.5 text-[10px] font-bold text-[#1A202C]">
            STEP {step + 1}: {cur.label} → {next.label}
          </span>
        </div>
        <svg viewBox="0 0 360 230" className="h-56 w-full" role="img" aria-label="Elliptic curve point addition and reflection">
          <rect width="360" height="230" fill={PALETTE.paper} rx={6} />
          {/* Axes */}
          <line x1={20} y1={115} x2={345} y2={115} stroke="#CBD5E1" strokeWidth={1.2} />
          <line x1={82} y1={12} x2={82} y2={218} stroke="#CBD5E1" strokeWidth={1.2} />
          {/* Smooth real elliptic curve silhouette */}
          <path
            d="M 320 26 C 240 42 150 66 104 92 C 88 101 88 129 104 138 C 150 164 240 188 320 204"
            fill="none"
            stroke={PALETTE.ink}
            strokeWidth={2.4}
          />
          {/* Chord / Secant line & Vertical Reflection */}
          <line
            x1={cur.x}
            y1={cur.y}
            x2={next.x}
            y2={reflectY}
            stroke={PALETTE.orangeDeep}
            strokeWidth={1.8}
            strokeDasharray="5 4"
          />
          <line
            x1={next.x}
            y1={reflectY}
            x2={next.x}
            y2={next.y}
            stroke={PALETTE.blue}
            strokeWidth={2}
            strokeDasharray="3 3"
          />
          {/* Reflection point */}
          <circle cx={next.x} cy={reflectY} r={4.5} fill={PALETTE.surface} stroke={PALETTE.orangeDeep} strokeWidth={1.6} />
          {/* Curve points */}
          {pts.map((p, idx) => {
            const isCur = idx === step
            const isNext = idx === (step + 1) % pts.length
            return (
              <g key={p.label}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isCur || isNext ? 7 : 5}
                  fill={isNext ? PALETTE.orange : isCur ? PALETTE.green : PALETTE.blue}
                  stroke={PALETTE.ink}
                  strokeWidth={1.6}
                />
                <text x={p.x + 10} y={p.y + 4} fontSize={9.5} fontWeight={700} fontFamily="monospace" fill={PALETTE.ink}>
                  {p.label}
                </text>
              </g>
            )
          })}
          <text x={14} y={220} fontSize={8.5} fontFamily="monospace" fill={PALETTE.inkSoft}>
            Chord intersects 3rd point → reflect across x-axis → next multiple
          </text>
        </svg>
      </div>

      {/* Right: ECDH Commutative Shared Secret */}
      <div className="flex flex-col justify-between gap-2.5 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 font-mono text-xs">
        <div className="font-bold">ECDH KEY EXCHANGE (NO SECRET EVER SENT!)</div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-sm border-[1.5px] border-sky-600/70 bg-sky-50 p-2.5 text-sky-950 dark:bg-sky-950/50 dark:text-sky-100">
            <div className="text-[10px] font-bold">ALICE (Secret a = 19)</div>
            <div className="mt-1 text-[11px]">Pub A = 19·G</div>
            <div className="mt-1 text-[10px] opacity-80">Receives B = 31·G</div>
            <div className="mt-2 rounded-xs bg-[var(--bg-surface)] px-1.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              S = 19·(31·G) = 589·G
            </div>
          </div>
          <div className="rounded-sm border-[1.5px] border-emerald-600/70 bg-emerald-50 p-2.5 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100">
            <div className="text-[10px] font-bold">BOB (Secret b = 31)</div>
            <div className="mt-1 text-[11px]">Pub B = 31·G</div>
            <div className="mt-1 text-[10px] opacity-80">Receives A = 19·G</div>
            <div className="mt-2 rounded-xs bg-[var(--bg-surface)] px-1.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              S = 31·(19·G) = 589·G
            </div>
          </div>
        </div>
        <div className="rounded-sm border border-rose-600/60 bg-rose-50 p-2.5 text-[11px] text-rose-900 dark:bg-rose-950/55 dark:text-rose-200">
          <strong>Eve sees (G, A, B):</strong> Computing 589·G from A=19·G and B=31·G without knowing 19 or 31 is the Computational Diffie-Hellman problem—infeasible at 256 bits!
        </div>
      </div>
    </div>
  )
}
