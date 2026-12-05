import * as React from "react"

export const PALETTE = {
  ink: "#1A202C",
  inkSoft: "#4A5260",
  paper: "#FAF7F0",
  surface: "#FFFFFF",
  orange: "#EC8B53",
  orangeDeep: "#D96D36",
  orangeTint: "#FDF0E6",
  blue: "#A6C8F0",
  blueTint: "#EAF3FC",
  green: "#B8DFB0",
  greenDeep: "#2F7D3E",
  greenTint: "#EBF7E8",
  amber: "#F5C378",
  amberTint: "#FEF5E6",
  red: "#F5A69E",
  redDeep: "#C93B2B",
  redTint: "#FDECEB",
  violet: "#D2C4F6",
  violetTint: "#F3EFFE",
  slate: "#E6EBF2",
} as const

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

/** Always returns an integer index in [0, len - 1], even for negative or NaN inputs. */
export function safeIndex(value: number, len: number): number {
  if (!Number.isFinite(value) || len <= 0) return 0
  return ((Math.floor(value) % len) + len) % len
}

/** Always returns a normalized fraction in [0, 1), even for negative or NaN inputs. */
export function safeFract(value: number): number {
  if (!Number.isFinite(value)) return 0
  return ((value % 1) + 1) % 1
}

/** Evaluate a point on a cubic Bezier curve at parameter t in [0, 1]. */
export function cubicPoint(
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  p3: [number, number],
  t: number
): [number, number] {
  const u = 1 - t
  const tt = t * t
  const uu = u * u
  const uuu = uu * u
  const ttt = tt * t
  return [
    uuu * p0[0] + 3 * uu * t * p1[0] + 3 * u * tt * p2[0] + ttt * p3[0],
    uuu * p0[1] + 3 * uu * t * p1[1] + 3 * u * tt * p2[1] + ttt * p3[1],
  ]
}

/** Evaluate a point along a polyline at normalized t in [0, 1]. */
export function polylinePoint(points: [number, number][], t: number): [number, number] {
  if (points.length === 0) return [0, 0]
  if (points.length === 1) return points[0]
  const segs = points.length - 1
  const scaled = Math.max(0, Math.min(1, t)) * segs
  const idx = Math.min(segs - 1, Math.floor(scaled))
  const localT = scaled - idx
  return [
    lerp(points[idx][0], points[idx + 1][0], localT),
    lerp(points[idx][1], points[idx + 1][1], localT),
  ]
}

export function hexSlice(seed: number, len = 8): string {
  const chars = "0123456789abcdef"
  let out = ""
  let x = Math.abs(Math.floor(seed * 9973) + 1337)
  for (let i = 0; i < len; i++) {
    x = (x * 1103515245 + 12345) & 0x7fffffff
    out += chars[(x >> 16) % 16]
  }
  return out
}

interface EntityBoxProps {
  x: number
  y: number
  w: number
  h: number
  title: string
  subtitle?: string
  badge?: string
  fill?: string
  accent?: string
  active?: boolean
  danger?: boolean
  children?: React.ReactNode
}

export function EntityBox({
  x,
  y,
  w,
  h,
  title,
  subtitle,
  badge,
  fill = PALETTE.surface,
  accent = PALETTE.orange,
  active = false,
  danger = false,
  children,
}: EntityBoxProps) {
  const stroke = danger ? PALETTE.redDeep : PALETTE.ink
  const shadowColor = danger ? PALETTE.redDeep : PALETTE.ink
  return (
    <g>
      {active && (
        <rect
          x={x - 4}
          y={y - 4}
          width={w + 8}
          height={h + 8}
          rx={9}
          fill="none"
          stroke={danger ? PALETTE.redDeep : accent}
          strokeWidth={2}
          strokeDasharray="4 3"
          opacity={0.9}
        />
      )}
      <rect x={x + 3} y={y + 3} width={w} height={h} rx={6} fill={shadowColor} opacity={0.18} />
      <rect x={x} y={y} width={w} height={h} rx={6} fill={fill} stroke={stroke} strokeWidth={1.6} />
      <rect x={x} y={y} width={w} height={20} rx={5} fill={danger ? PALETTE.red : accent} stroke={stroke} strokeWidth={1.4} />
      <text
        x={x + 8}
        y={y + 13.5}
        fontSize={10}
        fontWeight={700}
        fontFamily="monospace"
        fill={PALETTE.ink}
      >
        {title}
      </text>
      {badge && (
        <text
          x={x + w - 7}
          y={y + 13.5}
          textAnchor="end"
          fontSize={8.5}
          fontWeight={700}
          fontFamily="monospace"
          fill={PALETTE.ink}
        >
          {badge}
        </text>
      )}
      {subtitle && (
        <text x={x + 8} y={y + 34} fontSize={9.5} fontFamily="monospace" fill={PALETTE.inkSoft}>
          {subtitle}
        </text>
      )}
      {children}
    </g>
  )
}

interface PacketPillProps {
  x: number
  y: number
  label: string
  fill?: string
  danger?: boolean
}

export function PacketPill({
  x,
  y,
  label,
  fill = PALETTE.orange,
  danger = false,
}: PacketPillProps) {
  const w = Math.max(46, label.length * 6.4 + 14)
  return (
    <g transform={`translate(${x - w / 2}, ${y - 10})`}>
      <rect
        x={2}
        y={2}
        width={w}
        height={20}
        rx={10}
        fill={PALETTE.ink}
        opacity={0.2}
      />
      <rect
        width={w}
        height={20}
        rx={10}
        fill={danger ? PALETTE.red : fill}
        stroke={danger ? PALETTE.redDeep : PALETTE.ink}
        strokeWidth={1.4}
      />
      <text
        x={w / 2}
        y={13.5}
        textAnchor="middle"
        fontSize={9}
        fontWeight={700}
        fontFamily="monospace"
        fill={PALETTE.ink}
      >
        {label}
      </text>
    </g>
  )
}

interface ConduitProps {
  d: string
  time: number
  color?: string
  dashed?: boolean
  speed?: number
  label?: string
  labelPos?: [number, number]
}

export function AnimatedConduit({
  d,
  time,
  color = PALETTE.inkSoft,
  dashed = true,
  speed = 26,
  label,
  labelPos,
}: ConduitProps) {
  return (
    <g>
      <path d={d} fill="none" stroke={color} strokeWidth={2.2} opacity={0.28} />
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeDasharray={dashed ? "6 6" : undefined}
        strokeDashoffset={dashed ? -(time * speed) : undefined}
      />
      {label && labelPos && (
        <g transform={`translate(${labelPos[0]}, ${labelPos[1]})`}>
          <rect
            x={-(label.length * 3.1 + 5)}
            y={-8}
            width={label.length * 6.2 + 10}
            height={14}
            rx={3}
            fill={PALETTE.paper}
            stroke={PALETTE.inkSoft}
            strokeWidth={0.8}
          />
          <text
            x={0}
            y={2}
            textAnchor="middle"
            fontSize={8}
            fontFamily="monospace"
            fill={PALETTE.inkSoft}
          >
            {label}
          </text>
        </g>
      )}
    </g>
  )
}
