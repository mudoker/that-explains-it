export type ShazamTrackId =
  | "midnight-synth"
  | "neon-arpeggio"
  | "velvet-chord"
  | "cafe-acoustic"

export interface ShazamPeak {
  t: number
  f: number
  amp: number
}

export interface ShazamTrack {
  id: ShazamTrackId
  name: string
  artist: string
  bpm: number
  trueOffsetSec: number
  notesHz: number[]
  peaks: ShazamPeak[]
}

export const SHAZAM_TRACKS: ShazamTrack[] = [
  {
    id: "midnight-synth",
    name: "Midnight Synth",
    artist: "Signal Lab",
    bpm: 118,
    trueOffsetSec: 42.3,
    notesHz: [220, 261.63, 329.63, 392, 440, 392, 329.63, 293.66],
    peaks: [
      { t: 0.6, f: 4, amp: 0.92 },
      { t: 1.1, f: 9, amp: 0.85 },
      { t: 1.7, f: 6, amp: 0.97 },
      { t: 2.3, f: 11, amp: 0.82 },
      { t: 2.8, f: 3, amp: 0.79 },
      { t: 3.4, f: 8, amp: 0.94 },
      { t: 4.1, f: 12, amp: 0.88 },
      { t: 4.7, f: 5, amp: 0.91 },
      { t: 5.3, f: 10, amp: 0.86 },
      { t: 5.9, f: 7, amp: 0.95 },
      { t: 6.6, f: 13, amp: 0.81 },
      { t: 7.2, f: 4, amp: 0.84 },
      { t: 7.8, f: 9, amp: 0.92 },
      { t: 8.5, f: 6, amp: 0.89 },
      { t: 9.2, f: 11, amp: 0.83 },
    ],
  },
  {
    id: "neon-arpeggio",
    name: "Neon Arpeggio",
    artist: "Fourier Collective",
    bpm: 128,
    trueOffsetSec: 78.6,
    notesHz: [261.63, 329.63, 392, 523.25, 392, 329.63, 440, 587.33],
    peaks: [
      { t: 0.5, f: 3, amp: 0.86 },
      { t: 1.0, f: 6, amp: 0.92 },
      { t: 1.5, f: 9, amp: 0.95 },
      { t: 2.1, f: 13, amp: 0.98 },
      { t: 2.7, f: 9, amp: 0.84 },
      { t: 3.2, f: 6, amp: 0.88 },
      { t: 3.9, f: 11, amp: 0.93 },
      { t: 4.5, f: 14, amp: 0.89 },
      { t: 5.2, f: 5, amp: 0.91 },
      { t: 5.8, f: 8, amp: 0.87 },
      { t: 6.4, f: 12, amp: 0.96 },
      { t: 7.0, f: 4, amp: 0.82 },
      { t: 7.7, f: 7, amp: 0.9 },
      { t: 8.3, f: 10, amp: 0.94 },
      { t: 9.0, f: 13, amp: 0.85 },
      { t: 9.5, f: 5, amp: 0.81 },
    ],
  },
  {
    id: "velvet-chord",
    name: "Velvet Chord",
    artist: "Wang & Friends",
    bpm: 96,
    trueOffsetSec: 115.1,
    notesHz: [196, 246.94, 293.66, 369.99, 329.63, 293.66, 246.94, 220],
    peaks: [
      { t: 0.7, f: 2, amp: 0.88 },
      { t: 1.3, f: 7, amp: 0.94 },
      { t: 1.9, f: 10, amp: 0.9 },
      { t: 2.5, f: 4, amp: 0.85 },
      { t: 3.1, f: 12, amp: 0.96 },
      { t: 3.8, f: 6, amp: 0.89 },
      { t: 4.4, f: 9, amp: 0.93 },
      { t: 5.1, f: 3, amp: 0.83 },
      { t: 5.7, f: 11, amp: 0.91 },
      { t: 6.3, f: 8, amp: 0.87 },
      { t: 6.9, f: 14, amp: 0.82 },
      { t: 7.6, f: 5, amp: 0.95 },
      { t: 8.2, f: 10, amp: 0.88 },
      { t: 8.9, f: 3, amp: 0.84 },
    ],
  },
  {
    id: "cafe-acoustic",
    name: "Café Acoustic",
    artist: "Nyquist Trio",
    bpm: 104,
    trueOffsetSec: 23.8,
    notesHz: [293.66, 369.99, 440, 329.63, 392, 493.88, 369.99, 293.66],
    peaks: [
      { t: 0.8, f: 5, amp: 0.91 },
      { t: 1.4, f: 8, amp: 0.86 },
      { t: 2.0, f: 11, amp: 0.95 },
      { t: 2.6, f: 4, amp: 0.89 },
      { t: 3.3, f: 7, amp: 0.93 },
      { t: 4.0, f: 10, amp: 0.84 },
      { t: 4.6, f: 13, amp: 0.92 },
      { t: 5.2, f: 6, amp: 0.9 },
      { t: 5.9, f: 9, amp: 0.96 },
      { t: 6.5, f: 2, amp: 0.81 },
      { t: 7.1, f: 12, amp: 0.87 },
      { t: 7.8, f: 5, amp: 0.91 },
      { t: 8.4, f: 8, amp: 0.88 },
      { t: 9.1, f: 11, amp: 0.83 },
    ],
  },
]

