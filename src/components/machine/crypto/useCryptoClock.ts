import * as React from "react"
import { loadAppSettings } from "@/lib/settings"

export interface CryptoVisualProps {
  /** Monotonically increasing simulation time in seconds */
  time: number
  /** Whether adversarial attack / tamper simulation is active */
  attackMode: boolean
  /** Optional focused phase index (0..4) or null for continuous flow */
  focusPhase?: number | null
}

/**
 * Shared requestAnimationFrame simulation clock with GPU-safe [M] pause toggle,
 * persisted Settings sync (wikiAutoPlay, wikiDefaultSpeed), and reduced-motion awareness.
 */
export function useCryptoClock(initialPlaying?: boolean) {
  const [playing, setPlaying] = React.useState<boolean>(() => {
    const saved = loadAppSettings()
    if (saved.reducedMotion === "none" || !saved.wikiAutoPlay) return false
    return initialPlaying ?? true
  })
  const [speed, setSpeed] = React.useState<0.5 | 1 | 2>(() => {
    const saved = loadAppSettings()
    if (saved.reducedMotion === "fast") return 2
    if (saved.reducedMotion === "reduce") return 0.5
    return saved.wikiDefaultSpeed
  })
  const [time, setTime] = React.useState(0)

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key.toLowerCase() === "m" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        setPlaying((prev) => !prev)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  React.useEffect(() => {
    if (!playing) return
    let rafId = 0
    let last = performance.now()
    const tick = (now: number) => {
      const rawDt = (now - last) / 1000
      const dt = Number.isFinite(rawDt) ? Math.max(0, Math.min(0.05, rawDt)) : 0
      last = now
      setTime((prev) => Math.max(0, prev + dt * speed))
      rafId = requestAnimationFrame(tick)
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [playing, speed])

  const reset = React.useCallback(() => setTime(0), [])

  return { time, playing, setPlaying, speed, setSpeed, reset }
}
