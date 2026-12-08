import * as React from "react"
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  History,
  Info,
  Link2,
  LockKeyhole,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { MathFormula } from "@/components/ui/math-formula"
import { CRYPTO_LESSONS, getCryptoLesson } from "@/data/crypto"
import { loadAppSettings, subscribeAppSettings, type AppSettings } from "@/lib/settings"
import type { CryptoTopicId, CryptoVisualSlot, WikiCallout } from "@/data/crypto/types"
import type { MachineDefinition } from "@/types/machine"
import { useCryptoClock } from "./crypto/useCryptoClock"
import { FoundationsMicroVisual } from "./crypto/FoundationsVisuals"
import { SymmetricMicroVisual } from "./crypto/SymmetricVisuals"
import { AsymmetricMicroVisual } from "./crypto/AsymmetricVisuals"
import { BlockchainMicroVisual } from "./crypto/BlockchainVisuals"
import { CryptocurrencyMicroVisual } from "./crypto/CryptocurrencyVisuals"
import {
  CryptocurrencyMacro3D,
  CurrencyDoubleSpend3D,
  CurrencyEconomics3D,
  CurrencyLightning3D,
} from "./crypto/iso3d/Crypto3DScenes"
import {
  CurrencyConsensus3D,
  CurrencyCustody513D,
  CurrencyDefiAmm3D,
} from "./crypto/iso3d/Crypto3DScenesExtra"
import {
  FoundationsMacro3D,
  FoundationsZkp3D,
  SymmetricEnvelope3D,
  SymmetricMacro3D,
} from "./crypto/iso3d/CryptoPages3DPart1"
import {
  AsymmetricMacro3D,
  AsymmetricPki3D,
  BlockchainMacro3D,
  BlockchainMev3D,
  PostQuantumMacro3D,
  PostQuantumMigration3D,
} from "./crypto/iso3d/CryptoPages3DPart2"
import {
  AsymmetricTls133D,
  BlockchainL23D,
  BlockchainSpv3D,
  FoundationsPillars3D,
  FoundationsSignature3D,
} from "./crypto/iso3d/CryptoPages3DMore"
import {
  AsymmetricRsaVisual,
  SymmetricModesVisual,
} from "./crypto/DeepVisualsPart1"
import { PioneerGallery } from "./crypto/PioneerGallery"
import {
  AsymmetricRsaLab,
  FoundationsHashLab,
  SymmetricCipherLab,
} from "./crypto/InteractiveLabsPart1"
import { BlockchainMinerLab, CurrencyUtxoLab } from "./crypto/InteractiveLabsPart2"
import {
  PostQuantumLatticeLab,
  PostQuantumShorVisual,
  PostQuantumTimelineVisual,
} from "./crypto/PostQuantumVisuals"
import {
  AsymmetricTrapdoorVisual,
  BlockchainConsensusVisual,
  PqcAiVectorsVisual,
  PqcFieldImpactVisual,
  SymmetricDiffusionVisual,
} from "./crypto/ExtraSectionVisuals"
import {
  FoundationsKdfVisual,
  SymmetricChaChaVisual,
} from "./crypto/DeepSection6Visuals"

interface CryptoPageProps {
  machine: MachineDefinition
  machines: MachineDefinition[]
  onSelectMachine: (machine: MachineDefinition) => void
}

