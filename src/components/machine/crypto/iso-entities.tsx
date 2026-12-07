import { ISO_COLORS, IsoPill, type IsoIconKind } from "./iso-primitives"

/**
 * Illustrated Isometric Character standing on a beveled disc pedestal
 * with optional floating speech/action pill above head and label pill below.
 */
export function IsoPerson({
  x,
  y,
  name,
  tunicColor = ISO_COLORS.teal,
  discColor = ISO_COLORS.tealLight,
  hairColor = "#5C3D2E",
  speech,
  speechIcon = "phone",
  time = 0,
  danger = false,
}: {
  x: number
  y: number
  name: string
  tunicColor?: string
  discColor?: string
  hairColor?: string
  speech?: string
  speechIcon?: IsoIconKind
  time?: number
  danger?: boolean
}) {
  const bob = Math.sin(time * 2.4 + x * 0.03) * 1.4
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Soft contact shadow */}
      <ellipse cx={0} cy={14} rx={22} ry={11} fill={ISO_COLORS.shadow} />
      {/* Beveled standing disc */}
      <path
        d="M -18 5 L -18 10 A 18 9 0 0 0 18 10 L 18 5 Z"
        fill={tunicColor}
        stroke={ISO_COLORS.ink}
        strokeWidth={1.7}
      />
      <ellipse cx={0} cy={5} rx={18} ry={9} fill={discColor} stroke={ISO_COLORS.ink} strokeWidth={1.7} />

      {/* Character body with subtle breathing bob */}
      <g transform={`translate(0, ${bob})`}>
        {/* Legs */}
        <rect x={-7} y={-8} width={5.5} height={13} rx={2.5} fill="#364152" stroke={ISO_COLORS.ink} strokeWidth={1.6} />
        <rect x={1.5} y={-8} width={5.5} height={13} rx={2.5} fill="#364152" stroke={ISO_COLORS.ink} strokeWidth={1.6} />
        {/* Tunic / Torso */}
        <path
          d="M -12 -30 C -12 -36 12 -36 12 -30 L 13 -10 C 13 -7 9 -6 0 -6 C -9 -6 -13 -7 -13 -10 Z"
          fill={tunicColor}
          stroke={ISO_COLORS.ink}
          strokeWidth={1.8}
        />
        {/* Left arm */}
        <path
          d="M -11 -29 C -16 -27 -17 -19 -14 -14"
          fill="none"
          stroke={ISO_COLORS.ink}
          strokeWidth={5}
          strokeLinecap="round"
        />
        <path
          d="M -11 -29 C -16 -27 -17 -19 -14 -14"
          fill="none"
          stroke={tunicColor}
          strokeWidth={2.2}
          strokeLinecap="round"
        />
        {/* Right arm holding smartphone */}
        <path
          d="M 11 -29 C 16 -26 17 -19 14 -15"
          fill="none"
          stroke={ISO_COLORS.ink}
          strokeWidth={5}
          strokeLinecap="round"
        />
        <path
          d="M 11 -29 C 16 -26 17 -19 14 -15"
          fill="none"
          stroke={tunicColor}
          strokeWidth={2.2}
          strokeLinecap="round"
        />
        {/* Tiny smartphone in hand */}
        <rect x={11.5} y={-20} width={5.5} height={8.5} rx={1.2} fill="#CBD5E1" stroke={ISO_COLORS.ink} strokeWidth={1.3} />
        {/* Hair back + Head */}
        <circle cx={0} cy={-44} r={11.5} fill={hairColor} stroke={ISO_COLORS.ink} strokeWidth={1.8} />
        <circle cx={0} cy={-42} r={9.5} fill="#F5C7A3" stroke={ISO_COLORS.ink} strokeWidth={1.7} />
        {/* Hair bangs */}
        <path
          d="M -9.5 -44 C -8 -54 8 -54 9.5 -44 C 5 -48 -5 -48 -9.5 -44 Z"
          fill={hairColor}
          stroke={ISO_COLORS.ink}
          strokeWidth={1.6}
        />
        {/* Eyes */}
        <circle cx={-3.2} cy={-42} r={1.2} fill={ISO_COLORS.ink} />
        <circle cx={3.2} cy={-42} r={1.2} fill={ISO_COLORS.ink} />
      </g>

      {/* Floating speech pill above head */}
      {speech && <IsoPill x={0} y={-74 + bob * 0.5} label={speech} icon={speechIcon} danger={danger} compact />}

      {/* Grounded label pill below */}
      <IsoPill x={0} y={34} label={name} icon="person" danger={danger} compact />
    </g>
  )
}

