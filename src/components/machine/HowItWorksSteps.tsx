import * as React from "react"
import { ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Atom, Sigma } from "lucide-react"
import type { MachineDefinition } from "@/types/machine"
import { playMechanicalClick } from "@/lib/audio"
import { MathFormula } from "@/components/ui/math-formula"
import { MACHINE_WALKTHROUGHS, type MechanismStep } from "./how-it-works-data"
import { SMART_HOME_WALKTHROUGHS } from "./how-it-works-smart-home"
import { FEATURED_WALKTHROUGHS } from "./how-it-works-featured"
import { SHAZAM_WALKTHROUGHS } from "./how-it-works-shazam"
import { LLM_WALKTHROUGHS } from "./how-it-works-llm"
import { INTERNET_WALKTHROUGHS } from "./how-it-works-internet"
import { StepTechnicalSketch, getSketchKind } from "./StepTechnicalSketch"

interface HowItWorksStepsProps {
  machine: MachineDefinition
  highlightedPartId: string | null
  onSelectPart: (partId: string | null) => void
}

const STEPS_PER_PAGE = 3

/**
 * Cleanly connected card-to-card vertical flow arrow (touches bottom of card N and top of card N+1!)
 */
function StepConnectorArrow() {
  return (
    <div className="flex justify-center" aria-hidden="true">
      <svg width="16" height="18" viewBox="0 0 16 18" className="block overflow-visible">
        <line x1="8" y1="0" x2="8" y2="12" stroke="var(--iso-claude-orange-hover)" strokeWidth="2" />
        <polygon points="3.5,11 12.5,11 8,18" fill="var(--iso-claude-orange-hover)" />
      </svg>
    </div>
  )
}

