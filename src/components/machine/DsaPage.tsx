import * as React from "react"
import { ChevronLeft, ChevronRight, RotateCcw, Binary, Code2, Lightbulb, Target, Play, Pause } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useHighlightedCode } from "@/hooks/use-highlighted-code"
import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader, CodeBlockTitle, CodeBlockLine } from "@/components/ui/code-block"
import { DSA_LESSONS, getDsaLesson } from "@/data/algorithms"
import { getCodeSamples } from "@/data/algorithms/code-samples"
import type { CodeLanguage, CodeSample } from "@/data/algorithms/types"
import type { MachineDefinition } from "@/types/machine"
import { DsaComplexityLab } from "./dsa/DsaComplexityLab"
import { DsaInfoSidebar } from "./dsa/DsaInfoSidebar"
import { DsaDeepDiveFooter } from "./dsa/DsaDeepDiveFooter"

const INITIAL = [42, 15, 36, 8, 27, 51, 19, 33]
const SORTED = [8, 15, 19, 27, 33, 36, 42, 51]
const NODES = ["A", "B", "C", "D", "E", "F"]
const EDGES: [string, string, number][] = [["A", "B", 4], ["A", "C", 2], ["B", "C", 1], ["B", "D", 5], ["C", "D", 8], ["C", "E", 10], ["D", "E", 2], ["D", "F", 6], ["E", "F", 3]]
const POINTS: Record<string, [number, number]> = { A: [42, 116], B: [135, 48], C: [135, 184], D: [260, 48], E: [260, 184], F: [365, 116] }

