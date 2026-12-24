export type LlmPromptPresetId =
  | "cat-mat"
  | "quantum-gravity"
  | "python-fib"
  | "claude-reasoning"

export type LlmHeadRole = "syntax" | "coreference" | "semantic" | "induction"

export interface LlmCandidateLogit {
  token: string
  logit: number
}

export interface LlmPromptPreset {
  id: LlmPromptPresetId
  label: string
  prompt: string
  tokens: string[]
  continuations: { token: string; candidates: LlmCandidateLogit[] }[]
  heads: Record<LlmHeadRole, { label: string; description: string; weights: number[][] }>
}

function buildCausalMatrix(raw: number[][]): number[][] {
  return raw.map((row, i) => {
    const masked = row.map((v, j) => (j <= i ? Math.max(0.01, v) : 0))
    const sum = masked.reduce((a, b) => a + b, 0) || 1
    return masked.map((v) => v / sum)
  })
}

const BASE_SYNTAX = buildCausalMatrix([
  [1, 0, 0, 0, 0, 0],
  [0.8, 0.2, 0, 0, 0, 0],
  [0.15, 0.72, 0.13, 0, 0, 0],
  [0.1, 0.18, 0.62, 0.1, 0, 0],
  [0.08, 0.12, 0.22, 0.5, 0.08, 0],
  [0.05, 0.08, 0.14, 0.23, 0.45, 0.05],
])

const BASE_COREF = buildCausalMatrix([
  [1, 0, 0, 0, 0, 0],
  [0.7, 0.3, 0, 0, 0, 0],
  [0.35, 0.45, 0.2, 0, 0, 0],
  [0.2, 0.55, 0.15, 0.1, 0, 0],
  [0.12, 0.62, 0.08, 0.1, 0.08, 0],
  [0.1, 0.58, 0.12, 0.06, 0.08, 0.06],
])

const BASE_SEMANTIC = buildCausalMatrix([
  [1, 0, 0, 0, 0, 0],
  [0.45, 0.55, 0, 0, 0, 0],
  [0.1, 0.5, 0.4, 0, 0, 0],
  [0.05, 0.35, 0.45, 0.15, 0, 0],
  [0.05, 0.3, 0.25, 0.2, 0.2, 0],
  [0.04, 0.42, 0.18, 0.08, 0.16, 0.12],
])

const BASE_INDUCTION = buildCausalMatrix([
  [1, 0, 0, 0, 0, 0],
  [0.9, 0.1, 0, 0, 0, 0],
  [0.5, 0.3, 0.2, 0, 0, 0],
  [0.3, 0.15, 0.4, 0.15, 0, 0],
  [0.1, 0.4, 0.1, 0.3, 0.1, 0],
  [0.08, 0.12, 0.48, 0.1, 0.14, 0.08],
])

const HEAD_META = {
  syntax: { label: "H1 · Syntax", description: "Links verbs, determiners, and immediate local neighbors.", weights: BASE_SYNTAX },
  coreference: { label: "H2 · Coreference", description: "Tracks the active subject entity across distant clauses.", weights: BASE_COREF },
  semantic: { label: "H3 · Semantic", description: "Groups conceptually related nouns, actions, and targets.", weights: BASE_SEMANTIC },
  induction: { label: "H4 · Induction", description: "Copies repeating patterns to predict structured continuations.", weights: BASE_INDUCTION },
}