export function HowItWorksSteps({ machine, highlightedPartId, onSelectPart }: HowItWorksStepsProps) {
  const [pageState, setPageState] = React.useState({ machineId: machine.id, page: 0 })
  const [isCollapsed, setIsCollapsed] = React.useState(false)
  const page = pageState.machineId === machine.id ? pageState.page : 0
  const setPage = (next: number | ((prev: number) => number)) =>
    setPageState((p) => ({
      machineId: machine.id,
      page: typeof next === "function" ? next(p.machineId === machine.id ? p.page : 0) : next,
    }))

  const steps: MechanismStep[] =
    MACHINE_WALKTHROUGHS[machine.id] ??
    SMART_HOME_WALKTHROUGHS[machine.id] ??
    FEATURED_WALKTHROUGHS[machine.id] ??
    SHAZAM_WALKTHROUGHS[machine.id] ??
    LLM_WALKTHROUGHS[machine.id] ??
    INTERNET_WALKTHROUGHS[machine.id] ??
    machine.parts.map((p, idx) => ({
      step: idx + 1,
      title: p.name,
      plainSummary: p.role,
      whatHappens: `Constructed from ${p.material} (Qty ×${p.count}). Hover or click to inspect this sub-assembly on the 3D stage.`,
      partId: p.id,
      stateBadge: `Stage ${idx + 1}`,
    }))

  const totalPages = Math.max(1, Math.ceil(steps.length / STEPS_PER_PAGE))
  const safePage = Math.min(page, totalPages - 1)
  const startIdx = safePage * STEPS_PER_PAGE
  const visibleSteps = steps.slice(startIdx, startIdx + STEPS_PER_PAGE)

  return (
    <section id="sec-how-it-works" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            playMechanicalClick()
            setIsCollapsed((c) => !c)
          }}
          className="flex items-center gap-2 text-left cursor-pointer group"
          aria-expanded={!isCollapsed}
        >
          <span className="rounded-sm border border-[var(--ink-primary)] bg-[var(--iso-claude-orange)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--ink-primary)]">
            § 1.2
          </span>
          <h2 className="font-display text-lg font-bold text-[var(--ink-primary)] group-hover:text-[var(--iso-claude-orange-hover)] transition-colors">
            Step-by-Step: How It Works
          </h2>
          <span className="rounded-xs border border-[var(--border-medium)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--ink-secondary)]">
            {steps.length} steps · {totalPages}p
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            playMechanicalClick()
            setIsCollapsed((c) => !c)
          }}
          className="btn-tactile py-0.5 px-2 font-mono text-[10px] font-bold shrink-0"
          aria-label={isCollapsed ? "Expand How It Works steps" : "Collapse How It Works steps"}
        >
          {isCollapsed ? (
            <>
              <span>Expand</span>
              <ChevronDown className="size-3.5" />
            </>
          ) : (
            <>
              <span>Collapse</span>
              <ChevronUp className="size-3.5" />
            </>
          )}
        </button>
      </div>

      {!isCollapsed && (
        <>
          <div className="flex flex-col">
        {visibleSteps.map((s, idx) => {
          const active = highlightedPartId === s.partId
          return (
            <div key={s.step} className="flex flex-col">
              <button
                type="button"
                onMouseEnter={() => onSelectPart(s.partId)}
                onMouseLeave={() => onSelectPart(null)}
                onClick={() => {
                  playMechanicalClick()
                  onSelectPart(active ? null : s.partId)
                }}
                className={`w-full rounded-md border-[1.5px] border-[var(--ink-primary)] p-3.5 text-left transition-all cursor-pointer ${
                  active
                    ? "bg-[var(--tint-sand-orange)] shadow-[3px_3px_0_var(--iso-claude-orange)]"
                    : "bg-[var(--bg-surface)] shadow-[2px_2px_0_var(--ink-primary)] hover:bg-[var(--bg-stage)]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-[var(--ink-primary)] bg-[var(--iso-claude-orange)] font-mono text-[10px] font-bold text-[var(--ink-primary)]">
                      {s.step}
                    </span>
                    <span className="font-display text-sm font-bold text-[var(--ink-primary)]">{s.title}</span>
                  </div>
                  <span className="rounded-xs border border-[var(--ink-primary)] bg-[var(--bg-stage)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[var(--iso-claude-orange-hover)]">
                    {s.stateBadge}
                  </span>
                </div>
                <div className="mt-2 grid items-start gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">
                  <div className="flex flex-col gap-2">
                    <p className="text-xs font-semibold text-[var(--ink-primary)]">{s.plainSummary}</p>
                    <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">{s.whatHappens}</p>

                    {s.formula && (
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-sm border border-[var(--ink-primary)]/35 bg-[var(--bg-stage)] px-2.5 py-1.5">
                        <span className="inline-flex items-center gap-1 font-mono text-[9px] font-bold uppercase tracking-wider text-[var(--iso-claude-orange-hover)]">
                          <Sigma className="size-3 shrink-0" />
                          {s.formulaLabel ?? "Governing Law"}
                        </span>
                        <MathFormula
                          latex={s.formula}
                          className="text-xs font-semibold text-[var(--ink-primary)]"
                        />
                      </div>
                    )}

                    {s.physicsNote && (
                      <div className="flex items-start gap-1.5 rounded-sm border-l-2 border-[var(--iso-claude-orange)] bg-[var(--bg-stage)]/65 px-2.5 py-1.5 text-[11px] leading-snug text-[var(--ink-secondary)]">
                        <Atom className="mt-0.5 size-3 shrink-0 text-[var(--iso-claude-orange-hover)]" />
                        <span>{s.physicsNote}</span>
                      </div>
                    )}

                    {s.keyMetrics && s.keyMetrics.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        {s.keyMetrics.map((metric) => (
                          <span
                            key={metric}
                            className="rounded-xs border border-[var(--border-medium)] bg-[var(--bg-stage)] px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-[var(--ink-primary)]"
                          >
                            {metric}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <StepTechnicalSketch kind={getSketchKind(machine.id, s.partId, s.title)} step={s.step} label={s.partId.replaceAll("-", " ")} active={active}/>
                </div>
              </button>
              {idx < visibleSteps.length - 1 && <StepConnectorArrow />}
            </div>
          )
        })}
      </div>

      {/* Pagination Bar Right Below (Keeps Section Height Compact!) */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-2 rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] px-3 py-2 shadow-[1.5px_1.5px_0_var(--ink-primary)]">
          <button
            type="button"
            disabled={safePage === 0}
            onClick={() => {
              playMechanicalClick()
              setPage((p) => Math.max(0, p - 1))
            }}
            className="btn-tactile py-1 px-2 text-[11px] font-mono font-bold disabled:opacity-40 disabled:pointer-events-none"
          >
            <ChevronLeft className="size-3.5" />
            <span>Prev</span>
          </button>

          <div className="flex items-center gap-1.5 font-mono text-[11px]">
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  playMechanicalClick()
                  setPage(i)
                }}
                className={`flex size-6 items-center justify-center rounded-xs border font-bold transition-colors cursor-pointer ${
                  i === safePage
                    ? "border-[var(--ink-primary)] bg-[var(--iso-claude-orange)] text-[var(--ink-primary)]"
                    : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-secondary)] hover:bg-[var(--tint-sand-orange)]"
                }`}
              >
                {i + 1}
              </button>
            ))}
            <span className="ml-1 hidden sm:inline text-[10px] text-[var(--ink-muted)]">
              Steps {startIdx + 1}–{Math.min(startIdx + STEPS_PER_PAGE, steps.length)} of {steps.length}
            </span>
          </div>

          <button
            type="button"
            disabled={safePage >= totalPages - 1}
            onClick={() => {
              playMechanicalClick()
              setPage((p) => Math.min(totalPages - 1, p + 1))
            }}
            className="btn-tactile py-1 px-2 text-[11px] font-mono font-bold disabled:opacity-40 disabled:pointer-events-none"
          >
            <span>Next</span>
            <ChevronRight className="size-3.5" />
          </button>
        </div>
      )}
        </>
      )}
    </section>
  )
}
