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
      <section className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-3.5 shadow-[2px_2px_0_var(--ink-primary)]">
        <div className="mb-2 flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase">
            <Clock3 className="size-4 text-[var(--iso-claude-orange-hover)]" />
            Complexity
          </span>
          <span className="rounded-xs border border-[var(--ink-primary)] bg-[var(--tint-sand-orange)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--iso-claude-orange-hover)]">
            {lesson.family}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-stage)] p-2">
            <span className="text-[10px] font-mono uppercase text-stone-500">Time</span>
            <p className="mt-0.5 font-mono text-xs font-bold text-[var(--ink-primary)]">{lesson.time}</p>
          </div>
          <div className="rounded-sm border border-[var(--border-hairline)] bg-[var(--bg-stage)] p-2">
            <span className="text-[10px] font-mono uppercase text-stone-500">Space</span>
            <p className="mt-0.5 font-mono text-xs font-bold text-[var(--ink-primary)]">{lesson.space}</p>
          </div>
        </div>
      </section>

      {/* § 1.2 Preconditions & Loop Invariant (Always Open!) */}
      <section className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-3.5 shadow-[2px_2px_0_var(--ink-primary)]">
        <h3 className="mb-2 flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-[var(--ink-primary)]">
          <ShieldCheck className="size-4 text-[var(--iso-claude-orange-hover)]" />
          Preconditions & Invariant
        </h3>
        <ul className="list-disc space-y-1.5 pl-4 text-xs leading-5 text-[var(--ink-secondary)]">
          {lesson.preconditions.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
        <div className="mt-2.5 rounded-sm border border-[var(--iso-claude-orange)] bg-[var(--tint-sand-orange)] p-2.5 text-xs leading-5 text-[var(--ink-primary)]">
          <strong className="font-mono text-[10px] uppercase tracking-wide text-[var(--iso-claude-orange-hover)] block mb-0.5">
            Loop Invariant
          </strong>
          {lesson.invariant}
        </div>
      </section>

      {/* § 1.3 Caveats & Edge Cases (Always Open!) */}
      <section className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-3.5 shadow-[2px_2px_0_var(--ink-primary)]">
        <h3 className="mb-2 flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-[var(--ink-primary)]">
          <AlertTriangle className="size-4 text-[var(--iso-claude-orange-hover)]" />
          Caveats & Pitfalls
        </h3>
        <ul className="space-y-1.5 text-xs leading-5 text-[var(--ink-secondary)]">
          {lesson.caveats.map((note) => (
            <li key={note} className="border-l-2 border-[#F2A8A8] pl-2.5">
              {note}
            </li>
          ))}
        </ul>
      </section>

      {/* § 1.4 Historical Origin & Real-World Uses (Always Open!) */}
      <section className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-3.5 shadow-[2px_2px_0_var(--ink-primary)]">
        <h3 className="mb-2 flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-[var(--ink-primary)]">
          <BookOpen className="size-4 text-[var(--iso-claude-orange-hover)]" />
          Origin & Real-World Uses
        </h3>
        <p className="text-xs leading-5 text-[var(--ink-secondary)]">{lesson.origin}</p>
        {lesson.originReference && (
          <a
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--iso-claude-orange-hover)] underline underline-offset-2 hover:text-[var(--ink-primary)]"
            href={lesson.originReference.href}
            target="_blank"
            rel="noreferrer"
          >
            {lesson.originReference.label}
            <ArrowUpRight className="size-3 shrink-0" />
          </a>
        )}
        <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[var(--border-hairline)] pt-2.5">
          {lesson.uses.map((use) => (
            <span
              key={use}
              className="rounded-xs border border-[var(--border-medium)] bg-[var(--bg-stage)] px-2 py-0.5 text-[11px] font-medium text-[var(--ink-primary)]"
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
            <span className="mt-0.5 text-xs font-bold text-[var(--ink-primary)]">{entry.shortName}</span>
          </button>
        ))}
      </nav>
    </aside>
  )
}
