import * as React from "react"
import { ChevronLeft, ChevronRight, RotateCcw, Binary, BookOpen, Clock3, Code2, ArrowUpRight, Lightbulb, Target } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useHighlightedCode } from "@/hooks/use-highlighted-code"
import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockCopyButton, CodeBlockHeader, CodeBlockTitle, CodeBlockLine } from "@/components/ui/code-block"
import { DSA_LESSONS, getDsaLesson } from "@/data/algorithms"
import { getCodeSamples } from "@/data/algorithms/code-samples"
import type { CodeLanguage, CodeSample } from "@/data/algorithms/types"
import type { MachineDefinition } from "@/types/machine"

const INITIAL = [42, 15, 36, 8, 27, 51, 19, 33]
const SORTED = [8, 15, 19, 27, 33, 36, 42, 51]
const NODES = ["A", "B", "C", "D", "E", "F"]
const EDGES: [string, string, number][] = [["A", "B", 4], ["A", "C", 2], ["B", "C", 1], ["B", "D", 5], ["C", "D", 8], ["C", "E", 10], ["D", "E", 2], ["D", "F", 6], ["E", "F", 3]]
const POINTS: Record<string, [number, number]> = { A: [42, 116], B: [135, 48], C: [135, 184], D: [260, 48], E: [260, 184], F: [365, 116] }

