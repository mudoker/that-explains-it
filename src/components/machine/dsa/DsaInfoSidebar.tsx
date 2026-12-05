import { AlertTriangle, ArrowUpRight, BookOpen, Clock3, ShieldCheck } from "lucide-react"
import type { AlgorithmLesson } from "@/data/algorithms/types"
import type { MachineDefinition } from "@/types/machine"
import { DSA_LESSONS } from "@/data/algorithms"

interface DsaInfoSidebarProps {
  lesson: AlgorithmLesson
  machine: MachineDefinition
  machines: MachineDefinition[]
  onSelectMachine: (machine: MachineDefinition) => void
}

/**
 * Always-open, zero-void Textbook Sidebar for DSA Lessons
 * (No collapsed <details> accordions leaving blank vertical voids!)
 */
export function DsaInfoSidebar({
  lesson,
  machine,
  machines,
  onSelectMachine,
}: DsaInfoSidebarProps) {
  const idx = DSA_LESSONS.findIndex((entry) => entry.id === machine.id)
  const prev = DSA_LESSONS[(idx - 1 + DSA_LESSONS.length) % DSA_LESSONS.length]
  const next = DSA_LESSONS[(idx + 1) % DSA_LESSONS.length]

  return (
    <aside className="flex flex-col gap-3">
      {/* § 1.1 Complexity Bounds */}
      <section className="rounded-md border-[1.5px] border-[#1A202C] bg-white p-3.5 shadow-[2px_2px_0_#1A202C]">
        <div className="mb-2 flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase">
            <Clock3 className="size-4 text-[#D96D36]" />
            Complexity
          </span>
          <span className="rounded-xs border border-[#1A202C] bg-[#FDF0E6] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#D96D36]">
            {lesson.family}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-sm border border-[#E4D7C5] bg-[#FAF7F0] p-2">
            <span className="text-[10px] font-mono uppercase text-stone-500">Time</span>
            <p className="mt-0.5 font-mono text-xs font-bold text-[#1A202C]">{lesson.time}</p>
          </div>
          <div className="rounded-sm border border-[#E4D7C5] bg-[#FAF7F0] p-2">
            <span className="text-[10px] font-mono uppercase text-stone-500">Space</span>
            <p className="mt-0.5 font-mono text-xs font-bold text-[#1A202C]">{lesson.space}</p>
          </div>
        </div>
      </section>

      {/* § 1.2 Preconditions & Loop Invariant (Always Open!) */}
      <section className="rounded-md border-[1.5px] border-[#1A202C] bg-white p-3.5 shadow-[2px_2px_0_#1A202C]">
        <h3 className="mb-2 flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-[#1A202C]">
          <ShieldCheck className="size-4 text-[#D96D36]" />
          Preconditions & Invariant
        </h3>
        <ul className="list-disc space-y-1.5 pl-4 text-xs leading-5 text-slate-700">
          {lesson.preconditions.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
        <div className="mt-2.5 rounded-sm border border-[#EC8B53] bg-[#FDF0E6] p-2.5 text-xs leading-5 text-[#1A202C]">
          <strong className="font-mono text-[10px] uppercase tracking-wide text-[#D96D36] block mb-0.5">
            Loop Invariant
          </strong>
          {lesson.invariant}
        </div>
      </section>

      {/* § 1.3 Caveats & Edge Cases (Always Open!) */}
      <section className="rounded-md border-[1.5px] border-[#1A202C] bg-white p-3.5 shadow-[2px_2px_0_#1A202C]">
        <h3 className="mb-2 flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-[#1A202C]">
          <AlertTriangle className="size-4 text-[#D96D36]" />
          Caveats & Pitfalls
        </h3>
        <ul className="space-y-1.5 text-xs leading-5 text-slate-700">
          {lesson.caveats.map((note) => (
            <li key={note} className="border-l-2 border-[#F2A8A8] pl-2.5">
              {note}
            </li>
          ))}
        </ul>
      </section>

      {/* § 1.4 Historical Origin & Real-World Uses (Always Open!) */}
      <section className="rounded-md border-[1.5px] border-[#1A202C] bg-white p-3.5 shadow-[2px_2px_0_#1A202C]">
        <h3 className="mb-2 flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-[#1A202C]">
          <BookOpen className="size-4 text-[#D96D36]" />
          Origin & Real-World Uses
        </h3>
        <p className="text-xs leading-5 text-slate-700">{lesson.origin}</p>
        {lesson.originReference && (
          <a
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#D96D36] underline underline-offset-2 hover:text-[#1A202C]"
            href={lesson.originReference.href}
            target="_blank"
            rel="noreferrer"
          >
            {lesson.originReference.label}
            <ArrowUpRight className="size-3 shrink-0" />
          </a>
        )}
        <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[#E8DCCB] pt-2.5">
          {lesson.uses.map((use) => (
            <span
              key={use}
              className="rounded-xs border border-[#D8CEBD] bg-[#FAF7F0] px-2 py-0.5 text-[11px] font-medium text-[#1A202C]"
            >
              {use}
            </span>
          ))}
        </div>
      </section>

      {/* Adjacent Lesson Navigation */}
      <nav aria-label="Adjacent DSA lessons" className="grid grid-cols-2 gap-2 pt-1">
        {[prev, next].map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => {
              const target = machines.find((model) => model.id === entry.id)
              if (target) onSelectMachine(target)
            }}
            className="btn-tactile flex flex-col items-start p-2.5 text-left"
          >
            <span className="font-mono text-[9px] uppercase text-stone-500">
              {entry.id === prev.id ? "← Previous" : "Next →"}
            </span>
            <span className="mt-0.5 text-xs font-bold text-[#1A202C]">{entry.shortName}</span>
          </button>
        ))}
      </nav>
    </aside>
  )
}
