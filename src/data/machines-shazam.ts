import type { MachineDefinition } from "@/types/machine"
import { solveShazamPipeline, packShazamHash } from "./shazam-solver"

export const SHAZAM_MACHINES: MachineDefinition[] = [
  {
    id: "shazam-audio-fingerprinting",
    name: "Shazam Audio Fingerprinting Engine",
    shortName: "Shazam Engine",
    category: "Distributed Systems",
    tagline:
      "Acoustic capture → 11.025 kHz STFT spectrogram → constellation peak pairs → 32-bit hashes → sharded Δt coherency match.",
    description:
      "A noise-immune audio recognition architecture invented by Avery Wang. Instead of comparing raw waveforms against 70M+ songs, the phone extracts sparse 2D local-maxima constellation peaks from a spectrogram, hashes anchor–target frequency pairs into compact 32-bit integers, and sends only a few kilobytes to a sharded in-memory inverted index that finds a sharp time-offset spike.",
    dimensions: {
      length: "3.9 m",
      diameter: "1.1 m",
      weight: "70M+ Track Index",
      scale: "Logical 3-Stage Bench",
    },
    operatingPoint: "11.025 kHz Mono, 1024-pt STFT, 32-bit Hash [9b f₁ | 9b f₂ | 14b Δt], <250 ms Match",
    breakScenario: {
      title: "Hash Shard Overload & Time-Offset Collapse",
      consequence:
        "Heavy pitch drift or -18 dB bar noise collapses true anchor–target hashes while hot hash shards stall lookup queues.",
      solverImpact:
        "Match confidence drops to 4%, Δt histogram spike dissolves into random collision noise, and tail latency surges.",
    },
    failureModes: [
      {
        id: "pitch-tempo-drift",
        title: "Pitch / Tempo Shift",
        shortName: "Pitch Shift",
        cause: "Vinyl turntable or DJ speed change shifts all STFT peak bins (f₁, f₂) and stretches Δt.",
        consequence: "Packed 32-bit hashes change completely and miss their exact inverted-index buckets.",
        solverImpact: "True time-offset pairs collapse into random collision noise.",
        affectedPartId: "target-zone-hasher",
        effect: "mechanical",
        origin: [0.05, 0.25, 0],
      },
      {
        id: "noise-floor-overload",
        title: "-18 dB Bar Noise",
        shortName: "Bar Noise",
        cause: "Ambient crowd clatter and glasses mask quieter local-maxima peaks in the spectrogram.",
        consequence: "Surviving constellation stars drop sharply while false noise peaks flood target zones.",
        solverImpact: "SNR survival plunges and histogram noise floor rises toward the match peak.",
        affectedPartId: "constellation-peaks",
        effect: "mist",
        origin: [-1.15, -0.1, 0.1],
      },
      {
        id: "hash-shard-hotspotting",
        title: "Hash Shard Overload",
        shortName: "Shard Fire",
        cause: "Viral chorus or common chord tones hammer one in-memory hash-table shard simultaneously.",
        consequence: "Hot shard CPU and DDR5 queues saturate, overheating the rack and timing out lookups.",
        solverImpact: "Tail latency spikes by +1,850 ms and match confidence drops to 4%.",
        affectedPartId: "hash-shard-rack",
        effect: "fire",
        origin: [1.78, -0.1, 0],
      },
    ],
    heroMetric: {
      label: "Match Confidence",
      unit: "%",
      max: 100,
      initial: 97,
      compute: (inputs, isBroken) => {
        const res = solveShazamPipeline(inputs, isBroken)
        return {
          value: res.confidencePct,
          formatted: res.confidencePct.toFixed(1),
          state: isBroken
            ? "Index Fault / No Match"
            : res.isMatched
              ? `Locked · ${res.coherencyRatio.toFixed(1)}× Peak`
              : "Low Coherency",
          subText: `${res.totalQueryHashes} hashes (${res.payloadKb} KB) • ${res.matchedPairs} aligned vs ${res.noiseFloorMax} noise • ${res.latencyMs} ms`,
          isWarning: isBroken || !res.isMatched,
        }
      },
    },
    equations: [
      {
        name: "Short-Time Fourier Transform (STFT)",
        formula: "X[m, k] = \\sum_{n=0}^{N-1} x[n + mH]\\, w[n]\\, e^{-j\\frac{2\\pi}{N}kn}",
        description:
          "Slides a Hann window w[n] across the 11.025 kHz mono stream to turn 1D pressure into a 2D time–frequency energy map.",
        evaluateLatex: (inputs, isBroken) => {
          const res = solveShazamPipeline(inputs, isBroken)
          const surviving = isBroken ? 0 : Math.round(res.snrSurvival * 100)
          const fRes = (11025 / 1024).toFixed(2)
          return `\\Delta f = \\frac{11025}{1024} = {\\color{#D96D36}${fRes}\\text{ Hz}},\\; \\text{SNR} = {\\color{#D96D36}${res.snrDb}\\text{ dB}} \\implies \\text{Peaks Kept} \\approx \\mathbf{${surviving}\\%}`
        },
      },
      {
        name: "32-Bit Combinatorial Hash Packing",
        formula: "h(p_1, p_2) = (f_1 \\ll 23) \\lor (f_2 \\ll 14) \\lor (t_2 - t_1)",
        description:
          "Packs anchor frequency (9 bits), target frequency (9 bits), and relative time delta (14 bits) into a single translation-invariant integer.",
        evaluateLatex: (inputs, isBroken) => {
          const res = solveShazamPipeline(inputs, isBroken)
          const shiftBins = Math.round(res.pitchShift * 6)
          const packed = packShazamHash(128 + shiftBins, 214 + shiftBins, 48)
          const tone = isBroken || Math.abs(res.pitchShift) > 2 ? "#DF6347" : "#D96D36"
          return `N_q = {\\color{#D96D36}${res.clipSec}\\text{ s}} \\cdot 10 \\cdot {\\color{#D96D36}${res.fanOut}} = \\mathbf{${res.totalQueryHashes}\\text{ hashes}} \\;\\; (${res.payloadKb}\\text{ KB}) \\;\\; h = {\\color{${tone}}\\texttt{${packed.hex}}}`
        },
      },
      {
        name: "Time-Offset Coherency Histogram",
        formula: "\\delta t_i = t_{\\text{db},i} - t_{\\text{sample},i}, \\qquad S(\\text{song}) = \\max_{\\tau} \\sum_{i} \\mathbf{1}[\\delta t_i = \\tau]",
        description:
          "True matches share an identical offset τ* forming a razor-sharp diagonal spike; false collisions scatter uniformly across Δt bins.",
        evaluateLatex: (inputs, isBroken) => {
          const res = solveShazamPipeline(inputs, isBroken)
          const tone = res.isMatched ? "#0F827D" : "#DF6347"
          return `S_{\\text{peak}} = {\\color{${tone}}\\mathbf{${res.matchedPairs}}},\\; N_{\\text{max}} = ${res.noiseFloorMax} \\implies \\text{Ratio} = \\mathbf{${res.coherencyRatio.toFixed(1)}\\times} \\;\\; (\\mathbf{${res.confidencePct.toFixed(1)}\\%})`
        },
      },
      {
        name: "Collision Probability & Cluster Latency",
        formula: "P_{\\text{false}} \\approx \\frac{N_{\\text{hashes}}}{2^{32}}, \\qquad T_{\\text{total}} = T_{\\text{FFT}} + T_{\\text{net}} + T_{\\text{shard}}",
        description:
          "A 32-bit keyspace spreads 70M songs thinly across shards so single-pass RAM lookups finish well below 250 ms.",
        evaluateLatex: (inputs, isBroken) => {
          const res = solveShazamPipeline(inputs, isBroken)
          const pFalse = ((res.totalQueryHashes / 4294967296) * 1e6).toFixed(3)
          const tone = isBroken ? "#DF6347" : "#D96D36"
          return `P_{\\text{false}} \\approx {\\color{#D96D36}${pFalse}\\times 10^{-6}},\\;\\; T_{\\text{total}} = {\\color{${tone}}\\mathbf{${res.latencyMs}\\text{ ms}}}`
        },
      },
    ],
    parts: [
      { id: "speaker-source", name: "2-Way Café Studio Speaker", material: "MDF Cabinet / Kevlar Woofer", count: 1, role: "Acoustic Sound Field Source", massKg: 4.8 },
      { id: "smartphone-dsp", name: "Smartphone Chassis & OLED Display", material: "Anodized Aluminum / Glass", count: 1, role: "User Capture & Live Pulse UI", massKg: 0.17 },
      { id: "mems-adc", name: "MEMS Mic, 11 kHz ADC & ARM DSP", material: "Silicon MEMS / 6-Layer PCB", count: 1, role: "Anti-Aliased Downsampling", massKg: 0.02 },
      { id: "stft-spectrogram", name: "3D Volumetric STFT Spectrogram", material: "Time × Frequency Energy Grid", count: 60, role: "Hann-Windowed Spectral Map", massKg: 0 },
      { id: "constellation-peaks", name: "Local-Maxima Constellation Peaks", material: "Faceted Energy Star Markers", count: 12, role: "Noise-Immune Peak Coordinates", massKg: 0 },
      { id: "target-zone-hasher", name: "Target-Zone Combinatorial Hasher", material: "32-Bit Anchor–Target Link Cage", count: 10, role: "Pairwise Hash Generation", massKg: 0 },
      { id: "tls-uplink", name: "TLS/QUIC 32-Bit Hash Uplink", material: "Encrypted Fiber / Packet Bus", count: 1, role: "Compact Fingerprints Transport", massKg: 0 },
      { id: "hash-shard-rack", name: "3U Sharded Hash Server Rack", material: "Powder-Coated Steel / Fans", count: 1, role: "Distributed Query Chassis", massKg: 18.5 },
      { id: "ram-index-blades", name: "In-Memory Inverted Hash Blades", material: "DDR5 DIMM Array / Copper Pipes", count: 3, role: "O(1) Hash Bucket Lookup", massKg: 6.2 },
      { id: "offset-histogram", name: "13-Bin Δt Coherency Histogram", material: "Volumetric Match Spire Display", count: 13, role: "Time-Alignment Peak Scoring", massKg: 0 },
      { id: "catalog-nvme", name: "70M-Track Metadata & NVMe Bay", material: "PCIe Gen5 Hot-Swap Sleds", count: 4, role: "Title, Artist & Synced Lyrics", massKg: 2.4 },
    ],
    inputs: [
      { id: "snrDb", label: "Signal-to-Noise (SNR)", min: -15, max: 20, defaultVal: 5, unit: "dB", step: 1 },
      { id: "clipSec", label: "Audio Clip Length", min: 2, max: 10, defaultVal: 5, unit: "s", step: 1 },
      { id: "fanOut", label: "Target-Zone Fan-Out", min: 3, max: 10, defaultVal: 6, unit: "pairs", step: 1 },
      { id: "pitchShift", label: "Pitch / Tempo Shift", min: -6, max: 6, defaultVal: 0, unit: "%", step: 0.5 },
    ],
    colorAccent: "text-violet-500",
  },
]