export const LLM_PROMPT_PRESETS: LlmPromptPreset[] = [
  {
    id: "cat-mat",
    label: "Classic Sentence",
    prompt: "The sleepy cat sat on the",
    tokens: ["The", " sleepy", " cat", " sat", " on", " the"],
    continuations: [
      { token: " mat", candidates: [{ token: " mat", logit: 4.8 }, { token: " warm", logit: 3.9 }, { token: " soft", logit: 3.5 }, { token: " roof", logit: 2.8 }, { token: " sofa", logit: 2.6 }, { token: " keyboard", logit: 1.9 }, { token: " moon", logit: 0.4 }] },
      { token: " and", candidates: [{ token: " and", logit: 4.4 }, { token: " pur", logit: 3.7 }, { token: " quietly", logit: 3.2 }, { token: " gazing", logit: 2.4 }, { token: ".", logit: 2.2 }, { token: " beside", logit: 1.6 }, { token: " quickly", logit: 0.7 }] },
      { token: " slowly", candidates: [{ token: " slowly", logit: 4.1 }, { token: " fell", logit: 3.8 }, { token: " drifted", logit: 3.2 }, { token: " curled", logit: 2.9 }, { token: " watched", logit: 2.1 }, { token: " began", logit: 1.7 }, { token: " sang", logit: 0.3 }] },
      { token: " drifted", candidates: [{ token: " drifted", logit: 4.6 }, { token: " closed", logit: 3.7 }, { token: " blinked", logit: 3.4 }, { token: " fell", logit: 2.9 }, { token: " dreamed", logit: 2.5 }, { token: " stretched", logit: 1.5 }, { token: " ran", logit: 0.5 }] },
      { token: " off", candidates: [{ token: " off", logit: 4.9 }, { token: " into", logit: 3.6 }, { token: " away", logit: 3.1 }, { token: " to", logit: 2.7 }, { token: " down", logit: 1.9 }, { token: " out", logit: 1.1 }, { token: " over", logit: 0.2 }] },
      { token: ".", candidates: [{ token: ".", logit: 4.7 }, { token: " to", logit: 3.4 }, { token: " fast", logit: 2.8 }, { token: ",", logit: 2.5 }, { token: " peacefully", logit: 2.1 }, { token: " asleep", logit: 1.8 }, { token: "?", logit: 0.3 }] },
    ],
    heads: HEAD_META,
  },
  {
    id: "quantum-gravity",
    label: "Physics Q&A",
    prompt: "Explain why gravity bends starlight",
    tokens: ["Explain", " why", " gravity", " bends", " star", "light"],
    continuations: [
      { token: " because", candidates: [{ token: " because", logit: 4.5 }, { token: " near", logit: 4.1 }, { token: " in", logit: 3.5 }, { token: ":", logit: 3.2 }, { token: " by", logit: 2.8 }, { token: " across", logit: 1.4 }, { token: " without", logit: 0.2 }] },
      { token: " mass", candidates: [{ token: " mass", logit: 5.0 }, { token: " Einstein", logit: 3.6 }, { token: " curved", logit: 3.3 }, { token: " energy", logit: 2.9 }, { token: " photons", logit: 2.3 }, { token: " spacetime", logit: 2.0 }, { token: " wind", logit: 0.1 }] },
      { token: " curves", candidates: [{ token: " curves", logit: 4.9 }, { token: " warps", logit: 4.3 }, { token: " distorts", logit: 3.4 }, { token: " shapes", logit: 2.6 }, { token: " bends", logit: 2.1 }, { token: " pulls", logit: 1.6 }, { token: " stops", logit: 0.4 }] },
      { token: " spacetime", candidates: [{ token: " spacetime", logit: 5.2 }, { token: " space", logit: 3.8 }, { token: " geometry", logit: 3.1 }, { token: " geodesics", logit: 2.6 }, { token: " the", logit: 2.1 }, { token: " light", logit: 1.3 }, { token: " water", logit: 0.2 }] },
      { token: ".", candidates: [{ token: ".", logit: 4.5 }, { token: " around", logit: 3.9 }, { token: " itself", logit: 3.4 }, { token: ",", logit: 3.0 }, { token: " paths", logit: 2.3 }, { token: " like", logit: 1.8 }, { token: "!", logit: 0.1 }] },
    ],
    heads: HEAD_META,
  },
  {
    id: "python-fib",
    label: "Code Completion",
    prompt: "def fib(n): return n if",
    tokens: ["def", " fib", "(n):", " return", " n", " if"],
    continuations: [
      { token: " n", candidates: [{ token: " n", logit: 5.3 }, { token: " (", logit: 2.9 }, { token: " len", logit: 1.8 }, { token: " not", logit: 1.4 }, { token: " x", logit: 0.9 }, { token: " True", logit: 0.6 }, { token: " 0", logit: 0.2 }] },
      { token: " <=", candidates: [{ token: " <=", logit: 4.9 }, { token: " <", logit: 4.4 }, { token: " in", logit: 2.7 }, { token: " ==", logit: 2.2 }, { token: " >", logit: 1.1 }, { token: " !=", logit: 0.5 }, { token: " +", logit: 0.1 }] },
      { token: " 1", candidates: [{ token: " 1", logit: 5.1 }, { token: " 2", logit: 3.9 }, { token: " 0", logit: 2.4 }, { token: " 3", logit: 0.8 }, { token: " k", logit: 0.4 }, { token: " m", logit: 0.2 }, { token: " -1", logit: 0.1 }] },
      { token: " else", candidates: [{ token: " else", logit: 5.4 }, { token: " and", logit: 2.1 }, { token: " or", logit: 1.7 }, { token: ":", logit: 1.2 }, { token: " #", logit: 0.6 }, { token: "\n", logit: 0.5 }, { token: " def", logit: 0.1 }] },
      { token: " fib", candidates: [{ token: " fib", logit: 5.2 }, { token: " f", logit: 2.6 }, { token: " (", logit: 2.2 }, { token: " n", logit: 1.7 }, { token: " sum", logit: 1.1 }, { token: " 0", logit: 0.4 }, { token: " None", logit: 0.1 }] },
    ],
    heads: HEAD_META,
  },
  {
    id: "claude-reasoning",
    label: "Step-by-Step",
    prompt: "Let us verify each premise step",
    tokens: ["Let", " us", " verify", " each", " premise", " step"],
    continuations: [
      { token: " by", candidates: [{ token: " by", logit: 5.1 }, { token: "-", logit: 3.9 }, { token: " carefully", logit: 3.1 }, { token: " before", logit: 2.4 }, { token: ":", logit: 2.0 }, { token: " first", logit: 1.2 }, { token: " never", logit: 0.2 }] },
      { token: " step", candidates: [{ token: " step", logit: 5.4 }, { token: " logic", logit: 2.5 }, { token: " math", logit: 2.0 }, { token: " case", logit: 1.7 }, { token: " line", logit: 1.4 }, { token: " proof", logit: 1.2 }, { token: " leap", logit: 0.2 }] },
      { token: " before", candidates: [{ token: " before", logit: 4.6 }, { token: ":", logit: 4.2 }, { token: " to", logit: 3.8 }, { token: " using", logit: 3.1 }, { token: ".", logit: 2.6 }, { token: " so", logit: 1.9 }, { token: " unless", logit: 0.4 }] },
      { token: " concluding", candidates: [{ token: " concluding", logit: 4.8 }, { token: " answering", logit: 4.1 }, { token: " writing", logit: 3.2 }, { token: " committing", logit: 2.6 }, { token: " choosing", logit: 2.1 }, { token: " guessing", logit: 1.4 }, { token: " ending", logit: 0.5 }] },
      { token: ".", candidates: [{ token: ".", logit: 4.9 }, { token: " the", logit: 3.6 }, { token: " whether", logit: 3.2 }, { token: " our", logit: 2.7 }, { token: " that", logit: 2.4 }, { token: ",", logit: 1.8 }, { token: "!", logit: 0.2 }] },
    ],
    heads: HEAD_META,
  },
]