export interface ShazamSolveResult {
  snrDb: number
  clipSec: number
  fanOut: number
  pitchShift: number
  anchorsPerSec: number
  totalQueryHashes: number
  pitchSurvival: number
  snrSurvival: number
  matchedPairs: number
  noiseFloorMax: number
  coherencyRatio: number
  confidencePct: number
  latencyMs: number
  payloadKb: number
  isMatched: boolean
  histogramBins: number[]
}

export function solveShazamPipeline(
  inputs: Record<string, number>,
  isBroken = false
): ShazamSolveResult {
  const snrDb = inputs["snrDb"] ?? 5
  const clipSec = inputs["clipSec"] ?? 5
  const fanOut = inputs["fanOut"] ?? 6
  const pitchShift = inputs["pitchShift"] ?? 0

  const pitchSurvival = Math.exp(-Math.pow(Math.abs(pitchShift) / 1.85, 2.2))
  const snrSurvival = 1 / (1 + Math.exp(-(snrDb + 9.5) / 3.8))
  const anchorsPerSec = 10
  const totalQueryHashes = Math.round(clipSec * anchorsPerSec * fanOut)
  const matchedPairs = isBroken
    ? Math.round(2 + fanOut * 0.4)
    : Math.round(totalQueryHashes * snrSurvival * pitchSurvival * 0.48)
  const noiseFloorMax = Math.max(
    2,
    Math.round(1.4 + totalQueryHashes * 0.0045 + Math.max(0, -snrDb) * 0.18)
  )
  const coherencyRatio = matchedPairs / Math.max(1, noiseFloorMax)
  const confidencePct = isBroken
    ? 4.0
    : Math.min(
        99.9,
        Math.max(
          0,
          Math.round((1 - Math.exp(-Math.max(0, coherencyRatio - 1.1) * 0.42)) * 1000) / 10
        )
      )
  const latencyMs = Math.round(165 + clipSec * 12 + totalQueryHashes * 0.16 + (isBroken ? 1850 : 0))
  const payloadKb = Number(((totalQueryHashes * 4) / 1024).toFixed(1))

  const noiseProfile = [0.42, 0.72, 0.55, 0.88, 0.64, 0.78, 1.0, 0.74, 0.58, 0.91, 0.51, 0.69, 0.46]
  const histogramBins = noiseProfile.map((w, idx) =>
    idx === 6 ? matchedPairs : Math.max(1, Math.round(noiseFloorMax * w))
  )

  return {
    snrDb,
    clipSec,
    fanOut,
    pitchShift,
    anchorsPerSec,
    totalQueryHashes,
    pitchSurvival,
    snrSurvival,
    matchedPairs,
    noiseFloorMax,
    coherencyRatio,
    confidencePct,
    latencyMs,
    payloadKb,
    isMatched: !isBroken && confidencePct >= 55,
    histogramBins,
  }
}

export function packShazamHash(f1Bin: number, f2Bin: number, dtFrames: number) {
  const f1 = f1Bin & 0x1ff
  const f2 = f2Bin & 0x1ff
  const dt = dtFrames & 0x3fff
  const uint32 = ((f1 << 23) | (f2 << 14) | dt) >>> 0
  return {
    f1Bits: f1.toString(2).padStart(9, "0"),
    f2Bits: f2.toString(2).padStart(9, "0"),
    dtBits: dt.toString(2).padStart(14, "0"),
    hex: `0x${uint32.toString(16).toUpperCase().padStart(8, "0")}`,
    uint32,
  }
}
