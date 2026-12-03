import { CheckCircle2, RotateCcw } from "lucide-react"
import type { MachineDefinition } from "@/types/machine"
import type { QuizQuestion } from "./quizzes"
import { playMechanicalClick } from "@/lib/audio"

interface TextbookTabsProps {
  activeTab: "plates" | "quiz" | "sandbox" | "specs"
  machine: MachineDefinition
  inputs: Record<string, number>
  highlightedPartId: string | null
  quiz: QuizQuestion[]
  quizAnswers: Record<number, number>
  quizSubmitted: boolean
  onSelectPart: (id: string | null) => void
  onInputChange: (id: string, val: number) => void
  onQuizSelect: (qId: number, idx: number) => void
  onQuizSubmit: () => void
  onQuizReset: () => void
}

export function TextbookTabs({
  activeTab,
  machine,
  inputs,
  highlightedPartId,
  quiz,
  quizAnswers,
  quizSubmitted,
  onSelectPart,
  onInputChange,
  onQuizSelect,
  onQuizSubmit,
  onQuizReset,
}: TextbookTabsProps) {
  if (activeTab === "plates") {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1 border-b-[1.5px] border-[#1A202C] pb-3">
          <span className="font-mono text-xs font-bold tracking-widest uppercase text-[#D96D36]">
            PLATE CATALOG · {machine.shortName.toUpperCase()}
          </span>
          <h2 className="font-display text-xl font-bold text-[#1A202C]">Anatomical Subsystems & 3D Cross-Reference</h2>
          <p className="text-xs text-[#7C776B]">
            Click any plate below (or click directly on the 3D model) to pulse-highlight it and view its role.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {machine.parts.map((part, idx) => {
            const isSelected = highlightedPartId === part.id
            return (
              <div
                key={part.id}
                onClick={() => {
                  playMechanicalClick()
                  onSelectPart(isSelected ? null : part.id)
                }}
                className={`cursor-pointer rounded-md border-[1.5px] border-[#1A202C] p-3.5 transition-all ${
                  isSelected ? "bg-[#FDF0E6] shadow-[3px_3px_0_#1A202C]" : "bg-[#FFFFFF] shadow-[1.5px_1.5px_0_#1A202C] hover:bg-[#FAF7F0]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex size-6 shrink-0 items-center justify-center rounded-sm border border-[#1A202C] font-mono text-xs font-bold ${
                        isSelected ? "bg-[#EC8B53] text-[#1A202C]" : "bg-[#1A202C] text-[#FAF7F0]"
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span className="font-display text-sm font-bold text-[#1A202C]">{part.name}</span>
                  </div>
                  <span className="font-mono text-[10px] font-bold text-[#7C776B] uppercase shrink-0">QTY ×{part.count}</span>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-2 font-mono text-[11px]">
                  <div className="rounded-sm bg-[#F1ECE1] p-2">
                    <span className="text-[#7C776B] block text-[9px] uppercase">Material Spec</span>
                    <span className="font-bold text-[#1A202C]">{part.material}</span>
                  </div>
                  <div className="rounded-sm bg-[#F1ECE1] p-2">
                    <span className="text-[#7C776B] block text-[9px] uppercase">Functional Role</span>
                    <span className="font-bold text-[#1A202C]">{part.role}</span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  if (activeTab === "quiz") {
    return (
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1 border-b-[1.5px] border-[#1A202C] pb-3">
          <span className="font-mono text-xs font-bold tracking-widest uppercase text-[#D96D36]">
            KNOWLEDGE EXAMINATION · {quiz.length} QUESTIONS
          </span>
          <h2 className="font-display text-xl font-bold text-[#1A202C]">{machine.shortName} Comprehension</h2>
        </div>

        <div className="flex flex-col gap-4">
          {quiz.map((q, qIndex) => {
            const selectedOption = quizAnswers[q.id]
            const isCorrect = selectedOption !== undefined && selectedOption === q.correctIndex
            return (
              <div
                key={q.id}
                className={`rounded-md border-[1.5px] border-[#1A202C] p-4 shadow-[2px_2px_0_#1A202C] ${
                  quizSubmitted ? (isCorrect ? "bg-[#EBF5E8]" : "bg-[#FDECEC]") : "bg-[#FAF7F0]"
                }`}
              >
                <div className="flex items-start gap-2">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-sm bg-[#1A202C] font-mono text-[10px] font-bold text-[#FAF7F0]">
                    {qIndex + 1}
                  </span>
                  <span className="font-display text-xs font-bold text-[#1A202C] leading-snug">{q.question}</span>
                </div>

                <div className="mt-3 flex flex-col gap-2 pl-7">
                  {q.options.map((opt, optIdx) => {
                    const isThisSelected = selectedOption === optIdx
                    let btnStyle = "bg-[#FFFFFF] text-[#1A202C] border-[#1A202C] hover:bg-[#FDF0E6]"
                    if (quizSubmitted) {
                      if (optIdx === q.correctIndex) btnStyle = "bg-[#B8DFB0] text-[#1A202C] border-[#1A202C] font-bold"
                      else if (isThisSelected) btnStyle = "bg-[#F2A8A8] text-[#1A202C] border-[#1A202C]"
                    } else if (isThisSelected) {
                      btnStyle = "bg-[#EC8B53] text-[#1A202C] border-[#1A202C] font-bold"
                    }

                    return (
                      <button
                        key={optIdx}
                        disabled={quizSubmitted}
                        onClick={() => onQuizSelect(q.id, optIdx)}
                        className={`text-left text-xs p-2.5 rounded-sm border-[1.5px] transition-all shadow-[1px_1px_0_#1A202C] cursor-pointer ${btnStyle}`}
                      >
                        {opt}
                      </button>
                    )
                  })}
                </div>

                {quizSubmitted && (
                  <div className="mt-3 ml-7 rounded-sm border border-[#1A202C] bg-[#FFFFFF] p-2.5 text-xs text-[#4A5260] leading-relaxed">
                    <span className="font-mono text-[10px] font-bold text-[#D96D36] uppercase block mb-0.5">
                      Technical Explanation:
                    </span>
                    {q.explanation}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <div className="flex items-center justify-between pt-2">
          <button onClick={onQuizReset} className="btn-tactile py-2 px-4 text-xs font-bold">
            <RotateCcw className="size-3.5" />
            <span>Reset</span>
          </button>
          <button
            disabled={quizSubmitted || Object.keys(quizAnswers).length < quiz.length}
            onClick={onQuizSubmit}
            className="btn-tactile btn-tactile-primary py-2 px-5 text-xs font-bold disabled:opacity-40"
          >
            <CheckCircle2 className="size-3.5" />
            <span>Submit &amp; Grade</span>
          </button>
        </div>
      </div>
    )
  }

  if (activeTab === "sandbox") {
    return (
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1 border-b-[1.5px] border-[#1A202C] pb-3">
          <span className="font-mono text-xs font-bold tracking-widest uppercase text-[#D96D36]">PARAMETRIC SANDBOX</span>
          <h2 className="font-display text-xl font-bold text-[#1A202C]">Live Solver Inputs</h2>
        </div>
        <div className="flex flex-col gap-4 rounded-md border-[1.5px] border-[#1A202C] bg-[#FAF7F0] p-4 shadow-[2px_2px_0_#1A202C]">
          {machine.inputs.map((inp) => (
            <div key={inp.id} className="flex flex-col gap-1.5">
              <div className="flex justify-between font-mono text-xs">
                <span className="text-[#1A202C] font-bold">{inp.label}</span>
                <span className="font-bold text-[#D96D36]">
                  {inputs[inp.id] ?? inp.defaultVal} {inp.unit}
                </span>
              </div>
              <input
                type="range"
                min={inp.min}
                max={inp.max}
                step={inp.step}
                value={inputs[inp.id] ?? inp.defaultVal}
                onChange={(e) => onInputChange(inp.id, Number(e.target.value))}
                className="cursor-pointer accent-[#EC8B53]"
              />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1 border-b-[1.5px] border-[#1A202C] pb-3">
        <span className="font-mono text-xs font-bold tracking-widest uppercase text-[#D96D36]">BILL OF MATERIALS</span>
        <h2 className="font-display text-xl font-bold text-[#1A202C]">{machine.name} — Schedule</h2>
      </div>
      <div className="overflow-hidden rounded-sm border-[1.5px] border-[#1A202C] bg-[#FFFFFF] shadow-[2px_2px_0_#1A202C]">
        <table className="w-full text-left font-mono text-xs">
          <thead className="border-b border-[#1A202C] bg-[#FDF0E6] text-[#1A202C]">
            <tr>
              <th className="p-2.5">Subsystem</th>
              <th className="p-2.5">Material</th>
              <th className="p-2.5 text-right">Qty</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2DACB]">
            {machine.parts.map((p) => (
              <tr
                key={p.id}
                onClick={() => {
                  playMechanicalClick()
                  onSelectPart(highlightedPartId === p.id ? null : p.id)
                }}
                className={`cursor-pointer ${highlightedPartId === p.id ? "bg-[#FDF0E6]" : "hover:bg-[#FAF7F0]"}`}
              >
                <td className="p-2.5 font-bold text-[#1A202C]">{p.name}</td>
                <td className="p-2.5 text-[#7C776B] text-[11px]">{p.material}</td>
                <td className="p-2.5 text-right font-bold text-[#1A202C]">×{p.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