/**
 * Isometric Lattice Cell / P2P Gossip Tower with animated expanding radio waves
 */
export function IsoCellTower({
  x,
  y,
  label = "P2P tower",
  time = 0,
  waveColor = ISO_COLORS.tealWave,
}: {
  x: number
  y: number
  label?: string
  time?: number
  waveColor?: string
}) {
  const p1 = (time * 0.75) % 1
  const p2 = (time * 0.75 + 0.5) % 1

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Contact shadow */}
      <polygon points="0,24 36,6 0,-12 -36,6" fill={ISO_COLORS.shadow} />
      {/* Extruded isometric concrete base plinth */}
      <polygon points="-32,2 0,18 0,24 -32,8" fill={ISO_COLORS.stoneMid} stroke={ISO_COLORS.ink} strokeWidth={1.6} strokeLinejoin="round" />
      <polygon points="32,2 0,18 0,24 32,8" fill={ISO_COLORS.stoneDark} stroke={ISO_COLORS.ink} strokeWidth={1.6} strokeLinejoin="round" />
      <polygon points="0,-14 32,2 0,18 -32,2" fill={ISO_COLORS.stoneTop} stroke={ISO_COLORS.ink} strokeWidth={1.6} strokeLinejoin="round" />

      {/* Steel Lattice Tower */}
      <g stroke={ISO_COLORS.ink} strokeWidth={1.4} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* Main legs */}
        <line x1={-12} y1={4} x2={-4} y2={-78} strokeWidth={1.8} />
        <line x1={12} y1={4} x2={4} y2={-78} strokeWidth={1.8} />
        <line x1={0} y1={-3} x2={0} y2={-82} stroke="#8B857B" strokeWidth={1.2} />
        {/* Horizontal & X cross-braces */}
        {[-12, -28, -44, -60, -72].map((yy, i) => {
          const halfW = 10.8 - i * 1.65
          const nextHalfW = 10.8 - (i + 1) * 1.65
          const nextY = yy - 15
          return (
            <g key={yy}>
              <line x1={-halfW} y1={yy} x2={halfW} y2={yy} stroke="#6C665E" />
              <line x1={-halfW} y1={yy} x2={nextHalfW} y2={nextY} stroke="#6C665E" />
              <line x1={halfW} y1={yy} x2={-nextHalfW} y2={nextY} stroke="#6C665E" />
            </g>
          )
        })}
        {/* Top antenna pods */}
        <rect x={-9} y={-88} width={4.5} height={13} rx={1.5} fill={ISO_COLORS.white} stroke={ISO_COLORS.ink} strokeWidth={1.5} />
        <rect x={4.5} y={-88} width={4.5} height={13} rx={1.5} fill={ISO_COLORS.white} stroke={ISO_COLORS.ink} strokeWidth={1.5} />
        <rect x={-2.2} y={-95} width={4.4} height={18} rx={1.8} fill={ISO_COLORS.stoneTop} stroke={ISO_COLORS.ink} strokeWidth={1.5} />
      </g>

      {/* Animated pulsing radio waves */}
      {[p1, p2].map((p, idx) => {
        const rx = 12 + p * 18
        const op = Math.max(0, 1 - p) * 0.9
        return (
          <g key={idx} opacity={op} stroke={waveColor} strokeWidth={2.2} fill="none" strokeLinecap="round">
            <path d={`M ${-rx} -92 A ${rx} ${rx * 0.9} 0 0 0 ${-rx} -72`} />
            <path d={`M ${rx} -92 A ${rx} ${rx * 0.9} 0 0 1 ${rx} -72`} />
          </g>
        )
      })}

      {/* Label Pill */}
      <IsoPill x={0} y={40} label={label} icon="signal" compact />
    </g>
  )
}

