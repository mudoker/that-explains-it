import * as React from "react"
import { GitBranch, Layers, Network } from "lucide-react"
import { REPO_TELEMETRY } from "virtual:repo-telemetry"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MACHINES } from "@/data/machines"
import { playMechanicalClick } from "@/lib/audio"

interface ArchNodeInfo {
  id: string
  code: string
  title: string
  subtitle: string
  layer: string
  files: string
  detail: string
  metrics: string
  accent: "primary" | "blue" | "amber" | "emerald" | "violet" | "rose"
}

const TOTAL_EQUATIONS = MACHINES.reduce((acc, m) => acc + m.equations.length, 0)
const TOTAL_PARTS = MACHINES.reduce((acc, m) => acc + m.parts.length, 0)
const CRYPTO_COUNT = MACHINES.filter((m) => m.category === "Cryptography").length
const HARDWARE_COUNT = MACHINES.length - CRYPTO_COUNT

const ARCH_NODES: ArchNodeInfo[] = [
  {
    id: "sidebar",
    code: "01 · SHELL",
    title: "App Shell & Router",
    subtitle: "Flat Sidebar · ⌘K Palette",
    layer: "Navigation Shell",
    files: "App.tsx · AppSidebar.tsx",
    detail:
      "Top-level Dashboard, Development, and Settings navigation paired with collapsible domain trees, History API routing, and ⌘K instant search.",
    metrics: `${MACHINES.length} Experiences · ⌘K`,
    accent: "blue",
  },
  {
    id: "settings",
    code: "02 · PREFS BUS",
    title: "Settings & Theme Bus",
    subtitle: "Light/Dark · Audio · Motion",
    layer: "Global State",
    files: "settings.ts · SettingsPage.tsx",
    detail:
      "Persists 20+ workspace preferences (theme, density, reduced motion, RK4 substeps, wiki clock speed, audio gain) via localStorage & CustomEvents.",
    metrics: "3 Profiles · Live Sync",
    accent: "rose",
  },
  {
    id: "telemetry",
    code: "03 · VITE PLUGIN",
    title: "Repo Telemetry",
    subtitle: "virtual:repo-telemetry",
    layer: "Build & Dev Plugin",
    files: "vite.config.ts · dev-metrics.ts",
    detail:
      "Indexes up to 500 Git commits with numstat churn, watches .git/logs/HEAD & refs directly, and feeds centralized metric helpers for charts & sparklines.",
    metrics: `${REPO_TELEMETRY.totalCommitCount} Commits · ${REPO_TELEMETRY.skillNames.length} Skills`,
    accent: "primary",
  },
  {
    id: "solver",
    code: "04 · COMPUTE",
    title: "RK4 Physics Engine",
    subtitle: "60Hz Kinematic & Thermo Loop",
    layer: "Compute Core",
    files: "solvers/ · machine-types.ts",
    detail:
      "Evaluates governing equations in real time — Brayton cycles, Navier-Stokes head rise, epicyclic gear ratios, acoustic SPL, and chaos failure regimes.",
    metrics: `${TOTAL_EQUATIONS} Governing Equations`,
    accent: "amber",
  },
  {
    id: "stage3d",
    code: "05 · WEBGL 2.0",
    title: "Three.js 3D Stage",
    subtitle: "PBR · Cutaway · Exploded",
    layer: "3D Viewport",
    files: "MachineStage3D.tsx · models/",
    detail:
      "Interactive WebGL 2.0 studio viewport with studio lighting, section cutaways, exploded assembly sliders, live CanvasTexture instruments, and X-Ray mode.",
    metrics: `${HARDWARE_COUNT} 3D Models · ${TOTAL_PARTS} Parts`,
    accent: "emerald",
  },
  {
    id: "wiki",
    code: "06 · WIKI ENGINE",
    title: "Crypto & Wiki Engine",
    subtitle: "Sync SVG · KaTeX · Live Labs",
    layer: "Interactive Encyclopedia",
    files: "CryptoPage.tsx · crypto/",
    detail:
      "Single-clock synchronized SVG timelines, interactive Input → Pipeline → Output sandboxes, KaTeX proofs, and fixed-height zero-CLS visual plates.",
    metrics: `${CRYPTO_COUNT} Deep Wiki Modules`,
    accent: "violet",
  },
  {
    id: "analytics",
    code: "07 · TELEMETRY",
    title: "Analytics & KPIs",
    subtitle: "Recharts · KpiMetricCard",
    layer: "Observability UI",
    files: "DashboardPage.tsx · KpiMetricCard",
    detail:
      "Shared KPI cards with static sparklines, daily/per-commit velocity & churn charts, complexity bar distributions, and domain taxonomy matrices.",
    metrics: `${REPO_TELEMETRY.uiComponentCount} UI Primitives`,
    accent: "blue",
  },
  {
    id: "folio",
    code: "08 · PEDAGOGY",
    title: "Textbook Folio",
    subtitle: "Derivations · BOM · Quizzes",
    layer: "Pedagogy Layer",
    files: "MachineFolio.tsx · QuizPanel",
    detail:
      "Synchronized right-hand reference manual with live P-V thermodynamic diagrams, metallurgical BOM specifications, and interactive self-test quizzes.",
    metrics: "Live Charts · Self-Tests",
    accent: "emerald",
  },
]

