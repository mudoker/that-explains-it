import { AlertTriangle, CheckCircle2, HelpCircle } from "lucide-react"
import type { MachineDefinition } from "@/types/machine"
import { playFailureWarning, playModeSwitch } from "@/lib/audio"

interface FailureModeCardProps {
  machine: MachineDefinition
  isBroken: boolean
  activeFailureId: string | null
  onSelectFailure: (failureId: string | null) => void
  onOpenQuiz: () => void
}

export function FailureModeCard({
  machine,
  isBroken,
  activeFailureId,
  onSelectFailure,
  onOpenQuiz,
}: FailureModeCardProps) {
  const modes = machine.failureModes ?? []
  const activeFm = modes.find((f) => f.id === activeFailureId)

  return (
    <section id="sec-failure" className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className="rounded-sm border border-[var(--ink-primary)] bg-[#F2A8A8] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--ink-primary)]">
          § 1.6
        </span>
        <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
          Operating Envelope & Fault Modes
        </h2>
      </div>

      <div
        className={`rounded-md border-[1.5px] border-[var(--ink-primary)] p-4 shadow-[2px_2px_0_var(--ink-primary)] flex flex-col gap-3 ${
          isBroken ? "bg-[#FDECEC]" : "bg-[var(--bg-surface)]"
        }`}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => {
              playModeSwitch()
              onSelectFailure(null)
            }}
            className={`btn-tactile py-1 px-2.5 text-xs font-mono font-bold ${
              !isBroken ? "btn-tactile-primary" : ""
            }`}
          >
            <CheckCircle2 className="size-3.5" />
            <span>Normal</span>
          </button>

          {modes.length > 0 ? (
            modes.map((fm) => (
              <button
                key={fm.id}
                onClick={() => {
                  playFailureWarning()
                  onSelectFailure(fm.id)
                }}
                className={`btn-tactile py-1 px-2.5 text-xs font-mono font-bold ${
                  activeFailureId === fm.id ? "btn-tactile-coral" : ""
                }`}
              >
                <AlertTriangle className="size-3.5" />
                <span>{fm.title}</span>
              </button>
            ))
          ) : (
            <button
              onClick={() => {
                playFailureWarning()
                onSelectFailure("default-fault")
              }}
              className={`btn-tactile py-1 px-2.5 text-xs font-mono font-bold ${
                isBroken ? "btn-tactile-coral" : ""
              }`}
            >
              <AlertTriangle className="size-3.5" />
              <span>{machine.breakScenario.title}</span>
            </button>
          )}
        </div>

        <p className="text-xs text-[var(--ink-primary)] leading-relaxed">
          <strong>
            {activeFm ? activeFm.title : isBroken ? machine.breakScenario.title : "Nominal Envelope"}:
          </strong>{" "}
          {activeFm
            ? activeFm.consequence
            : isBroken
              ? machine.breakScenario.consequence
              : "All assemblies operating within rated thermal and structural margins with zero fault highlight."}
        </p>

        <div className="flex items-center justify-between pt-1 border-t border-[var(--border-hairline)]">
          <span className="font-mono text-[11px] text-[var(--ink-secondary)]">
            {activeFm ? activeFm.solverImpact : machine.breakScenario.solverImpact}
          </span>
          <button
            onClick={() => {
              playModeSwitch()
              onOpenQuiz()
            }}
            className="btn-tactile btn-tactile-primary py-1 px-2.5 text-xs font-bold shrink-0 ml-2"
          >
            <HelpCircle className="size-3.5" />
            <span>Quiz →</span>
          </button>
        </div>
      </div>
    </section>
  )
}