/**
 * Isometric Rounded Diamond Hub Tile (Carrier / Mempool / Lightning Hub / TX Signer)
 */
export function IsoHubTile({
  x,
  y,
  label,
  sublabel,
  icon = "network",
  topFill = ISO_COLORS.stoneTop,
  sideFill = ISO_COLORS.stoneMid,
  danger = false,
  active = false,
}: {
  x: number
  y: number
  label: string
  sublabel?: string
  icon?: IsoIconKind
  topFill?: string
  sideFill?: string
  danger?: boolean
  active?: boolean
}) {
  const stroke = danger ? ISO_COLORS.coralDeep : ISO_COLORS.ink
  return (
    <g transform={`translate(${x}, ${y})`}>
      <ellipse cx={0} cy={22} rx={44} ry={22} fill={ISO_COLORS.shadow} />
      {active && (
        <path
          d="M 0 -29 L 47 -5 C 53 -2 53 4 47 7 L 0 31 L -47 7 C -53 4 -53 -2 -47 -5 Z"
          fill="none"
          stroke={danger ? ISO_COLORS.coralDeep : ISO_COLORS.orange}
          strokeWidth={2}
          strokeDasharray="5 4"
        />
      )}
      {/* Extruded side bevel */}
      <path
        d="M -42 3 L -42 12 C -42 15 -39 17 -35 19 L 0 36 L 35 19 C 39 17 42 15 42 12 L 42 3 Z"
        fill={danger ? "#F5B8B1" : sideFill}
        stroke={stroke}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      {/* Top rounded diamond face */}
      <path
        d="M 0 -24 L 38 -5 C 43 -2 43 3 38 6 L 0 25 L -38 6 C -43 3 -43 -2 -38 -5 Z"
        fill={danger ? ISO_COLORS.coralTint : topFill}
        stroke={stroke}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      {/* Center icon & text */}
      <g transform="translate(0, -7)" stroke={stroke} strokeWidth={1.4} fill="none">
        {icon === "bolt" ? (
          <polygon points="1,-6 -4.5,1 -0.5,1 -1.5,6 4.5,-1 0.5,-1" fill={ISO_COLORS.orange} stroke={stroke} strokeWidth={1.2} strokeLinejoin="round" />
        ) : icon === "coin" ? (
          <g>
            <circle cx={0} cy={0} r={5.5} fill={ISO_COLORS.amber} stroke={stroke} strokeWidth={1.3} />
            <text x={0} y={3} textAnchor="middle" fontSize={8} fontWeight={800} fontFamily="monospace" fill={stroke}>₿</text>
          </g>
        ) : (
          <g>
            <rect x={-2.5} y={-6} width={5} height={3.5} rx={0.7} />
            <rect x={-6.5} y={1.5} width={4.2} height={3.2} rx={0.7} />
            <rect x={2.3} y={1.5} width={4.2} height={3.2} rx={0.7} />
            <path d="M 0 -2.5 L 0 -0.2 M -4.4 1.5 L -4.4 -0.2 L 4.4 -0.2 L 4.4 1.5" />
          </g>
        )}
      </g>
      <text
        x={0}
        y={10}
        textAnchor="middle"
        fontSize={10.5}
        fontWeight={800}
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        fill={danger ? ISO_COLORS.coralDeep : ISO_COLORS.ink}
      >
        {label}
      </text>
      {sublabel && (
        <text
          x={0}
          y={20}
          textAnchor="middle"
          fontSize={8}
          fontWeight={700}
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          fill={ISO_COLORS.inkSoft}
        >
          {sublabel}
        </text>
      )}
    </g>
  )
}

/**
 * Isometric 3-Tower Dark Slate Server / Full Node / ASIC Miner Cluster with animated blinking LEDs
 */