const ACCENT_STYLES: Record<
  ArchNodeInfo["accent"],
  {
    activeRect: string
    hoverRect: string
    codeText: string
    barFill: string
  }
> = {
  primary: {
    activeRect: "fill-primary/14 stroke-primary",
    hoverRect: "fill-card stroke-border hover:stroke-primary/70",
    codeText: "fill-primary",
    barFill: "fill-primary",
  },
  blue: {
    activeRect: "fill-blue-500/14 stroke-blue-500",
    hoverRect: "fill-card stroke-border hover:stroke-blue-500/70",
    codeText: "fill-blue-600 dark:fill-blue-400",
    barFill: "fill-blue-500",
  },
  amber: {
    activeRect: "fill-amber-500/14 stroke-amber-500",
    hoverRect: "fill-card stroke-border hover:stroke-amber-500/70",
    codeText: "fill-amber-600 dark:fill-amber-400",
    barFill: "fill-amber-500",
  },
  emerald: {
    activeRect: "fill-emerald-500/14 stroke-emerald-500",
    hoverRect: "fill-card stroke-border hover:stroke-emerald-500/70",
    codeText: "fill-emerald-600 dark:fill-emerald-400",
    barFill: "fill-emerald-500",
  },
  violet: {
    activeRect: "fill-violet-500/14 stroke-violet-500",
    hoverRect: "fill-card stroke-border hover:stroke-violet-500/70",
    codeText: "fill-violet-600 dark:fill-violet-400",
    barFill: "fill-violet-500",
  },
  rose: {
    activeRect: "fill-rose-500/14 stroke-rose-500",
    hoverRect: "fill-card stroke-border hover:stroke-rose-500/70",
    codeText: "fill-rose-600 dark:fill-rose-400",
    barFill: "fill-rose-500",
  },
}

const NODE_POSITIONS: Record<string, { x: number; y: number; w: number; h: number }> = {
  sidebar: { x: 24, y: 58, w: 185, h: 86 },
  settings: { x: 24, y: 204, w: 185, h: 86 },
  telemetry: { x: 256, y: 58, w: 190, h: 86 },
  solver: { x: 256, y: 204, w: 190, h: 86 },
  stage3d: { x: 498, y: 146, w: 192, h: 78 },
  wiki: { x: 498, y: 244, w: 192, h: 78 },
  analytics: { x: 498, y: 48, w: 192, h: 78 },
  folio: { x: 742, y: 146, w: 194, h: 176 },
}

