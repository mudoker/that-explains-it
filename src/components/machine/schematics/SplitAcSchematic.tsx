import { playMechanicalClick } from "@/lib/audio"

interface SplitAcSchematicProps {
  highlightedPartId: string | null
  onSelectPart: (partId: string | null) => void
  qRejectKw: string
  qCoolKw: string
}

/**
 * Clean Vapor-Compression Heat Pump Schematic — ZERO Text/Arrow Overlap!
 * Top label at y=16 (above top red arc peak y=34), bottom label at y=156 (below bottom blue arc y=134).
 */
export function SplitAcSchematic({
  highlightedPartId,
  onSelectPart,
  qRejectKw,
  qCoolKw,
}: SplitAcSchematicProps) {
  return (
    <div className="flex flex-col gap-3 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)] p-4 shadow-[2px_2px_0_var(--ink-primary)]">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] font-bold text-[var(--ink-primary)]">
          FIG. 1.1 — VAPOR-COMPRESSION HEAT PUMP LOOP
        </span>
        <span className="font-mono text-[10px] font-bold text-[var(--iso-claude-orange-hover)]">
          Heat moves Indoors → Outdoors
        </span>
      </div>

      <div className="w-full rounded-sm border border-[var(--ink-primary)] bg-[var(--bg-surface)] p-2">
        <svg viewBox="0 0 420 172" className="w-full h-auto">
          <defs>
            <marker id="arr-hot" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
              <polygon points="0 0, 7 3.5, 0 7" fill="#DF6347" />
            </marker>
            <marker id="arr-cold" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
              <polygon points="0 0, 7 3.5, 0 7" fill="#2358C7" />
            </marker>
          </defs>

          {/* Top Label cleanly ABOVE the red arc (Zero Collision!) */}
          <text x="210" y="15" textAnchor="middle" fill="#DF6347" fontSize="8.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            HOT HIGH-PRESSURE REFRIGERANT (55°C LIQUID) →
          </text>

          {/* Top Red Arc (peaking at y=30, well below y=15 label!) */}
          <path
            d="M 118 58 Q 210 24 316 58"
            fill="none"
            stroke="#DF6347"
            strokeWidth="2.8"
            markerEnd="url(#arr-hot)"
          />

          {/* Outdoor Unit Box */}
          <rect x="18" y="42" width="136" height="84" rx="6" fill="var(--bg-stage)" stroke="var(--ink-primary)" strokeWidth="1.6" />
          <text x="86" y="56" textAnchor="middle" fill="var(--ink-primary)" fontSize="8.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            OUTDOOR UNIT
          </text>
          <rect x="28" y="64" width="52" height="40" rx="3" fill="#D6C4EE" stroke="var(--ink-primary)" strokeWidth="1.2" />
          <text x="54" y="87" textAnchor="middle" fill="var(--ink-primary)" fontSize="7.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            COMPRESS
          </text>
          <rect x="90" y="64" width="54" height="40" rx="3" fill="#F5C378" stroke="var(--ink-primary)" strokeWidth="1.2" />
          <text x="117" y="87" textAnchor="middle" fill="var(--ink-primary)" fontSize="7.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            CONDENSE
          </text>
          <text x="86" y="119" textAnchor="middle" fill="var(--iso-claude-orange-hover)" fontSize="7.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            Q_H Rejected: {qRejectKw} kW
          </text>

          {/* Indoor Unit Box */}
          <rect x="266" y="42" width="136" height="84" rx="6" fill="var(--bg-stage)" stroke="var(--ink-primary)" strokeWidth="1.6" />
          <text x="334" y="56" textAnchor="middle" fill="var(--ink-primary)" fontSize="8.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            INDOOR UNIT
          </text>
          <rect x="276" y="64" width="54" height="40" rx="3" fill="#A6C8F0" stroke="var(--ink-primary)" strokeWidth="1.2" />
          <text x="303" y="87" textAnchor="middle" fill="var(--ink-primary)" fontSize="7.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            EVAPORATE
          </text>
          <rect x="340" y="64" width="52" height="40" rx="3" fill="var(--iso-claude-orange)" stroke="var(--ink-primary)" strokeWidth="1.2" />
          <text x="366" y="87" textAnchor="middle" fill="var(--ink-primary)" fontSize="7.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            EXPAND
          </text>
          <text x="334" y="119" textAnchor="middle" fill="#2358C7" fontSize="7.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            Q_C Absorbed: {qCoolKw} kW
          </text>

          {/* Bottom Blue Arc (bottoming at y=144, cleanly above y=164 label!) */}
          <path
            d="M 302 106 Q 210 148 64 106"
            fill="none"
            stroke="#2358C7"
            strokeWidth="2.8"
            markerEnd="url(#arr-cold)"
          />

          {/* Bottom Label cleanly BELOW the blue arc (Zero Collision!) */}
          <text x="210" y="164" textAnchor="middle" fill="#2358C7" fontSize="8.5" fontFamily="IBM Plex Mono" fontWeight="bold">
            ← COOL LOW-PRESSURE SUCTION VAPOR (8°C)
          </text>
        </svg>
      </div>

      {/* Quick Part Highlight Chips */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        {[
          { id: "outdoor-compressor", label: "① Compressor" },
          { id: "outdoor-condenser", label: "② Condenser" },
          { id: "expansion-valve", label: "③ Expansion" },
          { id: "indoor-evaporator", label: "④ Evaporator" },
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