function hashVocabId(chunk: string): number {
  let h = 2166136261
  for (let i = 0; i < chunk.length; i++) {
    h ^= chunk.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) % 100256
}

export interface BpeTokenChip {
  text: string
  id: number
  colorIdx: number
  bytes: number
}

/** Deterministic BPE-style subword splitter for any live user prompt */
export function tokenizePromptBpe(text: string): BpeTokenChip[] {
  const safe = text.trim() ? text : "Hello world"
  const rawParts = safe.match(/\s*[A-Za-z]+(?:'[A-Za-z]+)?|\s*\d+|\s*[^\sA-Za-z\d]/g) ?? [safe]
  const out: BpeTokenChip[] = []
  for (const part of rawParts) {
    const trimmed = part.trim()
    const prefix = part.startsWith(" ") ? " " : ""
    const suffixMatch = trimmed.match(/^(.*?)(ing|tion|ment|ness|able|ed|ly|es)$/i)
    if (suffixMatch && suffixMatch[1].length >= 3) {
      const a = prefix + suffixMatch[1]
      const b = suffixMatch[2]
      out.push({ text: a, id: hashVocabId(a), colorIdx: out.length % 5, bytes: a.length })
      out.push({ text: b, id: hashVocabId(b), colorIdx: out.length % 5, bytes: b.length })
    } else if (trimmed.length > 7) {
      const mid = Math.ceil(trimmed.length * 0.55)
      const a = prefix + trimmed.slice(0, mid)
      const b = trimmed.slice(mid)
      out.push({ text: a, id: hashVocabId(a), colorIdx: out.length % 5, bytes: a.length })
      out.push({ text: b, id: hashVocabId(b), colorIdx: out.length % 5, bytes: b.length })
    } else {
      out.push({ text: part, id: hashVocabId(part), colorIdx: out.length % 5, bytes: part.length })
    }
  }
  return out.slice(0, 18)
}

export function computeSoftmaxWithTemp(
  candidates: LlmCandidateLogit[],
  temperature: number,
  topP = 0.9
) {
  const t = Math.max(0.08, temperature)
  const scaled = candidates.map((c) => c.logit / t)
  const maxS = Math.max(...scaled)
  const exps = scaled.map((s) => Math.exp(s - maxS))
  const sum = exps.reduce((a, b) => a + b, 0) || 1
  const rows = candidates
    .map((c, i) => ({
      token: c.token,
      logit: c.logit,
      scaledLogit: scaled[i],
      prob: exps[i] / sum,
    }))
    .sort((a, b) => b.prob - a.prob)

  let cum = 0
  return rows.map((r) => {
    const prev = cum
    cum += r.prob
    return { ...r, cumProb: cum, inNucleus: prev < topP }
  })
}

export interface LlmSolveResult {
  contextLen: number
  modelParams: number
  temperature: number
  activeHeads: number
  nLayers: number
  weightsGb: number
  kvCacheGb: number
  totalVramGb: number
  vramLimitGb: number
  isOom: boolean
  tokPerSec: number
  ttftMs: number
  attnPflops: number
  entropyBits: number
}

export function solveLlmInference(
  inputs: Record<string, number>,
  isBroken = false
): LlmSolveResult {
  const contextLen = inputs["contextLen"] ?? 16
  const modelParams = inputs["modelParams"] ?? 70
  const temperature = inputs["temperature"] ?? 0.7
  const activeHeads = inputs["activeHeads"] ?? 32

  const nLayers = Math.round(24 + modelParams * 0.72)
  const nKvHeads = Math.max(2, activeHeads / 4)
  const weightsGb = Number((modelParams * 0.55).toFixed(1))
  const kvCacheGb = Number(
    ((2 * nLayers * nKvHeads * 128 * (contextLen * 1024) * 2) / 1e9).toFixed(2)
  )
  const totalVramGb = Number((weightsGb + kvCacheGb).toFixed(1))
  const vramLimitGb = 80
  const isOom = isBroken || totalVramGb > vramLimitGb

  const tokPerSec = isOom
    ? 0
    : Math.max(4, Math.min(220, Math.round((3350 / Math.max(8, totalVramGb)) * 0.82 * 10) / 10))
  const ttftMs = Math.round(
    45 + contextLen * modelParams * 0.42 + Math.pow(contextLen, 1.65) * 0.12 + (isBroken ? 2400 : 0)
  )
  const attnPflops = Number(
    ((4 * nLayers * Math.pow(contextLen * 1024, 2) * (activeHeads * 128)) / 1e15).toFixed(2)
  )
  const entropyBits = Number(Math.min(4.8, 0.35 + temperature * 1.95).toFixed(2))

  return {
    contextLen,
    modelParams,
    temperature,
    activeHeads,
    nLayers,
    weightsGb,
    kvCacheGb,
    totalVramGb,
    vramLimitGb,
    isOom,
    tokPerSec,
    ttftMs,
    attnPflops,
    entropyBits,
  }
}