export function DevArchitectureDiagrams() {
  const [selectedNodeId, setSelectedNodeId] = React.useState<string>("telemetry")

  const selectedNode =
    ARCH_NODES.find((n) => n.id === selectedNodeId) ?? ARCH_NODES[0]

  const standaloneSummary =
    REPO_TELEMETRY.exampleFiles.length === 0
      ? "0 standalone HTML files"
      : REPO_TELEMETRY.exampleFiles.length === 1
        ? REPO_TELEMETRY.exampleFiles[0].slice(0, 26)
        : `${REPO_TELEMETRY.exampleFiles[0].slice(0, 20)}… (+${REPO_TELEMETRY.exampleFiles.length - 1} kits)`

  return (
    <section
      id="dev-section-architecture"
      className="scroll-mt-20"
      aria-label="Architecture and Skill Pipeline Diagrams"
    >
      <Card className="overflow-hidden border-border/80">
        <CardHeader className="flex flex-col gap-2 pb-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Network className="size-4 text-primary" />
              <span>Technical Architecture &amp; Skill Pipeline</span>
            </CardTitle>
            <CardDescription className="text-xs">
              Inspect the 4-tier React/Vite/Three.js runtime architecture and how domain skills synthesize into the studio and standalone HTML kits.
            </CardDescription>
          </div>
          <Badge variant="outline" className="w-fit font-mono text-[10px]">
            Interactive Blueprint · Click Any Node
          </Badge>
        </CardHeader>

        <CardContent className="pt-0">
          <Tabs defaultValue="architecture" className="w-full">
            <TabsList className="mb-4 grid w-full max-w-md grid-cols-2">
              <TabsTrigger value="architecture" className="gap-1.5 text-xs">
                <Layers className="size-3.5" />
                <span>Runtime Architecture</span>
              </TabsTrigger>
              <TabsTrigger value="ecosystem" className="gap-1.5 text-xs">
                <GitBranch className="size-3.5" />
                <span>Skill Build Pipeline</span>
              </TabsTrigger>
            </TabsList>

            {/* ===============================================================
                TAB 1: 4-TIER RUNTIME ARCHITECTURE BLUEPRINT
                =============================================================== */}
            <TabsContent value="architecture" className="space-y-4">
              <div className="rounded-xl border border-border/70 bg-muted/25 p-3 sm:p-4">
                <svg
                  viewBox="0 0 960 352"
                  className="block h-auto w-full"
                  role="img"
                  aria-label="Application 4-tier runtime architecture blueprint"
                >
                  <defs>
                    <marker
                      id="dev-arch-arrow"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path
                        d="M 0 1 L 10 5 L 0 9 z"
                        className="fill-muted-foreground/80"
                      />
                    </marker>
                    <marker
                      id="dev-arch-arrow-primary"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" className="fill-primary" />
                    </marker>
                    <pattern
                      id="dev-arch-grid"
                      width="20"
                      height="20"
                      patternUnits="userSpaceOnUse"
                    >
                      <circle
                        cx="1"
                        cy="1"
                        r="0.85"
                        className="fill-muted-foreground/20"
                      />
                    </pattern>
                  </defs>

                  <rect width="960" height="352" rx="12" fill="url(#dev-arch-grid)" />

                  {/* 4 Swimlane Zone Frames */}
                  {[
                    { x: 12, w: 209, label: "TIER 1 · SHELL & STATE" },
                    { x: 244, w: 214, label: "TIER 2 · BUILD & SOLVER" },
                    { x: 486, w: 216, label: "TIER 3 · DUAL ENGINES" },
                    { x: 730, w: 218, label: "TIER 4 · PEDAGOGY" },
                  ].map((zone) => (
                    <g key={zone.label}>
                      <rect
                        x={zone.x}
                        y="12"
                        width={zone.w}
                        height="328"
                        rx="10"
                        className="fill-background/45 stroke-border/70"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={zone.x + 12}
                        y="30"
                        className="fill-muted-foreground font-mono text-[9px] font-semibold tracking-wider uppercase"
                      >
                        {zone.label}
                      </text>
                    </g>
                  ))}

                  {/* Signal Connectors */}
                  {/* Shell -> Telemetry */}
                  <path
                    d="M 209 101 C 232 101, 232 101, 256 101"
                    fill="none"
                    strokeWidth="1.75"
                    markerEnd="url(#dev-arch-arrow)"
                    className="stroke-muted-foreground/70"
                  />
                  {/* Shell -> Solver */}
                  <path
                    d="M 209 116 C 232 116, 232 232, 256 232"
                    fill="none"
                    strokeWidth="1.75"
                    markerEnd="url(#dev-arch-arrow-primary)"
                    className="stroke-primary/80"
                  />
                  {/* Settings -> Solver */}
                  <path
                    d="M 209 252 C 232 252, 232 252, 256 252"
                    fill="none"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                    markerEnd="url(#dev-arch-arrow)"
                    className="stroke-rose-500/70"
                  />
                  {/* Telemetry -> Analytics */}
                  <path
                    d="M 446 96 C 472 96, 472 87, 498 87"
                    fill="none"
                    strokeWidth="1.75"
                    markerEnd="url(#dev-arch-arrow-primary)"
                    className="stroke-primary/85"
                  />
                  {/* Solver -> 3D Stage */}
                  <path
                    d="M 446 234 C 472 234, 472 185, 498 185"
                    fill="none"
                    strokeWidth="1.75"
                    markerEnd="url(#dev-arch-arrow-primary)"
                    className="stroke-amber-500/85"
                  />
                  {/* Solver -> Wiki Engine */}
                  <path
                    d="M 446 262 C 472 262, 472 283, 498 283"
                    fill="none"
                    strokeWidth="1.75"
                    markerEnd="url(#dev-arch-arrow)"
                    className="stroke-violet-500/80"
                  />
                  {/* 3D Stage -> Folio */}
                  <path
                    d="M 690 185 L 742 185"
                    fill="none"
                    strokeWidth="1.75"
                    markerEnd="url(#dev-arch-arrow-primary)"
                    className="stroke-emerald-500/85"
                  />
                  {/* Wiki Engine -> Folio */}
                  <path
                    d="M 690 283 L 742 283"
                    fill="none"
                    strokeWidth="1.75"
                    markerEnd="url(#dev-arch-arrow)"
                    className="stroke-violet-500/80"
                  />
                  {/* Analytics -> Folio (dashed telemetry sync) */}
                  <path
                    d="M 690 87 C 722 87, 722 162, 742 162"
                    fill="none"
                    strokeWidth="1.25"
                    strokeDasharray="3 3"
                    markerEnd="url(#dev-arch-arrow)"
                    className="stroke-muted-foreground/60"
                  />

                  {/* Render all 8 interactive nodes */}
                  {ARCH_NODES.map((node) => {
                    const pos = NODE_POSITIONS[node.id]
                    const style = ACCENT_STYLES[node.accent]
                    const isSelected = selectedNodeId === node.id
                    const isTall = pos.h > 120
                    return (
                      <g
                        key={node.id}
                        transform={`translate(${pos.x}, ${pos.y})`}
                        className="cursor-pointer"
                        onClick={() => {
                          playMechanicalClick()
                          setSelectedNodeId(node.id)
                        }}
                      >
                        <rect
                          width={pos.w}
                          height={pos.h}
                          rx="10"
                          className={`transition-colors ${
                            isSelected ? style.activeRect : style.hoverRect
                          }`}
                          strokeWidth={isSelected ? 2 : 1.25}
                        />
                        {/* Left accent bar */}
                        <rect
                          x="0"
                          y="10"
                          width="3.5"
                          height={pos.h - 20}
                          rx="2"
                          className={style.barFill}
                        />
                        <text
                          x="14"
                          y="22"
                          className={`${style.codeText} font-mono text-[9px] font-semibold uppercase`}
                        >
                          {node.code}
                        </text>
                        <text
                          x="14"
                          y="41"
                          className="fill-foreground text-[12.5px] font-semibold"
                        >
                          {node.title}
                        </text>
                        <text
                          x="14"
                          y="57"
                          className="fill-muted-foreground font-mono text-[9.5px]"
                        >
                          {node.subtitle}
                        </text>
                        {pos.h >= 82 && (
                          <text
                            x="14"
                            y={isTall ? 82 : 74}
                            className="fill-muted-foreground/85 font-mono text-[9px]"
                          >
                            {node.metrics}
                          </text>
                        )}
                        {isTall && (
                          <g transform="translate(14, 96)">
                            <rect
                              width={pos.w - 28}
                              height="20"
                              rx="4"
                              className="fill-muted/70"
                            />
                            <text
                              x="8"
                              y="13"
                              className="fill-foreground font-mono text-[9px]"
                            >
                              • P-V &amp; Live SVG Plates
                            </text>
                            <rect
                              y="24"
                              width={pos.w - 28}
                              height="20"
                              rx="4"
                              className="fill-muted/70"
                            />
                            <text
                              x="8"
                              y="37"
                              className="fill-foreground font-mono text-[9px]"
                            >
                              • KaTeX Proofs &amp; BOM
                            </text>
                            <rect
                              y="48"
                              width={pos.w - 28}
                              height="20"
                              rx="4"
                              className="fill-muted/70"
                            />
                            <text
                              x="8"
                              y="61"
                              className="fill-foreground font-mono text-[9px]"
                            >
                              • Interactive Quizzes
                            </text>
                          </g>
                        )}
                      </g>
                    )
                  })}
                </svg>
              </div>

              {/* Selected Node Inspector Bar */}
              <div className="flex flex-col justify-between gap-3 rounded-lg border border-border/70 bg-card p-3.5 sm:flex-row sm:items-center">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" className="font-mono text-[10px]">
                      {selectedNode.layer}
                    </Badge>
                    <span className="text-sm font-semibold">{selectedNode.title}</span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      · {selectedNode.files}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {selectedNode.detail}
                  </p>
                </div>
                <Badge variant="outline" className="shrink-0 font-mono text-[11px]">
                  {selectedNode.metrics}
                </Badge>
              </div>
            </TabsContent>

            {/* ===============================================================
                TAB 2: 4-STAGE SKILL ORCHESTRATION & BUILD PIPELINE
                =============================================================== */}
            <TabsContent value="ecosystem" className="space-y-4">
              <div className="rounded-xl border border-border/70 bg-muted/25 p-3 sm:p-4">
                <svg
                  viewBox="0 0 960 326"
                  className="block h-auto w-full"
                  role="img"
                  aria-label="Repository skill orchestration and multi-target build pipeline"
                >
                  <defs>
                    <marker
                      id="dev-eco-arrow"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path
                        d="M 0 1 L 10 5 L 0 9 z"
                        className="fill-muted-foreground/80"
                      />
                    </marker>
                    <marker
                      id="dev-eco-arrow-primary"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="6"
                      markerHeight="6"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 1 L 10 5 L 0 9 z" className="fill-primary" />
                    </marker>
                    <pattern
                      id="dev-eco-grid"
                      width="20"
                      height="20"
                      patternUnits="userSpaceOnUse"
                    >
                      <circle
                        cx="1"
                        cy="1"
                        r="0.85"
                        className="fill-muted-foreground/20"
                      />
                    </pattern>
                  </defs>

                  <rect width="960" height="326" rx="12" fill="url(#dev-eco-grid)" />

                  {/* STAGE 1: MASTER ORCHESTRATOR */}
                  <rect
                    x="18"
                    y="24"
                    width="192"
                    height="236"
                    rx="12"
                    className="fill-card stroke-primary/65"
                    strokeWidth="1.5"
                  />
                  <rect x="18" y="34" width="3.5" height="216" rx="2" className="fill-primary" />
                  <text
                    x="32"
                    y="46"
                    className="fill-primary font-mono text-[9.5px] font-semibold uppercase"
                  >
                    01 · ORCHESTRATOR
                  </text>
                  <text
                    x="32"
                    y="67"
                    className="fill-foreground text-[13px] font-semibold"
                  >
                    explains-this
                  </text>
                  <text
                    x="32"
                    y="83"
                    className="fill-muted-foreground font-mono text-[9.5px]"
                  >
                    Deconstructs complex prompts
                  </text>

                  {[
                    "1. Domain Classification",
                    "2. Skill Routing Matrix",
                    "3. Numerical Solver Spec",
                    "4. Sync SVG / 3D Layout",
                    "5. Chaos & Edge Regimes",
                    "6. Light/Dark Contrast Gate",
                  ].map((step, i) => (
                    <g key={step} transform={`translate(30, ${98 + i * 24})`}>
                      <rect width="168" height="19" rx="4" className="fill-muted/75" />
                      <text x="8" y="13" className="fill-foreground font-mono text-[9.5px]">
                        {step}
                      </text>
                    </g>
                  ))}

                  {/* Connector 1 -> 2 */}
                  <path
                    d="M 210 142 L 244 142"
                    fill="none"
                    strokeWidth="1.75"
                    markerEnd="url(#dev-eco-arrow-primary)"
                    className="stroke-primary/85"
                  />

                  {/* STAGE 2: DOMAIN SKILL SUITE (ALL SKILLS) */}
                  <rect
                    x="248"
                    y="24"
                    width="224"
                    height="236"
                    rx="12"
                    className="fill-card stroke-violet-500/60"
                    strokeWidth="1.5"
                  />
                  <rect
                    x="248"
                    y="34"
                    width="3.5"
                    height="216"
                    rx="2"
                    className="fill-violet-500"
                  />
                  <text
                    x="262"
                    y="46"
                    className="fill-violet-600 font-mono text-[9.5px] font-semibold uppercase dark:fill-violet-400"
                  >
                    02 · SKILL SUITE ({REPO_TELEMETRY.skillNames.length})
                  </text>
                  <text
                    x="262"
                    y="66"
                    className="fill-foreground text-[12.5px] font-semibold"
                  >
                    Domain Knowledge Packs
                  </text>

                  {REPO_TELEMETRY.skillNames.slice(0, 9).map((skill, idx) => (
                    <g key={skill} transform={`translate(260, ${78 + idx * 19.5})`}>
                      <rect width="200" height="16.5" rx="4" className="fill-muted/75" />
                      <circle cx="9" cy="8.25" r="2.5" className="fill-violet-500" />
                      <text x="17" y="11.5" className="fill-foreground font-mono text-[9.5px]">
                        {skill.length > 26 ? `${skill.slice(0, 25)}…` : skill}
                      </text>
                    </g>
                  ))}

                  {/* Connector 2 -> 3 */}
                  <path
                    d="M 472 142 L 506 142"
                    fill="none"
                    strokeWidth="1.75"
                    markerEnd="url(#dev-eco-arrow-primary)"
                    className="stroke-violet-500/85"
                  />

                  {/* STAGE 3: SYNTHESIS & VERIFICATION ENGINE */}
                  <rect
                    x="510"
                    y="24"
                    width="206"
                    height="236"
                    rx="12"
                    className="fill-primary/8 stroke-primary/65"
                    strokeWidth="1.5"
                  />
                  <text
                    x="524"
                    y="46"
                    className="fill-primary font-mono text-[9.5px] font-semibold uppercase"
                  >
                    03 · SYNTHESIS &amp; QA
                  </text>
                  <text
                    x="524"
                    y="67"
                    className="fill-foreground text-[13px] font-semibold"
                  >
                    Studio + Kit Runtime
                  </text>

                  {[
                    { title: "React 19 + Vite 8", sub: "Tailwind v4 · shadcn UI" },
                    { title: "Three.js PBR + Cutaway", sub: "Studio lights · X-Ray" },
                    { title: "Sync SVG + KaTeX", sub: "Fixed height · 0 CLS" },
                    { title: "Git Telemetry Plugin", sub: `${REPO_TELEMETRY.totalCommitCount} commits indexed` },
                    { title: "Verification Gate", sub: "ESLint · tsc -b · Build" },
                  ].map((item, idx) => (
                    <g key={item.title} transform={`translate(522, ${82 + idx * 34})`}>
                      <rect
                        width="182"
                        height="28"
                        rx="6"
                        className="fill-card/90 stroke-border/75"
                        strokeWidth="1"
                      />
                      <text x="9" y="12.5" className="fill-foreground font-mono text-[9.5px] font-semibold">
                        {item.title}
                      </text>
                      <text x="9" y="23" className="fill-muted-foreground font-mono text-[8.5px]">
                        {item.sub}
                      </text>
                    </g>
                  ))}

                  {/* Fan-out Connectors 3 -> 4 */}
                  <path
                    d="M 716 86 C 736 86, 736 62, 756 62"
                    fill="none"
                    strokeWidth="1.75"
                    markerEnd="url(#dev-eco-arrow)"
                    className="stroke-emerald-500/85"
                  />
                  <path
                    d="M 716 142 L 756 142"
                    fill="none"
                    strokeWidth="1.75"
                    markerEnd="url(#dev-eco-arrow)"
                    className="stroke-blue-500/85"
                  />
                  <path
                    d="M 716 198 C 736 198, 736 222, 756 222"
                    fill="none"
                    strokeWidth="1.75"
                    markerEnd="url(#dev-eco-arrow)"
                    className="stroke-amber-500/85"
                  />

                  {/* STAGE 4: MULTI-TARGET DELIVERABLES */}
                  {/* Target A: 3D Mechanical & Systems Studio */}
                  <g transform="translate(760, 24)">
                    <rect
                      width="182"
                      height="74"
                      rx="10"
                      className="fill-card stroke-emerald-500/65"
                      strokeWidth="1.5"
                    />
                    <rect width="3.5" height="54" y="10" rx="2" className="fill-emerald-500" />
                    <text
                      x="14"
                      y="22"
                      className="fill-emerald-600 font-mono text-[9px] font-semibold uppercase dark:fill-emerald-400"
                    >
                      TARGET A · 3D STUDIO
                    </text>
                    <text x="14" y="42" className="fill-foreground text-[12px] font-semibold">
                      Interactive 3D Lab
                    </text>
                    <text x="14" y="59" className="fill-muted-foreground font-mono text-[9.5px]">
                      {HARDWARE_COUNT} models · {TOTAL_PARTS} parts
                    </text>
                  </g>

                  {/* Target B: Interactive Wiki Encyclopedia */}
                  <g transform="translate(760, 105)">
                    <rect
                      width="182"
                      height="74"
                      rx="10"
                      className="fill-card stroke-blue-500/65"
                      strokeWidth="1.5"
                    />
                    <rect width="3.5" height="54" y="10" rx="2" className="fill-blue-500" />
                    <text
                      x="14"
                      y="22"
                      className="fill-blue-600 font-mono text-[9px] font-semibold uppercase dark:fill-blue-400"
                    >
                      TARGET B · WIKI SUITE
                    </text>
                    <text x="14" y="42" className="fill-foreground text-[12px] font-semibold">
                      Crypto &amp; Web3 Wiki
                    </text>
                    <text x="14" y="59" className="fill-muted-foreground font-mono text-[9.5px]">
                      {CRYPTO_COUNT} modules · Live labs
                    </text>
                  </g>

                  {/* Target C: Standalone HTML Kits */}
                  <g transform="translate(760, 186)">
                    <rect
                      width="182"
                      height="74"
                      rx="10"
                      className="fill-card stroke-amber-500/65"
                      strokeWidth="1.5"
                    />
                    <rect width="3.5" height="54" y="10" rx="2" className="fill-amber-500" />
                    <text
                      x="14"
                      y="22"
                      className="fill-amber-600 font-mono text-[9px] font-semibold uppercase dark:fill-amber-400"
                    >
                      TARGET C · HTML KITS
                    </text>
                    <text x="14" y="42" className="fill-foreground text-[12px] font-semibold">
                      Standalone Artifacts
                    </text>
                    <text x="14" y="59" className="fill-muted-foreground font-mono text-[9.5px]">
                      {standaloneSummary}
                    </text>
                  </g>

                  {/* Bottom Telemetry Strip */}
                  <rect
                    x="18"
                    y="276"
                    width="924"
                    height="34"
                    rx="8"
                    className="fill-card/90 stroke-border/80"
                    strokeWidth="1"
                  />
                  <text
                    x="32"
                    y="297"
                    className="fill-muted-foreground font-mono text-[10px]"
                  >
                    PIPELINE TELEMETRY · Branch: {REPO_TELEMETRY.branch} · Commits: {REPO_TELEMETRY.totalCommitCount} · Skills: {REPO_TELEMETRY.skillNames.length} · UI Primitives: {REPO_TELEMETRY.uiComponentCount} · Equations: {TOTAL_EQUATIONS}
                  </text>
                </svg>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </section>
  )
}