function SynchronizedCode({ sample, step }: { sample: CodeSample; step: number }) {
  const highlightedLines = useHighlightedCode(sample.code, sample.language)
  const activeLines = sample.stepLines[step] ?? []
  const firstActiveLine = activeLines[0]
  const codeRef = React.useRef<HTMLPreElement>(null)
  React.useEffect(() => {
    codeRef.current?.querySelector<HTMLElement>(`[data-code-line="${firstActiveLine}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest" })
  }, [firstActiveLine, sample.language])
  return <div className="dark rounded-md" style={{ colorScheme: "dark" }}><CodeBlock className="!min-h-[420px] rounded-md border-[1.5px] border-[#1A202C] !bg-[#111827] text-slate-100 shadow-[2px_2px_0_#1A202C]">
    <CodeBlockHeader className="min-h-12 border-b border-slate-700 px-4 py-3">
      <CodeBlockTitle className="font-mono text-[11px] uppercase tracking-wide text-slate-200"><Code2 className="mr-1.5 size-4 text-[#EC8B53]"/>{sample.label} · sample</CodeBlockTitle>
      <CodeBlockActions><CodeBlockCopyButton value={sample.code} className="text-slate-200 hover:bg-slate-700 hover:text-white"/></CodeBlockActions>
    </CodeBlockHeader>
    <CodeBlockContent ref={codeRef} lineNumbers className="max-h-[520px] min-h-[370px] p-3 text-[11px] leading-[1.65]">
      {highlightedLines.map((line, index) => {
        const lineNumber = index + 1
        const isActive = activeLines.includes(lineNumber)
        return <CodeBlockLine key={`${sample.language}-${lineNumber}`} data-code-line={lineNumber} aria-current={isActive ? "step" : undefined} className={isActive ? "-mx-3 border-s-2 border-[#EC8B53] bg-[#344456] px-[10px] text-white" : "text-slate-300"}>{line}</CodeBlockLine>
      })}
    </CodeBlockContent>
    <div className="border-t border-slate-700 px-4 py-2 font-mono text-[10px] text-slate-400">Current operation → line{activeLines.length > 1 ? "s" : ""} {activeLines.join(", ") || "—"}</div>
  </CodeBlock></div>
}

function TraceVisual({ visual, step }: { visual: string; step: number }) {
  if (visual === "binary") {
    const intervals = [[0, 7, -1], [0, 7, 3], [0, 7, 3], [4, 7, -1], [4, 7, 5], [4, 7, 5], [4, 4, -1], [4, 4, 4], [4, 4, 4]][Math.min(step, 8)]
    return <div className="rounded-md border-[1.5px] border-[#1A202C] bg-white p-6" role="img" aria-label="Binary search showing the active inclusive index interval">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-2 font-mono text-xs"><span className="rounded-sm bg-[#FDF0E6] px-2 py-1">TARGET = 33</span><span className="text-stone-500">low = {intervals[0]} · high = {intervals[1]} · mid = {intervals[2] < 0 ? "—" : intervals[2]}</span></div>
      <div className="flex min-h-36 flex-wrap items-end justify-center gap-3 sm:gap-5">{SORTED.map((value, i) => { const inRange = i >= intervals[0] && i <= intervals[1]; const isMid = i === intervals[2]; const found = isMid && step >= 7; return <div key={value} className="flex flex-col items-center gap-2"><div className={`flex size-12 items-center justify-center rounded-sm border-[1.5px] border-[#1A202C] font-mono text-base font-bold shadow-[2px_2px_0_#1A202C] transition-colors ${found ? "bg-[#B8DFB0]" : isMid ? "bg-[#EC8B53]" : inRange ? "bg-[#A6C8F0]" : "bg-stone-100 text-stone-400"}`}>{value}</div><span className="font-mono text-xs text-stone-600">idx {i}</span></div>})}</div>
      <div className="mt-6 flex items-center gap-2 font-mono text-[11px] text-stone-600"><span className="size-3 rounded-sm border border-[#1A202C] bg-[#A6C8F0]"/> Remaining candidates <span className="ml-3 size-3 rounded-sm border border-[#1A202C] bg-[#EC8B53]"/> Midpoint</div>
    </div>
  }
  if (["quick", "merge"].includes(visual)) {
    const quickStates = [INITIAL, INITIAL, [15,42,36,8,27,51,19,33], [15,42,36,8,27,51,19,33], [15,8,36,42,27,51,19,33], [15,8,27,42,36,51,19,33], [15,8,27,42,36,51,19,33], [15,8,27,19,36,51,42,33], [15,8,27,19,33,51,42,36], [15,8,19,27,33,51,42,36], [8,15,19,27,33,51,42,36], SORTED]
    const mergeStates = [INITIAL, INITIAL, INITIAL, [15,42,36,8,27,51,19,33], [15,42,8,36,27,51,19,33], [8,15,36,42,27,51,19,33], [8,15,36,42,27,51,19,33], [8,15,36,42,27,51,19,33], [8,15,36,42,19,27,33,51], SORTED, SORTED, SORTED]
    const values = (visual === "quick" ? quickStates : mergeStates)[Math.min(step, 11)]
    const current = visual === "quick" ? [7,7,0,1,2,3,4,5,6,2,0,5][Math.min(step,11)] : [0,0,0,1,2,3,4,5,6,7,0,7][Math.min(step,11)]
    const title = visual === "quick" ? `Lomuto partition trace · pivot ${[33,33,33,33,33,33,33,33,33,19,8,36][Math.min(step,11)]}` : `Merge pass · ${step < 4 ? "single-item runs" : step < 9 ? "paired runs" : "final merge"}`
    return <div className="rounded-md border-[1.5px] border-[#1A202C] bg-white p-6" role="img" aria-label={`${visual} sort trace at operation ${step + 1}`}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 font-mono text-xs"><span className="font-bold">{title}</span><span className="text-stone-500">{values.length} items · indices 0–7</span></div>
      <div className="flex min-h-52 items-end justify-center gap-2 sm:gap-4">{values.map((value, index) => <div key={`${index}-${value}`} className="flex w-9 flex-col items-center gap-2 sm:w-12"><span className="font-mono text-[10px] text-stone-500">{index}</span><div className={`w-full rounded-t-sm border-[1.5px] border-[#1A202C] transition-all ${index === current ? "bg-[#EC8B53]" : visual === "merge" && step >= 5 && Math.floor(index / 4) === 0 ? "bg-[#B8DFB0]" : "bg-[#A6C8F0]"}`} style={{height:`${Math.max(30,value*3)}px`}}/><span className="font-mono text-xs font-bold">{value}</span></div>)}</div>
      <div className="mt-5 flex flex-wrap gap-4 border-t border-[#e8dccb] pt-3 font-mono text-[11px] text-stone-600"><span>Input: [{INITIAL.join(", ")}]</span><span>Output: [{values.join(", ")}]</span></div>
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
  return <div className="rounded-md border-[1.5px] border-[#1A202C] bg-white p-5">
    <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-xs"><strong>{visual === "bfs" ? "UNWEIGHTED GRAPH · FIFO QUEUE" : visual === "dijkstra" ? "WEIGHTED GRAPH · TENTATIVE DISTANCES" : "WEIGHTED GRAPH · HEURISTIC FRONTIER"}</strong><span className="text-stone-500">orange = settled · amber = frontier</span></div>
    <svg viewBox="0 0 410 235" role="img" aria-label={`${visual} graph state at step ${step+1}`} className="h-72 w-full">
      {EDGES.map(([a,b,w]) => { const highlighted = activeEdges.has(`${a}-${b}`) || activeEdges.has(`${b}-${a}`); return <g key={`${a}${b}`}><line x1={POINTS[a][0]} y1={POINTS[a][1]} x2={POINTS[b][0]} y2={POINTS[b][1]} stroke={highlighted ? "#D96D36" : "#A8A29E"} strokeWidth={highlighted ? 4 : 2}/><rect x={(POINTS[a][0]+POINTS[b][0])/2-9} y={(POINTS[a][1]+POINTS[b][1])/2-14} width="18" height="14" rx="3" fill="white"/><text x={(POINTS[a][0]+POINTS[b][0])/2} y={(POINTS[a][1]+POINTS[b][1])/2-4} textAnchor="middle" fontSize="10" fontFamily="monospace" fill="#57534e">{visual === "bfs" ? "" : w}</text></g>})}
      {NODES.map((node,index) => { const isSettled=settledSet.has(node), isFrontier=frontierSet.has(node), fill=pathNodes.has(node)?"#B8DFB0":isSettled?"#EC8B53":isFrontier?"#F5C378":"#A6C8F0"; const score=visual === "dijkstra" ? dist[index] : visual === "astar" ? fScores[index] : null; return <g key={node}><circle cx={POINTS[node][0]} cy={POINTS[node][1]} r="22" fill={fill} stroke="#1A202C" strokeWidth="2.5"/><text x={POINTS[node][0]} y={POINTS[node][1]+5} textAnchor="middle" fontSize="14" fontWeight="bold" fill="#1A202C">{node}</text>{score !== null && <text x={POINTS[node][0]} y={POINTS[node][1]+38} textAnchor="middle" fontSize="11" fontFamily="monospace" fill="#1A202C">{score ?? "∞"}</text>}</g>})}
    </svg>
    <p className="border-t border-[#e8dccb] pt-3 font-mono text-xs text-stone-600">{queueLabel}{visual === "dijkstra" ? " · node labels = best distance so far" : visual === "astar" ? " · labels = f = g + h" : ""}</p>
  </div>
}

export function DsaPage({ machine, machines, onSelectMachine }: { machine: MachineDefinition; machines: MachineDefinition[]; onSelectMachine: (machine: MachineDefinition) => void }) {
  const lesson = getDsaLesson(machine.id) ?? DSA_LESSONS[0]
  const [traceState, setTraceState] = React.useState({ lessonId: lesson.id, step: 0 })
  const [language, setLanguage] = React.useState<CodeLanguage>("javascript")
  const step = traceState.lessonId === lesson.id ? traceState.step : 0
  const setStep = (nextStep: React.SetStateAction<number>) => setTraceState((previous) => {
    const currentStep = previous.lessonId === lesson.id ? previous.step : 0
    return { lessonId: lesson.id, step: typeof nextStep === "function" ? nextStep(currentStep) : nextStep }
  })
  const shownStep = Math.min(step, lesson.trace.length - 1)
  const samples = getCodeSamples(lesson)
  const sample = samples.find((item) => item.language === language) ?? samples[0]
  const currentTrace = lesson.trace[shownStep]
  const shortExplanation = currentTrace.detail.split(/(?<=[.!?])\s+/)[0]

  return <main className="h-full overflow-y-auto bg-[#F6F1E7] text-[#1A202C]">
    <div className="mx-auto max-w-[1600px] px-4 py-5 md:px-7">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b-2 border-[#1A202C] pb-4">
        <div><div className="mb-1 flex items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-stone-500"><Binary className="size-4 text-[#EC8B53]"/> DSA / {lesson.family.toUpperCase()}</div><h1 className="text-2xl font-bold">{lesson.name}</h1><p className="mt-1 max-w-3xl text-sm text-slate-600">{lesson.summary}</p></div>
        <div className="rounded-sm border border-[#1A202C] bg-white px-3 py-2 font-mono text-[10px] text-stone-600">{lesson.trace.length} STEPS · TRY NEXT TO WATCH BOTH VIEWS</div>
      </header>

      <div className="grid gap-5 2xl:grid-cols-[minmax(0,1fr)_300px]">
        <section className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><p className="font-mono text-[10px] uppercase tracking-widest text-[#D96D36]">Step {shownStep + 1} of {lesson.trace.length}</p><h2 className="mt-0.5 text-lg font-bold">{currentTrace.title}</h2></div>
            <div className="flex gap-2"><Button variant="outline" size="sm" aria-label="Restart lesson" onClick={() => setStep(0)}><RotateCcw className="mr-1 size-3.5"/>Restart</Button><Button variant="outline" size="sm" disabled={shownStep === 0} onClick={() => setStep((n) => Math.max(0, n - 1))}><ChevronLeft className="mr-1 size-3.5"/>Back</Button><Button size="sm" disabled={shownStep >= lesson.trace.length - 1} onClick={() => setStep((n) => Math.min(lesson.trace.length - 1, n + 1))}>Next<ChevronRight className="ml-1 size-3.5"/></Button></div>
          </div>

          <div className="grid min-w-0 gap-4 xl:grid-cols-2">
            <section className="min-w-0 space-y-2" aria-label="Interactive algorithm visualization">
              <div className="flex items-center justify-between"><h3 className="font-mono text-xs font-bold uppercase tracking-wide"><Target className="mr-1.5 inline size-4 text-[#D96D36]"/>Watch the state change</h3><span className="font-mono text-[10px] text-stone-500">Select a dot to jump</span></div>
              <TraceVisual visual={lesson.visual} step={shownStep}/>
              <div className="flex flex-wrap gap-1.5 rounded-sm border border-[#D8CEBD] bg-white p-2" role="group" aria-label="Choose trace step">
                {lesson.trace.map((item, index) => <button key={`${item.title}-${index}`} type="button" aria-label={`Step ${index + 1}: ${item.title}`} aria-current={shownStep === index ? "step" : undefined} title={item.title} onClick={() => setStep(index)} className={`flex size-7 items-center justify-center rounded-full border text-[10px] font-mono font-bold ${shownStep === index ? "border-[#1A202C] bg-[#EC8B53] text-[#1A202C] shadow-[1px_1px_0_#1A202C]" : index < shownStep ? "border-[#5D8D61] bg-[#B8DFB0]" : "border-[#C8BDA9] bg-[#FAF7F0] hover:bg-[#FDF0E6]"}`}>{index + 1}</button>)}
              </div>
              <div className="flex items-start gap-2 rounded-sm border border-[#D8CEBD] bg-[#FDF0E6] p-3 text-xs leading-5"><Lightbulb className="mt-0.5 size-4 shrink-0 text-[#D96D36]"/><p>{shortExplanation}</p></div>
            </section>

            <section className="min-w-0 space-y-2" aria-label="Matching source code">
              <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-mono text-xs font-bold uppercase tracking-wide"><Code2 className="mr-1.5 inline size-4 text-[#D96D36]"/>Matching code</h3><span className="font-mono text-[10px] text-stone-500">Orange marks this step</span></div>
              <Tabs value={language} onValueChange={(value) => setLanguage(value as CodeLanguage)} className="gap-2">
                <TabsList aria-label="Programming language" className="grid h-9 w-full grid-cols-3 rounded-sm border border-[#1A202C] bg-white p-0">
                  {samples.map((item) => <TabsTrigger key={item.language} value={item.language} className="h-full rounded-none border-r border-[#D8CEBD] font-mono text-[11px] data-active:bg-[#EC8B53] data-active:text-[#1A202C]">{item.label}</TabsTrigger>)}
                </TabsList>
                {samples.map((item) => <TabsContent key={item.language} value={item.language} className="mt-0"> <SynchronizedCode sample={item} step={shownStep}/></TabsContent>)}
              </Tabs>
              {!sample && <div className="rounded-md border border-[#1A202C] bg-white p-5 text-sm">Code sample unavailable.</div>}
            </section>
          </div>

          <details className="rounded-sm border border-[#D8CEBD] bg-white px-3 py-2 text-xs text-slate-600"><summary className="cursor-pointer font-mono font-bold text-[#1A202C]">More about this algorithm</summary><ul className="mt-3 list-disc space-y-2 pl-5">{lesson.caveats.map((note)=><li key={note}>{note}</li>)}</ul></details>
        </section>

        <aside className="grid content-start gap-3 sm:grid-cols-2 2xl:grid-cols-1">
          <section className="rounded-md border-[1.5px] border-[#1A202C] bg-white p-3 shadow-[2px_2px_0_#1A202C]"><div className="mb-2 flex items-center gap-2 font-mono text-xs font-bold uppercase"><Clock3 className="size-4 text-[#D96D36]"/> Complexity</div><div className="grid grid-cols-2 gap-2"><div className="rounded-sm border border-[#e4d7c5] bg-[#faf7f0] p-2"><span className="text-[10px] uppercase text-stone-500">Time</span><p className="mt-1 font-mono text-xs font-bold">{lesson.time}</p></div><div className="rounded-sm border border-[#e4d7c5] bg-[#faf7f0] p-2"><span className="text-[10px] uppercase text-stone-500">Space</span><p className="mt-1 font-mono text-xs font-bold">{lesson.space}</p></div></div></section>
          <details className="rounded-md border-[1.5px] border-[#1A202C] bg-white p-3"><summary className="cursor-pointer font-mono text-xs font-bold uppercase">When it works</summary><ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-5 text-slate-600">{lesson.preconditions.map((text)=><li key={text}>{text}</li>)}</ul><p className="mt-2 border-t border-[#e8dccb] pt-2 text-xs leading-5 text-slate-600"><strong>Keep true:</strong> {lesson.invariant}</p></details>
          <details className="rounded-md border-[1.5px] border-[#1A202C] bg-white p-3"><summary className="flex cursor-pointer items-center gap-2 font-mono text-xs font-bold uppercase"><BookOpen className="size-4 text-[#D96D36]"/> History & uses</summary><p className="mt-2 text-xs leading-5 text-slate-600">{lesson.origin}</p>{lesson.originReference&&<a className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-orange-700 underline underline-offset-2" href={lesson.originReference.href} target="_blank" rel="noreferrer">Reference: {lesson.originReference.label}<ArrowUpRight className="size-3"/></a>}<ul className="mt-2 space-y-1 text-xs text-slate-600">{lesson.uses.map((use)=><li key={use} className="border-l-2 border-[#EC8B53] pl-2">{use}</li>)}</ul></details>
          <nav aria-label="Adjacent DSA lessons" className="grid grid-cols-2 gap-2 border-t border-[#C8BDA9] pt-3 sm:col-span-2 2xl:col-span-1">{(()=>{const i=DSA_LESSONS.findIndex((entry)=>entry.id===machine.id);const prev=DSA_LESSONS[(i-1+DSA_LESSONS.length)%DSA_LESSONS.length];const next=DSA_LESSONS[(i+1)%DSA_LESSONS.length];return [prev,next].map((entry)=><button key={entry.id} type="button" onClick={()=>{const target=machines.find((model)=>model.id===entry.id);if(target)onSelectMachine(target)}} className="rounded-sm border-[1.5px] border-[#1A202C] bg-white p-2 text-left shadow-[1px_1px_0_#1A202C] hover:bg-[#FDF0E6]"><span className="block font-mono text-[9px] uppercase text-stone-500">{entry.id===prev.id?"Previous":"Next"}</span><span className="mt-1 block text-xs font-bold">{entry.name}</span></button>)})()}</nav>
        </aside>
      </div>
    </div>
  </main>
}
