import * as React from "react"

interface KpiSparklineProps {
  values: number[]
  color: string
  label: string
}

/**
 * Compact right-aligned static SVG area sparkline rendered inline with KPI numbers.
 * Data is computed centrally from live catalog metrics with zero distracting dot animations.
 */
export function KpiSparkline({ values, color, label }: KpiSparklineProps) {
  const id = React.useId()
  const w = 96
  const h = 30
  const padY = 4

  const series = values.length >= 2 ? values : [0, values[0] ?? 1]
  const min = Math.min(...series)
  const max = Math.max(...series)
  const span = Math.max(1e-6, max - min)

  const coords = series.map((v, i) => {
    const x = (i / (series.length - 1)) * (w - 8) + 2
    const norm = (v - min) / span
    const y = h - padY - norm * (h - padY * 2)
    return [x, y] as const
  })

  const linePath = coords
    .map(([x, y], i) => `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" ")

  const areaPath = `${linePath} L ${coords[coords.length - 1][0].toFixed(1)} ${h} L ${coords[0][0].toFixed(1)} ${h} Z`
  const [lastX, lastY] = coords[coords.length - 1]

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      className="shrink-0 overflow-visible"
      role="img"
      aria-label={`${label} trend sparkline`}
    >
      <defs>
        <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.24" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#spark-${id})`} />
      <path
        d={linePath}
        fill="none"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={lastX} cy={lastY} r={2.5} fill={color} />
    </svg>
  )
}