function SynchronizedCode({ sample, step, explanation }: { sample: CodeSample; step: number; explanation: string }) {
  const highlightedLines = useHighlightedCode(sample.code, sample.language)
  const activeLines = sample.stepLines[step] ?? []
  const firstActiveLine = activeLines[0]
  const codeRef = React.useRef<HTMLPreElement>(null)
  React.useEffect(() => {
    codeRef.current?.querySelector<HTMLElement>(`[data-code-line="${firstActiveLine}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest" })
  }, [firstActiveLine, sample.language])
  return <div className="dark flex h-full flex-col rounded-md" style={{ colorScheme: "dark" }}><CodeBlock className="flex h-full min-h-[380px] flex-col rounded-md border-[1.5px] border-[var(--ink-primary)] !bg-[#111827] text-slate-100 shadow-[2px_2px_0_var(--ink-primary)]">
    <CodeBlockHeader className="min-h-11 shrink-0 border-b border-slate-700 px-4 py-2.5">
      <CodeBlockTitle className="font-mono text-[11px] uppercase tracking-wide text-slate-200"><Code2 className="mr-1.5 size-4 text-[var(--iso-claude-orange)]"/>{sample.label} · sample</CodeBlockTitle>
      <CodeBlockActions><CodeBlockCopyButton value={sample.code} className="text-slate-200 hover:bg-slate-700 hover:text-white"/></CodeBlockActions>
    </CodeBlockHeader>
    <CodeBlockContent ref={codeRef} lineNumbers className="flex-1 max-h-[430px] p-4 text-sm leading-7">
      {highlightedLines.map((line, index) => {
        const lineNumber = index + 1
        const isActive = activeLines.includes(lineNumber)
        return <CodeBlockLine key={`${sample.language}-${lineNumber}`} data-code-line={lineNumber} aria-current={isActive ? "step" : undefined} className={isActive ? "-mx-3 border-s-2 border-[var(--iso-claude-orange)] bg-[#344456] px-[10px] text-white" : "text-slate-300"}>{line}</CodeBlockLine>
      })}
    </CodeBlockContent>
    <div className="grid shrink-0 gap-3 border-t border-slate-700 bg-[#172234] p-3.5 sm:grid-cols-[auto_1fr] sm:items-start"><span className="rounded-sm border border-[var(--iso-claude-orange)] px-2 py-1 font-mono text-[10px] font-bold text-[#FFC18F]">LINE{activeLines.length > 1 ? "S" : ""} {activeLines.join(" · ") || "—"}</span><div><p className="font-mono text-[10px] uppercase tracking-wide text-[#FFC18F]">Why this line now</p><p className="mt-1 text-xs leading-5 text-slate-100">{explanation}</p></div></div>
  </CodeBlock></div>
}

function TraceVisual({ visual, step }: { visual: string; step: number }) {
  if (visual === "binary") {
    const intervals = [[0, 7, -1], [0, 7, 3], [0, 7, 3], [4, 7, -1], [4, 7, 5], [4, 7, 5], [4, 4, -1], [4, 4, 4], [4, 4, 4]][Math.min(step, 8)]
    return <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-6" role="img" aria-label="Binary search showing the active inclusive index interval">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-2 font-mono text-xs"><span className="rounded-sm bg-[var(--tint-sand-orange)] px-2 py-1">TARGET = 33</span><span className="text-stone-500">low = {intervals[0]} · high = {intervals[1]} · mid = {intervals[2] < 0 ? "—" : intervals[2]}</span></div>
      <div className="flex min-h-36 flex-wrap items-end justify-center gap-3 sm:gap-5">{SORTED.map((value, i) => { const inRange = i >= intervals[0] && i <= intervals[1]; const isMid = i === intervals[2]; const found = isMid && step >= 7; return <div key={value} className="flex flex-col items-center gap-2"><div className={`flex size-12 items-center justify-center rounded-sm border-[1.5px] border-[var(--ink-primary)] font-mono text-base font-bold shadow-[2px_2px_0_var(--ink-primary)] transition-colors ${found ? "bg-[#B8DFB0]" : isMid ? "bg-[var(--iso-claude-orange)]" : inRange ? "bg-[#A6C8F0]" : "bg-stone-100 text-[var(--ink-muted)]"}`}>{value}</div><span className="font-mono text-xs text-[var(--ink-secondary)]">idx {i}</span></div>})}</div>
      <div className="mt-6 flex items-center gap-2 font-mono text-[11px] text-[var(--ink-secondary)]"><span className="size-3 rounded-sm border border-[var(--ink-primary)] bg-[#A6C8F0]"/> Remaining candidates <span className="ml-3 size-3 rounded-sm border border-[var(--ink-primary)] bg-[var(--iso-claude-orange)]"/> Midpoint</div>
    </div>
  }
  if (["quick", "merge"].includes(visual)) {
    const quickStates = [INITIAL, INITIAL, [15,42,36,8,27,51,19,33], [15,42,36,8,27,51,19,33], [15,8,36,42,27,51,19,33], [15,8,27,42,36,51,19,33], [15,8,27,42,36,51,19,33], [15,8,27,19,36,51,42,33], [15,8,27,19,33,51,42,36], [15,8,19,27,33,51,42,36], [8,15,19,27,33,51,42,36], SORTED]
    const mergeStates = [INITIAL, INITIAL, INITIAL, [15,42,36,8,27,51,19,33], [15,42,8,36,27,51,19,33], [8,15,36,42,27,51,19,33], [8,15,36,42,27,51,19,33], [8,15,36,42,27,51,19,33], [8,15,36,42,19,27,33,51], SORTED, SORTED, SORTED]
    const values = (visual === "quick" ? quickStates : mergeStates)[Math.min(step, 11)]
    const current = visual === "quick" ? [7,7,0,1,2,3,4,5,6,2,0,5][Math.min(step,11)] : [0,0,0,1,2,3,4,5,6,7,0,7][Math.min(step,11)]
    const title = visual === "quick" ? `Lomuto partition trace · pivot ${[33,33,33,33,33,33,33,33,33,19,8,36][Math.min(step,11)]}` : `Merge pass · ${step < 4 ? "single-item runs" : step < 9 ? "paired runs" : "final merge"}`
    return <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-6" role="img" aria-label={`${visual} sort trace at operation ${step + 1}`}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 font-mono text-xs"><span className="font-bold">{title}</span><span className="text-stone-500">{values.length} items · indices 0–7</span></div>
      <div className="flex min-h-52 items-end justify-center gap-2 sm:gap-4">{values.map((value, index) => <div key={`${index}-${value}`} className="flex w-9 flex-col items-center gap-2 sm:w-12"><span className="font-mono text-[10px] text-stone-500">{index}</span><div className={`w-full rounded-t-sm border-[1.5px] border-[var(--ink-primary)] transition-all ${index === current ? "bg-[var(--iso-claude-orange)]" : visual === "merge" && step >= 5 && Math.floor(index / 4) === 0 ? "bg-[#B8DFB0]" : "bg-[#A6C8F0]"}`} style={{height:`${Math.max(30,value*3)}px`}}/><span className="font-mono text-xs font-bold">{value}</span></div>)}</div>
      <div className="mt-5 flex flex-wrap gap-4 border-t border-[#e8dccb] pt-3 font-mono text-[11px] text-[var(--ink-secondary)]"><span>Input: [{INITIAL.join(", ")}]</span><span>Output: [{values.join(", ")}]</span></div>
    </div>
  }
  const bfsVisited = [["A"],["A"],["A","B"],["A","B","C"],["A","B","C"],["A","B","C","D"],["A","B","C","D","E"],["A","B","C","D","E"],["A","B","C","D","E","F"]]
  const bfsQueue = [["A"],["B","C"],["B","C"],["B","C"],["C","D"],["D","E"],["E","F"],["F"],[]]
  const dijkstraSettled = [[],["A"],["A","C"],["A","C","B"],["A","C","B","D"],["A","C","B","D","E"],["A","C","B","D","E","F"]]
  const dijkstraFrontier = [["A"],["B","C"],["B","D","E"],["D","E"],["E","F"],["F"],[]]
  const astarExpanded = [[],["A"],["A"],["A"],["A","C"],["A","C"],["A","C"],["A","C"],["A","C","B"],["A","C","B","D"],["A","C","B","D","E"],["A","C","B","D","E","F"]]
  const astarFrontier = [["A"],["B","C"],["B","C"],["B","C"],["B","C"],["B","C"],["B","D","E"],["B","D","E"],["D","E"],["E","F"],["F"],[]]
  const settled = visual === "bfs" ? bfsVisited[Math.min(step,8)] : visual === "dijkstra" ? dijkstraSettled[Math.min(step,6)] : astarExpanded[Math.min(step,11)]
  const frontier = visual === "bfs" ? bfsQueue[Math.min(step,8)] : visual === "dijkstra" ? dijkstraFrontier[Math.min(step,6)] : astarFrontier[Math.min(step,11)]
  const settledSet = new Set(settled)
  const frontierSet = new Set(frontier)
  const dist: (number | null)[] = [[0,null,null,null,null,null],[0,4,2,null,null,null],[0,3,2,10,12,null],[0,3,2,8,12,null],[0,3,2,8,10,14],[0,3,2,8,10,13],[0,3,2,8,10,13]][Math.min(step,6)]
  const fScores: (number | null)[] = [[8,null,null,null,null,null],[8,11,8,null,null,null],[8,11,8,null,null,null],[8,11,8,null,null,null],[8,10,8,14,15,null],[8,10,8,14,15,null],[8,10,8,14,15,null],[8,10,8,14,15,null],[8,10,8,12,15,null],[8,10,8,12,13,14],[8,10,8,12,13,14],[8,10,8,12,13,13]][Math.min(step,11)]
  const treeEdges = visual === "bfs" ? [["A","B"],["A","C"],["B","D"],["C","E"],["D","F"]] : visual === "dijkstra" ? [["A","C"],["C","B"],["B","D"],["D","E"],["E","F"]] : [["A","C"],["C","B"],["B","D"],["D","E"],["E","F"]]
  const edgeCount = visual === "bfs" ? Math.min(5, Math.max(0, step)) : visual === "dijkstra" ? Math.min(5, Math.max(0, step - 1)) : Math.min(5, Math.max(0, step - 3))
  const activeEdges = new Set(treeEdges.slice(0, edgeCount).map(([a,b]) => `${a}-${b}`))
  const pathNodes = visual === "astar" && step >= 11 ? new Set(["A","C","B","D","E","F"]) : new Set<string>()
  const queueLabel = visual === "bfs" ? `Queue: [${frontier.join(", ")}] · Visited: ${settled.join(", ") || "—"}` : visual === "dijkstra" ? `Settled: ${settled.join(" → ") || "—"} · Frontier: ${frontier.join(", ") || "empty"}` : `Expanded: ${settled.join(" → ") || "—"} · Open: ${frontier.join(", ") || "empty"}`
  return <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-5">
    <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-xs"><strong>{visual === "bfs" ? "UNWEIGHTED GRAPH · FIFO QUEUE" : visual === "dijkstra" ? "WEIGHTED GRAPH · TENTATIVE DISTANCES" : "WEIGHTED GRAPH · HEURISTIC FRONTIER"}</strong><span className="text-stone-500">orange = settled · amber = frontier</span></div>
    <svg viewBox="0 0 410 235" role="img" aria-label={`${visual} graph state at step ${step+1}`} className="h-64 w-full">
      {EDGES.map(([a,b,w]) => { const highlighted = activeEdges.has(`${a}-${b}`) || activeEdges.has(`${b}-${a}`); return <g key={`${a}${b}`}><line x1={POINTS[a][0]} y1={POINTS[a][1]} x2={POINTS[b][0]} y2={POINTS[b][1]} stroke={highlighted ? "var(--iso-claude-orange-hover)" : "#A8A29E"} strokeWidth={highlighted ? 4 : 2}/><rect x={(POINTS[a][0]+POINTS[b][0])/2-9} y={(POINTS[a][1]+POINTS[b][1])/2-14} width="18" height="14" rx="3" fill="white"/><text x={(POINTS[a][0]+POINTS[b][0])/2} y={(POINTS[a][1]+POINTS[b][1])/2-4} textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#57534e">{visual === "bfs" ? "" : w}</text></g>})}
      {NODES.map((node,index) => { const isSettled=settledSet.has(node), isFrontier=frontierSet.has(node), fill=pathNodes.has(node)?"#B8DFB0":isSettled?"var(--iso-claude-orange)":isFrontier?"#F5C378":"#A6C8F0"; const score=visual === "dijkstra" ? dist[index] : visual === "astar" ? fScores[index] : null; return <g key={node}><circle cx={POINTS[node][0]} cy={POINTS[node][1]} r="22" fill={fill} stroke="var(--ink-primary)" strokeWidth="2.5"/><text x={POINTS[node][0]} y={POINTS[node][1]+5} textAnchor="middle" fontSize="14" fontWeight="bold" fill="var(--ink-primary)">{node}</text>{score !== null && <text x={POINTS[node][0]} y={POINTS[node][1]+38} textAnchor="middle" fontSize="11" fontFamily="monospace" fill="var(--ink-primary)">{score ?? "∞"}</text>}</g>})}
    </svg>
    <p className="border-t border-[#e8dccb] pt-3 font-mono text-xs text-[var(--ink-secondary)]">{queueLabel}{visual === "dijkstra" ? " · node labels = best distance so far" : visual === "astar" ? " · labels = f = g + h" : ""}</p>
  </div>
}

function StepStateBoard({ visual, step }: { visual: string; step: number }) {
  const chip = "inline-flex min-h-9 min-w-9 items-center justify-center rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] px-2 font-mono text-sm font-bold shadow-[2px_2px_0_var(--ink-primary)]"
  if (visual === "binary") {
    const [low, high, mid] = [[0,7,-1],[0,7,3],[0,7,3],[4,7,-1],[4,7,5],[4,7,5],[4,4,-1],[4,4,4],[4,4,4]][Math.min(step,8)]
    return <section className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)] p-4" aria-label="Current binary search variables"><h3 className="mb-3 font-mono text-[10px] font-bold uppercase tracking-wider">Live variables · search interval</h3><div className="grid grid-cols-3 gap-2">{[["low",low],["mid",mid < 0 ? "—" : mid],["high",high]].map(([key,value])=><div key={key} className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-surface)] p-3"><span className="block font-mono text-[10px] uppercase text-stone-500">{key}</span><strong className="mt-1 block font-mono text-lg">{value}</strong></div>)}</div><div className="mt-3 flex flex-wrap items-center gap-2 text-xs"><span className="font-mono text-stone-500">Possible indices:</span>{SORTED.map((value,index)=><span key={index} className={`${chip} ${index >= low && index <= high ? "bg-[#A6C8F0]" : "bg-stone-100 text-[var(--ink-muted)]"}`}>{value}</span>)}</div></section>
  }
  if (visual === "quick" || visual === "merge") {
    const snapshots = visual === "quick" ? [INITIAL,INITIAL,[15,42,36,8,27,51,19,33],[15,42,36,8,27,51,19,33],[15,8,36,42,27,51,19,33],[15,8,27,42,36,51,19,33],[15,8,27,42,36,51,19,33],[15,8,27,19,36,51,42,33],[15,8,27,19,33,51,42,36],[15,8,19,27,33,51,42,36],[15,8,19,27,33,51,42,36],SORTED] : [INITIAL,INITIAL,INITIAL,[15,42,36,8,27,51,19,33],[15,42,8,36,27,51,19,33],[8,15,36,42,27,51,19,33],[8,15,36,42,27,51,19,33],[8,15,36,42,27,51,19,33],[8,15,36,42,19,27,33,51],SORTED,SORTED,SORTED]
    const values = snapshots[Math.min(step, snapshots.length - 1)]
    const pivot = visual === "quick" ? [33,33,33,33,33,33,33,33,33,19,36,36][Math.min(step,11)] : null
    return <section className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)] p-4" aria-label="Current sorting data"><div className="mb-3 flex flex-wrap items-center justify-between gap-2"><h3 className="font-mono text-[10px] font-bold uppercase tracking-wider">Live array · {visual === "quick" ? `pivot ${pivot}` : step < 4 ? "splitting into runs" : "merging sorted runs"}</h3><span className="font-mono text-[10px] text-stone-500">{values.length} values</span></div><div className="flex flex-wrap gap-2">{values.map((value,index)=><div key={`${index}-${value}`} className={`${chip} ${value === pivot && visual === "quick" ? "bg-[var(--iso-claude-orange)]" : step >= 11 || visual === "merge" && step >= 9 ? "bg-[#B8DFB0]" : "bg-[#A6C8F0]"}`}><span className="mr-1 text-[9px] font-normal text-stone-500">{index}</span>{value}</div>)}</div><p className="mt-3 text-xs text-slate-600">{visual === "quick" ? "The pivot separates values already placed on its left from values still being checked." : "Each merge preserves sorted order and carries every input value forward."}</p></section>
  }
  const visited = [["A"],["A"],["A","B"],["A","B","C"],["A","B","C"],["A","B","C","D"],["A","B","C","D","E"],["A","B","C","D","E"],["A","B","C","D","E","F"]]
  const queues = [["A"],["B","C"],["B","C"],["C","D"],["C","D"],["D","E"],["E","F"],["F"],[]]
  const settled = [["A"],["A","C"],["A","C","B"],["A","C","B","D"],["A","C","B","D","E"],["A","C","B","D","E","F"]]
  const frontiers = [["A"],["B","C"],["B","D","E"],["D","E"],["E","F"],["F"]]
  const bfs = visual === "bfs"
  const active = bfs ? visited[Math.min(step,8)] : settled[Math.min(Math.max(step - 1,0),5)]
  const frontier = bfs ? queues[Math.min(step,8)] : frontiers[Math.min(Math.max(step - 1,0),5)]
  const scores = visual === "dijkstra" ? [0,3,2,8,10,13] : [0,10,8,12,13,13]
  return <section className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)] p-4" aria-label="Current graph algorithm data"><div className="mb-3 flex items-center justify-between gap-2"><h3 className="font-mono text-[10px] font-bold uppercase tracking-wider">Live data structure · {bfs ? "FIFO queue" : "priority frontier"}</h3><span className="font-mono text-[10px] text-stone-500">{bfs ? "first in → first out" : "lowest score → next"}</span></div><div className="grid gap-3 sm:grid-cols-2"><div className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-surface)] p-3"><span className="mb-2 block font-mono text-[10px] uppercase text-stone-500">{bfs ? "Queue · next node first" : "Frontier"}</span><div className="flex flex-wrap gap-2">{frontier.length ? frontier.map((node)=><span key={node} className={`${chip} bg-[#F5C378]`}>{node}</span>) : <span className="font-mono text-xs text-stone-500">empty</span>}</div></div><div className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-surface)] p-3"><span className="mb-2 block font-mono text-[10px] uppercase text-stone-500">{bfs ? "Visited" : "Settled · final cost"}</span><div className="flex flex-wrap gap-2">{active.map((node)=><span key={node} className={`${chip} bg-[var(--iso-claude-orange)]`}>{node}{!bfs && <small className="ml-1 text-[9px]">{scores[node.charCodeAt(0)-65]}</small>}</span>)}</div></div></div><p className="mt-3 text-xs text-slate-600">{bfs ? "Mark each node when it enters the queue, so no node is added twice." : visual === "astar" ? "Choose the open node with the smallest f = known cost g + estimated cost h." : "Choose the unsettled node with the smallest known distance, then relax its outgoing edges."}</p></section>
}

export function DsaPage({ machine, machines, onSelectMachine }: { machine: MachineDefinition; machines: MachineDefinition[]; onSelectMachine: (machine: MachineDefinition) => void }) {
  const lesson = getDsaLesson(machine.id) ?? DSA_LESSONS[0]
  const [traceState, setTraceState] = React.useState({ lessonId: lesson.id, step: 0 })
  const [language, setLanguage] = React.useState<CodeLanguage>("javascript")
  const [playingLessonId, setPlayingLessonId] = React.useState<string | null>(null)
  const [speed, setSpeed] = React.useState<0.5 | 1 | 2>(1)

  const isPlaying = playingLessonId === lesson.id
  const setIsPlaying = React.useCallback(
    (play: boolean) => setPlayingLessonId(play ? lesson.id : null),
    [lesson.id]
  )

  const step = traceState.lessonId === lesson.id ? traceState.step : 0
  const setStep = React.useCallback(
    (nextStep: React.SetStateAction<number>) =>
      setTraceState((previous) => {
        const currentStep = previous.lessonId === lesson.id ? previous.step : 0
        return { lessonId: lesson.id, step: typeof nextStep === "function" ? nextStep(currentStep) : nextStep }
      }),
    [lesson.id]
  )

  React.useEffect(() => {
    if (!isPlaying) return
    const ms = Math.round(1350 / speed)
    const id = window.setInterval(() => {
      setStep((n) => {
        if (n >= lesson.trace.length - 1) {
          setIsPlaying(false)
          return n
        }
        return n + 1
      })
    }, ms)
    return () => window.clearInterval(id)
  }, [isPlaying, speed, lesson.trace.length, setStep, setIsPlaying])

  const shownStep = Math.min(step, lesson.trace.length - 1)
  const samples = getCodeSamples(lesson)
  const sample = samples.find((item) => item.language === language) ?? samples[0]
  const currentTrace = lesson.trace[shownStep]

  return <main className="h-full overflow-y-auto bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
    <div className="mx-auto max-w-[1600px] px-4 py-5 md:px-7">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b-2 border-[var(--ink-primary)] pb-4">
        <div><div className="mb-1 flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-stone-500"><Binary className="size-4 text-[var(--iso-claude-orange)]"/> DSA / {lesson.family.toUpperCase()}</div><h1 className="text-2xl font-bold">{lesson.name}</h1><p className="mt-1 max-w-3xl text-sm text-slate-600">{lesson.summary}</p></div>
        <div className="flex items-center gap-2">
          <span className="rounded-sm border border-[var(--ink-primary)] bg-[var(--tint-sand-orange)] px-2.5 py-1.5 font-mono text-[10px] font-bold text-[var(--iso-claude-orange-hover)]">{lesson.time}</span>
          <span className="rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-[10px] text-[var(--ink-secondary)]">{lesson.trace.length} TRACE STEPS</span>
        </div>
      </header>

      <div className="grid gap-5 2xl:grid-cols-[minmax(0,1fr)_330px]">
        <section className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] px-4 py-2.5 shadow-[2px_2px_0_var(--ink-primary)]">
            <div><p className="font-mono text-[10px] uppercase tracking-widest text-[var(--iso-claude-orange-hover)]">Step {shownStep + 1} of {lesson.trace.length}</p><h2 className="mt-0.5 text-base font-bold">{currentTrace.title}</h2></div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button type="button" onClick={() => { if (shownStep >= lesson.trace.length - 1) setStep(0); setIsPlaying(!isPlaying) }} className={`btn-tactile py-1 px-2.5 text-xs font-mono font-bold ${isPlaying ? "btn-tactile-primary" : ""}`}>{isPlaying ? <Pause className="size-3.5"/> : <Play className="size-3.5"/>}<span>{isPlaying ? "Pause" : "Auto-Play"}</span></button>
              <div className="flex items-center gap-1 rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] p-0.5">
                {([0.5, 1, 2] as const).map((s) => <button key={s} type="button" onClick={() => setSpeed(s)} className={`rounded-xs px-1.5 py-0.5 font-mono text-[10px] font-bold ${speed === s ? "bg-[var(--iso-claude-orange)] text-[var(--ink-primary)]" : "text-[var(--ink-secondary)] hover:bg-[var(--tint-sand-orange)]"}`}>{s}×</button>)}
              </div>
              <Button variant="outline" size="sm" aria-label="Restart lesson" onClick={() => { setIsPlaying(false); setStep(0) }}><RotateCcw className="mr-1 size-3.5"/>Restart</Button>
              <Button variant="outline" size="sm" disabled={shownStep === 0} onClick={() => { setIsPlaying(false); setStep((n) => Math.max(0, n - 1)) }}><ChevronLeft className="mr-1 size-3.5"/>Back</Button>
              <Button size="sm" disabled={shownStep >= lesson.trace.length - 1} onClick={() => { setIsPlaying(false); setStep((n) => Math.min(lesson.trace.length - 1, n + 1)) }}>Next<ChevronRight className="ml-1 size-3.5"/></Button>
            </div>
          </div>

          <div className="grid min-w-0 items-stretch gap-4 xl:grid-cols-2">
            <section className="flex min-w-0 flex-col gap-3" aria-label="Interactive algorithm visualization">
              <div className="flex items-center justify-between"><h3 className="font-mono text-xs font-bold uppercase tracking-wide"><Target className="mr-1.5 inline size-4 text-[var(--iso-claude-orange-hover)]"/>Watch the state change</h3><span className="font-mono text-[10px] text-stone-500">Select a step dot to jump</span></div>
              <TraceVisual visual={lesson.visual} step={shownStep}/>
              <div className="flex flex-wrap gap-1.5 rounded-sm border border-[var(--border-medium)] bg-[var(--bg-surface)] p-2" role="group" aria-label="Choose trace step">
                {lesson.trace.map((item, index) => <button key={`${item.title}-${index}`} type="button" aria-label={`Step ${index + 1}: ${item.title}`} aria-current={shownStep === index ? "step" : undefined} title={item.title} onClick={() => { setIsPlaying(false); setStep(index) }} className={`flex size-7 items-center justify-center rounded-full border text-[10px] font-mono font-bold ${shownStep === index ? "border-[var(--ink-primary)] bg-[var(--iso-claude-orange)] text-[var(--ink-primary)] shadow-[1px_1px_0_var(--ink-primary)]" : index < shownStep ? "border-[#5D8D61] bg-[#B8DFB0]" : "border-[var(--border-medium)] bg-[var(--bg-stage)] hover:bg-[var(--tint-sand-orange)]"}`}>{index + 1}</button>)}
              </div>
              <div className="flex items-start gap-2 rounded-sm border border-[var(--border-medium)] bg-[var(--tint-sand-orange)] p-3 text-xs leading-5"><Lightbulb className="mt-0.5 size-4 shrink-0 text-[var(--iso-claude-orange-hover)]"/><p>{currentTrace.detail}</p></div>
              <StepStateBoard visual={lesson.visual} step={shownStep}/>
            </section>

            <section className="flex min-w-0 flex-col gap-2" aria-label="Matching source code">
              <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-mono text-xs font-bold uppercase tracking-wide"><Code2 className="mr-1.5 inline size-4 text-[var(--iso-claude-orange-hover)]"/>Matching code</h3><span className="font-mono text-[10px] text-stone-500">Orange marks active step</span></div>
              <Tabs value={language} onValueChange={(value) => setLanguage(value as CodeLanguage)} className="flex flex-1 flex-col gap-2">
                <TabsList aria-label="Programming language" className="grid h-9 w-full shrink-0 grid-cols-3 rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-surface)] p-0">
                  {samples.map((item) => <TabsTrigger key={item.language} value={item.language} className="h-full rounded-none border-r border-[var(--border-medium)] font-mono text-[11px] data-active:bg-[var(--iso-claude-orange)] data-active:text-[var(--ink-primary)]">{item.label}</TabsTrigger>)}
                </TabsList>
                {samples.map((item) => <TabsContent key={item.language} value={item.language} className="mt-0 flex-1"><SynchronizedCode sample={item} step={shownStep} explanation={currentTrace.detail}/></TabsContent>)}
              </Tabs>
              {!sample && <div className="rounded-md border border-[var(--ink-primary)] bg-[var(--bg-surface)] p-5 text-sm">Code sample unavailable.</div>}
            </section>
          </div>

          <DsaComplexityLab key={lesson.id} lesson={lesson} />
          <DsaDeepDiveFooter key={lesson.id} lesson={lesson} shownStep={shownStep} onSelectStep={(i) => { setIsPlaying(false); setStep(i) }} />
        </section>

        <DsaInfoSidebar lesson={lesson} machine={machine} machines={machines} onSelectMachine={onSelectMachine} />
      </div>
    </div>
  </main>
}
