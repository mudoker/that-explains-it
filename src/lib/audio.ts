// Web Audio API tactile mechanical audio synthesizer
// Following WWDC Audio-Haptic Guidelines: Zero latency, causal, non-intrusive micro-feedback

import { loadAppSettings } from "@/lib/settings"

let audioCtx: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null
  try {
    if (!audioCtx) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext
      if (AudioContextClass) {
        audioCtx = new AudioContextClass()
      }
    }
    if (audioCtx && audioCtx.state === "suspended") {
      void audioCtx.resume().catch(() => {})
    }
    return audioCtx
  } catch {
    return null
  }
}

function getGainMultiplier(forceEnabled?: boolean): number | null {
  const settings = loadAppSettings()
  const enabled = forceEnabled ?? settings.audioEnabled
  if (!enabled || settings.audioVolume <= 0) return null
  return Math.max(0.05, Math.min(1, settings.audioVolume / 100))
}

export function playMechanicalClick(forceEnabled?: boolean) {
  const mult = getGainMultiplier(forceEnabled)
  if (mult === null) return

  try {
    const ctx = getAudioContext()
    if (!ctx) return

    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = "sine"
    osc.frequency.setValueAtTime(1400, now)
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.02)

    gain.gain.setValueAtTime(0.08 * mult, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + 0.02)
  } catch {
    // Never let Web Audio failures block user interactions
  }
}

export function playModeSwitch(forceEnabled?: boolean) {
  const mult = getGainMultiplier(forceEnabled)
  if (mult === null) return

  try {
    const ctx = getAudioContext()
    if (!ctx) return

    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = "triangle"
    osc.frequency.setValueAtTime(587.33, now) // D5
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.06) // A5

    gain.gain.setValueAtTime(0.06 * mult, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + 0.08)
  } catch {
    // Never let Web Audio failures block user interactions
  }
}

export function playFailureWarning(forceEnabled?: boolean) {
  const mult = getGainMultiplier(forceEnabled)
  if (mult === null) return

  try {
    const ctx = getAudioContext()
    if (!ctx) return

    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = "sawtooth"
    osc.frequency.setValueAtTime(180, now)
    osc.frequency.linearRampToValueAtTime(90, now + 0.15)

    gain.gain.setValueAtTime(0.09 * mult, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + 0.18)
  } catch {
    // Never let Web Audio failures block user interactions
  }
}