export function IsoServerCluster({
  x,
  y,
  label = "Full Nodes",
  time = 0,
  danger = false,
}: {
  x: number
  y: number
  label?: string
  time?: number
  danger?: boolean
}) {
  const towers = [
    { dx: 24, dy: -12, seed: 2 },
    { dx: 0, dy: 0, seed: 1 },
    { dx: -24, dy: 12, seed: 0 },
  ]
  return (
    <g transform={`translate(${x}, ${y})`}>
      <ellipse cx={0} cy={28} rx={48} ry={22} fill={ISO_COLORS.shadow} />
      {towers.map((t) => (
        <g key={t.seed} transform={`translate(${t.dx}, ${t.dy})`}>
          {/* Top face */}
          <polygon
            points="0,-46 20,-36 0,-26 -20,-36"
            fill={ISO_COLORS.slateTop}
            stroke={ISO_COLORS.ink}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          {/* Left dark face */}
          <polygon
            points="-20,-36 0,-26 0,24 -20,14"
            fill={ISO_COLORS.slateLeft}
            stroke={ISO_COLORS.ink}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          {/* Right front face with drive bays & blinking LEDs */}
          <polygon
            points="0,-26 20,-36 20,14 0,24"
            fill={ISO_COLORS.slateRight}
            stroke={ISO_COLORS.ink}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          {/* 5 drive bay slats + animated LEDs */}
          {[0, 1, 2, 3, 4].map((row) => {
            const ry = -20 + row * 8.2
            const blink = Math.sin(time * 5 + t.seed * 1.9 + row * 1.1) > -0.15
            const ledFill = danger
              ? blink
                ? ISO_COLORS.ledRed
                : "#7F1D1D"
              : blink
              ? ISO_COLORS.ledGreen
              : "#1E4D3B"
            return (
              <g key={row}>
                <line x1={3.5} y1={ry + 1.5} x2={13} y2={ry - 3} stroke="#526075" strokeWidth={1.7} strokeLinecap="round" />
                <circle cx={16.2} cy={ry - 4.4} r={1.6} fill={ledFill} />
              </g>
            )
          })}
        </g>
      ))}
      <IsoPill x={0} y={50} label={label} icon="globe" danger={danger} compact />
    </g>
  )
}

/**
 * Isometric Neoclassical Bank Building (with optional bypassed/crossed-out indicator)
 */
export function IsoBankBuilding({
  x,
  y,
  label = "Central bank",
  bypassed = false,
}: {
  x: number
  y: number
  label?: string
  bypassed?: boolean
}) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <ellipse cx={0} cy={22} rx={58} ry={26} fill={ISO_COLORS.shadow} />
      {/* Base stepped plinth */}
      <polygon points="-50,4 6,32 6,38 -50,10" fill={ISO_COLORS.stoneMid} stroke={ISO_COLORS.ink} strokeWidth={1.7} strokeLinejoin="round" />
      <polygon points="50,10 6,32 6,38 50,16" fill={ISO_COLORS.stoneDark} stroke={ISO_COLORS.ink} strokeWidth={1.7} strokeLinejoin="round" />
      <polygon points="-50,4 -6,-18 50,10 6,32" fill={ISO_COLORS.stoneTop} stroke={ISO_COLORS.ink} strokeWidth={1.7} strokeLinejoin="round" />

      {/* Left colonnade wall */}
      <polygon points="-42,-20 4,3 4,24 -42,1" fill={ISO_COLORS.stoneTop} stroke={ISO_COLORS.ink} strokeWidth={1.7} strokeLinejoin="round" />
      {[-34, -24, -14, -4].map((cx, i) => (
        <line key={cx} x1={cx} y1={-15 + i * 5} x2={cx} y2={5 + i * 5} stroke={ISO_COLORS.ink} strokeWidth={1.6} />
      ))}

      {/* Right entrance portico wall */}
      <polygon points="4,3 42,-16 42,5 4,24" fill={ISO_COLORS.stoneMid} stroke={ISO_COLORS.ink} strokeWidth={1.7} strokeLinejoin="round" />
      {[12, 22, 32].map((cx, i) => (
        <line key={cx} x1={cx} y1={-1 - i * 5} x2={cx} y2={20 - i * 5} stroke={ISO_COLORS.ink} strokeWidth={1.6} />
      ))}

      {/* Pitched roof & Pediment */}
      <polygon points="-46,-22 -2,-44 46,-20 4,2" fill={ISO_COLORS.stoneDark} stroke={ISO_COLORS.ink} strokeWidth={1.8} strokeLinejoin="round" />
      <polygon points="-46,-22 -18,-48 26,-26 4,2" fill={ISO_COLORS.stoneMid} stroke={ISO_COLORS.ink} strokeWidth={1.8} strokeLinejoin="round" />
      {/* Triangular front pediment */}
      <polygon points="4,2 44,-18 24,-34" fill={ISO_COLORS.stoneTop} stroke={ISO_COLORS.ink} strokeWidth={1.8} strokeLinejoin="round" />
      {/* Golden coin seal inside pediment */}
      <circle cx={24} cy={-16} r={4.5} fill={ISO_COLORS.amber} stroke={ISO_COLORS.ink} strokeWidth={1.4} />

      {bypassed && (
        <g>
          <line x1={-32} y1={-34} x2={34} y2={16} stroke={ISO_COLORS.coralDeep} strokeWidth={4.5} strokeLinecap="round" opacity={0.85} />
          <line x1={34} y1={-34} x2={-32} y2={16} stroke={ISO_COLORS.coralDeep} strokeWidth={4.5} strokeLinecap="round" opacity={0.85} />
        </g>
      )}

      <IsoPill x={2} y={54} label={label} icon="bank" danger={bypassed} compact />
    </g>
  )
}

