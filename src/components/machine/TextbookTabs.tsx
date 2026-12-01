import { CheckCircle2, RotateCcw, Crosshair, Award, Sigma } from "lucide-react"
import type { MachineDefinition } from "@/types/machine"
import { MathFormula } from "@/components/ui/math-formula"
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
        <div className="flex flex-col gap-1 border-b-[1.5px] border-[var(--ink-primary)] pb-3">
          <span className="font-mono text-xs font-bold tracking-widest uppercase text-[var(--iso-claude-orange-hover)]">
            PLATE CATALOG · {machine.shortName.toUpperCase()}
          </span>
          <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">Anatomical Subsystems & 3D Cross-Reference</h2>
          <p className="text-xs text-[var(--ink-muted)]">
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
                className={`cursor-pointer rounded-md border-[1.5px] border-[var(--ink-primary)] p-3.5 transition-all ${
                  isSelected ? "bg-[var(--tint-sand-orange)] shadow-[3px_3px_0_var(--ink-primary)]" : "bg-[var(--bg-surface)] shadow-[1.5px_1.5px_0_var(--ink-primary)] hover:bg-[var(--bg-stage)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex size-6 shrink-0 items-center justify-center rounded-sm border border-[var(--ink-primary)] font-mono text-xs font-bold ${
                        isSelected ? "bg-[var(--iso-claude-orange)] text-[var(--ink-primary)]" : "bg-[var(--ink-primary)] text-[var(--bg-stage)]"
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span className="font-display text-sm font-bold text-[var(--ink-primary)]">{part.name}</span>
                  </div>
                  <span className="font-mono text-[10px] font-bold text-[var(--ink-muted)] uppercase shrink-0">QTY ×{part.count}</span>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-2 font-mono text-[11px]">
                  <div className="rounded-sm bg-[var(--bg-surface-warm)] p-2">
                    <span className="text-[var(--ink-muted)] block text-[9px] uppercase">Material Spec</span>
                    <span className="font-bold text-[var(--ink-primary)]">{part.material}</span>
                  </div>
                  <div className="rounded-sm bg-[var(--bg-surface-warm)] p-2">
                    <span className="text-[var(--ink-muted)] block text-[9px] uppercase">Functional Role</span>
                    <span className="font-bold text-[var(--ink-primary)]">{part.role}</span>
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
    const answeredCount = Object.keys(quizAnswers).length
    const correctCount = quiz.reduce(
      (acc, q) => (quizAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
      0
    )
    const scorePct = quiz.length > 0 ? Math.round((correctCount / quiz.length) * 100) : 0
    const masteryTier =
      scorePct === 100
        ? "Chief Engineer"
        : scorePct >= 75
          ? "Senior Engineer"
          : scorePct >= 50
            ? "Systems Engineer"
            : "Apprentice — Review Manual"

    const difficultyBadgeClass = (diff: QuizQuestion["difficulty"]) =>
      diff === "Mastery"
        ? "bg-[#F9D7C2] text-[var(--ink-primary)]"
        : diff === "Applied"
          ? "bg-[var(--tint-sand-orange)] text-[var(--ink-primary)]"
          : "bg-[var(--bg-surface)] text-[var(--ink-secondary)]"

    return (
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2 border-b-[1.5px] border-[var(--ink-primary)] pb-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold tracking-widest uppercase text-[var(--iso-claude-orange-hover)]">
              ENGINEERING EXAMINATION · {quiz.length} QUESTIONS
            </span>
            <span className="rounded-xs border border-[var(--ink-primary)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--ink-primary)]">
              {answeredCount} / {quiz.length} Answered
            </span>
          </div>
          <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">{machine.shortName} Comprehension</h2>

          {/* Progress Bar */}
          <div className="h-2 w-full overflow-hidden rounded-full border border-[var(--ink-primary)] bg-[var(--bg-surface)]">
            <div
              className="h-full bg-[var(--iso-claude-orange)] transition-all duration-300"
              style={{ width: `${(answeredCount / Math.max(1, quiz.length)) * 100}%` }}
            />
          </div>
        </div>

        {/* Post-Submission Score & Mastery Banner */}
        {quizSubmitted && (
          <div className="flex items-center justify-between gap-3 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--tint-sand-orange)] p-3.5 shadow-[2px_2px_0_var(--ink-primary)]">
            <div className="flex items-center gap-2.5">
              <Award className="size-6 shrink-0 text-[var(--iso-claude-orange-hover)]" />
              <div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--iso-claude-orange-hover)] block">
                  Examination Result · {masteryTier}
                </span>
                <p className="font-display text-base font-bold text-[var(--ink-primary)]">
                  {correctCount} / {quiz.length} Correct ({scorePct}%)
                </p>
              </div>
            </div>
            <button onClick={onQuizReset} className="btn-tactile py-1.5 px-3 text-xs font-mono font-bold">
              <RotateCcw className="size-3.5" />
              <span>Retake</span>
            </button>
          </div>
        )}

        <div className="flex flex-col gap-4">
          {quiz.map((q, qIndex) => {
            const selectedOption = quizAnswers[q.id]
            const isCorrect = selectedOption !== undefined && selectedOption === q.correctIndex
            const isHighlighted = q.partId !== undefined && highlightedPartId === q.partId
            return (
              <div
                key={q.id}
                className={`rounded-md border-[1.5px] border-[var(--ink-primary)] p-4 shadow-[2px_2px_0_var(--ink-primary)] ${
                  quizSubmitted ? (isCorrect ? "bg-[#EBF5E8]" : "bg-[#FDECEC]") : "bg-[var(--bg-stage)]"
                }`}
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5 pl-7">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-xs border border-[var(--border-medium)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[9.5px] font-bold uppercase text-[var(--ink-secondary)]">
                      {q.topic}
                    </span>
                    <span
                      className={`rounded-xs border border-[var(--ink-primary)] px-1.5 py-0.5 font-mono text-[9.5px] font-bold uppercase ${difficultyBadgeClass(q.difficulty)}`}
                    >
                      {q.difficulty}
                    </span>
                  </div>
                  {q.partId && (
                    <button
                      type="button"
                      onClick={() => {
                        playMechanicalClick()
                        onSelectPart(isHighlighted ? null : q.partId!)
                      }}
                      className={`inline-flex items-center gap-1 rounded-xs border px-1.5 py-0.5 font-mono text-[9.5px] font-bold transition-colors cursor-pointer ${
                        isHighlighted
                          ? "border-[var(--ink-primary)] bg-[var(--iso-claude-orange)] text-[var(--ink-primary)]"
                          : "border-[var(--border-medium)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--ink-primary)] hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      <Crosshair className="size-2.5" />
                      <span>{isHighlighted ? "Highlighted" : "Inspect in 3D"}</span>
                    </button>
                  )}
                </div>

                <div className="flex items-start gap-2">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-sm bg-[var(--ink-primary)] font-mono text-[10px] font-bold text-[var(--bg-stage)]">
                    {qIndex + 1}
                  </span>
                  <span className="font-display text-xs font-bold text-[var(--ink-primary)] leading-snug">{q.question}</span>
                </div>

                <div className="mt-3 flex flex-col gap-2 pl-7">
                  {q.options.map((opt, optIdx) => {
                    const isThisSelected = selectedOption === optIdx
                    let btnStyle = "bg-[var(--bg-surface)] text-[var(--ink-primary)] border-[var(--ink-primary)] hover:bg-[var(--tint-sand-orange)]"
                    if (quizSubmitted) {
                      if (optIdx === q.correctIndex) btnStyle = "bg-[#B8DFB0] text-[var(--ink-primary)] border-[var(--ink-primary)] font-bold"
                      else if (isThisSelected) btnStyle = "bg-[#F2A8A8] text-[var(--ink-primary)] border-[var(--ink-primary)]"
                    } else if (isThisSelected) {
                      btnStyle = "bg-[var(--iso-claude-orange)] text-[var(--ink-primary)] border-[var(--ink-primary)] font-bold"
                    }

                    return (
                      <button
                        key={optIdx}
                        disabled={quizSubmitted}
                        onClick={() => onQuizSelect(q.id, optIdx)}
                        className={`text-left text-xs p-2.5 rounded-sm border-[1.5px] transition-all shadow-[1px_1px_0_var(--ink-primary)] cursor-pointer ${btnStyle}`}
                      >
                        <span className="font-mono font-bold mr-1.5 opacity-70">{String.fromCharCode(65 + optIdx)}.</span>
                        {opt}
                      </button>
                    )
                  })}
                </div>

                {quizSubmitted && (
                  <div className="mt-3 ml-7 flex flex-col gap-2 rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-surface)] p-2.5 text-xs text-[var(--ink-secondary)] leading-relaxed">
                    <div>
                      <span className="font-mono text-[10px] font-bold text-[var(--iso-claude-orange-hover)] uppercase block mb-0.5">
                        Technical Explanation:
                      </span>
                      {q.explanation}
                    </div>
                    {q.formula && (
                      <div className="flex flex-wrap items-center gap-2 rounded-xs border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2.5 py-1.5">
                        <span className="inline-flex items-center gap-1 font-mono text-[9px] font-bold uppercase text-[var(--iso-claude-orange-hover)]">
                          <Sigma className="size-3" />
                          Derivation
                        </span>
                        <MathFormula latex={q.formula} className="text-xs font-semibold text-[var(--ink-primary)]" />
                      </div>
                    )}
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
            disabled={quizSubmitted || answeredCount < quiz.length}
            onClick={onQuizSubmit}
            className="btn-tactile btn-tactile-primary py-2 px-5 text-xs font-bold disabled:opacity-40"
          >
            <CheckCircle2 className="size-3.5" />
            <span>Submit &amp; Grade ({answeredCount}/{quiz.length})</span>
          </button>
        </div>
      </div>
    )
  }

  if (activeTab === "sandbox") {
    return (
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-1 border-b-[1.5px] border-[var(--ink-primary)] pb-3">
          <span className="font-mono text-xs font-bold tracking-widest uppercase text-[var(--iso-claude-orange-hover)]">PARAMETRIC SANDBOX</span>
          <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">Live Solver Inputs</h2>
        </div>
        <div className="flex flex-col gap-4 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)] p-4 shadow-[2px_2px_0_var(--ink-primary)]">
          {machine.inputs.map((inp) => (
            <div key={inp.id} className="flex flex-col gap-1.5">
              <div className="flex justify-between font-mono text-xs">
                <span className="text-[var(--ink-primary)] font-bold">{inp.label}</span>
                <span className="font-bold text-[var(--iso-claude-orange-hover)]">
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
                className="cursor-pointer accent-[var(--iso-claude-orange)]"
              />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1 border-b-[1.5px] border-[var(--ink-primary)] pb-3">
        <span className="font-mono text-xs font-bold tracking-widest uppercase text-[var(--iso-claude-orange-hover)]">BILL OF MATERIALS</span>
        <h2 className="font-display text-xl font-bold text-[var(--ink-primary)]">{machine.name} — Schedule</h2>
      </div>
      <div className="overflow-hidden rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] shadow-[2px_2px_0_var(--ink-primary)]">
        <table className="w-full text-left font-mono text-xs">
          <thead className="border-b border-[var(--ink-primary)] bg-[var(--tint-sand-orange)] text-[var(--ink-primary)]">
            <tr>
              <th className="p-2.5">Subsystem</th>
              <th className="p-2.5">Material</th>
              <th className="p-2.5 text-right">Qty</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)]">
            {machine.parts.map((p) => (
              <tr
                key={p.id}
                onClick={() => {
                  playMechanicalClick()
                  onSelectPart(highlightedPartId === p.id ? null : p.id)
                }}
                className={`cursor-pointer ${highlightedPartId === p.id ? "bg-[var(--tint-sand-orange)]" : "hover:bg-[var(--bg-stage)]"}`}
              >
                <td className="p-2.5 font-bold text-[var(--ink-primary)]">{p.name}</td>
                <td className="p-2.5 text-[var(--ink-muted)] text-[11px]">{p.material}</td>
                <td className="p-2.5 text-right font-bold text-[var(--ink-primary)]">×{p.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
