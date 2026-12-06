import { playMechanicalClick } from "@/lib/audio"

interface TurbofanSchematicProps {
  highlightedPartId: string | null
  onSelectPart: (partId: string | null) => void
  opr: number
  t3Kelvin: number
  t4Kelvin: number
  bypassRatio: number
}

export function TurbofanSchematic({
  highlightedPartId,
  onSelectPart,
  opr,
  t3Kelvin,
  t4Kelvin,
  bypassRatio,
}: TurbofanSchematicProps) {
  return (
    <div className="flex flex-col gap-3 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)] p-4 shadow-[2px_2px_0_var(--ink-primary)]">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] font-bold text-[var(--ink-primary)]">
          FIG. 1.1 — DUAL-STREAM GAS GENERATOR SCHEMATIC
        </span>
        <span className="font-mono text-[10px] font-bold text-[var(--iso-claude-orange-hover)]">
          OPR {opr}:1 · TIT {t4Kelvin} K
        </span>
      </div>

      <div className="w-full rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-surface)] p-2">
        <svg viewBox="0 0 420 162" className="w-full h-auto">
          <path d="M 28 28 Q 180 18 340 38 L 340 124 Q 180 144 28 134 Z" fill="var(--bg-stage)" stroke="var(--ink-primary)" strokeWidth="1.8" />
          <path d="M 10 46 L 355 50" stroke="#5CA4E6" strokeWidth="3" strokeDasharray="7 5" />
          <path d="M 10 116 L 355 112" stroke="#5CA4E6" strokeWidth="3" strokeDasharray="7 5" />
          <text x="210" y="14" textAnchor="middle" fill="#2358C7" fontSize="8.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            COLD BYPASS STREAM ({bypassRatio}:1) — ~90% THRUST
          </text>

          <rect x="64" y="32" width="14" height="98" rx="3" fill="#A6C8F0" stroke="var(--ink-primary)" strokeWidth="1.5" />
          <polygon points="44,81 64,67 64,95" fill="var(--iso-claude-orange)" stroke="var(--ink-primary)" strokeWidth="1.5" />

          <polygon points="94,58 196,64 196,98 94,104" fill="#D6C4EE" stroke="var(--ink-primary)" strokeWidth="1.5" />
          <text x="145" y="84" textAnchor="middle" fill="var(--ink-primary)" fontSize="8" fontFamily="IBM Plex Mono" fontWeight="bold">
            LPC+HPC ({opr}:1)
          </text>

          <rect x="200" y="60" width="54" height="42" rx="4" fill="var(--iso-claude-orange)" stroke="var(--ink-primary)" strokeWidth="1.5" />
          <text x="227" y="78" textAnchor="middle" fill="var(--ink-primary)" fontSize="7.5" fontFamily="IBM Plex Mono" fontWeight="bold">TAPS III</text>
          <text x="227" y="90" textAnchor="middle" fill="var(--bg-stage)" fontSize="8" fontFamily="IBM Plex Mono" fontWeight="bold">{t4Kelvin} K</text>

          <polygon points="258,64 330,52 330,110 258,98" fill="#F5C378" stroke="var(--ink-primary)" strokeWidth="1.5" />
          <text x="294" y="84" textAnchor="middle" fill="var(--ink-primary)" fontSize="8" fontFamily="IBM Plex Mono" fontWeight="bold">HPT+LPT</text>

          <polygon points="330,68 388,81 330,94" fill="#CAC4B8" stroke="var(--ink-primary)" strokeWidth="1.5" />
          <path d="M 340 81 L 412 81" stroke="#DF6347" strokeWidth="3.5" strokeDasharray="6 4" />

          <text x="58" y="154" fill="var(--ink-muted)" fontSize="8" fontFamily="IBM Plex Mono" fontWeight="bold">St.2 FAN</text>
          <text x="130" y="154" fill="var(--ink-muted)" fontSize="8" fontFamily="IBM Plex Mono" fontWeight="bold">St.3 {t3Kelvin}K</text>
          <text x="204" y="154" fill="var(--iso-claude-orange-hover)" fontSize="8" fontFamily="IBM Plex Mono" fontWeight="bold">St.4 COMB</text>
          <text x="276" y="154" fill="var(--ink-muted)" fontSize="8" fontFamily="IBM Plex Mono" fontWeight="bold">St.5 TURB</text>
          <text x="352" y="154" fill="#DF6347" fontSize="8" fontFamily="IBM Plex Mono" fontWeight="bold">St.8 JET</text>
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {[
          { id: "fan-rotor", label: "① Fan Rotor" },
          { id: "hpc-spool", label: "② 11-Stg HPC" },
          { id: "combustor", label: "③ Combustor" },
          { id: "hpt-nozzle", label: "④ HPT/LPT" },
          { id: "lpt-shaft", label: "⑤ LP Shaft" },
          { id: "containment", label: "⑥ Kevlar Ring" },
        ].map((chip) => (
          <button
            key={chip.id}
            onClick={() => {
              playMechanicalClick()
              onSelectPart(highlightedPartId === chip.id ? null : chip.id)
            }}
            className={`rounded-sm border-[1.5px] border-[var(--ink-primary)] px-2 py-1.5 font-mono text-[10px] font-bold transition-all cursor-pointer ${
              highlightedPartId === chip.id
                ? "bg-[var(--iso-claude-orange)] text-[var(--ink-primary)] shadow-[2px_2px_0_var(--ink-primary)]"
                : "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[1px_1px_0_var(--ink-primary)] hover:bg-[var(--tint-sand-orange)]"
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>
    </div>
  )
}