/**
 * Extruded Isometric Blockchain Block Cube
 */
export function IsoBlockCube({
  x,
  y,
  label,
  fillTop = ISO_COLORS.amber,
  fillLeft = ISO_COLORS.orange,
  fillRight = ISO_COLORS.orangeDeep,
}: {
  x: number
  y: number
  label: string
  fillTop?: string
  fillLeft?: string
  fillRight?: string
}) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <ellipse cx={0} cy={18} rx={22} ry={10} fill={ISO_COLORS.shadow} />
      <polygon points="0,-20 20,-10 0,0 -20,-10" fill={fillTop} stroke={ISO_COLORS.ink} strokeWidth={1.6} strokeLinejoin="round" />
      <polygon points="-20,-10 0,0 0,18 -20,8" fill={fillLeft} stroke={ISO_COLORS.ink} strokeWidth={1.6} strokeLinejoin="round" />
      <polygon points="20,-10 0,0 0,18 20,8" fill={fillRight} stroke={ISO_COLORS.ink} strokeWidth={1.6} strokeLinejoin="round" />
      <text x={0} y={-7} textAnchor="middle" fontSize={8} fontWeight={800} fontFamily="monospace" fill={ISO_COLORS.ink}>
        {label}
      </text>
    </g>
  )
}

/**
 * Extruded Isometric Multi-Sig Safe / Vault
 */
export function IsoVault({
  x,
  y,
  label = "2-of-3 Vault",
  unlocked = true,
}: {
  x: number
  y: number
  label?: string
  unlocked?: boolean
}) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <ellipse cx={0} cy={24} rx={36} ry={16} fill={ISO_COLORS.shadow} />
      <polygon points="0,-32 30,-17 0,-2 -30,-17" fill={ISO_COLORS.stoneTop} stroke={ISO_COLORS.ink} strokeWidth={1.8} strokeLinejoin="round" />
      <polygon points="-30,-17 0,-2 0,24 -30,9" fill={ISO_COLORS.stoneMid} stroke={ISO_COLORS.ink} strokeWidth={1.8} strokeLinejoin="round" />
      <polygon points="30,-17 0,-2 0,24 30,9" fill={ISO_COLORS.slateTop} stroke={ISO_COLORS.ink} strokeWidth={1.8} strokeLinejoin="round" />
      {/* Safe dial */}
      <ellipse cx={15} cy={4} rx={7} ry={9} fill={unlocked ? ISO_COLORS.sage : ISO_COLORS.amber} stroke={ISO_COLORS.ink} strokeWidth={1.5} />
      <circle cx={15} cy={4} r={2.2} fill={ISO_COLORS.ink} />
      <IsoPill x={0} y={42} label={label} icon="shield" compact />
    </g>
  )
}
