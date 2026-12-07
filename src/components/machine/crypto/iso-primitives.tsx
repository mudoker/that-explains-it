export const ISO_COLORS = {
  paper: "#F5EEE0",
  grid: "#DFD3BE",
  ink: "#1E1B18",
  inkSoft: "#575047",
  white: "#FFFDF9",
  stoneTop: "#EFE8DA",
  stoneMid: "#DDD3C0",
  stoneDark: "#C2B6A1",
  shadow: "rgba(45, 38, 28, 0.14)",
  teal: "#1F9E92",
  tealLight: "#4CC6B8",
  tealWave: "#69CFC4",
  amber: "#F4B852",
  amberDeep: "#D98A1E",
  orange: "#EC8B53",
  orangeDeep: "#D96D36",
  coral: "#E86A5D",
  coralDeep: "#C43B2E",
  coralTint: "#FDECEB",
  sage: "#66C282",
  sageDeep: "#2B7A46",
  cobalt: "#4A8FE7",
  cobaltDeep: "#245FB0",
  slateTop: "#3E4A5C",
  slateLeft: "#2B3442",
  slateRight: "#1E2530",
  ledGreen: "#42E3A4",
  ledAmber: "#FBBF24",
  ledRed: "#F87171",
} as const

export function IsoBackdrop({
  id,
  width,
  height,
  rx = 10,
}: {
  id: string
  width: number
  height: number
  rx?: number
}) {
  return (
    <>
      <defs>
        <pattern id={id} width="48" height="24" patternUnits="userSpaceOnUse">
          <path
            d="M 24 0 L 48 12 L 24 24 L 0 12 Z"
            fill="none"
            stroke={ISO_COLORS.grid}
            strokeWidth="0.9"
          />
        </pattern>
      </defs>
      <rect width={width} height={height} fill={ISO_COLORS.paper} rx={rx} />
      <rect width={width} height={height} fill={`url(#${id})`} rx={rx} />
    </>
  )
}

export type IsoIconKind =
  | "person"
  | "signal"
  | "network"
  | "globe"
  | "bank"
  | "coin"
  | "bolt"
  | "key"
  | "shield"
  | "phone"
  | "alert"
  | "block"

