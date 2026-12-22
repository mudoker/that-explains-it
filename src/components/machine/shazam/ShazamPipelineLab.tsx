import * as React from "react"
import { Volume2, VolumeX, Radio, Binary } from "lucide-react"
import {
  SHAZAM_TRACKS,
  packShazamHash,
  solveShazamPipeline,
  type ShazamTrackId,
} from "@/data/shazam-solver"
import { playMechanicalClick } from "@/lib/audio"
import { ShazamMatchPlots } from "./ShazamMatchPlots"

interface ShazamPipelineLabProps {
  inputs: Record<string, number>
  isBroken: boolean
  activeFailureId: string | null
}

export function ShazamPipelineLab({
  inputs,
  isBroken,
  activeFailureId,
}: ShazamPipelineLabProps) {
  const [trackId, setTrackId] = React.useState<ShazamTrackId>("midnight-synth")
  const [playingAudio, setPlayingAudio] = React.useState(false)
  const audioRef = React.useRef<{ ctx: AudioContext; timer: number } | null>(null)

  const track = React.useMemo(
    () => SHAZAM_TRACKS.find((t) => t.id === trackId) ?? SHAZAM_TRACKS[0],
    [trackId]
  )
  const res = React.useMemo(() => solveShazamPipeline(inputs, isBroken), [inputs, isBroken])

  const stopAudio = React.useCallback(() => {
    if (audioRef.current) {
      window.clearInterval(audioRef.current.timer)
      void audioRef.current.ctx.close().catch(() => {})
      audioRef.current = null
    }
    setPlayingAudio(false)
  }, [])

  React.useEffect(() => () => stopAudio(), [stopAudio])

  const toggleAudio = () => {
    playMechanicalClick()
    if (playingAudio) {
      stopAudio()
      return
    }
    try {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AC) return
      const ctx = new AC()
      const master = ctx.createGain()
      master.gain.value = 0.08
      master.connect(ctx.destination)

      // Subtle pink-ish noise proportional to low SNR
      const bufLen = ctx.sampleRate * 2
      const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate)
      const data = noiseBuf.getChannelData(0)
      for (let i = 0; i < bufLen; i++) data[i] = (Math.random() * 2 - 1) * 0.4
      const noiseSrc = ctx.createBufferSource()
      noiseSrc.buffer = noiseBuf
      noiseSrc.loop = true
      const noiseGain = ctx.createGain()
      noiseGain.gain.value = Math.max(0.0, Math.min(0.95, (12 - res.snrDb) / 30))
      noiseSrc.connect(noiseGain)
      noiseGain.connect(master)
      noiseSrc.start()

      let stepIdx = 0
      const pitchMult = 1 + res.pitchShift / 100
      const beatMs = Math.round((60 / track.bpm) * 500)
      const playNote = () => {
        const osc = ctx.createOscillator()
        const env = ctx.createGain()
        osc.type = "triangle"
        const freq = track.notesHz[stepIdx % track.notesHz.length] * pitchMult
        osc.frequency.setValueAtTime(freq, ctx.currentTime)
        env.gain.setValueAtTime(0.001, ctx.currentTime)
        env.gain.exponentialRampToValueAtTime(0.75, ctx.currentTime + 0.02)
        env.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + beatMs / 1000)
        osc.connect(env)
        env.connect(master)
        osc.start()
        osc.stop(ctx.currentTime + beatMs / 1000 + 0.02)
        stepIdx += 1
      }
      playNote()
      const timer = window.setInterval(playNote, beatMs)
      audioRef.current = { ctx, timer }
      setPlayingAudio(true)
    } catch {
      stopAudio()
    }
  }

  const anchor = track.peaks[2] ?? track.peaks[0]
  const targets = track.peaks.slice(3, 3 + res.fanOut)
  const firstTarget = targets[0] ?? track.peaks[4]
  const f1Bin = Math.round(anchor.f * 32)
  const f2Bin = Math.round(firstTarget.f * 32)
  const dtFrames = Math.round((firstTarget.t - anchor.t) * 20)
  const shiftBins = Math.round(res.pitchShift * 6)

  const refPack = packShazamHash(f1Bin, f2Bin, dtFrames)
  const queryPack = packShazamHash(f1Bin + shiftBins, f2Bin + shiftBins, dtFrames)
  const hashMismatch = isBroken || refPack.hex !== queryPack.hex

  const noiseAlpha = Math.max(0.06, Math.min(0.72, (15 - res.snrDb) / 36))
  const maxBin = Math.max(12, res.matchedPairs, res.noiseFloorMax)

  return (
    <section
      id="sec-pipeline-lab"
      className="flex flex-col gap-3 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4 shadow-[2.5px_2.5px_0_var(--ink-primary)]"
    >
      {/* Header & Track Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-sm border border-[var(--ink-primary)] bg-[var(--iso-claude-orange)] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1A202C]">
            § 1.3
          </span>
          <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
            Interactive Shazam Pipeline Lab
          </h2>
        </div>

        <button
          type="button"
          onClick={toggleAudio}
          className={`btn-tactile py-1 px-2.5 font-mono text-[10.5px] font-bold ${
            playingAudio ? "btn-tactile-primary" : ""
          }`}
        >
          {playingAudio ? <Volume2 className="size-3.5" /> : <VolumeX className="size-3.5" />}
          <span>{playingAudio ? "Stop Audio" : "Listen (Synth + Noise)"}</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {SHAZAM_TRACKS.map((t) => {
          const active = t.id === trackId
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                playMechanicalClick()
                if (playingAudio) stopAudio()
                setTrackId(t.id)
              }}
              className={`rounded-sm border px-2 py-0.5 font-mono text-[10px] font-bold cursor-pointer transition-colors ${
                active
                  ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C]"
                  : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-secondary)] hover:bg-[var(--tint-sand-orange)]"
              }`}
            >
              {t.name} ({t.bpm} BPM)
            </button>
          )
        })}
      </div>

      {/* 1. Spectrogram & Constellation Map SVG */}
      <div className="rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-stage)] p-2.5">
        <div className="mb-1.5 flex items-center justify-between font-mono text-[10px]">
          <span className="inline-flex items-center gap-1 font-bold text-[var(--ink-primary)]">
            <Radio className="size-3 text-[var(--iso-claude-orange-hover)]" />
            STFT SPECTROGRAM &amp; CONSTELLATION MAP
          </span>
          <span className="text-[var(--ink-muted)]">
            Anchor → {res.fanOut} Target-Zone Pairs · SNR {res.snrDb} dB
          </span>
        </div>
        <svg viewBox="0 0 420 132" className="h-[132px] w-full rounded-xs border border-[var(--border-hairline)] bg-[#161B26]">
          {/* Subtle noise speckles driven by SNR */}
          {Array.from({ length: 42 }).map((_, i) => {
            const x = ((i * 53) % 404) + 8
            const y = ((i * 37) % 108) + 10
            return (
              <rect
                key={i}
                x={x}
                y={y}
                width={8 + (i % 6)}
                height={5}
                rx={1}
                fill="#94A3B8"
                opacity={noiseAlpha * (0.4 + (i % 4) * 0.2)}
              />
            )
          })}

          {/* Target-Zone rectangle */}
          <rect
            x={20 + anchor.t * 38 + 14}
            y={8}
            width={Math.min(180, 110 + res.fanOut * 8)}
            height={108}
            fill="#EC8B53"
            fillOpacity={0.12}
            stroke="#EC8B53"
            strokeDasharray="4 3"
            strokeWidth={1.2}
          />

          {/* Anchor -> Target link vectors */}
          {targets.map((pk, idx) => (
            <line
              key={idx}
              x1={20 + anchor.t * 38}
              y1={118 - anchor.f * 7.4}
              x2={20 + pk.t * 38}
              y2={118 - pk.f * 7.4}
              stroke={hashMismatch ? "#EF4444" : "#EC8B53"}
              strokeWidth={1.4}
              opacity={0.9}
            />
          ))}

          {/* Ghosted pitch-shifted peaks */}
          {Math.abs(res.pitchShift) > 0 &&
            track.peaks.map((pk, idx) => (
              <circle
                key={`s-${idx}`}
                cx={20 + pk.t * 38}
                cy={Math.max(8, Math.min(120, 118 - (pk.f + res.pitchShift * 0.45) * 7.4))}
                r={3}
                fill="none"
                stroke="#F87171"
                strokeWidth={1.2}
              />
            ))}

          {/* True reference constellation stars */}
          {track.peaks.map((pk, idx) => {
            const isAnchor = idx === 2
            return (
              <circle
                key={idx}
                cx={20 + pk.t * 38}
                cy={118 - pk.f * 7.4}
                r={isAnchor ? 5 : 3.2}
                fill={isAnchor ? "#EC8B53" : "#7DD3FC"}
                stroke="#FFFDF9"
                strokeWidth={isAnchor ? 1.5 : 0.8}
              />
            )
          })}

      <text x="8" y="126" fill="#94A3B8" fontSize="8" fontFamily="monospace">0s</text>
          <text x="392" y="126" fill="#94A3B8" fontSize="8" fontFamily="monospace">{res.clipSec}s</text>
        </svg>
      </div>

      {/* 2. Live 32-Bit Combinatorial Hash Packer */}
      <div className="rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-stage)] p-2.5 font-mono text-[10px]">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1">
          <span className="inline-flex items-center gap-1 font-bold text-[var(--ink-primary)]">
            <Binary className="size-3 text-[var(--iso-claude-orange-hover)]" />
            32-BIT HASH PACKER: [9b f₁ | 9b f₂ | 14b Δt]
          </span>
          <span className={`rounded-xs border border-[var(--ink-primary)] px-1.5 py-0.5 font-bold ${hashMismatch ? "bg-rose-100 text-rose-900 dark:bg-rose-950/70 dark:text-rose-200" : "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-200"}`}>
            {hashMismatch ? `MISMATCH (${activeFailureId ?? "Pitch Shift"})` : "EXACT BIT MATCH"}
          </span>
        </div>
        <div className="grid gap-1 text-[9.5px] sm:grid-cols-2">
          <div className="rounded-xs border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1.5">
            <span className="block text-[var(--ink-muted)]">DB Hash · {refPack.hex}</span>
            <span className="text-sky-700 dark:text-sky-300">{refPack.f1Bits}</span>{" "}
            <span className="text-amber-700 dark:text-amber-300">{refPack.f2Bits}</span>{" "}
            <span className="text-emerald-700 dark:text-emerald-300">{refPack.dtBits}</span>
          </div>
          <div className="rounded-xs border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1.5">
            <span className="block text-[var(--ink-muted)]">Query Hash · {queryPack.hex}</span>
            <span className={hashMismatch ? "text-rose-600 dark:text-rose-400" : "text-sky-700 dark:text-sky-300"}>{queryPack.f1Bits}</span>{" "}
            <span className={hashMismatch ? "text-rose-600 dark:text-rose-400" : "text-amber-700 dark:text-amber-300"}>{queryPack.f2Bits}</span>{" "}
            <span className="text-emerald-700 dark:text-emerald-300">{queryPack.dtBits}</span>
          </div>
        </div>
      </div>

      {/* 3. Synchronized (t_db vs t_sample) Diagonal Scatter + 13-Bin Δt Histogram */}
      <ShazamMatchPlots track={track} res={res} maxBin={maxBin} />
    </section>
  )
}
