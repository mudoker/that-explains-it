import * as React from "react"
import {
  AlertTriangle,
  ArrowRight,
  Globe,
  Link2,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { InlineRichText } from "@/components/ui/inline-rich-text"
import { MathFormula } from "@/components/ui/math-formula"
import { getInternetLesson, INTERNET_LESSONS } from "@/data/internet"
import { loadAppSettings, subscribeAppSettings, type AppSettings } from "@/lib/settings"
import type { InternetTopicId } from "@/data/internet/types"
import type { MachineDefinition } from "@/types/machine"
import { useCryptoClock } from "./crypto/useCryptoClock"
import { InternetPioneerGallery } from "./internet/InternetPioneerGallery"
import { renderInternetSandbox } from "./internet/InternetWikiSandboxes"
import { renderInternetVisualSlot } from "./internet/InternetVisualRouter"
import {
  InternetCalloutBox,
  InternetWikiAppendix,
  InternetWikiAside,
} from "./internet/InternetWikiChrome"

interface InternetWikiPageProps {
  machine: MachineDefinition
  machines: MachineDefinition[]
  onSelectMachine: (machine: MachineDefinition) => void
}

export function InternetWikiPage({ machine, machines, onSelectMachine }: InternetWikiPageProps) {
  const lesson = getInternetLesson(machine.id) ?? INTERNET_LESSONS[0]
  const { time, playing, setPlaying, speed, setSpeed, reset } = useCryptoClock()
  const [attackMode, setAttackMode] = React.useState(false)
  const [appSettings, setAppSettings] = React.useState<AppSettings>(() => loadAppSettings())

  React.useEffect(() => subscribeAppSettings(setAppSettings), [])

  const proseClass =
    appSettings.wikiFontScale === "lg"
      ? "text-[15.5px] leading-8"
      : appSettings.wikiFontScale === "sm"
        ? "text-[13px] leading-6"
        : "text-sm leading-7"

  const internetMachines = React.useMemo(
    () => machines.filter((m) => m.id.startsWith("internet-")),
    [machines]
  )

  const jumpToTopic = React.useCallback(
    (targetId: InternetTopicId | "crypto-asymmetric" | "agent-mcp-tools") => {
      const target = machines.find((m) => m.id === targetId)
      if (target) onSelectMachine(target)
    },
    [machines, onSelectMachine]
  )

  return (
    <main className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Sticky Wiki Toolbar: Sibling Switcher + Playback / Fault Controls */}
      <div className="sticky top-0 z-20 border-b-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)]/95 px-4 py-2.5 backdrop-blur-sm md:px-7">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2.5">
          <nav aria-label="Internet Wiki Pages" className="flex flex-wrap items-center gap-1.5">
            {internetMachines.map((item) => {
              const active = item.id === lesson.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectMachine(item)}
                  className={`rounded-sm border-[1.5px] px-2.5 py-1 font-mono text-[11px] font-bold transition-colors cursor-pointer ${
                    active
                      ? "border-[var(--ink-primary)] bg-[#EC8B53] text-[#1A202C] shadow-[2px_2px_0_var(--ink-primary)]"
                      : "border-[var(--border-medium)] bg-[var(--bg-stage)] text-[var(--ink-secondary)] hover:border-[var(--ink-primary)] hover:bg-[var(--tint-sand-orange)] hover:text-[#1A202C]"
                  }`}
                >
                  {item.shortName}
                </button>
              )
            })}
          </nav>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className={`inline-flex items-center gap-1.5 rounded-sm border-[1.5px] border-[var(--ink-primary)] px-2.5 py-1 font-mono text-[11px] font-bold cursor-pointer ${
                playing ? "bg-[#EC8B53] text-[#1A202C]" : "bg-[var(--bg-stage)] text-[var(--ink-primary)]"
              }`}
            >
              {playing ? <Pause className="size-3" /> : <Play className="size-3" />}
              <span>{playing ? "Live [M]" : "Paused [M]"}</span>
            </button>
            <div className="flex items-center gap-0.5 rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] p-0.5">
              {([0.5, 1, 2] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeed(s)}
                  className={`rounded-xs px-1.5 py-0.5 font-mono text-[10px] font-bold cursor-pointer ${
                    speed === s ? "bg-[#EC8B53] text-[#1A202C]" : "text-[var(--ink-secondary)]"
                  }`}
                >
                  {s}×
                </button>
              ))}
            </div>
            <Button variant="outline" size="sm" onClick={reset} className="h-7 px-2 font-mono text-[10px]">
              <RotateCcw className="size-3" />
            </Button>
            {appSettings.showAttackControls && (
              <button
                type="button"
                onClick={() => setAttackMode((prev) => !prev)}
                className={`inline-flex items-center gap-1 rounded-sm border-[1.5px] px-2.5 py-1 font-mono text-[11px] font-bold transition-colors cursor-pointer ${
                  attackMode
                    ? "border-rose-600 bg-rose-600 text-white shadow-[1.5px_1.5px_0_var(--ink-primary)]"
                    : "border-emerald-600/70 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200 hover:border-rose-500"
                }`}
              >
                {attackMode ? <AlertTriangle className="size-3" /> : <ShieldCheck className="size-3" />}
                <span>{attackMode ? `Fault: ${lesson.attackLabel}` : `Simulate: ${lesson.attackLabel}`}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Encyclopedia Grid */}
      <div className="mx-auto grid max-w-[1440px] gap-8 px-4 py-6 md:px-7 xl:grid-cols-[minmax(0,1fr)_310px]">
        <article className="min-w-0 space-y-8">
          <header className="border-b-2 border-[var(--ink-primary)] pb-5">
            <div className="mb-1.5 flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              <Globe className="size-3.5 text-[var(--iso-claude-orange)]" />
              <span>INTERNET &amp; NETWORKING ENCYCLOPEDIA / {lesson.family.toUpperCase()}</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">{lesson.name}</h1>
            <p className="mt-2 text-base font-medium leading-relaxed text-[var(--ink-primary)]">{lesson.tagline}</p>
            <p className="mt-2 text-sm leading-7 text-[var(--ink-secondary)]"><InlineRichText text={lesson.summary} /></p>
            {attackMode && (
              <div className="mt-3 flex items-start gap-2 rounded-md border-[1.5px] border-rose-600 bg-rose-50 px-3.5 py-2.5 font-mono text-xs text-rose-900 dark:bg-rose-950/60 dark:text-rose-100">
                <ShieldAlert className="mt-0.5 size-4 shrink-0" />
                <span><strong>Fault Mode Active ({lesson.attackLabel}):</strong> <InlineRichText text={lesson.attackDescription} /></span>
              </div>
            )}
          </header>

          <section id="wiki-sandbox" className="scroll-mt-20">
            {renderInternetSandbox(lesson.id, attackMode)}
          </section>

          {lesson.sections.map((sec) => (
            <section key={sec.id} id={`wiki-${sec.id}`} className="scroll-mt-20 space-y-4">
              <div className="flex items-baseline gap-2.5 border-b border-[var(--border-medium)] pb-2">
                <span className="rounded-xs border border-[var(--ink-primary)] bg-[#EC8B53] px-2 py-0.5 font-mono text-xs font-bold text-[#1A202C]">
                  §{sec.number}
                </span>
                <h2 className="text-xl font-bold tracking-tight">{sec.title}</h2>
              </div>

              <p className="text-[15px] font-medium leading-7 text-[var(--ink-primary)]"><InlineRichText text={sec.lead} /></p>
              {sec.paragraphs.map((p, idx) => (
                <p key={idx} className={`${proseClass} text-[var(--ink-secondary)]`}><InlineRichText text={p} /></p>
              ))}

              {sec.visualSlot && (
                <figure className="my-5 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-3.5 shadow-[3px_3px_0_var(--ink-primary)]">
                  <div className="overflow-hidden rounded-sm">
                    {renderInternetVisualSlot(sec.visualSlot, time, attackMode)}
                  </div>
                  {sec.visualCaption && (
                    <figcaption className="mt-2.5 border-t border-[var(--border-hairline)] pt-2 font-mono text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                      <InlineRichText text={sec.visualCaption} />
                    </figcaption>
                  )}
                </figure>
              )}

              {sec.equation && appSettings.showKaTeXFormulas && (
                <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)] p-4">
                  <div className="font-mono text-[11px] font-bold uppercase tracking-wide text-[var(--iso-claude-orange-hover)]">
                    Formula · {sec.equation.name}
                  </div>
                  <div className="my-2 overflow-x-auto rounded-xs border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2">
                    <MathFormula latex={sec.equation.latex} />
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">{sec.equation.meaning}</p>
                </div>
              )}

              {sec.callout && <InternetCalloutBox callout={sec.callout} />}
              {sec.number === "1" && appSettings.showPioneerPortraits && <InternetPioneerGallery topicId={lesson.id} />}

              {sec.table && (
                <div className="my-4 overflow-x-auto rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)]">
                  <div className="border-b border-[var(--ink-primary)] bg-[var(--bg-stage)] px-3.5 py-2 font-mono text-[11px] font-bold uppercase">
                    {sec.table.caption}
                  </div>
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[var(--border-medium)] bg-[var(--bg-stage)] font-mono text-[10px] uppercase text-[var(--ink-secondary)]">
                        {sec.table.headers.map((h) => (
                          <th key={h} className="px-3.5 py-2 font-bold">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {sec.table.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-[var(--tint-sand-orange)]/40">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className={`px-3.5 py-2 leading-snug ${cIdx === 0 ? "font-mono font-bold text-[var(--ink-primary)]" : "text-[var(--ink-secondary)]"}`}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {sec.links && sec.links.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {sec.links.map((lnk) => (
                    <button
                      key={lnk.targetId}
                      type="button"
                      onClick={() => jumpToTopic(lnk.targetId)}
                      className="inline-flex items-center gap-2 rounded-sm border-[1.5px] border-amber-600/70 bg-amber-50 px-3 py-1.5 text-left font-mono text-xs text-amber-950 transition-transform hover:-translate-y-0.5 hover:bg-[#EC8B53] hover:text-[#1A202C] dark:bg-amber-950/50 dark:text-amber-100 cursor-pointer"
                    >
                      <Link2 className="size-3.5 shrink-0" />
                      <span><strong>{lnk.label}</strong> — <span className="font-sans text-[11px]">{lnk.reason}</span></span>
                      <ArrowRight className="size-3.5 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </section>
          ))}

          <InternetWikiAppendix lesson={lesson} onJump={jumpToTopic} />
        </article>

        <InternetWikiAside lesson={lesson} />
      </div>
    </main>
  )
}