function MicroIcon({ kind, x, y, color = ISO_COLORS.ink }: { kind: IsoIconKind; x: number; y: number; color?: string }) {
  switch (kind) {
    case "person":
      return (
        <g transform={`translate(${x}, ${y})`} stroke={color} strokeWidth={1.5} fill="none" strokeLinecap="round">
          <circle cx={0} cy={-2.5} r={2.4} />
          <path d="M -4 4.2 C -3.8 1.4 3.8 1.4 4 4.2" />
        </g>
      )
    case "signal":
      return (
        <g transform={`translate(${x}, ${y})`} fill={color}>
          <rect x={-4.5} y={1.5} width={1.8} height={2.8} rx={0.6} />
          <rect x={-1.8} y={-0.3} width={1.8} height={4.6} rx={0.6} />
          <rect x={0.9} y={-2.2} width={1.8} height={6.5} rx={0.6} />
          <rect x={3.6} y={-4.2} width={1.8} height={8.5} rx={0.6} />
        </g>
      )
    case "network":
      return (
        <g transform={`translate(${x}, ${y})`} stroke={color} strokeWidth={1.3} fill="none">
          <rect x={-2} y={-4.8} width={4} height={3} rx={0.6} />
          <rect x={-5.2} y={1.6} width={3.4} height={2.8} rx={0.6} />
          <rect x={1.8} y={1.6} width={3.4} height={2.8} rx={0.6} />
          <path d="M 0 -1.8 L 0 0 M -3.5 1.6 L -3.5 0 L 3.5 0 L 3.5 1.6" />
        </g>
      )
    case "globe":
      return (
        <g transform={`translate(${x}, ${y})`} stroke={color} strokeWidth={1.3} fill="none">
          <circle cx={0} cy={0} r={4.6} />
          <ellipse cx={0} cy={0} rx={2.2} ry={4.6} />
          <line x1={-4.6} y1={0} x2={4.6} y2={0} />
        </g>
      )
    case "bank":
      return (
        <g transform={`translate(${x}, ${y})`} stroke={color} strokeWidth={1.3} fill="none" strokeLinejoin="round">
          <polygon points="0,-4.8 -4.8,-1.5 4.8,-1.5" />
          <line x1={-3} y1={-1.5} x2={-3} y2={3.2} />
          <line x1={0} y1={-1.5} x2={0} y2={3.2} />
          <line x1={3} y1={-1.5} x2={3} y2={3.2} />
          <line x1={-4.8} y1={3.8} x2={4.8} y2={3.8} />
        </g>
      )
    case "coin":
      return (
        <g transform={`translate(${x}, ${y})`}>
          <circle cx={0} cy={0} r={4.8} fill={ISO_COLORS.amber} stroke={color} strokeWidth={1.3} />
          <text x={0} y={2.8} textAnchor="middle" fontSize={7.5} fontWeight={800} fontFamily="monospace" fill={color}>₿</text>
        </g>
      )
    case "bolt":
      return (
        <polygon
          transform={`translate(${x}, ${y})`}
          points="0.5,-5 -3.8,0.8 -0.4,0.8 -1.2,5 3.8,-1 0.3,-1"
          fill={ISO_COLORS.orange}
          stroke={color}
          strokeWidth={1.1}
          strokeLinejoin="round"
        />
      )
    case "key":
      return (
        <g transform={`translate(${x}, ${y})`} stroke={color} strokeWidth={1.4} fill="none" strokeLinecap="round">
          <circle cx={-2.4} cy={0} r={2.4} />
          <path d="M 0 0 L 5 0 M 3 0 L 3 2.2 M 4.8 0 L 4.8 1.8" />
        </g>
      )
    case "shield":
      return (
        <path
          transform={`translate(${x}, ${y})`}
          d="M 0 -4.8 L 4.2 -3 L 3.8 1.2 C 3.4 3.2 1.6 4.4 0 5 C -1.6 4.4 -3.4 3.2 -3.8 1.2 L -4.2 -3 Z"
          fill={ISO_COLORS.sage}
          stroke={color}
          strokeWidth={1.3}
          strokeLinejoin="round"
        />
      )
    case "phone":
      return (
        <g transform={`translate(${x}, ${y})`} stroke={color} strokeWidth={1.3} fill="none">
          <rect x={-3} y={-4.6} width={6} height={9.2} rx={1.2} />
          <circle cx={0} cy={2.8} r={0.6} fill={color} />
        </g>
      )
    case "alert":
      return (
        <g transform={`translate(${x}, ${y})`}>
          <polygon points="0,-4.8 -4.8,4.2 4.8,4.2" fill={ISO_COLORS.coral} stroke={color} strokeWidth={1.2} strokeLinejoin="round" />
          <line x1={0} y1={-1.8} x2={0} y2={1.2} stroke={color} strokeWidth={1.4} strokeLinecap="round" />
          <circle cx={0} cy={2.8} r={0.7} fill={color} />
        </g>
      )
    case "block":
      return (
        <g transform={`translate(${x}, ${y})`} stroke={color} strokeWidth={1.2} strokeLinejoin="round">
          <polygon points="0,-4.5 4.2,-2.2 0,0 -4.2,-2.2" fill={ISO_COLORS.amber} />
          <polygon points="-4.2,-2.2 0,0 0,4.5 -4.2,2.2" fill={ISO_COLORS.stoneMid} />
          <polygon points="4.2,-2.2 0,0 0,4.5 4.2,2.2" fill={ISO_COLORS.stoneDark} />
        </g>
      )
  }
}

export function IsoPill({
  x,
  y,
  label,
  icon,
  fill = ISO_COLORS.white,
  danger = false,
  compact = false,
}: {
  x: number
  y: number
  label: string
  icon?: IsoIconKind
  fill?: string
  danger?: boolean
  compact?: boolean
}) {
  const h = compact ? 22 : 25
  const fontSize = compact ? 9.5 : 10.5
  const textW = label.length * (compact ? 6.1 : 6.7)
  const w = Math.max(58, textW + (icon ? 30 : 20))
  const stroke = danger ? ISO_COLORS.coralDeep : ISO_COLORS.ink
  const bg = danger ? ISO_COLORS.coralTint : fill
  return (
    <g transform={`translate(${x - w / 2}, ${y - h / 2})`}>
      <rect x={0} y={2.5} width={w} height={h} rx={h / 2} fill={stroke} />
      <rect width={w} height={h} rx={h / 2} fill={bg} stroke={stroke} strokeWidth={1.7} />
      {icon && <MicroIcon kind={icon} x={14} y={h / 2} color={stroke} />}
      <text
        x={icon ? 24 + (w - 28) / 2 : w / 2}
        y={h / 2 + 3.6}
        textAnchor="middle"
        fontSize={fontSize}
        fontWeight={700}
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        fill={danger ? ISO_COLORS.coralDeep : ISO_COLORS.ink}
      >
        {label}
      </text>
    </g>
  )
}

