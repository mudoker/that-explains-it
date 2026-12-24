import { ArrowRight, Globe, History, Info, ShieldAlert, Sparkles } from "lucide-react"
import { InlineRichText } from "@/components/ui/inline-rich-text"
import { MathFormula } from "@/components/ui/math-formula"
import type { InternetCallout, InternetLesson, InternetTopicId } from "@/data/internet/types"

export function InternetCalloutBox({ callout }: { callout: InternetCallout }) {
  const styles: Record<InternetCallout["kind"], { border: string; bg: string; icon: React.ReactNode }> = {
    origin: { border: "border-amber-600/70 dark:border-amber-500/70", bg: "bg-amber-50 text-amber-950 dark:bg-amber-950/50 dark:text-amber-100", icon: <History className="size-4 text-amber-700 dark:text-amber-300" /> },
    why: { border: "border-emerald-600/70 dark:border-emerald-500/70", bg: "bg-emerald-50 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100", icon: <Info className="size-4 text-emerald-700 dark:text-emerald-300" /> },
    detail: { border: "border-sky-600/70 dark:border-sky-500/70", bg: "bg-sky-50 text-sky-950 dark:bg-sky-950/50 dark:text-sky-100", icon: <Sparkles className="size-4 text-sky-700 dark:text-sky-300" /> },
    warning: { border: "border-rose-600/70 dark:border-rose-500/70", bg: "bg-rose-50 text-rose-950 dark:bg-rose-950/55 dark:text-rose-100", icon: <ShieldAlert className="size-4 text-rose-700 dark:text-rose-300" /> },
  }
  const s = styles[callout.kind]
  return (
    <aside className={`my-4 rounded-md border-[1.5px] ${s.border} ${s.bg} p-4`}>
      <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wide">
        {s.icon}
        <span>{callout.title}</span>
      </div>
      <p className="mt-1.5 text-sm leading-relaxed opacity-95"><InlineRichText text={callout.body} /></p>
    </aside>
  )
}