function renderVisualSlot(slot: CryptoVisualSlot, time: number, attackMode: boolean) {
  switch (slot) {
    case "foundations-macro":
      return <FoundationsMacro3D time={time} attackMode={attackMode} />
    case "foundations-zkp":
      return <FoundationsZkp3D time={time} attackMode={attackMode} />
    case "foundations-sha256":
      return <FoundationsMicroVisual time={time} attackMode={attackMode} />
    case "foundations-signature":
      return <FoundationsSignature3D time={time} attackMode={attackMode} />
    case "symmetric-macro":
      return <SymmetricMacro3D time={time} attackMode={attackMode} />
    case "symmetric-envelope":
      return <SymmetricEnvelope3D time={time} attackMode={attackMode} />
    case "symmetric-matrix":
      return <SymmetricMicroVisual time={time} attackMode={attackMode} />
    case "symmetric-modes":
      return <SymmetricModesVisual time={time} attackMode={attackMode} />
    case "asymmetric-macro":
      return <AsymmetricMacro3D time={time} attackMode={attackMode} />
    case "asymmetric-pki":
      return <AsymmetricPki3D time={time} attackMode={attackMode} />
    case "asymmetric-ecc":
      return <AsymmetricMicroVisual time={time} attackMode={attackMode} />
    case "asymmetric-rsa":
      return <AsymmetricRsaVisual time={time} attackMode={attackMode} />
    case "blockchain-macro":
      return <BlockchainMacro3D time={time} attackMode={attackMode} />
    case "blockchain-mev":
      return <BlockchainMev3D time={time} attackMode={attackMode} />
    case "blockchain-merkle":
      return <BlockchainMicroVisual time={time} attackMode={attackMode} />
    case "blockchain-spv":
      return <BlockchainSpv3D time={time} attackMode={attackMode} />
    case "currency-macro":
      return <CryptocurrencyMacro3D time={time} attackMode={attackMode} />
    case "currency-script":
      return <CryptocurrencyMicroVisual time={time} attackMode={attackMode} />
    case "currency-economics":
      return <CurrencyEconomics3D time={time} attackMode={attackMode} />
    case "pqc-macro":
      return <PostQuantumMacro3D time={time} attackMode={attackMode} />
    case "pqc-migration":
      return <PostQuantumMigration3D time={time} attackMode={attackMode} />
    case "pqc-shor":
      return <PostQuantumShorVisual time={time} attackMode={attackMode} />
    case "pqc-timeline":
      return <PostQuantumTimelineVisual time={time} attackMode={attackMode} />
    case "pqc-ai-vectors":
      return <PqcAiVectorsVisual time={time} attackMode={attackMode} />
    case "pqc-field-impact":
      return <PqcFieldImpactVisual time={time} attackMode={attackMode} />
    case "foundations-pillars":
      return <FoundationsPillars3D time={time} attackMode={attackMode} />
    case "symmetric-diffusion":
      return <SymmetricDiffusionVisual time={time} attackMode={attackMode} />
    case "asymmetric-trapdoor":
      return <AsymmetricTrapdoorVisual time={time} attackMode={attackMode} />
    case "blockchain-consensus":
      return <BlockchainConsensusVisual time={time} attackMode={attackMode} />
    case "currency-double-spend":
      return <CurrencyDoubleSpend3D time={time} attackMode={attackMode} />
    case "foundations-kdf":
      return <FoundationsKdfVisual time={time} attackMode={attackMode} />
    case "symmetric-chacha":
      return <SymmetricChaChaVisual time={time} attackMode={attackMode} />
    case "asymmetric-tls13":
      return <AsymmetricTls133D time={time} attackMode={attackMode} />
    case "blockchain-l2":
      return <BlockchainL23D time={time} attackMode={attackMode} />
    case "currency-lightning":
      return <CurrencyLightning3D time={time} attackMode={attackMode} />
    case "currency-custody-51":
      return <CurrencyCustody513D time={time} attackMode={attackMode} />
    case "currency-consensus-3d":
      return <CurrencyConsensus3D time={time} attackMode={attackMode} />
    case "currency-defi-amm":
      return <CurrencyDefiAmm3D time={time} attackMode={attackMode} />
  }
}

function renderInteractiveLab(id: CryptoTopicId, time: number) {
  switch (id) {
    case "crypto-foundations":
      return <FoundationsHashLab time={time} />
    case "crypto-symmetric":
      return <SymmetricCipherLab time={time} />
    case "crypto-asymmetric":
      return <AsymmetricRsaLab time={time} />
    case "crypto-blockchain":
      return <BlockchainMinerLab />
    case "crypto-cryptocurrency":
      return <CurrencyUtxoLab />
    case "crypto-post-quantum":
      return <PostQuantumLatticeLab />
  }
}

function CalloutBox({ callout }: { callout: WikiCallout }) {
  const styles: Record<WikiCallout["kind"], { border: string; bg: string; icon: React.ReactNode }> = {
    origin: {
      border: "border-amber-600/70 dark:border-amber-500/70",
      bg: "bg-amber-50 text-amber-950 dark:bg-amber-950/50 dark:text-amber-100",
      icon: <History className="size-4 text-amber-700 dark:text-amber-300" />,
    },
    why: {
      border: "border-emerald-600/70 dark:border-emerald-500/70",
      bg: "bg-emerald-50 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100",
      icon: <Info className="size-4 text-emerald-700 dark:text-emerald-300" />,
    },
    detail: {
      border: "border-sky-600/70 dark:border-sky-500/70",
      bg: "bg-sky-50 text-sky-950 dark:bg-sky-950/50 dark:text-sky-100",
      icon: <Sparkles className="size-4 text-sky-700 dark:text-sky-300" />,
    },
    warning: {
      border: "border-rose-600/70 dark:border-rose-500/70",
      bg: "bg-rose-50 text-rose-950 dark:bg-rose-950/55 dark:text-rose-100",
      icon: <ShieldAlert className="size-4 text-rose-700 dark:text-rose-300" />,
    },
  }
  const s = styles[callout.kind]
  return (
    <aside className={`my-4 rounded-md border-[1.5px] ${s.border} ${s.bg} p-4`}>
      <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wide">
        {s.icon}
        <span>{callout.title}</span>
      </div>
      <p className="mt-1.5 text-sm leading-relaxed opacity-95">{callout.body}</p>
    </aside>
  )
}

