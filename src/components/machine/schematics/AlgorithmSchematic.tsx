import type { MachineDefinition } from "@/types/machine"
import { playMechanicalClick } from "@/lib/audio"

interface AlgorithmSchematicProps {
  machine: MachineDefinition
  highlightedPartId: string | null
  onSelectPart: (partId: string | null) => void
}

export function AlgorithmSchematic({
  machine,
  highlightedPartId,
  onSelectPart,
}: AlgorithmSchematicProps) {
  return (
    <div className="flex flex-col gap-3 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)] p-4 shadow-[2px_2px_0_var(--ink-primary)]">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] font-bold text-[var(--ink-primary)]">
          FIG. 1.1 — {machine.shortName.toUpperCase()} EXECUTION PIPELINE
        </span>
        <span className="font-mono text-[10px] font-bold text-[var(--iso-claude-orange-hover)]">
          Click Component to Highlight
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {machine.parts.map((part, idx) => {
          const isSelected = highlightedPartId === part.id
          return (
            <button
              key={part.id}
              onClick={() => {
                playMechanicalClick()
                onSelectPart(isSelected ? null : part.id)
              }}
              className={`text-left rounded-sm border-[1.5px] border-[var(--ink-primary)] p-2.5 transition-all cursor-pointer ${
                isSelected
                  ? "bg-[var(--iso-claude-orange)] shadow-[2px_2px_0_var(--ink-primary)]"
                  : "bg-[var(--bg-surface)] shadow-[1px_1px_0_var(--ink-primary)] hover:bg-[var(--tint-sand-orange)]"
              }`}
            >
              <span className="font-mono text-[10px] font-bold block text-[var(--ink-primary)]">
                0{idx + 1} · {part.name}
              </span>
              <span className="text-[11px] text-[var(--ink-secondary)]">{part.role}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
