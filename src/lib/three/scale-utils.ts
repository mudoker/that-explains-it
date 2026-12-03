import * as THREE from "three"

export interface ScaleBarMetrics {
  barPx: number
  label: string
  halfLabel: string
  zoomText: string
}

export function parseMeters(dimStr?: string): number {
  if (!dimStr) return 1.0
  const m = dimStr.match(/([\d.]+)\s*(mm|cm|m|km)/i)
  if (!m) return 1.0
  const val = parseFloat(m[1])
  const unit = m[2].toLowerCase()
  if (unit === "mm") return val / 1000
  if (unit === "cm") return val / 100
  if (unit === "km") return val * 1000
  return val
}

export function formatMetricLength(meters: number): string {
  if (meters >= 1) return `${Number(meters.toFixed(2))} m`
  if (meters >= 0.01) {
    const cm = meters * 100
    return cm >= 10 ? `${Math.round(cm)} cm` : `${Number(cm.toFixed(1))} cm`
  }
  const mm = meters * 1000
  return mm >= 1 ? `${Number(mm.toFixed(1))} mm` : `${Math.round(mm * 1000)} µm`
}

export function computeLiveScaleBar(
  dist: number,
  fovDeg: number,
  viewportHeight: number,
  metersPerSceneUnit: number,
  baseDist: number
): ScaleBarMetrics {
  const safeH = Math.max(200, viewportHeight)
  const visibleWorldH = 2 * dist * Math.tan(THREE.MathUtils.degToRad(fovDeg / 2))
  const metersPerPx = (visibleWorldH / safeH) * metersPerSceneUnit

  const targetMeters = metersPerPx * 112
  const mag = Math.pow(10, Math.floor(Math.log10(Math.max(1e-7, targetMeters))))
  const steps = [1, 2, 5, 10]
  let bestMeters = mag
  let bestDiff = Infinity
  for (const s of steps) {
    const cand = s * mag
    const px = cand / metersPerPx
    const diff = Math.abs(px - 112)
    if (px >= 64 && px <= 168 && diff < bestDiff) {
      bestDiff = diff
      bestMeters = cand
    }
  }
  const barPx = Math.max(56, Math.min(172, Math.round(bestMeters / metersPerPx)))
  return {
    barPx,
    label: formatMetricLength(bestMeters),
    halfLabel: formatMetricLength(bestMeters / 2),
    zoomText: `${(baseDist / dist).toFixed(1)}×`,
  }
}