export function InternetWikiAppendix({
  lesson,
  onJump,
}: {
  lesson: InternetLesson
  onJump: (targetId: InternetTopicId | "crypto-asymmetric" | "agent-mcp-tools") => void
}) {
  return (
    <>
      <section id="wiki-appendix" className="scroll-mt-20 space-y-4 border-t-2 border-[var(--ink-primary)] pt-6">
        <h2 className="font-mono text-sm font-bold uppercase tracking-wider">
          Appendix · Governing Formulas, Entity Choreography &amp; Threat Matrix
        </h2>
        <div className="grid gap-3 md:grid-cols-3">
          {lesson.equations.map((eq) => (
            <div key={eq.name} className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)] p-3">
              <div className="font-mono text-[10px] font-bold uppercase text-[var(--iso-claude-orange-hover)]">{eq.name}</div>
              <div className="my-2 overflow-x-auto rounded-xs border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1.5">
                <MathFormula latex={eq.latex} />
              </div>
              <p className="text-[11px] leading-snug text-[var(--ink-secondary)]">{eq.meaning}</p>
            </div>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4">
            <h3 className="mb-2.5 font-mono text-xs font-bold uppercase">Step-by-Step Entity Interactions</h3>
            <div className="space-y-2">
              {lesson.interactions.map((step) => (
                <div key={step.phase} className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] p-2.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-[11px]">
                    <strong className="text-[var(--iso-claude-orange-hover)]">{step.phase}</strong>
                    <span>{step.actor} → {step.target}</span>
                  </div>
                  <p className="mt-1 text-[var(--ink-secondary)]"><InlineRichText text={step.detail} /></p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4">
            <h3 className="mb-2.5 font-mono text-xs font-bold uppercase">Failure Modes &amp; Mitigations</h3>
            <div className="space-y-2.5">
              {lesson.threats.map((t) => (
                <div key={t.attack} className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] p-2.5 text-xs">
                  <div className="font-mono font-bold text-rose-700 dark:text-rose-300">{t.attack}</div>
                  <p className="mt-1 text-[var(--ink-secondary)]"><strong>Vector:</strong> <InlineRichText text={t.mechanism} /></p>
                  <p className="mt-0.5 text-emerald-700 dark:text-emerald-300"><strong>Defense:</strong> <InlineRichText text={t.defense} /></p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="wiki-see-also" className="scroll-mt-20 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)] p-4">
        <h2 className="mb-2.5 font-mono text-xs font-bold uppercase tracking-wider">See Also · Linked Wiki Articles</h2>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {lesson.seeAlso.map((item) => (
            <button
              key={item.targetId}
              type="button"
              onClick={() => onJump(item.targetId)}
              className="flex flex-col justify-between rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-3 text-left shadow-[2px_2px_0_var(--ink-primary)] transition-colors hover:bg-[var(--tint-sand-orange)] cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 font-mono text-xs font-bold text-[var(--iso-claude-orange-hover)]">
                <span>{item.label}</span>
                <ArrowRight className="size-3.5 shrink-0" />
              </div>
              <p className="mt-1.5 text-xs leading-snug text-[var(--ink-secondary)]">{item.reason}</p>
            </button>
          ))}
        </div>
      </section>
    </>
  )
}

export function InternetWikiAside({ lesson }: { lesson: InternetLesson }) {
  return (
    <aside className="space-y-4 xl:self-stretch">
      <div className="overflow-hidden rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] shadow-[3px_3px_0_var(--ink-primary)]">
        <div className="flex items-center gap-2 border-b-[1.5px] border-[var(--ink-primary)] bg-[#EC8B53] px-3.5 py-2 font-mono text-xs font-bold text-[#1A202C]">
          <Globe className="size-3.5" />
          <span>{lesson.shortName} · Infobox</span>
        </div>
        <dl className="divide-y divide-[var(--border-hairline)] text-xs">
          {lesson.infobox.map((row) => (
            <div key={row.label} className="px-3.5 py-2">
              <dt className="font-mono text-[10px] font-bold uppercase text-[var(--ink-muted)]">{row.label}</dt>
              <dd className="mt-0.5 leading-snug text-[var(--ink-primary)]">{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="space-y-4 xl:sticky xl:top-16 xl:max-h-[calc(100dvh-5rem)] xl:overflow-y-auto xl:pr-1">
        <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-3.5">
          <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">Contents</div>
          <ol className="space-y-1.5 text-xs">
            <li><a href="#wiki-sandbox" className="flex items-baseline gap-2 rounded-xs px-1.5 py-1 font-medium text-[var(--ink-primary)] hover:bg-[var(--tint-sand-orange)]"><span className="font-mono text-[10px] font-bold text-[var(--iso-claude-orange-hover)]">⚡</span><span>Interactive Lab</span></a></li>
            {lesson.sections.map((sec) => (
              <li key={sec.id}><a href={`#wiki-${sec.id}`} className="flex items-baseline gap-2 rounded-xs px-1.5 py-1 text-[var(--ink-secondary)] hover:bg-[var(--tint-sand-orange)] hover:text-[var(--ink-primary)]"><span className="font-mono text-[10px] font-bold text-[var(--iso-claude-orange-hover)]">§{sec.number}</span><span className="leading-snug">{sec.title}</span></a></li>
            ))}
            <li><a href="#wiki-appendix" className="flex items-baseline gap-2 rounded-xs px-1.5 py-1 text-[var(--ink-secondary)] hover:bg-[var(--tint-sand-orange)] hover:text-[var(--ink-primary)]"><span className="font-mono text-[10px] font-bold text-[var(--iso-claude-orange-hover)]">A</span><span>Formulas &amp; Threats</span></a></li>
            <li><a href="#wiki-see-also" className="flex items-baseline gap-2 rounded-xs px-1.5 py-1 text-[var(--ink-secondary)] hover:bg-[var(--tint-sand-orange)] hover:text-[var(--ink-primary)]"><span className="font-mono text-[10px] font-bold text-[var(--iso-claude-orange-hover)]">↗</span><span>See Also</span></a></li>
          </ol>
        </div>
        <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)] p-3.5">
          <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">Used In Production</div>
          <div className="flex flex-wrap gap-1.5">
            {lesson.realWorldUses.map((use) => (
              <span key={use} className="rounded-xs border border-[var(--border-medium)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] font-bold">{use}</span>
            ))}
          </div>
        </div>
      </div>
    </aside>
  )
}
