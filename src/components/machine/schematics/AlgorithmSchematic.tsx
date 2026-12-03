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
    <div className="flex flex-col gap-3 rounded-md border-[1.5px] border-[#1A202C] bg-[#FAF7F0] p-4 shadow-[2px_2px_0_#1A202C]">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] font-bold text-[#1A202C]">
          FIG. 1.1 — {machine.shortName.toUpperCase()} EXECUTION PIPELINE
        </span>
        <span className="font-mono text-[10px] font-bold text-[#D96D36]">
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
              className={`text-left rounded-sm border-[1.5px] border-[#1A202C] p-2.5 transition-all cursor-pointer ${
                isSelected
                  ? "bg-[#EC8B53] shadow-[2px_2px_0_#1A202C]"
                  : "bg-[#FFFFFF] shadow-[1px_1px_0_#1A202C] hover:bg-[#FDF0E6]"
              }`}
            >
              <span className="font-mono text-[10px] font-bold block text-[#1A202C]">
                0{idx + 1} · {part.name}
              </span>
              <span className="text-[11px] text-[#4A5260]">{part.role}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