export function IsoArrow({
  x1,
  y1,
  x2,
  y2,
  color = ISO_COLORS.ink,
  dashed = false,
  time = 0,
  doubleHead = false,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  color?: string
  dashed?: boolean
  time?: number
  doubleHead?: boolean
}) {
  const angle = Math.atan2(y2 - y1, x2 - x1)
  const headLen = 8
  const ax1 = x2 - headLen * Math.cos(angle - Math.PI / 6)
  const ay1 = y2 - headLen * Math.sin(angle - Math.PI / 6)
  const ax2 = x2 - headLen * Math.cos(angle + Math.PI / 6)
  const ay2 = y2 - headLen * Math.sin(angle + Math.PI / 6)

  const bx1 = x1 + headLen * Math.cos(angle - Math.PI / 6)
  const by1 = y1 + headLen * Math.sin(angle - Math.PI / 6)
  const bx2 = x1 + headLen * Math.cos(angle + Math.PI / 6)
  const by2 = y1 + headLen * Math.sin(angle + Math.PI / 6)

  return (
    <g>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeDasharray={dashed ? "5 5" : undefined}
        strokeDashoffset={dashed ? -(time * 24) : undefined}
      />
      <polygon points={`${x2},${y2} ${ax1},${ay1} ${ax2},${ay2}`} fill={color} />
      {doubleHead && <polygon points={`${x1},${y1} ${bx1},${by1} ${bx2},${by2}`} fill={color} />}
    </g>
  )
}

export function IsoPacket({
  x,
  y,
  kind = "envelope",
  label,
  danger = false,
}: {
  x: number
  y: number
  kind?: "envelope" | "coin" | "bolt" | "conflict"
  label?: string
  danger?: boolean
}) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {kind === "envelope" && (
        <g>
          <rect x={-12} y={-9} width={24} height={17} rx={2.5} fill={ISO_COLORS.white} stroke={ISO_COLORS.ink} strokeWidth={1.5} />
          <path d="M -11 -8 L 0 1 L 11 -8" fill="none" stroke={ISO_COLORS.ink} strokeWidth={1.4} strokeLinejoin="round" />
        </g>
      )}
      {kind === "coin" && (
        <g>
          <ellipse cx={0} cy={2.5} rx={10.5} ry={7.5} fill={ISO_COLORS.amberDeep} stroke={ISO_COLORS.ink} strokeWidth={1.4} />
          <ellipse cx={0} cy={0} rx={10.5} ry={7.5} fill={ISO_COLORS.amber} stroke={ISO_COLORS.ink} strokeWidth={1.4} />
          <text x={0} y={2.5} textAnchor="middle" fontSize={8.5} fontWeight={800} fontFamily="monospace" fill={ISO_COLORS.ink}>₿</text>
        </g>
      )}
      {kind === "bolt" && (
        <g>
          <circle cx={0} cy={0} r={10} fill={ISO_COLORS.orange} stroke={ISO_COLORS.ink} strokeWidth={1.5} />
          <polygon points="1,-6 -4.5,1 -0.5,1 -1.5,6 4.5,-1 0.5,-1" fill={ISO_COLORS.white} stroke={ISO_COLORS.ink} strokeWidth={1} strokeLinejoin="round" />
        </g>
      )}
      {kind === "conflict" && (
        <g>
          <rect x={-12} y={-9} width={24} height={17} rx={2.5} fill={ISO_COLORS.coral} stroke={ISO_COLORS.coralDeep} strokeWidth={1.6} />
          <path d="M -11 -8 L 0 1 L 11 -8" fill="none" stroke={ISO_COLORS.white} strokeWidth={1.4} strokeLinejoin="round" />
        </g>
      )}
      {label && (
        <g transform="translate(0, -17)">
          <rect
            x={-(label.length * 3.2 + 7)}
            y={-8}
            width={label.length * 6.4 + 14}
            height={15}
            rx={7.5}
            fill={danger ? ISO_COLORS.coral : ISO_COLORS.white}
            stroke={danger ? ISO_COLORS.coralDeep : ISO_COLORS.ink}
            strokeWidth={1.3}
          />
          <text
            x={0}
            y={2.5}
            textAnchor="middle"
            fontSize={8.2}
            fontWeight={700}
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            fill={danger ? ISO_COLORS.white : ISO_COLORS.ink}
          >
            {label}
          </text>
        </g>
      )}
    </g>
  )
}