export function CryptoPage({ machine, machines, onSelectMachine }: CryptoPageProps) {
  const lesson = getCryptoLesson(machine.id) ?? CRYPTO_LESSONS[0]
  const { time, playing, setPlaying, speed, setSpeed, reset } = useCryptoClock()
  const [attackMode, setAttackMode] = React.useState(false)
  const [appSettings, setAppSettings] = React.useState<AppSettings>(() => loadAppSettings())

  React.useEffect(() => subscribeAppSettings(setAppSettings), [])

  const proseSizeClass =
    appSettings.wikiFontScale === "lg"
      ? "text-[15.5px] leading-8"
      : appSettings.wikiFontScale === "sm"
      ? "text-[13px] leading-6"
      : "text-sm leading-7"

  const cryptoMachines = React.useMemo(
    () => machines.filter((m) => m.id.startsWith("crypto-")),
    [machines]
  )

  const jumpToTopic = React.useCallback(
    (targetId: CryptoTopicId) => {
      const target = machines.find((m) => m.id === targetId)
      if (target) onSelectMachine(target)
    },
    [machines, onSelectMachine]
  )

  return (
    <main className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* Sticky Wiki Toolbar: Sibling Page Switcher + Live Animation Controls */}
      <div className="sticky top-0 z-20 border-b-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)]/95 px-4 py-2.5 backdrop-blur-sm md:px-7">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2.5">
          <nav aria-label="Cryptography Wiki Pages" className="flex flex-wrap items-center gap-1.5">
            {cryptoMachines.map((item) => {
              const active = item.id === lesson.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectMachine(item)}
                  className={`rounded-sm border-[1.5px] px-2.5 py-1 font-mono text-[11px] font-bold transition-colors ${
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
              className={`inline-flex items-center gap-1.5 rounded-sm border-[1.5px] border-[var(--ink-primary)] px-2.5 py-1 font-mono text-[11px] font-bold ${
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
                  className={`rounded-xs px-1.5 py-0.5 font-mono text-[10px] font-bold ${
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
                className={`inline-flex items-center gap-1 rounded-sm border-[1.5px] px-2.5 py-1 font-mono text-[11px] font-bold transition-colors ${
                  attackMode
                    ? "border-rose-600 bg-rose-600 text-white shadow-[1.5px_1.5px_0_var(--ink-primary)]"
                    : "border-emerald-600/70 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200 hover:border-rose-500"
                }`}
              >
                {attackMode ? <AlertTriangle className="size-3" /> : <ShieldCheck className="size-3" />}
                <span>{attackMode ? `Attack: ${lesson.attackLabel}` : `Simulate: ${lesson.attackLabel}`}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Wiki Layout: Sequential Encyclopedia Article + Right Sticky Infobox/TOC */}
      <div className="mx-auto grid max-w-[1440px] gap-8 px-4 py-6 md:px-7 xl:grid-cols-[minmax(0,1fr)_310px]">
        {/* LEFT: Sequential Reading Article */}
        <article className="min-w-0 space-y-8">
          {/* Article Header */}
          <header className="border-b-2 border-[var(--ink-primary)] pb-5">
            <div className="mb-1.5 flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--ink-muted)]">
              <BookOpen className="size-3.5 text-[var(--iso-claude-orange)]" />
              <span>CRYPTOGRAPHY &amp; WEB3 ENCYCLOPEDIA / {lesson.family.toUpperCase()}</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">{lesson.name}</h1>
            <p className="mt-2 text-base font-medium leading-relaxed text-[var(--ink-primary)]">
              {lesson.tagline}
            </p>
            <p className="mt-2 text-sm leading-7 text-[var(--ink-secondary)]">
              {lesson.summary}
            </p>

            {attackMode && (
              <div className="mt-3 flex items-start gap-2 rounded-md border-[1.5px] border-rose-600 bg-rose-50 px-3.5 py-2.5 font-mono text-xs text-rose-900 dark:bg-rose-950/60 dark:text-rose-100">
                <ShieldAlert className="mt-0.5 size-4 shrink-0" />
                <span>
                  <strong>Adversarial Mode Active ({lesson.attackLabel}):</strong> {lesson.attackDescription}
                </span>
              </div>
            )}
          </header>

          {/* Hands-On Interactive Input -> Animated Pipeline -> Live Output Lab */}
          <section id="wiki-sandbox" className="scroll-mt-20">
            {renderInteractiveLab(lesson.id, time)}
          </section>

          {/* Sequential Wiki Sections (§1 .. §5) */}
          {lesson.sections.map((sec) => (
            <section key={sec.id} id={`wiki-${sec.id}`} className="scroll-mt-20 space-y-4">
              <div className="flex items-baseline gap-2.5 border-b border-[var(--border-medium)] pb-2">
                <span className="rounded-xs border border-[var(--ink-primary)] bg-[#EC8B53] px-2 py-0.5 font-mono text-xs font-bold text-[#1A202C]">
                  §{sec.number}
                </span>
                <h2 className="text-xl font-bold tracking-tight">{sec.title}</h2>
              </div>

              <p className="text-[15px] font-medium leading-7 text-[var(--ink-primary)]">{sec.lead}</p>

              {sec.paragraphs.map((p, idx) => (
                <p key={idx} className={`${proseSizeClass} text-[var(--ink-secondary)]`}>
                  {p}
                </p>
              ))}

              {/* Purpose-Built Animated Visual Embedded Directly in Reading Flow */}
              {sec.visualSlot && (
                <figure className="my-5 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-3.5 shadow-[3px_3px_0_var(--ink-primary)]">
                  <div className="overflow-hidden rounded-sm">
                    {renderVisualSlot(sec.visualSlot, time, attackMode)}
                  </div>
                  {sec.visualCaption && (
                    <figcaption className="mt-2.5 border-t border-[var(--border-hairline)] pt-2 font-mono text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                      {sec.visualCaption}
                    </figcaption>
                  )}
                </figure>
              )}

              {/* Embedded KaTeX Formula */}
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

              {/* Callout Box */}
              {sec.callout && <CalloutBox callout={sec.callout} />}

              {/* Historical Pioneer Portraits inside §1 Origin */}
              {sec.number === "1" && appSettings.showPioneerPortraits && <PioneerGallery topicId={lesson.id} />}

              {/* Comparison Table */}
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

              {/* Inline Wiki Cross-Links */}
              {sec.links && sec.links.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {sec.links.map((lnk) => (
                    <button
                      key={lnk.targetId}
                      type="button"
                      onClick={() => jumpToTopic(lnk.targetId)}
                      className="inline-flex items-center gap-2 rounded-sm border-[1.5px] border-amber-600/70 bg-amber-50 px-3 py-1.5 text-left font-mono text-xs text-amber-950 transition-transform hover:-translate-y-0.5 hover:bg-[#EC8B53] hover:text-[#1A202C] dark:bg-amber-950/50 dark:text-amber-100"
                    >
                      <Link2 className="size-3.5 shrink-0" />
                      <span>
                        <strong>{lnk.label}</strong> — <span className="font-sans text-[11px]">{lnk.reason}</span>
                      </span>
                      <ArrowRight className="size-3.5 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </section>
          ))}

          {/* Appendix A: Formula Sheet, Entity Choreography & Threat Matrix */}
          <section id="wiki-appendix" className="scroll-mt-20 space-y-4 border-t-2 border-[var(--ink-primary)] pt-6">
            <h2 className="font-mono text-sm font-bold uppercase tracking-wider">
              Appendix · Governing Formulas, Entity Choreography &amp; Threat Matrix
            </h2>
            <div className="grid gap-3 md:grid-cols-3">
              {lesson.equations.map((eq) => (
                <div key={eq.name} className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)] p-3">
                  <div className="font-mono text-[10px] font-bold uppercase text-[var(--iso-claude-orange-hover)]">
                    {eq.name}
                  </div>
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
                      <p className="mt-1 text-[var(--ink-secondary)]">{step.detail}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-4">
                <h3 className="mb-2.5 font-mono text-xs font-bold uppercase">Threat Model &amp; Mitigations</h3>
                <div className="space-y-2.5">
                  {lesson.threats.map((t) => (
                    <div key={t.attack} className="rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)] p-2.5 text-xs">
                      <div className="font-mono font-bold text-rose-700 dark:text-rose-300">{t.attack}</div>
                      <p className="mt-1 text-[var(--ink-secondary)]"><strong>Vector:</strong> {t.mechanism}</p>
                      <p className="mt-0.5 text-emerald-700 dark:text-emerald-300"><strong>Defense:</strong> {t.defense}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* See Also Wiki Links */}
          <section id="wiki-see-also" className="scroll-mt-20 rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)] p-4">
            <h2 className="mb-2.5 font-mono text-xs font-bold uppercase tracking-wider">See Also · Linked Wiki Articles</h2>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {lesson.seeAlso.map((item) => (
                <button
                  key={item.targetId}
                  type="button"
                  onClick={() => jumpToTopic(item.targetId)}
                  className="flex flex-col justify-between rounded-sm border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-3 text-left shadow-[2px_2px_0_var(--ink-primary)] transition-colors hover:bg-[var(--tint-sand-orange)]"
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
        </article>

        {/* RIGHT: Scrollable Wiki Infobox + Sticky Table of Contents */}
        <aside className="space-y-4 xl:self-stretch">
          {/* Wiki Infobox (scrolls naturally with top of article) */}
          <div className="overflow-hidden rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] shadow-[3px_3px_0_var(--ink-primary)]">
            <div className="flex items-center gap-2 border-b-[1.5px] border-[var(--ink-primary)] bg-[#EC8B53] px-3.5 py-2 font-mono text-xs font-bold text-[#1A202C]">
              <LockKeyhole className="size-3.5" />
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

          {/* Sticky Table of Contents + Used In Production (moves smoothly along as you scroll!) */}
          <div className="space-y-4 xl:sticky xl:top-16 xl:max-h-[calc(100dvh-5rem)] xl:overflow-y-auto xl:pr-1">
            {/* Table of Contents */}
            <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-surface)] p-3.5">
            <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
              Contents
            </div>
            <ol className="space-y-1.5 text-xs">
              <li>
                <a
                  href="#wiki-sandbox"
                  className="flex items-baseline gap-2 rounded-xs px-1.5 py-1 font-medium text-[var(--ink-primary)] hover:bg-[var(--tint-sand-orange)]"
                >
                  <span className="font-mono text-[10px] font-bold text-[var(--iso-claude-orange-hover)]">⚡</span>
                  <span>Interactive Input → Output Lab</span>
                </a>
              </li>
              {lesson.sections.map((sec) => (
                <li key={sec.id}>
                  <a
                    href={`#wiki-${sec.id}`}
                    className="flex items-baseline gap-2 rounded-xs px-1.5 py-1 text-[var(--ink-secondary)] hover:bg-[var(--tint-sand-orange)] hover:text-[var(--ink-primary)]"
                  >
                    <span className="font-mono text-[10px] font-bold text-[var(--iso-claude-orange-hover)]">§{sec.number}</span>
                    <span className="leading-snug">{sec.title}</span>
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="#wiki-appendix"
                  className="flex items-baseline gap-2 rounded-xs px-1.5 py-1 text-[var(--ink-secondary)] hover:bg-[var(--tint-sand-orange)] hover:text-[var(--ink-primary)]"
                >
                  <span className="font-mono text-[10px] font-bold text-[var(--iso-claude-orange-hover)]">A</span>
                  <span>Entity Choreography &amp; Threats</span>
                </a>
              </li>
              <li>
                <a
                  href="#wiki-see-also"
                  className="flex items-baseline gap-2 rounded-xs px-1.5 py-1 text-[var(--ink-secondary)] hover:bg-[var(--tint-sand-orange)] hover:text-[var(--ink-primary)]"
                >
                  <span className="font-mono text-[10px] font-bold text-[var(--iso-claude-orange-hover)]">↗</span>
                  <span>See Also (Linked Pages)</span>
                </a>
              </li>
            </ol>
          </div>

            {/* Production Deployments */}
            <div className="rounded-md border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-stage)] p-3.5">
              <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                Used In Production
              </div>
              <div className="flex flex-wrap gap-1.5">
                {lesson.realWorldUses.map((use) => (
                  <span
                    key={use}
                    className="rounded-xs border border-[var(--border-medium)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] font-bold"
                  >
                    {use}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  )
}
